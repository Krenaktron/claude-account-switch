// main.js — Electron main process for Claude Account Switch (lite).
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const accountStore = require('./src/modules/account-store');
const { takedown, verifyClaudeQuiet, detectClaude } = require('./src/modules/takedown');
const log = require('./src/modules/logger');

let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 460,
    height: 320,
    resizable: false,
    maximizable: false,
    backgroundColor: '#0d0d0d',
    titleBarStyle: 'hidden',
    titleBarOverlay: { color: '#0d0d0d', symbolColor: '#9a9a9a', height: 32 },
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'));
  if (process.argv.includes('--dev')) mainWindow.webContents.openDevTools({ mode: 'detach' });
  mainWindow.on('closed', () => { mainWindow = null; });
}

ipcMain.handle('window:close', () => { if (mainWindow) mainWindow.close(); });

ipcMain.handle('account:list', async () => {
  try {
    const [accounts, current] = await Promise.all([accountStore.listAccounts(), accountStore.getCurrentIdentity()]);
    return { accounts, activeUuid: current.accountUuid, activeEmail: current.emailAddress };
  } catch (e) { return { accounts: [], activeUuid: null, error: e.message }; }
});
ipcMain.handle('account:capture', async (_e, name) => {
  try { const d = await accountStore.captureCurrentAccount(name); return { success: true, account: { name: d.name, emailAddress: d.emailAddress, accountUuid: d.accountUuid } }; }
  catch (e) { return { success: false, error: e.message }; }
});
ipcMain.handle('account:switch', async (_e, name) => {
  try { return await accountStore.switchAccount(name); }
  catch (e) { return { success: false, error: e.message }; }
});

ipcMain.handle('takedown:run', async () => { try { return await takedown(); } catch (e) { return { error: e.message }; } });
ipcMain.handle('takedown:verify', async () => { try { return await verifyClaudeQuiet(); } catch (e) { return { safe: false, reasons: ['Erro: ' + e.message] }; } });
ipcMain.handle('takedown:detect', async () => { try { return await detectClaude(); } catch (e) { return { cli: [], desktop: [], services: [], error: e.message }; } });

app.whenReady().then(() => { log.start('app', { version: '1.0.0', flavor: 'lite' }); createWindow(); });
app.on('window-all-closed', () => app.quit());
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
