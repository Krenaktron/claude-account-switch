// src/i18n.js
// Internationalization for the Claude Account Switch UI.
//
// How it works:
//   - LANGUAGES lists every supported language (code -> native label).
//   - TRANSLATIONS[code] maps a string KEY to its localized value.
//   - t(key, vars) returns the localized string, interpolating {placeholders}.
//   - The chosen language is persisted in localStorage under "css-lang" and
//     defaults to English. Arabic flips the document to RTL.
//
// To add a language: add it to LANGUAGES, provide a TRANSLATIONS entry with the
// same keys, and (if RTL) extend the dir() logic in app.js.

const LANGUAGES = {
  'en':    'English',
  'es':    'Español',
  'pt-BR': 'Português (Brasil)',
  'fr':    'Français',
  'de':    'Deutsch',
  'ru':    'Русский',
  'zh-CN': '中文 (简体)',
  'ja':    '日本語',
  'ar':    'العربية',
};

// Every key used in the UI. Missing keys fall back to English.
const TRANSLATIONS = {
  'en': {
    appTitle: 'Claude Account Switch',
    activeAccount: 'Active account',
    noAccounts: 'No account yet — run /login in Claude Code, then click “+ Capture current account”.',
    captureBtn: '+ Capture current account',
    switchBtnDefault: 'Switch to the selected account',
    alreadyActive: 'Selected account is already active',
    endClaude: 'End Claude',
    statusReady: '✅ Ready',
    langLabel: 'Language',
    helpBtn: '?',
    helpTitle: 'How it works',
    helpBody: '<b>1.</b> In Claude Code (e.g. the VS Code extension), run <code>/login</code> with an account, then click <b>+ Capture current account</b>. Repeat for each account.<br><br><b>2.</b> To change which account pays, pick it in the dropdown and click <b>Switch</b>. Your projects and history are <b>not</b> touched — only the credential is swapped.<br><br><b>3.</b> Reopen Claude Code after a switch so it loads the new account.<br><br><b>Safety:</b> Claude is closed before any switch, the active token is refreshed on the way out, and everything is logged to <code>~/.claude-smooth-switch/logs/activity.jsonl</code>.',
    switchTitle: 'Switch account',
    switchMsg: 'Activate <strong>{name}</strong> ({email})?<br><br>Your history and projects <strong>do not change</strong> — only which account is billed. Claude Code will be closed; reopen it afterwards.',
    confirm: 'Switch',
    cancel: 'Cancel',
    captureTitle: 'Capture account',
    captureMsg: 'Captures the account currently <strong>logged into Claude Code</strong>. Give it a name:',
    capturePlaceholder: 'Name (e.g. Chris, Work)',
    switchToast: '✅ Account activated: {name}',
    capturedToast: '✅ Captured: {name}',
    endTitle: 'End Claude',
    endMsg: 'Safely ends all Claude processes (CLI, Desktop, service).',
    endBtn: 'End',
    endedToast: '✅ Claude ended ({n} processes)',
    stillActiveToast: '⚠ Still active: {reasons}',
    notSafeToast: 'Not safe to switch: {reasons}',
    errorToast: 'Error: {msg}',
    switching: 'Switching…',
    ending: 'Ending Claude…',
    capturing: 'Capturing…',
    activeMarker: '(active)',
  },
  'es': {
    appTitle: 'Cambio de cuenta Claude',
    activeAccount: 'Cuenta activa',
    noAccounts: 'Aún no hay cuenta — ejecuta /login en Claude Code y luego haz clic en “+ Capturar cuenta actual”.',
    captureBtn: '+ Capturar cuenta actual',
    switchBtnDefault: 'Cambiar a la cuenta seleccionada',
    alreadyActive: 'La cuenta seleccionada ya está activa',
    endClaude: 'Cerrar Claude',
    statusReady: '✅ Listo',
    langLabel: 'Idioma',
    helpBtn: '?',
    helpTitle: 'Cómo funciona',
    helpBody: '<b>1.</b> En Claude Code (p. ej. la extensión de VS Code), ejecuta <code>/login</code> con una cuenta y haz clic en <b>+ Capturar cuenta actual</b>. Repite con cada cuenta.<br><br><b>2.</b> Para cambiar qué cuenta paga, elíjela en el menú y haz clic en <b>Cambiar</b>. Tus proyectos e historial <b>no cambian</b>; solo se intercambia la credencial.<br><br><b>3.</b> Reabre Claude Code tras cambiar para que cargue la nueva cuenta.<br><br><b>Seguridad:</b> Claude se cierra antes de cada cambio, el token activo se renueva al salir y todo queda en <code>~/.claude-smooth-switch/logs/activity.jsonl</code>.',
    switchTitle: 'Cambiar cuenta',
    switchMsg: '¿Activar <strong>{name}</strong> ({email})?<br><br>Tu historial y proyectos <strong>no cambian</strong>; solo qué cuenta se factura. Claude Code se cerrará; reábrela después.',
    confirm: 'Cambiar',
    cancel: 'Cancelar',
    captureTitle: 'Capturar cuenta',
    captureMsg: 'Captura la cuenta <strong>actualmente iniciada en Claude Code</strong>. Dale un nombre:',
    capturePlaceholder: 'Nombre (p. ej. Chris, Trabajo)',
    switchToast: '✅ Cuenta activada: {name}',
    capturedToast: '✅ Capturada: {name}',
    endTitle: 'Cerrar Claude',
    endMsg: 'Cierra con seguridad todos los procesos de Claude (CLI, Desktop, servicio).',
    endBtn: 'Cerrar',
    endedToast: '✅ Claude cerrado ({n} procesos)',
    stillActiveToast: '⚠ Aún activo: {reasons}',
    notSafeToast: 'No es seguro cambiar: {reasons}',
    errorToast: 'Error: {msg}',
    switching: 'Cambiando…',
    ending: 'Cerrando Claude…',
    capturing: 'Capturando…',
    activeMarker: '(activa)',
  },
  'pt-BR': {
    appTitle: 'Troca de conta Claude',
    activeAccount: 'Conta ativa',
    noAccounts: 'Nenhuma conta ainda — faça /login no Claude Code e clique em “+ Capturar conta atual”.',
    captureBtn: '+ Capturar conta atual',
    switchBtnDefault: 'Trocar para a conta selecionada',
    alreadyActive: 'A conta selecionada já está ativa',
    endClaude: 'Encerrar Claude',
    statusReady: '✅ Pronto',
    langLabel: 'Idioma',
    helpBtn: '?',
    helpTitle: 'Como funciona',
    helpBody: '<b>1.</b> No Claude Code (ex.: extensão do VS Code), rode <code>/login</code> com uma conta e clique em <b>+ Capturar conta atual</b>. Repita para cada conta.<br><br><b>2.</b> Para mudar quem paga, escolha no menu e clique em <b>Trocar</b>. Seus projetos e histórico <b>não mudam</b>; só a credencial é trocada.<br><br><b>3.</b> Reabra o Claude Code após trocar para carregar a nova conta.<br><br><b>Segurança:</b> o Claude é fechado antes de cada troca, o token ativo é renovado na saída e tudo é registrado em <code>~/.claude-smooth-switch/logs/activity.jsonl</code>.',
    switchTitle: 'Trocar conta',
    switchMsg: 'Ativar <strong>{name}</strong> ({email})?<br><br>Seu histórico e projetos <strong>não mudam</strong>; só qual conta é cobrada. O Claude Code será encerrado; reabra depois.',
    confirm: 'Trocar',
    cancel: 'Cancelar',
    captureTitle: 'Capturar conta',
    captureMsg: 'Captura a conta <strong>logada no Claude Code agora</strong>. Dê um nome:',
    capturePlaceholder: 'Nome (ex.: Chris, Trabalho)',
    switchToast: '✅ Conta ativada: {name}',
    capturedToast: '✅ Capturada: {name}',
    endTitle: 'Encerrar Claude',
    endMsg: 'Encerra com segurança todos os processos do Claude (CLI, Desktop, serviço).',
    endBtn: 'Encerrar',
    endedToast: '✅ Claude encerrado ({n} processos)',
    stillActiveToast: '⚠ Ainda ativo: {reasons}',
    notSafeToast: 'Não é seguro trocar: {reasons}',
    errorToast: 'Erro: {msg}',
    switching: 'Trocando…',
    ending: 'Encerrando Claude…',
    capturing: 'Capturando…',
    activeMarker: '(ativa)',
  },
  'fr': {
    appTitle: 'Changement de compte Claude',
    activeAccount: 'Compte actif',
    noAccounts: 'Aucun compte — lancez /login dans Claude Code, puis cliquez sur « + Capturer le compte actuel ».',
    captureBtn: '+ Capturer le compte actuel',
    switchBtnDefault: 'Basculer vers le compte sélectionné',
    alreadyActive: 'Le compte sélectionné est déjà actif',
    endClaude: 'Arrêter Claude',
    statusReady: '✅ Prêt',
    langLabel: 'Langue',
    helpBtn: '?',
    helpTitle: 'Comment ça marche',
    helpBody: '<b>1.</b> Dans Claude Code (ex. l’extension VS Code), lancez <code>/login</code> avec un compte puis cliquez sur <b>+ Capturer le compte actuel</b>. Répétez pour chaque compte.<br><br><b>2.</b> Pour changer le compte facturé, choisissez-le dans le menu et cliquez sur <b>Basculer</b>. Vos projets et l’historique <b>ne changent pas</b> ; seul le jeton est permuté.<br><br><b>3.</b> Rouvrez Claude Code après le changement pour charger le nouveau compte.<br><br><b>Sécurité :</b> Claude est fermé avant chaque permutation, le jeton actif est rafraîchi en sortie, tout est journalisé dans <code>~/.claude-smooth-switch/logs/activity.jsonl</code>.',
    switchTitle: 'Basculer le compte',
    switchMsg: 'Activer <strong>{name}</strong> ({email}) ?<br><br>Votre historique et vos projets <strong>ne changent pas</strong> ; seul le compte facturé change. Claude Code sera fermé ; rouvrez-le ensuite.',
    confirm: 'Basculer',
    cancel: 'Annuler',
    captureTitle: 'Capturer le compte',
    captureMsg: 'Capture le compte <strong>actuellement connecté à Claude Code</strong>. Donnez-lui un nom :',
    capturePlaceholder: 'Nom (ex. Chris, Travail)',
    switchToast: '✅ Compte activé : {name}',
    capturedToast: '✅ Capturé : {name}',
    endTitle: 'Arrêter Claude',
    endMsg: 'Arrête proprement tous les processus Claude (CLI, Desktop, service).',
    endBtn: 'Arrêter',
    endedToast: '✅ Claude arrêté ({n} processus)',
    stillActiveToast: '⚠ Encore actif : {reasons}',
    notSafeToast: 'Pas sûr de basculer : {reasons}',
    errorToast: 'Erreur : {msg}',
    switching: 'Bascullement…',
    ending: 'Arrêt de Claude…',
    capturing: 'Capture…',
    activeMarker: '(actif)',
  },
  'de': {
    appTitle: 'Claude-Kontenwechsel',
    activeAccount: 'Aktives Konto',
    noAccounts: 'Kein Konto — führe /login in Claude Code aus und klicke dann auf „+ Aktuelles Konto erfassen“.',
    captureBtn: '+ Aktuelles Konto erfassen',
    switchBtnDefault: 'Zum ausgewählten Konto wechseln',
    alreadyActive: 'Das ausgewählte Konto ist bereits aktiv',
    endClaude: 'Claude beenden',
    statusReady: '✅ Bereit',
    langLabel: 'Sprache',
    helpBtn: '?',
    helpTitle: 'So funktioniert’s',
    helpBody: '<b>1.</b> Führe in Claude Code (z. B. der VS-Code-Erweiterung) <code>/login</code> mit einem Konto aus und klicke auf <b>+ Aktuelles Konto erfassen</b>. Wiederhole das für jedes Konto.<br><br><b>2.</b> Um das abgerechnete Konto zu wechseln, wähle es im Menü und klicke auf <b>Wechseln</b>. Deine Projekte und Verläufe <b>ändern sich nicht</b>; nur der Token wird getauscht.<br><br><b>3.</b> Öffne Claude Code nach dem Wechsel neu, damit das neue Konto geladen wird.<br><br><b>Sicherheit:</b> Claude wird vor jedem Wechsel geschlossen, der aktive Token wird beim Verlassen aktualisiert, alles wird in <code>~/.claude-smooth-switch/logs/activity.jsonl</code> protokolliert.',
    switchTitle: 'Konto wechseln',
    switchMsg: '<strong>{name}</strong> ({email}) aktivieren?<br><br>Dein Verlauf und deine Projekte <strong>ändern sich nicht</strong>; nur das abgerechnete Konto wechselt. Claude Code wird geschlossen; danach erneut öffnen.',
    confirm: 'Wechseln',
    cancel: 'Abbrechen',
    captureTitle: 'Konto erfassen',
    captureMsg: 'Erfasst das <strong>aktuell in Claude Code angemeldete</strong> Konto. Gib ihm einen Namen:',
    capturePlaceholder: 'Name (z. B. Chris, Arbeit)',
    switchToast: '✅ Konto aktiviert: {name}',
    capturedToast: '✅ Erfasst: {name}',
    endTitle: 'Claude beenden',
    endMsg: 'Beendet sicher alle Claude-Prozesse (CLI, Desktop, Dienst).',
    endBtn: 'Beenden',
    endedToast: '✅ Claude beendet ({n} Prozesse)',
    stillActiveToast: '⚠ Noch aktiv: {reasons}',
    notSafeToast: 'Wechseln nicht sicher: {reasons}',
    errorToast: 'Fehler: {msg}',
    switching: 'Wechseln…',
    ending: 'Claude wird beendet…',
    capturing: 'Erfassen…',
    activeMarker: '(aktiv)',
  },
  'ru': {
    appTitle: 'Смена аккаунта Claude',
    activeAccount: 'Активный аккаунт',
    noAccounts: 'Нет аккаунта — выполните /login в Claude Code и нажмите «+ Захватить текущий аккаунт».',
    captureBtn: '+ Захватить текущий аккаунт',
    switchBtnDefault: 'Переключиться на выбранный аккаунт',
    alreadyActive: 'Выбранный аккаунт уже активен',
    endClaude: 'Завершить Claude',
    statusReady: '✅ Готово',
    langLabel: 'Язык',
    helpBtn: '?',
    helpTitle: 'Как это работает',
    helpBody: '<b>1.</b> В Claude Code (например, расширение VS Code) выполните <code>/login</code> с аккаунтом и нажмите <b>+ Захватить текущий аккаунт</b>. Повторите для каждого аккаунта.<br><br><b>2.</b> Чтобы сменить оплачиваемый аккаунт, выберите его в меню и нажмите <b>Переключить</b>. Ваши проекты и история <b>не меняются</b>; меняется только учётные данные.<br><br><b>3.</b> После переключения снова откройте Claude Code, чтобы загрузился новый аккаунт.<br><br><b>Безопасность:</b> Claude закрывается перед каждым переключением, активный токен обновляется при выходе, всё пишется в <code>~/.claude-smooth-switch/logs/activity.jsonl</code>.',
    switchTitle: 'Сменить аккаунт',
    switchMsg: 'Активировать <strong>{name}</strong> ({email})?<br><br>Ваша история и проекты <strong>не меняются</strong>; меняется только оплачиваемый аккаунт. Claude Code будет закрыт; откройте его снова после.',
    confirm: 'Переключить',
    cancel: 'Отмена',
    captureTitle: 'Захватить аккаунт',
    captureMsg: 'Захватывает аккаунт, <strong>сейчас вошедший в Claude Code</strong>. Дайте имя:',
    capturePlaceholder: 'Имя (напр. Chris, Работа)',
    switchToast: '✅ Аккаунт активирован: {name}',
    capturedToast: '✅ Захвачен: {name}',
    endTitle: 'Завершить Claude',
    endMsg: 'Безопасно завершает все процессы Claude (CLI, Desktop, служба).',
    endBtn: 'Завершить',
    endedToast: '✅ Claude завершён ({n} процессов)',
    stillActiveToast: '⚠ Ещё активен: {reasons}',
    notSafeToast: 'Небезопасно переключать: {reasons}',
    errorToast: 'Ошибка: {msg}',
    switching: 'Переключение…',
    ending: 'Завершение Claude…',
    capturing: 'Захват…',
    activeMarker: '(активен)',
  },
  'zh-CN': {
    appTitle: 'Claude 账户切换',
    activeAccount: '当前账户',
    noAccounts: '还没有账户 — 在 Claude Code 中运行 /login，然后点击“+ 捕获当前账户”。',
    captureBtn: '+ 捕获当前账户',
    switchBtnDefault: '切换到所选账户',
    alreadyActive: '所选账户已经是当前账户',
    endClaude: '结束 Claude',
    statusReady: '✅ 就绪',
    langLabel: '语言',
    helpBtn: '?',
    helpTitle: '工作原理',
    helpBody: '<b>1.</b> 在 Claude Code（如 VS Code 扩展）中用某个账户运行 <code>/login</code>，然后点击 <b>+ 捕获当前账户</b>。对每个账户重复一次。<br><br><b>2.</b> 要更改计费账户，在下拉菜单中选择它并点击 <b>切换</b>。你的项目和历史<b>不会改变</b>，仅交换凭据。<br><br><b>3.</b> 切换后重新打开 Claude Code 以加载新账户。<br><br><b>安全：</b>每次切换前都会关闭 Claude，活跃令牌在退出时会刷新，一切都会记录到 <code>~/.claude-smooth-switch/logs/activity.jsonl</code>。',
    switchTitle: '切换账户',
    switchMsg: '激活 <strong>{name}</strong>（{email}）？<br><br>你的历史和项目<strong>不会改变</strong>；仅更改计费账户。Claude Code 将被关闭；之后请重新打开。',
    confirm: '切换',
    cancel: '取消',
    captureTitle: '捕获账户',
    captureMsg: '捕获<b>当前登录到 Claude Code 的账户</b>。给它命名：',
    capturePlaceholder: '名称（例如 Chris、工作）',
    switchToast: '✅ 已激活账户：{name}',
    capturedToast: '✅ 已捕获：{name}',
    endTitle: '结束 Claude',
    endMsg: '安全结束所有 Claude 进程（CLI、桌面、服务）。',
    endBtn: '结束',
    endedToast: '✅ Claude 已结束（{n} 个进程）',
    stillActiveToast: '⚠ 仍活跃：{reasons}',
    notSafeToast: '切换不安全：{reasons}',
    errorToast: '错误：{msg}',
    switching: '切换中…',
    ending: '正在结束 Claude…',
    capturing: '捕获中…',
    activeMarker: '（活跃）',
  },
  'ja': {
    appTitle: 'Claude アカウント切替',
    activeAccount: 'アクティブなアカウント',
    noAccounts: 'アカウントがありません — Claude Code で /login を実行し、「+ 現在のアカウントを取得」をクリックしてください。',
    captureBtn: '+ 現在のアカウントを取得',
    switchBtnDefault: '選択したアカウントに切替',
    alreadyActive: '選択したアカウントは既にアクティブです',
    endClaude: 'Claude を終了',
    statusReady: '✅ 準備完了',
    langLabel: '言語',
    helpBtn: '?',
    helpTitle: '使い方',
    helpBody: '<b>1.</b> Claude Code（例：VS Code 拡張機能）でアカウントを使って <code>/login</code> を実行し、<b>+ 現在のアカウントを取得</b> をクリックします。各アカウントで繰り返します。<br><br><b>2.</b> 課金されるアカウントを変更するには、メニューで選択して <b>切替</b> をクリックします。プロジェクトと履歴は<b>変更されません</b>。資格情報のみが入れ替わります。<br><br><b>3.</b> 切替後に Claude Code を再度開き、新しいアカウントを読み込みます。<br><br><b>安全性：</b>切替前に Claude を終了し、アクティブなトークンは退出時に更新され、すべて <code>~/.claude-smooth-switch/logs/activity.jsonl</code> に記録されます。',
    switchTitle: 'アカウント切替',
    switchMsg: '<strong>{name}</strong>（{email}）を有効化しますか？<br><br>履歴とプロジェクトは<b>変更されません</b>。課金されるアカウントのみが変わります。Claude Code は終了されます。後で再度開いてください。',
    confirm: '切替',
    cancel: 'キャンセル',
    captureTitle: 'アカウントを取得',
    captureMsg: '現在 Claude Code に<b>ログインしているアカウント</b>を取得します。名前を付けてください：',
    capturePlaceholder: '名前（例：Chris、仕事）',
    switchToast: '✅ アカウントを有効化：{name}',
    capturedToast: '✅ 取得済み：{name}',
    endTitle: 'Claude を終了',
    endMsg: 'すべての Claude プロセス（CLI、デスクトップ、サービス）を安全に終了します。',
    endBtn: '終了',
    endedToast: '✅ Claude を終了しました（{n} プロセス）',
    stillActiveToast: '⚠ まだアクティブ：{reasons}',
    notSafeToast: '切替は安全ではありません：{reasons}',
    errorToast: 'エラー：{msg}',
    switching: '切替中…',
    ending: 'Claude を終了中…',
    capturing: '取得中…',
    activeMarker: '（アクティブ）',
  },
  'ar': {
    appTitle: 'تبديل حساب Claude',
    activeAccount: 'الحساب النشط',
    noAccounts: 'لا يوجد حساب بعد — شغّل /login في Claude Code ثم اضغط على «+ التقاط الحساب الحالي».',
    captureBtn: '+ التقاط الحساب الحالي',
    switchBtnDefault: 'التبديل إلى الحساب المحدد',
    alreadyActive: 'الحساب المحدد نشط بالفعل',
    endClaude: 'إغلاق Claude',
    statusReady: '✅ جاهز',
    langLabel: 'اللغة',
    helpBtn: '؟',
    helpTitle: 'كيف يعمل',
    helpBody: '<b>1.</b> في Claude Code (مثل إضافة VS Code) شغّل <code>/login</code> بحساب ثم اضغط <b>+ التقاط الحساب الحالي</b>. كرّر لكل حساب.<br><br><b>2.</b> لتغيير الحساب المُحاسَب، اختره من القائمة واضغط <b>تبديل</b>. مشاريعك وسجلك <b>لا تتغير</b>؛ يُبدَّل رمز الدخول فقط.<br><br><b>3.</b> أعد فتح Claude Code بعد التبديل لتحميل الحساب الجديد.<br><br><b>الأمان:</b> يُغلق Claude قبل كل تبديل، ويُحدَّث الرمز النشط عند الخروج، ويُسجَّل كل شيء في <code>~/.claude-smooth-switch/logs/activity.jsonl</code>.',
    switchTitle: 'تبديل الحساب',
    switchMsg: 'تفعيل <strong>{name}</strong> ({email})؟<br><br>سجلك ومشاريعك <strong>لا تتغير</strong>؛ فقط الحساب المحاسَب يتغير. سيُغلق Claude Code؛ أعد فتحه بعد ذلك.',
    confirm: 'تبديل',
    cancel: 'إلغاء',
    captureTitle: 'التقاط الحساب',
    captureMsg: 'يلتقط الحساب <strong>المسجَّل دخوله حاليًا في Claude Code</strong>. أعطِه اسمًا:',
    capturePlaceholder: 'الاسم (مثل: Chris، عمل)',
    switchToast: '✅ تم تفعيل الحساب: {name}',
    capturedToast: '✅ تم الالتقاط: {name}',
    endTitle: 'إغلاق Claude',
    endMsg: 'يُغلق بأمان جميع عمليات Claude (CLI، سطح المكتب، الخدمة).',
    endBtn: 'إغلاق',
    endedToast: '✅ تم إغلاق Claude ({n} عملية)',
    stillActiveToast: '⚠ لا يزال نشطًا: {reasons}',
    notSafeToast: 'غير آمن للتبديل: {reasons}',
    errorToast: 'خطأ: {msg}',
    switching: 'جارٍ التبديل…',
    ending: 'جارٍ إغلاق Claude…',
    capturing: 'جارٍ الالتقاط…',
    activeMarker: '(نشط)',
  },
};

