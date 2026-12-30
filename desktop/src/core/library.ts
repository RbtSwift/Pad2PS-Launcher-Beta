import type { Game, GameSource, GameSourceId, Platform, ScannedGame } from '@/core/models';

export type LibrarySort = 'title' | 'recent' | 'hours' | 'added';
export type SourceFilter = 'all' | GameSourceId;
export type SmartCollection = 'all' | 'favorites' | 'recent' | 'installed';

const ACCENTS: Array<[string, string]> = [
  ['#FF2E93', '#6C2BFF'],
  ['#00F0FF', '#2563EB'],
  ['#FF8906', '#FF4D6D'],
  ['#00FF88', '#0F766E'],
  ['#F472B6', '#C084FC'],
  ['#FACC15', '#EA580C'],
  ['#38BDF8', '#6366F1'],
  ['#DC2626', '#7F1D1D'],
  ['#8B5CF6', '#2563EB'],
  ['#14B8A6', '#0EA5E9'],
];

export function makeId(prefix: string): string {
  const random =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}-${random}`;
}

export function accentsForTitle(title: string): { accent: string; accent2: string } {
  let hash = 0;
  for (let index = 0; index < title.length; index += 1) {
    hash = (hash * 31 + title.charCodeAt(index)) >>> 0;
  }
  const [accent, accent2] = ACCENTS[hash % ACCENTS.length];
  return { accent, accent2 };
}

export function normalizeTitle(title: string): string {
  return title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

const SOURCE_LABELS: Record<GameSourceId, string> = {
  steam: 'Steam',
  heroic: 'Heroic',
  lutris: 'Lutris',
  emulator: 'Emulador',
  manual: 'Manual',
};

function sourceKey(source: GameSource): string {
  return `${source.type}:${source.id}`;
}

function addSource(list: GameSource[], source: GameSource): GameSource[] {
  if (list.some((item) => sourceKey(item) === sourceKey(source))) return list;
  return [...list, source];
}

/** Converte um resultado do scanner em uma entrada completa da biblioteca. */
export function scannedToGame(scanned: ScannedGame, now = new Date().toISOString()): Game {
  const colors = scanned.accent && scanned.accent2 ? null : accentsForTitle(scanned.title);
  const primarySource: GameSource = {
    type: scanned.source,
    id: scanned.sources[0]?.id ?? scanned.id,
    label: scanned.sources[0]?.label ?? SOURCE_LABELS[scanned.source] ?? 'Manual',
  };
  return {
    ...scanned,
    id: scanned.id,
    title: scanned.title,
    platform: scanned.platform,
    platformLabel: scanned.platformLabel || scanned.platform,
    genre: scanned.genre ?? '',
    releaseYear: scanned.releaseYear ?? 0,
    description: scanned.description ?? '',
    favorite: false,
    hoursPlayed: 0,
    playCount: 0,
    addedAt: now,
    accent: scanned.accent ?? colors?.accent ?? ACCENTS[0][0],
    accent2: scanned.accent2 ?? colors?.accent2 ?? ACCENTS[0][1],
    sources: scanned.sources.length > 0 ? scanned.sources : [primarySource],
  };
}

function findMatch(games: Game[], incoming: Game): Game | undefined {
  const incomingKeys = new Set(incoming.sources.map(sourceKey));
  return games.find((game) => {
    if (game.sources.some((source) => incomingKeys.has(sourceKey(source)))) return true;
    if (
      incoming.steamAppId !== undefined &&
      game.steamAppId !== undefined &&
      incoming.steamAppId === game.steamAppId
    ) {
      return true;
    }
    if (incoming.installPath && game.installPath && incoming.installPath === game.installPath) {
      return true;
    }
    if (normalizeTitle(game.title) !== normalizeTitle(incoming.title)) return false;
    return game.platform === incoming.platform || game.source === incoming.source || incoming.source === 'manual';
  });
}

export interface MergeResult {
  games: Game[];
  added: number;
  updated: number;
}

/**
 * Junta jogos novos ou atualizados à biblioteca.
 * Um jogo já existente ganha a nova origem no histórico em vez de virar duplicata.
 */
export function mergeScannedGames(current: Game[], incoming: ScannedGame[], now = new Date().toISOString()): MergeResult {
  const games = [...current];
  let added = 0;
  let updated = 0;

  for (const scanned of incoming) {
    const candidate = scannedToGame(scanned, now);
    const index = games.findIndex((game) => game.id === candidate.id || findMatch([game], candidate));

    if (index < 0) {
      games.push(candidate);
      added += 1;
      continue;
    }

    const existing = games[index];
    let mergedSources = existing.sources;
    for (const source of candidate.sources) mergedSources = addSource(mergedSources, source);

    const next: Game = {
      ...existing,
      sources: mergedSources,
      // Dados técnicos atualizados pelo scanner; progresso, capa e textos do usuário são preservados.
      command: candidate.command || existing.command,
      args: candidate.args.length > 0 ? candidate.args : existing.args,
      launchUrl: candidate.launchUrl || existing.launchUrl,
      workingDir: candidate.workingDir || existing.workingDir,
      installPath: candidate.installPath || existing.installPath,
      genre: existing.genre || candidate.genre,
      releaseYear: existing.releaseYear || candidate.releaseYear,
      description: existing.description || candidate.description,
      coverUrl: existing.coverUrl || candidate.coverUrl,
      coverSource: existing.coverSource || candidate.coverSource,
    };

    const changed =
      next.command !== existing.command ||
      next.installPath !== existing.installPath ||
      next.launchUrl !== existing.launchUrl ||
      mergedSources.length !== existing.sources.length ||
      next.coverUrl !== existing.coverUrl ||
      next.args.length !== existing.args.length;

    if (changed) {
      games[index] = next;
      updated += 1;
    }
  }

  return { games, added, updated };
}

/**
 * Junta jogos importados (ex.: jogos.json do Pad2PS 1.x).
 * Preserva tempo jogado, favoritos e capas do arquivo importado.
 */
export function mergeImportedGames(current: Game[], imported: Game[], now = new Date().toISOString()): MergeResult {
  const games = [...current];
  let added = 0;
  let updated = 0;

  for (const incoming of imported) {
    const index = games.findIndex((game) => game.id === incoming.id || findMatch([game], incoming));
    if (index < 0) {
      const colors = accentsForTitle(incoming.title);
      games.push({
        ...incoming,
        addedAt: incoming.addedAt || now,
        accent: incoming.accent || colors.accent,
        accent2: incoming.accent2 || colors.accent2,
      });
      added += 1;
      continue;
    }
    const existing = games[index];
    let mergedSources = existing.sources;
    for (const source of incoming.sources) mergedSources = addSource(mergedSources, source);
    const next: Game = {
      ...existing,
      sources: mergedSources,
      command: incoming.command || existing.command,
      args: incoming.args.length > 0 ? incoming.args : existing.args,
      launchUrl: incoming.launchUrl || existing.launchUrl,
      steamAppId: incoming.steamAppId ?? existing.steamAppId,
      hoursPlayed: Math.max(existing.hoursPlayed, incoming.hoursPlayed),
      favorite: existing.favorite || incoming.favorite,
      playCount: Math.max(existing.playCount, incoming.playCount),
      lastPlayed: incoming.lastPlayed || existing.lastPlayed,
      genre: existing.genre || incoming.genre,
      releaseYear: existing.releaseYear || incoming.releaseYear,
      description: existing.description || incoming.description,
      coverUrl: existing.coverUrl || incoming.coverUrl,
      coverSource: existing.coverSource || incoming.coverSource,
    };
    if (JSON.stringify(next) !== JSON.stringify(existing)) {
      games[index] = next;
      updated += 1;
    }
  }

  return { games, added, updated };
}

export interface LibraryQuery {
  search: string;
  source: SourceFilter;
  favoritesOnly: boolean;
  collection: SmartCollection;
  platform: string;
  genre: string;
  sort: LibrarySort;
  language: string;
}

export function filterAndSortGames(games: Game[], query: LibraryQuery): Game[] {
  const search = normalizeTitle(query.search);
  const filtered = games.filter((game) => {
    if (game.removedAt) return false;
    if ((query.favoritesOnly || query.collection === 'favorites') && !game.favorite) return false;
    if (query.collection === 'recent' && !game.lastPlayed) return false;
    if (query.collection === 'installed' && !game.installPath) return false;
    if (query.platform && game.platformLabel !== query.platform) return false;
    if (query.genre && game.genre !== query.genre) return false;
    if (query.source !== 'all') {
      const platformMatch =
        query.source === 'steam'
          ? game.platform === 'Steam'
          : query.source === 'lutris'
            ? game.platform === 'Lutris'
            : query.source === 'emulator'
              ? game.platform === 'Emulador'
              : query.source === 'heroic'
                ? game.platform === 'Epic' || game.platform === 'GOG'
                : false;
      const hasSource =
        game.source === query.source ||
        game.sources.some((source) => source.type === query.source) ||
        platformMatch;
      if (!hasSource) return false;
    }
    if (!search) return true;
    const haystack = normalizeTitle(
      [game.title, game.platformLabel, game.genre, game.consoleSystem ?? ''].join(' '),
    );
    return search.split(' ').every((word) => haystack.includes(word));
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    if (query.collection === 'recent' || query.sort === 'recent') {
      const timeA = a.lastPlayed ? Date.parse(a.lastPlayed) : 0;
      const timeB = b.lastPlayed ? Date.parse(b.lastPlayed) : 0;
      if (timeA !== timeB) return timeB - timeA;
      return a.title.localeCompare(b.title, query.language);
    }
    if (query.sort === 'hours') {
      if (a.hoursPlayed !== b.hoursPlayed) return b.hoursPlayed - a.hoursPlayed;
      return a.title.localeCompare(b.title, query.language);
    }
    if (query.sort === 'added') {
      const timeA = Date.parse(a.addedAt) || 0;
      const timeB = Date.parse(b.addedAt) || 0;
      if (timeA !== timeB) return timeB - timeA;
      return a.title.localeCompare(b.title, query.language);
    }
    return a.title.localeCompare(b.title, query.language);
  });

  return sorted;
}

/** Registra uma sessão de jogo. Com durationSeconds = 0, só atualiza último acesso e contagem. */
export function applySession(game: Game, durationSeconds: number, nowIso = new Date().toISOString()): Game {
  const seconds = Number.isFinite(durationSeconds) && durationSeconds > 0 ? durationSeconds : 0;
  const hours = Math.round((game.hoursPlayed + seconds / 3600) * 100) / 100;
  return {
    ...game,
    hoursPlayed: hours,
    lastPlayed: nowIso,
    playCount: (game.playCount || 0) + 1,
  };
}

export function formatDuration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.round(totalSeconds));
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest > 0 ? `${hours} h ${String(rest).padStart(2, '0')} min` : `${hours} h`;
}

export const SOURCE_FILTER_ORDER: SourceFilter[] = [
  'all',
  'steam',
  'heroic',
  'lutris',
  'emulator',
  'manual',
];

export const SORT_ORDER: LibrarySort[] = ['title', 'recent', 'hours', 'added'];

export const SOURCE_LABEL_KEYS: Record<SourceFilter, string> = {
  all: 'source.all',
  steam: 'source.steam',
  heroic: 'source.heroic',
  lutris: 'source.lutris',
  emulator: 'source.emulator',
  manual: 'source.manual',
};

export function parseArgsLine(line: string): string[] {
  const args: string[] = [];
  const regex = /"([^"]*)"|'([^']*)'|(\S+)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(line)) !== null) {
    const value = match[1] ?? match[2] ?? match[3] ?? '';
    if (value) args.push(value);
  }
  return args;
}

/** Formata o último acesso. Aceita data ISO ou texto antigo do Pad2PS 1.x. */
export function formatLastPlayed(value: string | undefined, language: string, neverLabel: string): string {
  if (!value) return neverLabel;
  const time = Date.parse(value);
  if (Number.isNaN(time)) return value;
  try {
    return new Date(time).toLocaleDateString(language, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return value;
  }
}

export function platformLabelFor(source: GameSourceId, platform?: Platform): string {
  if (platform) return platform;
  switch (source) {
    case 'steam':
      return 'Steam';
    case 'heroic':
      return 'Heroic';
    case 'lutris':
      return 'Lutris';
    case 'emulator':
      return 'Emulador';
    default:
      return 'Outro';
  }
}
