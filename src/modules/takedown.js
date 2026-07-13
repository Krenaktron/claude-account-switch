// src/modules/takedown.js
// Controlled, safe shutdown of Claude-related processes before a switch.
// Graceful close first (lets writes flush), then force. verifyClaudeQuiet() is
// the authoritative "safe to switch?" gate (no CLI process + no live lock).

const { exec, execFile } = require('child_process');
const { promisify } = require('util');
const fs = require('fs/promises');
const path = require('path');
const os = require('os');

const execAsync = promisify(exec);
const execFileAsync = promisify(execFile);
const CLAUDE_DIR = path.join(os.homedir(), '.claude');
const log = require('./logger');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const DETECT_SCRIPT =
  "Get-CimInstance Win32_Process -Filter \"Name='claude.exe' OR Name='claude-desktop.exe' OR Name='node.exe'\" | " +
  "Where-Object { $_.Name -eq 'claude-desktop.exe' -or $_.Name -eq 'claude.exe' -or ($_.Name -eq 'node.exe' -and ($_.CommandLine -like '*claude-code*' -or $_.CommandLine -like '*@anthropic-ai*')) } | " +
  "Select-Object ProcessId,Name,ExecutablePath,CommandLine | ConvertTo-Json -Compress -Depth 2";

const SERVICE_SCRIPT =
  "Get-CimInstance Win32_Service | Where-Object { $_.Name -match 'claude|cowork' -or $_.PathName -match 'claude|cowork' } | " +
  "Select-Object Name,State,StartMode,PathName | ConvertTo-Json -Compress -Depth 2";

function isDesktopPath(p) { return !!p && p.toLowerCase().includes('windowsapps\\claude_'); }
function parsePsJson(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return [];
  try { const p = JSON.parse(trimmed); return Array.isArray(p) ? p : [p]; } catch { return []; }
}

async function detectClaude() {
  const cli = []; const desktop = [];
  let raw = '';
  try { const { stdout } = await execFileAsync('powershell', ['-NoProfile', '-Command', DETECT_SCRIPT], { timeout: 10000 }); raw = stdout; } catch {}
  for (const p of parsePsJson(raw)) {
    if (!p || !p.ProcessId) continue;
    const cmd = String(p.CommandLine || '').toLowerCase();
    if (cmd.includes('claude-smooth-switch')) continue;
    const exePath = String(p.ExecutablePath || '');
    const entry = { pid: p.ProcessId, name: p.Name, path: exePath || null };
    const name = String(p.Name || '').toLowerCase();
    if (name === 'claude-desktop.exe' || isDesktopPath(exePath)) desktop.push(entry); else cli.push(entry);
  }
  const services = await detectServices();
  return { cli, desktop, services };
}

async function detectServices() {
  let raw = '';
  try { const { stdout } = await execFileAsync('powershell', ['-NoProfile', '-Command', SERVICE_SCRIPT], { timeout: 10000 }); raw = stdout; } catch {}
  return parsePsJson(raw).map((s) => ({ name: s.Name, state: s.State, startMode: s.StartMode }));
}

async function findClaudeLocks() {
  const locks = [];
  try { const files = await fs.readdir(path.join(CLAUDE_DIR, 'ide')); for (const f of files) { if (f.endsWith('.lock')) locks.push(path.join(CLAUDE_DIR, 'ide', f)); } } catch {}
  try {
    const projDir = path.join(CLAUDE_DIR, 'projects');
    const projects = await fs.readdir(projDir, { withFileTypes: true });
    for (const p of projects) {
      if (!p.isDirectory()) continue;
      try { const st = await fs.stat(path.join(projDir, p.name, '.lock')); if (st.isFile()) locks.push(path.join(projDir, p.name, '.lock')); } catch {}
    }
  } catch {}
  return locks;
}

async function killPid(pid, force) {
  const flag = force ? '/F' : '';
  try { await execAsync(`taskkill ${flag} /T /PID ${pid}`, { timeout: 5000 }); return true; } catch { return false; }
}
async function stopService(name) {
  try { await execFileAsync('powershell', ['-NoProfile', '-Command', `Stop-Service -Name "${name}" -Force -ErrorAction Stop`], { timeout: 10000 }); return true; } catch { return false; }
}

async function takedown() {
  log.start('takedown', {});
  const report = { killed: [], survived: [], servicesStopped: [], servicesDenied: [], before: null, after: null };
  const before = await detectClaude();
  report.before = before;
  log.info('takedown', 'detected before', { cli: before.cli.length, desktop: before.desktop.length, services: before.services.map((s) => s.name) });
  const all = [...before.cli, ...before.desktop];
  for (const p of all) await killPid(p.pid, false);
  await sleep(3500);
  for (const p of all) { await killPid(p.pid, true); report.killed.push(p); }
  await sleep(1000);
  for (const s of before.services) {
    if (String(s.state).toLowerCase() === 'running') {
      const ok = await stopService(s.name);
      if (ok) report.servicesStopped.push(s.name); else report.servicesDenied.push(s.name);
    }
  }
  report.after = await detectClaude();
  const survivorPids = new Set([...report.after.cli, ...report.after.desktop].map((p) => p.pid));
  for (const p of all) if (survivorPids.has(p.pid)) report.survived.push(p);
  log.ok('takedown', 'done', { killed: report.killed.length, survived: report.survived.length, servicesStopped: report.servicesStopped, servicesDenied: report.servicesDenied, afterCli: report.after.cli.length, afterDesktop: report.after.desktop.length });
  return report;
}

async function cleanStaleLocks() {
  const locks = await findClaudeLocks();
  const cleaned = []; const held = [];
  for (const lk of locks) { try { await fs.unlink(lk); cleaned.push(lk); } catch { held.push(lk); } }
  return { cleaned, held };
}

async function verifyClaudeQuiet() {
  const reasons = [];
  const detection = await detectClaude();
  if (detection.cli.length > 0) reasons.push('Claude Code CLI still active (' + detection.cli.map((p) => p.name).join(', ') + ')');
  const { cleaned, held } = await cleanStaleLocks();
  if (held.length > 0) reasons.push(held.length + ' active lock(s) in ~/.claude');
  const result = { safe: reasons.length === 0, reasons, detection, locksCleaned: cleaned.length, locksHeld: held };
  log.info('verify', 'environment check', { safe: result.safe, reasons, cli: detection.cli.length, desktop: detection.desktop.length, locksCleaned: cleaned.length, locksHeld: held.length });
  return result;
}

module.exports = { detectClaude, takedown, verifyClaudeQuiet, findClaudeLocks, cleanStaleLocks };
