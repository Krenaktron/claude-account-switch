// src/app.js — renderer for Claude Account Switch (lite).
//
// RESPONSIBILITIES
//   - Render the captured accounts, always showing the ACTIVE one first.
//   - One-click switch: takedown Claude -> verify safe -> rotate credential.
//   - Capture: snapshot the currently-logged-in Claude Code credential.
//   - End Claude: manually shut down all Claude processes.
//   - i18n: apply the user's language to every string; switch live.
//
// SECURITY MODEL (read this if you're auditing)
//   The app only ever writes TWO things on a switch:
//     1) `~/.claude/.credentials.json` -> the `claudeAiOauth` field (the token),
//     2) `~/.claude.json`              -> the `oauthAccount` field (metadata).
//   Everything else (projects, history, harness, MCP, skills) is LEFT UNTOUCHED
//   so your workspace stays continuous across accounts. The active token is
//   refreshed on the way out, so captured credentials don't go stale. See
//   SECURITY.md and src/modules/account-store.js for the exact file operations.

const state = { accounts: [], activeUuid: null, lang: 'en' };
const $ = (id) => document.getElementById(id);

/**
 * Apply the current language to every static label in the DOM, then refresh
 * dynamic strings. RTL languages flip the document direction.
 */
function applyLanguage() {
  const lang = i18n.getLang();
  state.lang = lang;
  document.documentElement.lang = lang;
  document.body.dir = i18n.isRtl(lang) ? 'rtl' : 'ltr';

  $('lbl-appTitle').textContent = i18n.t('appTitle');
  $('lbl-activeAccount').textContent = i18n.t('activeAccount');
  $('btn-capture').textContent = i18n.t('captureBtn');
  $('btn-takedown').textContent = i18n.t('endClaude');
  $('btn-help').textContent = i18n.t('helpBtn');
  $('btn-help').title = i18n.t('helpTitle');
  $('status').textContent = i18n.t('statusReady');

  // Refresh dynamic button text + dropdown labels to the new language.
  updateSwitchButton();
  paintDropdown();
}

/**
 * Populate the language selector.
 */
function buildLangSelector() {
  const sel = $('lang-select');
  sel.innerHTML = '';
  for (const code of Object.keys(i18n.LANGUAGES)) {
    const opt = document.createElement('option');
    opt.value = code;
    opt.textContent = i18n.LANGUAGES[code];
    sel.appendChild(opt);
  }
  sel.value = i18n.getLang();
  sel.addEventListener('change', () => {
    i18n.setLang(sel.value);
    applyLanguage();
  });
}

/**
 * Read accounts from the backend and store them. Sorting happens in
 * paintDropdown() so the ACTIVE account is always first.
 */
async function refresh() {
  const data = await window.api.accounts.list();
  state.accounts = data.accounts || [];
  state.activeUuid = data.activeUuid;
  const active = state.accounts.find((a) => a.accountUuid === state.activeUuid);
  $('active-email').textContent = active ? (active.emailAddress || '') : '';
  paintDropdown();
}

/**
 * Render the account dropdown with the ACTIVE account first, then the rest.
 * The selection defaults to the first NON-active account so "Switch" is useful.
 */
function paintDropdown() {
  const sel = $('account-select');
  const sorted = [...state.accounts].sort((a, b) => {
    const ax = a.accountUuid === state.activeUuid ? -1 : 0;
    const bx = b.accountUuid === state.activeUuid ? -1 : 0;
    return bx - ax; // active first
  });

  const previousValue = sel.value;
  sel.innerHTML = '';

  if (sorted.length === 0) {
    const opt = document.createElement('option');
    opt.textContent = i18n.t('noAccounts');
    opt.disabled = true;
    sel.appendChild(opt);
    $('btn-switch').disabled = true;
    return;
  }

  sorted.forEach((a) => {
    const opt = document.createElement('option');
    opt.value = a.name;
    const marker = a.accountUuid === state.activeUuid ? i18n.t('activeMarker') : '';
    opt.textContent = `${a.name}${marker ? ' ' + marker : ''} — ${a.emailAddress || '?'}`.trim();
    sel.appendChild(opt);
  });

  // Default selection: the first NON-active account (so the user can switch).
  const other = sorted.find((a) => a.accountUuid !== state.activeUuid);
  sel.value = (other && other.name) || sorted[0].name;
  // Preserve a user-chosen selection across re-renders when possible.
  if (previousValue && sorted.some((a) => a.name === previousValue)) sel.value = previousValue;
  updateSwitchButton();
}

function updateSwitchButton() {
  const sel = $('account-select');
  const chosen = state.accounts.find((a) => a.name === sel.value);
  const btn = $('btn-switch');
  if (!chosen || chosen.accountUuid === state.activeUuid) {
    btn.disabled = true;
    btn.textContent = i18n.t('alreadyActive');
  } else {
    btn.disabled = false;
    btn.textContent = i18n.t('switchBtnDefault');
  }
}

