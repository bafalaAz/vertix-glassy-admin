// Secure Electron Preload Bridge
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('vertixDesktop', {
  platform: process.platform,
  onNavigate: (handler) => {
    ipcRenderer.on('vertix:navigate', (_event, view) => handler(view));
  },
});
