const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('pad2ps', {
  isDesktop: true,
  platform: process.platform,
  startInBigPicture: process.argv.includes('--pad2ps-start-bigpicture'),
  setFullscreen: (enabled) => ipcRenderer.send('window:set-fullscreen', Boolean(enabled)),
  quit: () => ipcRenderer.send('app:quit'),
});
