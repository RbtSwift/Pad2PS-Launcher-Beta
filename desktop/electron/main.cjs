const { app, BrowserWindow, ipcMain, shell, dialog } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { spawn } = require('node:child_process');
const library = require('./library.cjs');

let packagedKeys = {};
try {
  packagedKeys = require('./steamgriddb-secret.cjs');
} catch {
  // Chave opcional da SteamGridDB. Também pode vir de STEAMGRIDDB_API_KEY.
}
const STEAMGRIDDB_API_KEY = process.env.STEAMGRIDDB_API_KEY || packagedKeys.STEAMGRIDDB_API_KEY || '';

const START_IN_BIG_PICTURE = process.argv.includes('--big-screen');
const runningGames = new Map();
let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 640,
    backgroundColor: '#0B0B0F',
    autoHideMenuBar: true,
    title: 'Pad2PS Launcher Beta',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      additionalArguments: START_IN_BIG_PICTURE ? ['--pad2ps-start-bigpicture'] : [],
    },
  });

  mainWindow.setMenuBarVisibility(false);

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url);
    return { action: 'deny' };
  });

  const devUrl = process.env.VITE_DEV_SERVER_URL;
  if (devUrl) {
    mainWindow.loadURL(devUrl);
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

ipcMain.on('window:set-fullscreen', (_event, enabled) => {
  if (!mainWindow) return;
  mainWindow.setFullScreen(Boolean(enabled));
});

ipcMain.on('app:quit', () => {
  app.quit();
});

ipcMain.handle('app:open-external', async (_event, rawUrl) => {
  const url = typeof rawUrl === 'string' ? rawUrl.trim() : '';
  if (!/^https?:\/\//i.test(url)) return { ok: false };
  try {
    await shell.openExternal(url);
    return { ok: true };
  } catch {
    return { ok: false };
  }
});

// ---------------------------------------------------------------------------
// Biblioteca: scanner, pastas, imagens e capas
// ---------------------------------------------------------------------------

ipcMain.handle('library:scan', (_event, payload) => {
  const folders = Array.isArray(payload?.folders)
    ? payload.folders.filter((item) => typeof item === 'string').slice(0, 100)
    : [];
  try {
    return library.scanAll({ manualFolders: folders });
  } catch (error) {
    return { games: [], errors: [error?.message || 'Falha ao escanear a biblioteca.'] };
  }
});

ipcMain.handle('covers:search', async (_event, payload) => {
  const query = typeof payload?.query === 'string' ? payload.query : '';
  const consoleSystem = typeof payload?.consoleSystem === 'string' ? payload.consoleSystem : '';
  if (!query.trim()) return { results: [], missingKey: !STEAMGRIDDB_API_KEY, errors: [] };
  try {
    return await library.searchCovers({
      query,
      consoleSystem,
      apiKey: STEAMGRIDDB_API_KEY,
      fetchImpl: fetch,
    });
  } catch (error) {
    return { results: [], missingKey: !STEAMGRIDDB_API_KEY, errors: [error?.message || 'Falha ao buscar capas.'] };
  }
});

ipcMain.handle('metadata:search', async (_event, payload) => {
  const query = typeof payload?.query === 'string' ? payload.query : '';
  const priority = Array.isArray(payload?.priority)
    ? payload.priority.filter((item) => item === 'steam' || item === 'steamgriddb').slice(0, 2)
    : [];
  const language = payload?.language === 'pt-BR' ? 'pt-BR' : 'en-US';
  if (!query.trim()) return { results: [], missingKey: !STEAMGRIDDB_API_KEY, errors: [] };
  try {
    return await library.searchMetadata({
      query,
      priority,
      apiKey: STEAMGRIDDB_API_KEY,
      language,
      fetchImpl: fetch,
    });
  } catch (error) {
    return {
      results: [],
      missingKey: !STEAMGRIDDB_API_KEY,
      errors: [error?.message || 'Falha ao buscar metadata.'],
    };
  }
});

ipcMain.handle('dialog:choose-folder', async () => {
  if (!mainWindow) return { path: '' };
  try {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: 'Escolher pasta de jogos',
      properties: ['openDirectory', 'createDirectory'],
    });
    return { path: result.canceled ? '' : result.filePaths[0] || '' };
  } catch {
    return { path: '' };
  }
});

