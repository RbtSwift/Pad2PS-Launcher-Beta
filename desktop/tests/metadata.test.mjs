import { expect, test } from 'bun:test';
import library from '../electron/library.cjs';

test('busca metadata respeitando prioridade e normaliza dados das fontes', async () => {
  const fetchImpl = async (url) => {
    if (url.includes('/search/autocomplete/')) {
      return new Response(JSON.stringify({ data: [{ id: 44, name: 'Example' }] }));
    }
    if (url.includes('/games/id/44')) {
      return new Response(
        JSON.stringify({ data: [{ id: 44, name: 'Example', release_date: '2020-10-03' }] }),
      );
    }
    if (url.includes('/api/storesearch/')) {
      return new Response(JSON.stringify({ items: [{ id: 570, name: 'Example' }] }));
    }
    if (url.includes('/api/appdetails')) {
      return new Response(
        JSON.stringify({
          570: {
            data: {
              type: 'game',
              name: 'Example',
              release_date: { date: 'Oct 3, 2020' },
              genres: [{ description: 'Action' }],
              short_description: 'Example description',
              header_image: 'https://example.test/header.jpg',
            },
          },
        }),
      );
    }
    return new Response('{}', { status: 404 });
  };

  const response = await library.searchMetadata({
    query: 'Example',
    priority: ['steamgriddb', 'steam'],
    apiKey: 'test-key',
    language: 'en-US',
    fetchImpl,
  });

  expect(response.results.map((game) => game.source)).toEqual(['steamgriddb', 'steam']);
  expect(response.results[1]).toMatchObject({
    title: 'Example',
    releaseYear: 2020,
    genre: 'Action',
    steamAppId: 570,
  });
  expect(response.errors).toEqual([]);
});