/**
 * Encerrar/takedown gate: close Claude, then verify nothing is still writing
 * to ~/.claude. Returns true if it is safe to proceed with a switch.
 */
async function ensureSafe() {
  $('status').textContent = i18n.t('ending');
  await window.api.takedown.run();
  const v = await window.api.takedown.verify();
  if (!v.safe) {
    $('status').textContent = i18n.t('statusReady');
    return false;
  }
  return true;
}

/**
 * Generic modal. `actions` = [{label, type('primary'|'secondary'), onClick(value)}].
 * If hasInput is true, shows a text field whose value is passed to onClick.
 */
function showModal(title, msgHtml, actions, hasInput, placeholder) {
  $('modal-title').textContent = title;
  const msgEl = $('modal-message');
  msgEl.innerHTML = msgHtml;
  const actionsEl = $('modal-actions');
  actionsEl.innerHTML = '';
  let inputVal = '';
  if (hasInput) {
    const inp = document.createElement('input');
    inp.placeholder = placeholder || '';
    inp.addEventListener('input', (e) => { inputVal = e.target.value; });
    msgEl.appendChild(inp);
    setTimeout(() => inp.focus(), 30);
  }
  actions.forEach((a) => {
    const b = document.createElement('button');
    b.className = a.type || 'secondary';
    b.textContent = a.label;
    b.addEventListener('click', () => { $('modal').classList.add('hidden'); a.onClick(inputVal); });
    actionsEl.appendChild(b);
  });
  $('modal').classList.remove('hidden');
}

function toast(msg) {
  const s = $('status');
  const prev = s.textContent;
  s.textContent = msg;
  setTimeout(() => { if (s.textContent === msg) s.textContent = prev; }, 4500);
}

// ── Wire up the UI ───────────────────────────────────────────────

$('btn-close').addEventListener('click', () => window.api.window.close());
$('account-select').addEventListener('change', updateSwitchButton);

// Help modal.
$('btn-help').addEventListener('click', () => {
  showModal(i18n.t('helpTitle'), i18n.t('helpBody'), [{ label: 'OK', type: 'primary', onClick: () => {} }]);
});

// Switch account.
$('btn-switch').addEventListener('click', () => {
  const chosen = state.accounts.find((a) => a.name === $('account-select').value);
  if (!chosen) return;
  showModal(
    i18n.t('switchTitle'),
    i18n.t('switchMsg', { name: chosen.name, email: chosen.emailAddress || '?' }),
    [
      { label: i18n.t('confirm'), type: 'primary', onClick: async () => {
        $('status').textContent = i18n.t('switching');
        if (!(await ensureSafe())) { toast(i18n.t('notSafeToast', { reasons: '' })); return; }
        const r = await window.api.accounts.switch(chosen.name);
        if (r.success) { toast(i18n.t('switchToast', { name: chosen.name })); await refresh(); }
        else { toast(i18n.t('errorToast', { msg: r.error })); }
        $('status').textContent = i18n.t('statusReady');
      }},
      { label: i18n.t('cancel'), onClick: () => {} },
    ]
  );
});

// Capture current account.
$('btn-capture').addEventListener('click', () => {
  showModal(
    i18n.t('captureTitle'),
    i18n.t('captureMsg'),
    [
      { label: i18n.t('captureBtn').replace('+ ', ''), type: 'primary', onClick: async (name) => {
        const n = (name || '').trim() || 'Account';
        $('status').textContent = i18n.t('capturing');
        const r = await window.api.accounts.capture(n);
        if (r.success) { toast(i18n.t('capturedToast', { name: n })); await refresh(); }
        else { toast(i18n.t('errorToast', { msg: r.error })); }
        $('status').textContent = i18n.t('statusReady');
      }},
      { label: i18n.t('cancel'), onClick: () => {} },
    ],
    true,
    i18n.t('capturePlaceholder')
  );
});

// End Claude manually.
$('btn-takedown').addEventListener('click', () => {
  showModal(
    i18n.t('endTitle'),
    i18n.t('endMsg'),
    [
      { label: i18n.t('endBtn'), type: 'primary', onClick: async () => {
        $('status').textContent = i18n.t('ending');
        const r = await window.api.takedown.run();
        const v = await window.api.takedown.verify();
        toast(v.safe
          ? i18n.t('endedToast', { n: (r.killed || []).length })
          : i18n.t('stillActiveToast', { reasons: (v.reasons || []).join('; ') }));
        $('status').textContent = i18n.t('statusReady');
      }},
      { label: i18n.t('cancel'), onClick: () => {} },
    ]
  );
});

// ── Boot ─────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  i18n.initLang();
  buildLangSelector();
  applyLanguage();
  refresh();
});
