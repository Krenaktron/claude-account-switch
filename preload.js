// preload.js — safe context bridge for the lite UI.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  accounts: {
    list: () => ipcRenderer.invoke('account:list'),
    capture: (name) => ipcRenderer.invoke('account:capture', name),
    switch: (name) => ipcRenderer.invoke('account:switch', name),
  },
  takedown: {
    run: () => ipcRenderer.invoke('takedown:run'),
    verify: () => ipcRenderer.invoke('takedown:verify'),
    detect: () => ipcRenderer.invoke('takedown:detect'),
  },
  window: { close: () => ipcRenderer.invoke('window:close') },
});
