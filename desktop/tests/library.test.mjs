import { describe, expect, test } from 'bun:test';
import { filterAndSortGames } from '../src/core/library.ts';
import { normalizeGame, normalizeSettings } from '../src/core/storage.ts';
import { SAMPLE_GAMES } from '../src/core/sampleGames.ts';

describe('biblioteca avançada', () => {
  test('filtra jogos ocultos e aplica coleções inteligentes', () => {
    const recentInstalled = {
      ...SAMPLE_GAMES[0],
      id: 'recent-installed',
      title: 'Recent Installed',
      favorite: true,
      installPath: '/games/recent',
      lastPlayed: '2026-12-29T12:00:00.000Z',
    };
    const hiddenFavorite = {
      ...SAMPLE_GAMES[1],
      id: 'hidden-favorite',
      favorite: true,
      removedAt: '2026-12-30T12:00:00.000Z',
    };
    const unplayedInstalled = {
      ...SAMPLE_GAMES[2],
      id: 'unplayed-installed',
      favorite: false,
      installPath: '/games/unplayed',
      lastPlayed: undefined,
    };
    const query = {
      search: '',
      source: 'all',
      favoritesOnly: false,
      collection: 'recent',
      platform: 'Steam',
      genre: recentInstalled.genre,
      sort: 'title',
      language: 'en-US',
    };

    expect(
      filterAndSortGames([recentInstalled, hiddenFavorite, unplayedInstalled], query).map(
        (game) => game.id,
      ),
    ).toEqual(['recent-installed']);
    expect(
      filterAndSortGames([recentInstalled, hiddenFavorite, unplayedInstalled], {
        ...query,
        collection: 'installed',
        platform: '',
        genre: '',
      }).map((game) => game.id),
    ).toEqual(['unplayed-installed', 'recent-installed']);
  });

  test('normaliza prioridade metadata sem duplicatas e mantém fontes configuráveis', () => {
    expect(
      normalizeSettings({ metadataPriority: ['steamgriddb', 'steamgriddb', 'invalid'] })
        .metadataPriority,
    ).toEqual(['steamgriddb', 'steam']);
  });

  test('preserva data de ocultação ao normalizar um jogo persistido', () => {
    const hidden = normalizeGame({
      ...SAMPLE_GAMES[0],
      removedAt: '2026-12-30T12:00:00.000Z',
    });

    expect(hidden?.removedAt).toBe('2026-12-30T12:00:00.000Z');
  });
});
