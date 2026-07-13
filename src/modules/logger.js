// src/modules/logger.js
// Persistent, structured activity logger for post-hoc analysis.
// Writes JSONL entries to ~/.claude-smooth-switch/logs/activity.jsonl.
// The logger NEVER throws — a logging failure must never break a data operation.

const fs = require('fs/promises');
const path = require('path');
const os = require('os');

const LOG_DIR = path.join(os.homedir(), '.claude-smooth-switch', 'logs');
const LOG_FILE = path.join(LOG_DIR, 'activity.jsonl');
const ROTATED = path.join(LOG_DIR, 'activity.jsonl.1');
const MAX_SIZE = 5 * 1024 * 1024;

let writeQueue = Promise.resolve();

async function writeEntry(line) {
  await fs.mkdir(LOG_DIR, { recursive: true });
  try {
    const st = await fs.stat(LOG_FILE).catch(() => null);
    if (st && st.size > MAX_SIZE) {
      try { await fs.rename(LOG_FILE, ROTATED); } catch { /* ignore */ }
    }
  } catch { /* ignore */ }
  await fs.appendFile(LOG_FILE, line, 'utf-8');
}

function append(entry) {
  const line = JSON.stringify(entry) + '\n';
  writeQueue = writeQueue.then(() => writeEntry(line)).catch(() => {});
  return writeQueue;
}

function makeEntry(level, op, message, data) {
  const entry = { ts: new Date().toISOString(), level, op, message };
  if (data !== undefined) {
    try { entry.data = JSON.parse(JSON.stringify(data)); }
    catch { entry.data = String(data); }
  }
  return entry;
}

const logger = {
  info: (op, message, data) => append(makeEntry('info', op, message, data)),
  warn: (op, message, data) => append(makeEntry('warn', op, message, data)),
  error: (op, message, data) => append(makeEntry('error', op, message, data)),
  start: (op, data) => append(makeEntry('info', op, 'START', data)),
  ok: (op, message, data) => append(makeEntry('info', op, 'OK · ' + message, data)),
  fail: (op, message, data) => append(makeEntry('error', op, 'FAIL · ' + message, data)),
  LOG_DIR,
  LOG_FILE,
};

module.exports = logger;
