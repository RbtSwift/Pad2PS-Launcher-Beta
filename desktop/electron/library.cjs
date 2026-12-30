'use strict';

/**
 * Núcleo de biblioteca do processo principal do Electron.
 * Este arquivo não depende do Electron: pode ser testado direto com Node.
 * Ele só lê dados locais (Steam, Heroic, Lutris, ROMs e pastas) e prepara
 * comandos. O renderer nunca recebe acesso ao sistema de arquivos.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');

const ROM_EXTENSIONS = new Set([
  '.iso', '.bin', '.cue', '.chd', '.img',
  '.n64', '.z64', '.v64',
  '.sfc', '.smc', '.nes', '.gba', '.gb', '.gbc', '.nds',
  '.md', '.gen', '.sms', '.gg', '.pce', '.32x',
]);

const SYSTEM_ALIASES = [
  { match: /playstation 2|ps2/i, repo: 'Sony - PlayStation 2', label: 'PlayStation 2' },
  { match: /playstation portable|psp/i, repo: 'Sony - PlayStation Portable', label: 'PSP' },
  { match: /playstation|ps1|psx/i, repo: 'Sony - PlayStation', label: 'PlayStation' },
  { match: /super nintendo|snes/i, repo: 'Nintendo - Super Nintendo Entertainment System', label: 'SNES' },
  { match: /nintendo 64|n64/i, repo: 'Nintendo - Nintendo 64', label: 'Nintendo 64' },
  { match: /game boy advance|gba/i, repo: 'Nintendo - Game Boy Advance', label: 'Game Boy Advance' },
  { match: /game boy color|gbc/i, repo: 'Nintendo - Game Boy Color', label: 'Game Boy Color' },
  { match: /game boy|gb/i, repo: 'Nintendo - Game Boy', label: 'Game Boy' },
  { match: /nintendo ds|nds/i, repo: 'Nintendo - Nintendo DS', label: 'Nintendo DS' },
  { match: /nintendo entertainment system|nes/i, repo: 'Nintendo - Nintendo Entertainment System', label: 'NES' },
  { match: /gamecube|ngc/i, repo: 'Nintendo - GameCube', label: 'GameCube' },
  { match: /mega drive|genesis|megadrive/i, repo: 'Sega - Mega Drive - Genesis', label: 'Mega Drive' },
  { match: /master system/i, repo: 'Sega - Master System - Mark III', label: 'Master System' },
  { match: /dreamcast/i, repo: 'Sega - Dreamcast', label: 'Dreamcast' },
  { match: /saturn/i, repo: 'Sega - Saturn', label: 'Saturn' },
];

const EXTENSION_SYSTEMS = {
  '.n64': 'Nintendo - Nintendo 64',
  '.z64': 'Nintendo - Nintendo 64',
  '.v64': 'Nintendo - Nintendo 64',
  '.sfc': 'Nintendo - Super Nintendo Entertainment System',
  '.smc': 'Nintendo - Super Nintendo Entertainment System',
  '.nes': 'Nintendo - Nintendo Entertainment System',
  '.gba': 'Nintendo - Game Boy Advance',
  '.gb': 'Nintendo - Game Boy',
  '.gbc': 'Nintendo - Game Boy Color',
  '.nds': 'Nintendo - Nintendo DS',
  '.md': 'Sega - Mega Drive - Genesis',
  '.gen': 'Sega - Mega Drive - Genesis',
  '.sms': 'Sega - Master System - Mark III',
  '.iso': 'Sony - PlayStation 2',
  '.bin': 'Sony - PlayStation',
  '.cue': 'Sony - PlayStation',
  '.chd': 'Sony - PlayStation',
};

const STEAM_TOOL_PATTERN =
  /^(Steamworks Common Redistributables|Proton .+|Steam Linux Runtime.*|Steam Client.*|SteamVR Performance Test)$/i;

function hashId(value) {
  return crypto.createHash('sha1').update(String(value)).digest('hex').slice(0, 10);
}

function prettyName(fileName) {
  return fileName
    .replace(/\.[^.]+$/, '')
    .replace(/[_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function readText(file) {
  try {
    return fs.readFileSync(file, 'utf-8');
  } catch {
    return '';
  }
}

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf-8'));
  } catch {
    return null;
  }
}

function systemFor(text) {
  const found = SYSTEM_ALIASES.find((item) => item.match.test(text));
  return found ? { repo: found.repo, label: found.label } : null;
}

function systemLabel(repo) {
  return SYSTEM_ALIASES.find((item) => item.repo === repo)?.label ?? repo;
}

function steamCover(appId) {
  return `https://cdn.cloudflare.steamstatic.com/steam/apps/${appId}/library_600x900.jpg`;
}

// ---------------------------------------------------------------------------
// Steam
// ---------------------------------------------------------------------------

function parseAcf(text) {
  const result = {};
  const keys = ['appid', 'name', 'installdir', 'StateFlags'];
  for (const key of keys) {
    const match = new RegExp(`"${key}"\\s+"([^"]*)"`).exec(text);
    if (match) result[key] = match[1];
  }
  return result;
}

function parseLibraryFoldersVdf(text) {
  const paths = [];
  const regex = /"path"\s+"([^"]+)"/g;
  let match;
  while ((match = regex.exec(text)) !== null) {
    paths.push(match[1].replace(/\\\\/g, '\\'));
  }
  if (paths.length === 0) {
    const alt = /"(\d+)"\s+"([^"]+)"/g;
    while ((match = alt.exec(text)) !== null) {
      if (/^[a-zA-Z]:[\\/]/.test(match[2]) || match[2].startsWith('/')) paths.push(match[2]);
    }
  }
  return Array.from(new Set(paths));
}

function steamLibraryCandidates(homeDir, platform, env) {
  if (platform === 'win32') {
    const programFiles = env.ProgramFiles || 'C:\\Program Files (x86)';
    return [
      path.join(programFiles, 'Steam'),
      path.join(env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Steam'),
      'C:\\Program Files\\Steam',
      'C:\\Program Files (x86)\\Steam',
    ];
  }
  const homeCandidates = [
    path.join(homeDir, '.steam', 'steam'),
    path.join(homeDir, '.local', 'share', 'Steam'),
    path.join(homeDir, '.var', 'app', 'com.valvesoftware.Steam', '.local', 'share', 'Steam'),
  ];
  if (platform === 'darwin') homeCandidates.unshift(path.join(homeDir, 'Library', 'Application Support', 'Steam'));
  // O caminho real do binário do Steam também ajuda a achar a pasta de dados.
  const dataDirs = [];
  for (const candidate of homeCandidates) {
    if (fs.existsSync(candidate)) {
      dataDirs.push(candidate);
      const vdf = path.join(candidate, 'steamapps', 'libraryfolders.vdf');
      for (const libPath of parseLibraryFoldersVdf(readText(vdf))) dataDirs.push(libPath);
    }
  }
  return Array.from(new Set(dataDirs));
}

function scanSteam({ homeDir, platform, env }) {
  const games = [];
  const seenApps = new Set();
  const libraries = steamLibraryCandidates(homeDir, platform, env);
  const altLibraries = [
    path.join(homeDir, 'Steam', 'steamapps'),
    path.join(homeDir, 'SteamLibrary', 'steamapps'),
  ];
  for (const dir of altLibraries) {
    const parent = path.dirname(dir);
    if (fs.existsSync(dir) && !libraries.includes(parent)) libraries.push(parent);
  }

  for (const library of libraries) {
    const steamapps = library.endsWith('steamapps') ? library : path.join(library, 'steamapps');
    if (!fs.existsSync(steamapps)) continue;
    let files = [];
    try {
      files = fs.readdirSync(steamapps);
    } catch {
      continue;
    }
    for (const file of files) {
      if (!/^appmanifest_\d+\.acf$/i.test(file)) continue;
      const info = parseAcf(readText(path.join(steamapps, file)));
      const appId = Number(info.appid);
      const name = (info.name || '').trim();
      if (!appId || !name || seenApps.has(appId) || STEAM_TOOL_PATTERN.test(name)) continue;
      seenApps.add(appId);
      games.push({
        id: `steam-${appId}`,
        title: name,
        platform: 'Steam',
        platformLabel: 'Steam',
        source: 'steam',
        sources: [{ type: 'steam', id: String(appId), label: 'Steam' }],
        command: 'steam',
        args: ['-applaunch', String(appId)],
        launchUrl: `steam://rungameid/${appId}`,
        steamAppId: appId,
        installPath: info.installdir ? path.join(steamapps, 'common', info.installdir) : steamapps,
        coverUrl: steamCover(appId),
        coverSource: 'steam',
      });
    }
  }
  return games;
}

// ---------------------------------------------------------------------------
// Heroic (Epic / GOG)
// ---------------------------------------------------------------------------

function heroicConfigDirs({ homeDir, platform, env }) {
  if (platform === 'win32') {
    return [path.join(env.APPDATA || path.join(homeDir, 'AppData', 'Roaming'), 'heroic')];
  }
  if (platform === 'darwin') {
    return [path.join(homeDir, 'Library', 'Application Support', 'heroic')];
  }
  return [
    path.join(homeDir, '.config', 'heroic'),
    path.join(homeDir, '.var', 'app', 'com.heroicgameslauncher.hgl', 'config', 'heroic'),
  ];
}

function scanHeroic({ homeDir, platform, env }) {
  const games = [];
  for (const cfg of heroicConfigDirs({ homeDir, platform, env })) {
    const epic = readJson(path.join(cfg, 'legendaryConfig', 'legendary', 'installed.json'));
    if (epic && typeof epic === 'object' && !Array.isArray(epic)) {
      for (const [appName, info] of Object.entries(epic)) {
        if (!appName) continue;
        const title = (info && typeof info === 'object' && info.title) || appName;
        games.push({
          id: `heroic-epic-${appName}`,
          title: String(title),
          platform: 'Epic',
          platformLabel: 'Heroic · Epic',
          source: 'heroic',
          sources: [{ type: 'heroic', id: `legendary:${appName}`, label: 'Heroic · Epic' }],
          command: '',
          args: [],
          launchUrl: `heroic://launch/legendary/${appName}`,
          installPath: info && typeof info === 'object' ? info.install_path || info.installPath : undefined,
        });
      }
    }

    const gog = readJson(path.join(cfg, 'gog_store', 'installed.json'));
    const list = Array.isArray(gog?.installed) ? gog.installed : Array.isArray(gog) ? gog : [];
    for (const info of list) {
      const appName = info?.appName || info?.app_name || info?.id;
      if (!appName) continue;
      const title = info.title || info.name || appName;
      games.push({
        id: `heroic-gog-${appName}`,
        title: String(title),
        platform: 'GOG',
        platformLabel: 'Heroic · GOG',
        source: 'heroic',
        sources: [{ type: 'heroic', id: `gog:${appName}`, label: 'Heroic · GOG' }],
        command: '',
        args: [],
        launchUrl: `heroic://launch/gog/${appName}`,
        installPath: info.install_path || info.installPath || undefined,
      });
    }
  }
  return games;
}

// ---------------------------------------------------------------------------
// Lutris
// ---------------------------------------------------------------------------

function parseLutrisYml(text) {
  const read = (key) => {
    const match = new RegExp(`^${key}:\\s*["']?([^"'\\n#]+?)["']?\\s*$`, 'm').exec(text);
    return match ? match[1].trim() : '';
  };
  return {
    name: read('name'),
    slug: read('slug') || read('game_slug'),
    id: read('id'),
    runner: read('runner'),
  };
}

function scanLutris({ homeDir, platform }) {
  const games = [];
  if (platform === 'win32') return games;

  const dbCandidates = [
    path.join(homeDir, '.local', 'share', 'lutris', 'pga.db'),
    path.join(homeDir, '.var', 'app', 'net.lutris.Lutris', 'data', 'lutris', 'pga.db'),
  ];

  for (const dbPath of dbCandidates) {
    if (!fs.existsSync(dbPath)) continue;
    try {
      const out = execFileSync(
        'sqlite3',
        [dbPath, 'SELECT id, name, slug, runner FROM games WHERE installed = 1;'],
        { encoding: 'utf-8', timeout: 2500, stdio: ['ignore', 'pipe', 'ignore'] },
      );
      for (const line of out.split('\n')) {
        const [id, name, slug, runner] = line.split('|').map((part) => (part || '').trim());
        if (!id || !name) continue;
        games.push({
          id: `lutris-${id}`,
          title: name,
          platform: 'Lutris',
          platformLabel: runner ? `Lutris · ${runner}` : 'Lutris',
          source: 'lutris',
          sources: [{ type: 'lutris', id: `lutris:${id}`, label: 'Lutris' }],
          command: 'lutris',
          args: [`lutris:rungameid/${id}`],
          launchUrl: `lutris:rungameid/${id}`,
        });
      }
    } catch {
      // sqlite3 pode não estar instalado; os arquivos YAML abaixo cobrem esses casos.
    }
  }

  if (games.length === 0) {
    const configDirs = [
      path.join(homeDir, '.config', 'lutris', 'games'),
      path.join(homeDir, '.var', 'app', 'net.lutris.Lutris', 'config', 'lutris', 'games'),
    ];
    for (const dir of configDirs) {
      if (!fs.existsSync(dir)) continue;
      let files = [];
      try {
        files = fs.readdirSync(dir).filter((file) => /\.ya?ml$/i.test(file));
      } catch {
        continue;
      }
      for (const file of files) {
        const parsed = parseLutrisYml(readText(path.join(dir, file)));
        if (!parsed.name) continue;
        const uri = parsed.id
          ? `lutris:rungameid/${parsed.id}`
          : parsed.slug
            ? `lutris:rungame/${parsed.slug}`
            : '';
        if (!uri) continue;
        games.push({
          id: `lutris-yml-${hashId(parsed.slug || parsed.name)}`,
          title: parsed.name,
          platform: 'Lutris',
          platformLabel: parsed.runner ? `Lutris · ${parsed.runner}` : 'Lutris',
          source: 'lutris',
          sources: [{ type: 'lutris', id: `lutris:${parsed.slug || parsed.name}`, label: 'Lutris' }],
          command: 'lutris',
          args: [uri],
          launchUrl: uri,
        });
      }
    }
  }

  return games;
}

// ---------------------------------------------------------------------------
// Emuladores (ROMs em pastas comuns)
// ---------------------------------------------------------------------------

function retroArchCommand(homeDir) {
  const flatpakExports = [
    '/var/lib/flatpak/exports/bin/org.libretro.RetroArch',
    path.join(homeDir, '.local', 'share', 'flatpak', 'exports', 'bin', 'org.libretro.RetroArch'),
  ];
  for (const bin of flatpakExports) {
    if (fs.existsSync(bin)) return { command: 'flatpak', argsBefore: ['run', 'org.libretro.RetroArch'] };
  }
  for (const bin of ['/usr/bin/retroarch', '/usr/local/bin/retroarch', '/usr/games/retroarch']) {
    if (fs.existsSync(bin)) return { command: 'retroarch', argsBefore: [] };
  }
  return null;
}

function walkFiles(root, maxDepth, visit) {
  const queue = [{ dir: root, depth: 0 }];
  let visited = 0;
  while (queue.length > 0 && visited < 1500) {
    const { dir, depth } = queue.shift();
    let entries = [];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;
      if (entry.name === 'node_modules' || entry.name === '.git') continue;
      const full = path.join(dir, entry.name);
      visited += 1;
      if (entry.isDirectory()) {
        if (depth < maxDepth) queue.push({ dir: full, depth: depth + 1 });
      } else if (entry.isFile()) {
        visit(full, dir);
      }
    }
  }
}

function scanEmulators({ homeDir }) {
  const games = [];
  const seen = new Set();
  const romRoots = [
    path.join(homeDir, 'Emulation', 'roms'),
    path.join(homeDir, 'Emulation'),
    path.join(homeDir, 'ROMs'),
    path.join(homeDir, 'roms'),
    path.join(homeDir, 'Games', 'ROMs'),
  ];
  const retro = retroArchCommand(homeDir);

  for (const root of romRoots) {
    if (!fs.existsSync(root)) continue;
    walkFiles(root, 2, (full, dir) => {
      const ext = path.extname(full).toLowerCase();
      if (!ROM_EXTENSIONS.has(ext) || seen.has(full)) return;
      // Um .bin ao lado do .cue é a trilha de dados do mesmo disco.
      if (ext === '.bin' && fs.existsSync(full.replace(/\.bin$/i, '.cue'))) return;
      const relative = path.relative(root, full);
      const folderText = relative.split(path.sep).slice(0, -1).join(' ');
      const system =
        systemFor(folderText) ||
        (EXTENSION_SYSTEMS[ext] ? { repo: EXTENSION_SYSTEMS[ext], label: systemLabel(EXTENSION_SYSTEMS[ext]) } : null);
      if (!system) return;
      seen.add(full);
      const title = prettyName(path.basename(full));
      games.push({
        id: `emulator-${hashId(full)}`,
        title,
        platform: 'Emulador',
        platformLabel: system.label,
        source: 'emulator',
        sources: [{ type: 'emulator', id: full, label: system.label }],
        consoleSystem: system.repo,
        installPath: full,
        command: retro ? retro.command : '',
        args: retro ? [...retro.argsBefore, full] : [],
        workingDir: dir,
      });
    });
  }
  return games;
}

// ---------------------------------------------------------------------------
// Pastas manuais
// ---------------------------------------------------------------------------

function scanManualFolders(folders, { platform }) {
  const games = [];
  const seen = new Set();
  const allowed = platform === 'win32'
    ? /\.(exe|bat|cmd|lnk)$/i
    : /\.(AppImage|appimage|sh)$/;
  for (const rawFolder of folders || []) {
    const folder = typeof rawFolder === 'string' ? rawFolder.trim() : '';
    if (!folder || !fs.existsSync(folder)) continue;
    let stat;
    try {
      stat = fs.statSync(folder);
    } catch {
      continue;
    }
    if (!stat.isDirectory()) continue;
    walkFiles(folder, 2, (full, dir) => {
      const base = path.basename(full);
      if (!allowed.test(base) || base.startsWith('.') || seen.has(full)) return;
      seen.add(full);
      games.push({
        id: `manual-${hashId(full)}`,
        title: prettyName(base),
        platform: 'Outro',
        platformLabel: 'Pasta manual',
        source: 'manual',
        sources: [{ type: 'manual', id: full, label: 'Pasta manual' }],
        command: full,
        args: [],
        workingDir: dir,
        installPath: full,
      });
    });
  }
  return games;
}

// ---------------------------------------------------------------------------
// Scanner completo
// ---------------------------------------------------------------------------

function scanAll({ manualFolders = [], homeDir = os.homedir(), platform = process.platform, env = process.env } = {}) {
  const games = [];
  const errors = [];
  const scanners = [
    ['Steam', () => scanSteam({ homeDir, platform, env })],
    ['Heroic', () => scanHeroic({ homeDir, platform, env })],
    ['Lutris', () => scanLutris({ homeDir, platform })],
    ['Emuladores', () => scanEmulators({ homeDir })],
    ['Pastas manuais', () => scanManualFolders(manualFolders, { platform })],
  ];
  for (const [label, run] of scanners) {
    try {
      games.push(...run());
    } catch (error) {
      errors.push(`${label}: ${error && error.message ? error.message : 'falha ao ler os dados'}`);
    }
  }
  const seen = new Set();
  const unique = games.filter((game) => {
    if (seen.has(game.id)) return false;
    seen.add(game.id);
    return true;
  });
  unique.sort((a, b) => a.title.localeCompare(b.title));
  return { games: unique, errors };
}

// ---------------------------------------------------------------------------
// Capas: SteamGridDB e libretro
// ---------------------------------------------------------------------------

function libretroReposFor(consoleSystem) {
  if (!consoleSystem) return [];
  const exact = SYSTEM_ALIASES.filter((item) => item.repo.toLowerCase() === String(consoleSystem).toLowerCase());
  if (exact.length > 0) return exact.map((item) => item.repo);
  const byName = SYSTEM_ALIASES.filter((item) => item.repo.toLowerCase().includes(String(consoleSystem).toLowerCase()));
  return Array.from(new Set(byName.map((item) => item.repo)));
}

function libretroUrl(repo, fileName) {
  const repoPath = encodeURIComponent(repo);
  const filePath = encodeURIComponent(fileName);
  return `https://raw.githubusercontent.com/libretro-thumbnails/${repoPath}/master/Named_Boxarts/${filePath}`;
}

function libretroTitleVariants(title) {
  const clean = String(title || '').trim();
  if (!clean) return [];
  const noRegion = clean.replace(/\s*\([^)]*\)\s*$/, '').trim();
  const colonDash = clean.replace(/:\s*/g, ' - ');
  const noColon = clean.replace(/[:]/g, '');
  return Array.from(new Set([clean, colonDash, noColon, noRegion, noRegion.replace(/:\s*/g, ' - ')]));
}

