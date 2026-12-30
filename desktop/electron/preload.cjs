const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('pad2ps', {
  isDesktop: true,
  platform: process.platform,
  startInBigPicture: process.argv.includes('--pad2ps-start-bigpicture'),
  setFullscreen: (enabled) => ipcRenderer.send('window:set-fullscreen', Boolean(enabled)),
  quit: () => ipcRenderer.send('app:quit'),
  openExternal: (url) => ipcRenderer.invoke('app:open-external', url),
  scanLibrary: (folders) => ipcRenderer.invoke('library:scan', { folders }),
  searchCovers: (query, consoleSystem) => ipcRenderer.invoke('covers:search', { query, consoleSystem }),
  searchMetadata: (query, priority, language) =>
    ipcRenderer.invoke('metadata:search', { query, priority, language }),
  chooseFolder: () => ipcRenderer.invoke('dialog:choose-folder'),
  chooseImage: () => ipcRenderer.invoke('dialog:choose-image'),
  launchGame: (spec) => ipcRenderer.invoke('games:launch', spec),
  stopGame: (gameId) => ipcRenderer.invoke('games:stop', gameId),
  onGameExit: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on('game:exited', listener);
    return () => ipcRenderer.removeListener('game:exited', listener);
  },
});
