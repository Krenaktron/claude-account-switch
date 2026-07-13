// src/modules/account-store.js
// Credential-rotation account manager.
// Keeps ONE shared ~/.claude (history/harness shared) and swaps ONLY the auth
// credential to change which account pays. The credential lives in
// ~/.claude/.credentials.json under `claudeAiOauth`; metadata in ~/.claude.json
// under `oauthAccount`. A switch must be done while Claude Code is closed.

const fs = require('fs/promises');
const path = require('path');
const os = require('os');
const log = require('./logger');

const CLAUDE_DIR = path.join(os.homedir(), '.claude');
const CLAUDE_JSON = path.join(os.homedir(), '.claude.json');
const CRED_FILE = path.join(CLAUDE_DIR, '.credentials.json');
const VAULT_DIR = path.join(os.homedir(), '.claude-smooth-switch');
const ACCOUNTS_DIR = path.join(VAULT_DIR, 'accounts');

async function readJson(p, fallback) {
  try { return JSON.parse(await fs.readFile(p, 'utf-8')); } catch { return fallback; }
}
async function writeJson(p, obj) {
  await fs.mkdir(path.dirname(p), { recursive: true });
  const tmp = p + '.tmp';
  await fs.writeFile(tmp, JSON.stringify(obj, null, 2), 'utf-8');
  await fs.rename(tmp, p);
}

async function getCurrentIdentity() {
  const cj = await readJson(CLAUDE_JSON, {});
  const cred = await readJson(CRED_FILE, {});
  const oauth = cj.oauthAccount || null;
  const token = cred.claudeAiOauth || null;
  return {
    oauth, token,
    accountUuid: oauth ? oauth.accountUuid : null,
    emailAddress: oauth ? oauth.emailAddress : null,
  };
}

async function captureCurrentAccount(name) {
  const id = await getCurrentIdentity();
  if (!id.token) throw new Error('No active claudeAiOauth credential. Log into Claude Code first.');
  const data = {
    name, accountUuid: id.accountUuid, emailAddress: id.emailAddress,
    oauthAccount: id.oauth, claudeAiOauth: id.token, capturedAt: Date.now(),
  };
  await writeJson(path.join(ACCOUNTS_DIR, name, 'account.json'), data);
  log.ok('account:capture', `captured "${name}"`, { accountUuid: id.accountUuid, email: id.emailAddress });
  return data;
}

async function listAccounts() {
  await fs.mkdir(ACCOUNTS_DIR, { recursive: true });
  const entries = await fs.readdir(ACCOUNTS_DIR, { withFileTypes: true });
  const accounts = [];
  for (const e of entries) {
    if (!e.isDirectory()) continue;
    const a = await readJson(path.join(ACCOUNTS_DIR, e.name, 'account.json'), null);
    if (a) {
      accounts.push({
        name: a.name || e.name,
        accountUuid: a.accountUuid || null,
        emailAddress: a.emailAddress || null,
        capturedAt: a.capturedAt || null,
        hasToken: !!a.claudeAiOauth,
      });
    }
  }
  return accounts;
}

async function switchAccount(name) {
  log.start('account:switch', { name });
  const target = await readJson(path.join(ACCOUNTS_DIR, name, 'account.json'), null);
  if (!target || !target.claudeAiOauth) throw new Error(`Account "${name}" not found or has no credential.`);

  // Refresh the active account's stored token before swapping out.
  const id = await getCurrentIdentity();
  if (id.token && id.accountUuid) {
    const accounts = await listAccounts();
    for (const a of accounts) {
      if (a.hasToken && a.accountUuid === id.accountUuid && a.name !== name) {
        try {
          const ap = path.join(ACCOUNTS_DIR, a.name, 'account.json');
          const aobj = await readJson(ap, {});
          aobj.claudeAiOauth = id.token;
          if (id.oauth) aobj.oauthAccount = id.oauth;
          aobj.capturedAt = Date.now();
          await writeJson(ap, aobj);
          log.info('account:switch', `refreshed active token for "${a.name}"`, { accountUuid: id.accountUuid });
        } catch (e) { log.warn('account:switch', 'could not refresh active token', { err: e.message }); }
        break;
      }
    }
  }

  // Swap credential (preserve mcpOAuth) + oauthAccount (preserve projects/settings).
  const cred = await readJson(CRED_FILE, {});
  cred.claudeAiOauth = target.claudeAiOauth;
  await writeJson(CRED_FILE, cred);

  if (target.oauthAccount) {
    const cj = await readJson(CLAUDE_JSON, {});
    cj.oauthAccount = target.oauthAccount;
    await writeJson(CLAUDE_JSON, cj);
  }

  log.ok('account:switch', `switched to "${name}"`, { accountUuid: target.accountUuid, email: target.emailAddress });
  return { success: true, name, accountUuid: target.accountUuid, emailAddress: target.emailAddress };
}

module.exports = { captureCurrentAccount, listAccounts, switchAccount, getCurrentIdentity, ACCOUNTS_DIR };