async function fetchWithTimeout(fetchImpl, url, options = {}, ms = 6000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetchImpl(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function searchCovers({ query, consoleSystem, apiKey, fetchImpl = globalThis.fetch } = {}) {
  const term = String(query || '').trim();
  const results = [];
  const errors = [];
  const missingKey = !apiKey;

  if (!term || typeof fetchImpl !== 'function') {
    return { results, missingKey, errors };
  }

  if (apiKey) {
    try {
      const auth = { headers: { Authorization: `Bearer ${apiKey}` } };
      const searchRes = await fetchWithTimeout(
        fetchImpl,
        `https://www.steamgriddb.com/api/v2/search/autocomplete/${encodeURIComponent(term)}`,
        auth,
      );
      const searchJson = await searchRes.json().catch(() => ({}));
      const first = Array.isArray(searchJson?.data) ? searchJson.data[0] : null;
      if (first && first.id) {
        const gridsRes = await fetchWithTimeout(
          fetchImpl,
          `https://www.steamgriddb.com/api/v2/grids/game/${first.id}?dimensions=600x900&types=static&nsfw=false&humor=false`,
          auth,
        );
        const gridsJson = await gridsRes.json().catch(() => ({}));
        const grids = Array.isArray(gridsJson?.data) ? gridsJson.data.slice(0, 12) : [];
        for (const grid of grids) {
          if (!grid || typeof grid.url !== 'string') continue;
          results.push({
            url: grid.url,
            thumb: typeof grid.thumb === 'string' && grid.thumb ? grid.thumb : grid.url,
            source: 'steamgriddb',
            width: grid.width,
            height: grid.height,
          });
        }
      }
    } catch (error) {
      errors.push(error && error.message ? error.message : 'Falha ao consultar a SteamGridDB.');
    }
  }

  const repos = libretroReposFor(consoleSystem);
  if (repos.length > 0) {
    const variants = libretroTitleVariants(term);
    let found = 0;
    for (const repo of repos) {
      for (const variant of variants) {
        if (found >= 4) break;
        const url = libretroUrl(repo, `${variant}.png`);
        try {
          const res = await fetchWithTimeout(fetchImpl, url, { method: 'HEAD' }, 5000);
          if (res && res.ok) {
            results.push({ url, thumb: url, source: 'libretro' });
            found += 1;
          }
        } catch {
          // Sem conexão ou capa inexistente: tenta a próxima variação.
        }
      }
    }
  }

  return { results, missingKey, errors };
}

function metadataYear(value) {
  const match = /\b(19|20)\d{2}\b/.exec(String(value || ''));
  return match ? Number(match[0]) : 0;
}

async function searchSteamMetadata(term, language, fetchImpl) {
  const locale = language === 'pt-BR' ? 'brazilian' : 'english';
  const country = language === 'pt-BR' ? 'br' : 'us';
  const searchRes = await fetchWithTimeout(
    fetchImpl,
    `https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(term)}&l=${locale}&cc=${country}`,
  );
  if (!searchRes.ok) throw new Error(`Steam Store respondeu com HTTP ${searchRes.status}.`);
  const searchJson = await searchRes.json();
  const items = Array.isArray(searchJson?.items) ? searchJson.items.slice(0, 5) : [];
  const details = await Promise.all(
    items.map(async (item) => {
      if (!item || !Number.isInteger(Number(item.id)) || Number(item.id) <= 0) return null;
      const appId = Number(item.id);
      const detailRes = await fetchWithTimeout(
        fetchImpl,
        `https://store.steampowered.com/api/appdetails?appids=${appId}&l=${locale}`,
      );
      if (!detailRes.ok) return null;
      const detailJson = await detailRes.json();
      const data = detailJson?.[String(appId)]?.data;
      if (!data || data.type !== 'game') return null;
      const releaseDate =
        typeof data.release_date?.date === 'string' ? data.release_date.date : '';
      const genres = Array.isArray(data.genres)
        ? data.genres
            .map((genre) => (typeof genre?.description === 'string' ? genre.description : ''))
            .filter(Boolean)
            .slice(0, 3)
            .join(', ')
        : '';
      return {
        id: `steam-${appId}`,
        title: typeof data.name === 'string' && data.name ? data.name : String(item.name || ''),
        source: 'steam',
        platform: 'Steam',
        platformLabel: 'Steam',
        genre: genres,
        releaseYear: metadataYear(releaseDate),
        description: typeof data.short_description === 'string' ? data.short_description : '',
        coverUrl: typeof data.header_image === 'string' ? data.header_image : '',
        steamAppId: appId,
      };
    }),
  );
  return details.filter((item) => item && item.title);
}

async function searchSteamGridDbMetadata(term, apiKey, fetchImpl) {
  const auth = { headers: { Authorization: `Bearer ${apiKey}` } };
  const searchRes = await fetchWithTimeout(
    fetchImpl,
    `https://www.steamgriddb.com/api/v2/search/autocomplete/${encodeURIComponent(term)}`,
    auth,
  );
  if (!searchRes.ok) throw new Error(`SteamGridDB respondeu com HTTP ${searchRes.status}.`);
  const searchJson = await searchRes.json();
  const matches = Array.isArray(searchJson?.data) ? searchJson.data.slice(0, 5) : [];
  const details = await Promise.all(
    matches.map(async (match) => {
      if (!match?.id) return null;
      const detailRes = await fetchWithTimeout(
        fetchImpl,
        `https://www.steamgriddb.com/api/v2/games/id/${encodeURIComponent(String(match.id))}`,
        auth,
      );
      if (!detailRes.ok) return null;
      const detailJson = await detailRes.json();
      const game = Array.isArray(detailJson?.data) ? detailJson.data[0] : null;
      if (!game || typeof game.name !== 'string' || !game.name) return null;
      return {
        id: `steamgriddb-${game.id}`,
        title: game.name,
        source: 'steamgriddb',
        releaseYear: metadataYear(game.release_date),
      };
    }),
  );
  return details.filter(Boolean);
}

async function searchMetadata({
  query,
  priority,
  apiKey,
  language,
  fetchImpl = globalThis.fetch,
} = {}) {
  const term = String(query || '').trim().slice(0, 160);
  const allowed = ['steam', 'steamgriddb'];
  const sources = Array.isArray(priority)
    ? priority.filter((source, index, list) => allowed.includes(source) && list.indexOf(source) === index)
    : allowed;
  for (const source of allowed) {
    if (!sources.includes(source)) sources.push(source);
  }
  const results = [];
  const errors = [];
  const missingKey = !apiKey;
  if (!term || typeof fetchImpl !== 'function') return { results, missingKey, errors };

  for (const source of sources) {
    if (source === 'steamgriddb' && !apiKey) continue;
    try {
      const matches =
        source === 'steam'
          ? await searchSteamMetadata(term, language, fetchImpl)
          : await searchSteamGridDbMetadata(term, apiKey, fetchImpl);
      results.push(...matches);
    } catch (error) {
      errors.push(error && error.message ? error.message : `Falha ao consultar ${source}.`);
    }
  }
  return { results, missingKey, errors };
}

// ---------------------------------------------------------------------------
// Lançamento de jogos
// ---------------------------------------------------------------------------

function quoteArg(value) {
  const text = String(value ?? '');
  if (!text) return '""';
  return /[\s"'\\$`]/.test(text) ? `"${text.replace(/(["\\$`])/g, '\\$1')}"` : text;
}

function isHandoffSpec(spec) {
  const command = String(spec.command || '').trim();
  const source = spec.source || '';
  if (!spec.launchUrl) return false;
  if (source === 'steam' || source === 'heroic' || source === 'lutris') return true;
  return command === 'steam' || command === 'lutris';
}

function urlOpenDescriptor(url, platform) {
  if (platform === 'win32') {
    return { kind: 'url', command: 'cmd.exe', args: ['/c', 'start', '', url], tracked: false };
  }
  if (platform === 'darwin') return { kind: 'url', command: 'open', args: [url], tracked: false };
  return { kind: 'url', command: 'xdg-open', args: [url], tracked: false };
}

/**
 * Monta o comando que o processo principal deve executar.
 * Retorna null quando o jogo não tem comando nem URL.
 */
function resolveLaunch(spec, platform = process.platform) {
  if (!spec || typeof spec !== 'object') return null;
  const command = String(spec.command || '').trim();
  const extraArgs = Array.isArray(spec.args) ? spec.args.filter((item) => typeof item === 'string') : [];
  const launchUrl = typeof spec.launchUrl === 'string' ? spec.launchUrl.trim() : '';
  const workingDir =
    typeof spec.workingDir === 'string' && spec.workingDir && fs.existsSync(spec.workingDir)
      ? spec.workingDir
      : undefined;

  if (!command) {
    return launchUrl ? urlOpenDescriptor(launchUrl, platform) : null;
  }

  const fullLine = [command, ...extraArgs.map(quoteArg)].join(' ');
  const handoff = isHandoffSpec(spec);

  if (platform === 'win32') {
    const steamMatch = command === 'steam' && extraArgs[0] === '-applaunch' ? extraArgs[1] : null;
    if (steamMatch) {
      return urlOpenDescriptor(`steam://rungameid/${steamMatch}`, platform);
    }
    return {
      kind: 'shell',
      command: fullLine,
      args: [],
      tracked: !handoff,
      shell: true,
      cwd: workingDir,
    };
  }

  if (fs.existsSync(command)) {
    return {
      kind: 'direct',
      command,
      args: extraArgs,
      tracked: !handoff,
      cwd: workingDir,
    };
  }

  if (!extraArgs.length && !/\s/.test(command)) {
    return { kind: 'direct', command, args: [], tracked: !handoff, cwd: workingDir };
  }

  return {
    kind: 'shell',
    command: fullLine,
    args: [],
    tracked: !handoff,
    // Sem shell: true, o Node tenta abrir a linha inteira como um executável.
    shell: true,
    cwd: workingDir,
  };
}

module.exports = {
  parseAcf,
  parseLibraryFoldersVdf,
  parseLutrisYml,
  scanSteam,
  scanHeroic,
  scanLutris,
  scanEmulators,
  scanManualFolders,
  scanAll,
  searchCovers,
  searchMetadata,
  libretroTitleVariants,
  libretroReposFor,
  resolveLaunch,
  quoteArg,
  hashId,
};
