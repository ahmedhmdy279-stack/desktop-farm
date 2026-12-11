const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('farm', {
  config: ipcRenderer.sendSync('config'),
  setInteractive: (v) => ipcRenderer.send('mouse', v),
  setLevel: (l) => ipcRenderer.send('level', l),
  notify: (title, body) => ipcRenderer.send('notify', title, body),
  hide: () => ipcRenderer.send('hide'),
  quit: () => ipcRenderer.send('quit'),
});
