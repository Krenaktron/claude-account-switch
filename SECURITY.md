# Security & Audit Notes

This tool touches authentication credentials, so it is designed to be **safe to
audit and safe to run**. This document explains exactly what it does and does
not do with your data.

## What this tool writes (the ONLY files it ever modifies)

On a **switch**, exactly two fields are changed:

| File | Field changed | Purpose |
|------|---------------|---------|
| `~/.claude/.credentials.json` | `claudeAiOauth` | The OAuth token (who pays) |
| `~/.claude.json` | `oauthAccount` | Account metadata (email, uuid — display only) |

All other keys in those files (e.g. `mcpOAuth`, `projects`, settings) are
preserved. Writes are atomic: write-to-temp then rename.

## What this tool NEVER touches

- Your conversation history: `~/.claude/projects/**`
- Your harness: skills, hooks, agents, MCP config, `CLAUDE.md`, plugins
- Your memory files, file history, search index
- The Claude **Desktop** app's private datastore (`%LOCALAppData%\Packages\Claude_*`)
  — this tool only rotates the credential used by standalone Claude Code (the
  `claude` CLI and the VS Code extension / VS Code forks). The Claude application
  uses a separate auth store it cannot and does not touch.
- Any network endpoint — **the app makes zero outbound network requests**

Because history and harness live in a single shared `~/.claude` that is never
moved or copied, switching accounts cannot corrupt or lose them. The only thing
that changes is which account is billed for the next API call.

## Where your credentials are stored

Captured account credentials live at:
```
~/.claude-smooth-switch/accounts/<name>/account.json
```
Each file contains the `claudeAiOauth` object (accessToken, refreshToken,
expiry). These files are local to your machine. **Protect them like passwords**
— anyone with read access to them can use your Claude account until the tokens
expire. Do not commit them to git (they are outside the repo) and do not share
the `~/.claude-smooth-switch/accounts/` folder.

## Why a switch requires closing Claude

Claude Code reads `claudeAiOauth` at startup and may refresh it at runtime.
If we swapped the credential while it was running, Claude could overwrite our
change or end up with an inconsistent state. So every switch:

1. Shuts down all Claude processes (graceful, then forced),
2. Cleans stale lock files (orphaned locks are removed; **held** locks block),
3. Verifies the environment is quiet via `verifyClaudeQuiet()`,
4. Only then swaps the credential.

`verifyClaudeQuiet()` reports `safe: true` only when no Claude Code CLI process
is running and no lock file in `~/.claude` is genuinely held by a live process.

## Token freshness

On each switch, the **currently active** account's stored token is refreshed
from the live file before being swapped out. This keeps captured credentials
valid even after Claude refreshes them during a session. Refresh tokens
typically last ~30 days; if an account is left unused longer than that, you
will need to `/login` with it again.

## Logging

Every operation is appended (JSONL) to:
```
~/.claude-smooth-switch/logs/activity.jsonl
```
Entries are timestamped and include what changed (account uuid, email,
processes killed, whether the environment was safe). Logs never contain the
tokens themselves. The log rotates past 5 MB.

## How to verify all of this yourself

The credential-rotation logic is ~170 lines in
`src/modules/account-store.js`. The shutdown/verify logic is in
`src/modules/takedown.js`. Read them — they are short and commented. The IPC
surface in `main.js` shows exactly which backend functions the UI can call.
There is no hidden network code; you can grep for `http`, `https`, `fetch`,
`request` and find nothing in the app code.
