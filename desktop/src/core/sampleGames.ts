import type { Game } from './models';

type SampleInput = Pick<
  Game,
  | 'id'
  | 'title'
  | 'platform'
  | 'platformLabel'
  | 'genre'
  | 'releaseYear'
  | 'favorite'
  | 'hoursPlayed'
  | 'lastPlayed'
  | 'accent'
  | 'accent2'
  | 'description'
  | 'playCount'
  | 'addedAt'
>;

function sampleGame(input: SampleInput): Game {
  return {
    ...input,
    source: 'manual',
    sources: [{ type: 'manual', id: `sample-${input.id}`, label: 'Exemplo' }],
    command: '',
    args: [],
    coverSource: 'generated',
    sample: true,
  };
}

// Jogos de demonstração da biblioteca inicial. O usuário pode editar ou remover.
export const SAMPLE_GAMES: Game[] = [
  sampleGame({
    id: 'neon-drift',
    title: 'Neon Drift',
    platform: 'Steam',
    platformLabel: 'Steam',
    genre: 'Corrida arcade',
    releaseYear: 2025,
    favorite: true,
    hoursPlayed: 24.5,
    lastPlayed: '2026-12-30T10:00:00.000Z',
    accent: '#FF2E93',
    accent2: '#6C2BFF',
    description:
      'Corridas noturnas em uma cidade de neon. Derrape pelas avenidas, domine atalhos e suba no ranking com os amigos.',
    playCount: 18,
    addedAt: '2026-12-20T12:00:00.000Z',
  }),
  sampleGame({
    id: 'starbound-echoes',
    title: 'Starbound Echoes',
    platform: 'GOG',
    platformLabel: 'GOG',
    genre: 'Aventura espacial',
    releaseYear: 2024,
    favorite: true,
    hoursPlayed: 62.0,
    lastPlayed: '2026-12-29T19:00:00.000Z',
    accent: '#00F0FF',
    accent2: '#2563EB',
    description:
      'Explore planetas esquecidos, converse com civilizações antigas e monte sua nave em uma aventura de exploração espacial.',
    playCount: 31,
    addedAt: '2026-12-18T12:00:00.000Z',
  }),
  sampleGame({
    id: 'crimson-hollow',
    title: 'Crimson Hollow',
    platform: 'Epic',
    platformLabel: 'Epic Games',
    genre: 'Terror e sobrevivência',
    releaseYear: 2023,
    favorite: false,
    hoursPlayed: 11.2,
    lastPlayed: '2026-12-27T21:00:00.000Z',
    accent: '#DC2626',
    accent2: '#7F1D1D',
    description:
      'Um suspense sombrio em uma vila isolada. Resolva mistérios, economize recursos e sobreviva até o amanhecer.',
    playCount: 9,
    addedAt: '2026-12-15T12:00:00.000Z',
  }),
  sampleGame({
    id: 'pixel-knights',
    title: 'Pixel Knights',
    platform: 'Emulador',
    platformLabel: 'Emulador',
    genre: 'Plataforma 16-bit',
    releaseYear: 1996,
    favorite: true,
    hoursPlayed: 18.8,
    lastPlayed: '2026-12-22T18:00:00.000Z',
    accent: '#FF8906',
    accent2: '#FF4D6D',
    description:
      'Aventura clássica em pixel art com castelos, chefes e uma trilha sonora inesquecível.',
    playCount: 14,
    addedAt: '2026-12-10T12:00:00.000Z',
  }),
  sampleGame({
    id: 'garden-of-light',
    title: 'Garden of Light',
    platform: 'Steam',
    platformLabel: 'Steam',
    genre: 'Aconchego e fazenda',
    releaseYear: 2025,
    favorite: false,
    hoursPlayed: 31.0,
    lastPlayed: '2026-12-23T15:00:00.000Z',
    accent: '#F472B6',
    accent2: '#C084FC',
    description:
      'Cultive flores mágicas, decore sua cabana e faça amizade com os moradores de uma vila tranquila.',
    playCount: 22,
    addedAt: '2026-12-08T12:00:00.000Z',
  }),
  sampleGame({
    id: 'velocity-gt',
    title: 'Velocity GT',
    platform: 'Lutris',
    platformLabel: 'Lutris',
    genre: 'Corrida',
    releaseYear: 2022,
    favorite: false,
    hoursPlayed: 47.3,
    lastPlayed: '2026-12-16T20:00:00.000Z',
    accent: '#0070D1',
    accent2: '#38BDF8',
    description:
      'Carros licenciados, pistas do mundo todo e um modo carreira completo para os fãs de velocidade.',
    playCount: 27,
    addedAt: '2026-12-05T12:00:00.000Z',
  }),
  sampleGame({
    id: 'synth-runners',
    title: 'Synth Runners',
    platform: 'Steam',
    platformLabel: 'Steam',
    genre: 'Ritmo e ação',
    releaseYear: 2024,
    favorite: false,
    hoursPlayed: 8.6,
    lastPlayed: '2026-12-26T22:00:00.000Z',
    accent: '#FF6B00',
    accent2: '#FF2E93',
    description:
      'Pule, desvie e acompanhe o ritmo em fases que misturam synthwave, neon e desafios de precisão.',
    playCount: 7,
    addedAt: '2026-12-02T12:00:00.000Z',
  }),
  sampleGame({
    id: 'emerald-tactics',
    title: 'Emerald Tactics',
    platform: 'GOG',
    platformLabel: 'GOG',
    genre: 'Estratégia tática',
    releaseYear: 2021,
    favorite: false,
    hoursPlayed: 73.9,
    lastPlayed: '2026-12-01T17:00:00.000Z',
    accent: '#00FF88',
    accent2: '#0F766E',
    description:
      'Monte seu esquadrão, planeje cada turno e defenda o reino em batalhas por tabuleiro cheias de estratégia.',
    playCount: 40,
    addedAt: '2026-11-28T12:00:00.000Z',
  }),
];