ipcMain.handle('dialog:choose-image', async () => {
  if (!mainWindow) return { dataUrl: '' };
  try {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: 'Escolher capa do jogo',
      properties: ['openFile'],
      filters: [{ name: 'Imagens', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif'] }],
    });
    if (result.canceled || !result.filePaths[0]) return { dataUrl: '' };
    const file = result.filePaths[0];
    const stat = fs.statSync(file);
    if (stat.size > 4 * 1024 * 1024) {
      return { dataUrl: '', error: 'Imagem muito grande. Use um arquivo de até 4 MB.' };
    }
    const ext = path.extname(file).toLowerCase();
    const mime =
      ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : ext === '.gif' ? 'image/gif' : 'image/jpeg';
    const dataUrl = `data:${mime};base64,${fs.readFileSync(file).toString('base64')}`;
    return { dataUrl };
  } catch (error) {
    return { dataUrl: '', error: error?.message || 'Não foi possível ler a imagem.' };
  }
});

// ---------------------------------------------------------------------------
// Lançamento de jogos e sessão
// ---------------------------------------------------------------------------

function sanitizeLaunchSpec(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const text = (value, max = 4096) => (typeof value === 'string' ? value.slice(0, max) : '');
  const gameId = text(raw.gameId, 200).trim();
  if (!gameId) return null;
  return {
    gameId,
    title: text(raw.title, 300),
    command: text(raw.command),
    args: Array.isArray(raw.args)
      ? raw.args.filter((item) => typeof item === 'string').slice(0, 100).map((item) => item.slice(0, 2048))
      : [],
    workingDir: text(raw.workingDir),
    launchUrl: text(raw.launchUrl),
    source: text(raw.source, 30),
  };
}

function openUrlFallback(url) {
  return library.resolveLaunch({ command: '', args: [], launchUrl: url }, process.platform);
}

ipcMain.handle('games:launch', async (event, rawSpec) => {
  const spec = sanitizeLaunchSpec(rawSpec);
  if (!spec) return { ok: false, error: 'Dados do jogo inválidos.' };
  if (runningGames.has(spec.gameId)) {
    return { ok: false, error: 'Este jogo já está em execução.' };
  }
  const descriptor = library.resolveLaunch(spec, process.platform);
  if (!descriptor) return { ok: false, error: 'Este jogo não tem comando nem URL de lançamento.' };

  const sender = event.sender;

  function launchDescriptor(desc, allowFallback) {
    return new Promise((resolve) => {
      const startedAt = Date.now();
      let settled = false;
      let child = null;
      const finish = (result) => {
        if (settled) return;
        settled = true;
        resolve(result);
      };

      try {
        child = spawn(desc.command, desc.args || [], {
          cwd: desc.cwd || undefined,
          stdio: 'ignore',
          shell: desc.shell === true,
          env: process.env,
        });
      } catch (error) {
        finish({ ok: false, error: error?.message || 'Não foi possível iniciar o jogo.' });
        return;
      }

      if (desc.tracked && child) runningGames.set(spec.gameId, child);

      child.once('spawn', () => {
        finish({ ok: true, tracked: Boolean(desc.tracked) });
        if (desc.tracked) {
          child.once('exit', (code) => {
            runningGames.delete(spec.gameId);
            if (!sender.isDestroyed()) {
              sender.send('game:exited', {
                gameId: spec.gameId,
                tracked: true,
                durationSeconds: Math.max(0, Math.round((Date.now() - startedAt) / 1000)),
                code,
                title: spec.title,
              });
            }
          });
        }
      });

      child.once('error', (error) => {
        runningGames.delete(spec.gameId);
        if (settled) return;
        if (allowFallback && spec.launchUrl && desc.kind !== 'url') {
          const fallback = openUrlFallback(spec.launchUrl);
          if (fallback) {
            launchDescriptor(fallback, false).then(finish);
            return;
          }
        }
        const missing = error && error.code === 'ENOENT';
        finish({
          ok: false,
          error: missing
            ? `Comando não encontrado: ${desc.command}. Edite o jogo para corrigir o comando.`
            : error?.message || 'Não foi possível iniciar o jogo.',
        });
      });
    });
  }

  return launchDescriptor(descriptor, true);
});

ipcMain.handle('games:stop', (_event, gameId) => {
  const child = runningGames.get(String(gameId || ''));
  if (!child) return { ok: false, error: 'Este jogo não está sendo executado pelo Pad2PS.' };
  try {
    if (process.platform === 'win32') {
      spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
    } else {
      child.kill('SIGTERM');
    }
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error?.message || 'Não foi possível encerrar o jogo.' };
  }
});

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