const DEFAULT_LANG = 'en';
const STORAGE_KEY = 'css-lang';

function detectLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && TRANSLATIONS[saved]) return saved;
  } catch { /* localStorage unavailable */ }
  // Browser language hint.
  const nav = (navigator.language || DEFAULT_LANG).toLowerCase();
  if (TRANSLATIONS[nav]) return nav;
  const base = nav.split('-')[0];
  const match = Object.keys(TRANSLATIONS).find((k) => k.toLowerCase().startsWith(base));
  return match || DEFAULT_LANG;
}

let currentLang = DEFAULT_LANG;

/** Initialize the language (call once on load). Returns the chosen code. */
function initLang() {
  currentLang = detectLang();
  return currentLang;
}

/** Get/set the current language code. */
function getLang() { return currentLang; }
function setLang(code) {
  if (!TRANSLATIONS[code]) return false;
  currentLang = code;
  try { localStorage.setItem(STORAGE_KEY, code); } catch { /* ignore */ }
  return true;
}

/**
 * Translate a key, interpolating {placeholders} from `vars`.
 * Falls back to English, then to the key itself.
 */
function t(key, vars) {
  const dict = TRANSLATIONS[currentLang] || TRANSLATIONS[DEFAULT_LANG];
  let str = dict[key];
  if (str === undefined) str = TRANSLATIONS[DEFAULT_LANG][key];
  if (str === undefined) return key;
  if (vars) {
    for (const k of Object.keys(vars)) {
      str = str.split('{' + k + '}').join(String(vars[k]));
    }
  }
  return str;
}

/** RTL languages need document.dir = 'rtl'. */
function isRtl(code) { return code === 'ar'; }

// Expose as a global (loaded as a classic <script>, not an ES module).
window.i18n = { LANGUAGES, TRANSLATIONS, initLang, getLang, setLang, t, isRtl };
