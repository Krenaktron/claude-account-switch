```
   ██████╗██╗      █████╗ ███╗   ███╗██████╗  ██████╗ ██╗██╗     ███████╗██████╗
  ██╔════╝██║     ██╔══██╗████╗ ████║██╔══██╗██╔═══██╗██║██║     ██╔════╝██╔══██╗
  ██║     ██║     ███████║██╔████╔██║██████╔╝██║   ██║██║██║     █████╗  ██████╔╝
  ██║     ██║     ██╔══██║██║╚██╔╝██║██╔══██╗██║   ██║██║██║     ██╔══╝  ██╔══██╗
  ╚██████╗███████╗██║  ██║██║ ╚═╝ ██║██████╔╝╚██████╔╝██║███████╗███████╗██║  ██║
   ╚═════╝╚══════╝╚═╝  ╚═╝╚═╝     ╚═╝╚═════╝  ╚═════╝ ╚═╝╚══════╝╚══════╝╚═╝  ╚═╝
```

### Account Switch — change who pays, keep everything else.

![license](https://img.shields.io/badge/license-MIT-blue)
![platform](https://img.shields.io/badge/platform-Windows-informational)
![runtime](https://img.shields.io/badge/runtime-Electron-2b2b2b)
![network](https://img.shields.io/badge/network-fully%20offline-success)

A tiny, safe, one-click desktop app to switch which Claude Code account is
**active** (the one billed for usage) — **without** touching your projects,
history, skills, MCP servers, or any of your workspace.

Built for people with more than one Claude account (two Pro plans, a personal +
a work one, etc.) who want to keep working in the **same conversations, same
harness**, and just change **who pays** when one account's quota runs low.

> **Works with:** the `claude` CLI, the VS Code extension, and VS Code
> **forks/extensions** (Cursor, Windsurf, Trae, VSCodium, …) — anything that
> runs Claude Code and stores its credential in `~/.claude/.credentials.json`.
>
> **Does NOT work with:** the Claude **application** (the "Claude Code app" /
> Claude Desktop), which keeps per-account auth and history in a private
> datastore no external tool can safely swap. Use its built-in account switcher
> for that.

---

## The idea, in one paragraph

Claude Code stores your conversation history and harness in a single shared
folder (`~/.claude`) that is **not** tied to any account. The only thing that
*is* tied to an account is the **credential** (`~/.claude/.credentials.json` →
`claudeAiOauth`). So to "switch account" you don't need to copy or move
anything — you just **swap that one credential** and keep going. This app does
exactly that, safely, with one click: the workspace stays continuous, only the
billing identity changes.

---

## Why

One subscription's quota isn't always enough, and jumping between accounts the
official way (`/logout` → `/login` → re-auth in the browser) is slow and breaks
your flow. You just want to keep coding in the same repo and have the *next*
messages billed to the other account. That's the whole job of this tool.

---

## Quick start

```bash
# 1) get it
git clone https://github.com/Krenaktron/claude-account-switch.git
cd claude-account-switch
npm install

# 2) run it
npm start                 # or: npm run dev   (with DevTools)

# 3) build a portable .exe
npm run build             # -> dist/Claude Account Switch 1.0.0.exe
```

Or grab the prebuilt `Claude Account Switch 1.0.0.exe` from **Releases** and
just run it — no install, no console window.

---

## How it works

```
                 capture (once per account)
   ~/.claude/  ─────────────────────────────►  ~/.claude-smooth-switch/accounts/
   .credentials.json                            <name>/account.json
   (claudeAiOauth)                              { claudeAiOauth, oauthAccount }
        ▲
        │ switch (one click)
        └─────────────────────────────────────
```

1. You `/login` with each account in Claude Code, then **Capture** it here.
2. On **Switch**, the app:
   - closes every Claude process (graceful, then forced),
   - cleans stale lock files, verifies `~/.claude` is quiet,
   - refreshes the *outgoing* account's stored token,
   - writes the target's `claudeAiOauth` and `oauthAccount` into the live files.

The core is intentionally tiny. Here's the whole switch, verbatim:

```js
// src/modules/account-store.js — switchAccount(name), essence:
const cred = await readJson(CRED_FILE, {});   // ~/.claude/.credentials.json
cred.claudeAiOauth = target.claudeAiOauth;    // swap ONLY the token
await writeJson(CRED_FILE, cred);             // atomic: temp + rename

const cj = await readJson(CLAUDE_JSON, {});   // ~/.claude.json
cj.oauthAccount = target.oauthAccount;        // swap ONLY the metadata
await writeJson(CLAUDE_JSON, cj);
// -> history, projects, skills, MCP, hooks: UNTOUCHED
```

Every operation is appended to a structured log:

```jsonl
{"ts":"2026-07-13T17:30:01.221Z","level":"info","op":"account:switch","message":"START","data":{"name":"Work"}}
{"ts":"2026-07-13T17:30:01.230Z","level":"info","op":"account:switch","message":"OK · switched to \"Work\"","data":{"accountUuid":"bbb408bf-…","email":"work@example.com"}}
```

---

## What it writes — and what it never touches

| It DOES write (only these two fields)        | It NEVER touches                    |
|----------------------------------------------|-------------------------------------|
| `~/.claude/.credentials.json` → `claudeAiOauth` | `~/.claude/projects/**` (history) |
| `~/.claude.json` → `oauthAccount`            | skills, hooks, agents, MCP, `CLAUDE.md` |
|                                              | memory, file history, search index  |
|                                              | the Desktop app's private datastore |
|                                              | the network (zero outbound calls)   |

All other keys in those two files are preserved. Writes are atomic
(write-to-temp, then rename). Full details in **[SECURITY.md](SECURITY.md)**.

---

## Usage

1. **Capture each account once.**
   In Claude Code, `/login` with account A. In this app, click
   **+ Capture current account** and name it (e.g. `Chris`). Repeat with B
   (e.g. `Work`).
2. **Switch.** Pick the account in the dropdown → **Switch**. Claude is closed,
   the credential is rotated, and the chosen account is now billed.
3. **Reopen Claude Code** to load the new account. Your conversation and
   projects are exactly as you left them.

> First run? The dropdown is empty until you capture an account. If `/login`
> keeps landing on the same account, **log out of claude.ai in your browser
> first**, then `/login` again — the browser session is sticky.

---

## Features

- One-click account rotation — history and harness stay continuous.
- Safe by design — closes Claude, verifies quiet, writes two fields atomically.
- Refresh-on-switch — captured tokens don't go stale.
- Structured audit log at `~/.claude-smooth-switch/logs/activity.jsonl`.
- Manual **End Claude** button for when you need a clean slate.
- Help modal built into the app.

## Languages (9, with live switching + RTL)

`English` · `Español` · `Português (BR)` · `Français` · `Deutsch` · `Русский` ·
`中文 (简体)` · `日本語` · `العربية`

---

## Limitations

- **The Claude application (Claude Desktop / "Claude Code app")** — this tool
  rotates the credential used by standalone Claude Code (the `claude` CLI, the
  VS Code extension, and VS Code forks like Cursor / Windsurf / Trae). The
  Claude application keeps per-account auth and history in a private datastore
  an external tool cannot safely swap; use its built-in account switcher instead.
- **Windows only** for now (PowerShell-based process detection). PRs for
  macOS/Linux welcome.
- **One account active at a time** — this is a credential rotator, not a
  parallel-session runner.
- **Refresh-token expiry (~30 days)** — if an account isn't switched for a long
  time, `/login` with it again and re-capture.

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| Dropdown is empty | Capture an account first: `/login` in Claude Code, then **+ Capture**. |
| "Not safe to switch" | A Claude process or lock is still held. Click **End Claude**, then switch. |
| Token expired | Re-`/login` the account in Claude Code and re-capture it. |
| Build hangs | A previous build's `.exe` is still running and locking the file. Close it. |

---

## Security

This tool touches authentication credentials, so it's built to be **safe to
audit and safe to run**. It is fully offline (no network code anywhere — grep
for `http`, `https`, `fetch`, `request` and find nothing in the app). The
credential-rotation path is ~170 lines in `src/modules/account-store.js`.
Read **[SECURITY.md](SECURITY.md)** before trusting it, and please don't trust
it blindly — go read the code.

## Contributing

PRs welcome, especially macOS/Linux process detection. The non-negotiable
invariant: **a switch may only modify `claudeAiOauth` and `oauthAccount`** —
never anything under `~/.claude/projects`. See
**[CONTRIBUTING.md](CONTRIBUTING.md)**.

## Support

```
   more support  ──►  more time  ──►  more free tools
```

Claude Account Switch is free and MIT, and stays that way. If it saves you time, you can give some of
it back to the next free tool: **[patreon.com/krenaktron](https://www.patreon.com/krenaktron)**, any
amount, once or monthly. Why, and what it turns into:
[SUPPORT.md](https://github.com/Krenaktron/RustFilesPlus/blob/main/SUPPORT.md).

More from Krenaktron: **[RustFilesPlus](https://github.com/Krenaktron/RustFilesPlus)**, instant search
of whole NTFS disks on macOS, read from the MFT.

## Manifest

- English

I believe in a fairer world.

At the same time, I recognize that large language models are still accessible
to relatively few people. They are controversial technologies, and their adoption
can contribute to the loss of jobs held by many skilled and qualified professionals. 
Despite these concerns, I have chosen to embrace them fully and dedicate myself 
to learning, building, and creating with them.

At this moment in my life, this is also about survival—being able to pay my bills
and find a sustainable professional path. Changing careers is neither simple nor
something that happens overnight. It requires time, effort, persistence, and the
willingness to begin again.

I hope that, in the future, when I am more financially secure and able to dedicate more
of my time and work to nonprofit initiatives, I will have the opportunity to help others
every day. That is not merely an ambition; it is part of what I believe in.

Reducing inequality is something we can pursue through our actions at every level.
It can mean voting for representatives who are genuinely committed to building a 
fairer society. It can mean sharing part of our knowledge, time, labor, or opportunities
with others. It can also be present in our simplest and most ordinary daily choices.

A fairer world is not created through a single grand gesture. It is built gradually,
through the decisions we make and the ways in which we choose to treat and support one another.

That is what I believe in.

- Portuguese

Eu acredito em um mundo mais justo.

Ao mesmo tempo, reconheço que os grandes modelos de linguagem ainda são tecnologias 
acessíveis a relativamente poucas pessoas. São ferramentas controversas, e sua adoção
pode contribuir para a perda do trabalho de muitos profissionais capacitados e qualificados.
Apesar dessas preocupações, decidi abraçá-las por completo e me dedicar intensamente
a aprender, construir e criar com elas.

Neste momento da minha vida, essa escolha também está relacionada à sobrevivência:
à necessidade de pagar minhas contas e encontrar um caminho profissional sustentável.
Mudar de carreira não é simples e tampouco acontece da noite para o dia. É um processo
que exige tempo, esforço, persistência e disposição para recomeçar.

Espero que, no futuro, quando estiver financeiramente mais tranquilo e puder dedicar
uma parte maior do meu tempo e do meu trabalho a iniciativas sem fins lucrativos, eu 
tenha a oportunidade de ajudar outras pessoas todos os dias. Isso não é apenas uma ambição; 
faz parte daquilo em que acredito.

Reduzir a desigualdade é algo que podemos buscar por meio de nossas ações em todos os níveis. 
Pode significar votar em representantes verdadeiramente comprometidos com a construção de
uma sociedade mais justa. Pode significar compartilhar parte do nosso conhecimento, do nosso
tempo, do nosso trabalho ou das oportunidades que recebemos. Também pode estar presente nas
escolhas mais simples e comuns do nosso cotidiano.

Um mundo mais justo não é construído por meio de um único grande gesto. Ele é construído
gradualmente, pelas decisões que tomamos e pela maneira como escolhemos tratar e apoiar
uns aos outros.

É nisso que eu acredito.


## License

[MIT](LICENSE) © Krenaktron — do whatever you want, just keep the notice.
Provided "as is", no warranty.
