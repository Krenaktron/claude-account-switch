# Contributing to Claude Account Switch

Thanks for considering a contribution! This tool handles authentication
credentials, so the bar for changes is **safety and clarity**.

## The core invariant (do not break this)

> A switch may only modify the `claudeAiOauth` field in
> `~/.claude/.credentials.json` and the `oauthAccount` field in `~/.claude.json`.
> **Nothing else may be written, moved, or deleted** — especially anything under
> `~/.claude/projects`, skills, hooks, agents, MCP config, or `CLAUDE.md`.

If your change risks touching anything else, it doesn't belong here.

## Before you change `account-store.js` or `takedown.js`

Read [SECURITY.md](SECURITY.md) first. These two files are the safety-critical
core. Keep functions short, comment the "why", and prefer atomic writes
(write-to-temp + rename).

## Development

```bash
npm install
npm run dev        # opens the app with DevTools
```

Check your JS syntax before committing:
```bash
node --check main.js preload.js src/app.js src/i18n.js
node --check src/modules/*.js
```

## Adding a language

1. Add the code + native label to `LANGUAGES` in `src/i18n.js`.
2. Add a `TRANSLATIONS[code]` object with **every** key (copy from English).
3. If it's a right-to-left language, extend `isRtl()`.

## Pull requests

- Keep diffs small and focused.
- Don't add network code. (There is none on purpose; the app is fully offline.)
- Don't add dependencies lightly — the app intentionally stays tiny.

## License

By contributing you agree your changes are licensed under the project's
[MIT license](LICENSE).
