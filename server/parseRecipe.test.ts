// @vitest-environment node
import Anthropic from '@anthropic-ai/sdk';
import { type ParsedRecipe } from '../src/recipe/schema';
import { checkUrl, findRecipeJsonLd } from './fetchRecipePage';
import { MODEL, parseRecipe, readSource } from './parseRecipe';

const sponge: ParsedRecipe = {
  isRecipe: true,
  title: 'Victoria sponge',
  ingredients: [
    { name: 'butter', quantity: 225, unit: 'g', originalText: '225g butter' },
    { name: 'eggs', quantity: 4, unit: 'egg', originalText: '4 eggs' },
  ],
  sourceTin: { shape: 'round', diameterCm: 20, sideCm: null, lengthCm: null, widthCm: null, count: 2 },
  eggSize: 'large',
  ovenTemperatureC: 180,
  fanOven: false,
  bakeMinutes: 25,
  method: ['Cream the butter and sugar.'],
  conversions: [],
};

function fakeClient(result: Partial<{ parsed_output: ParsedRecipe | null; stop_reason: string }> | Error) {
  const parse = vi.fn(async () => {
    if (result instanceof Error) throw result;
    return { stop_reason: 'end_turn', parsed_output: null, ...result };
  });
  return { client: { beta: { messages: { parse } } } as unknown as Anthropic, parse };
}

describe('parseRecipe', () => {
  it('sends pasted text to Claude and returns the recipe', async () => {
    const { client, parse } = fakeClient({ parsed_output: sponge });
    const result = await parseRecipe({ kind: 'text', text: '225g butter, 4 eggs, 225g flour, 225g sugar' }, { client });
    expect(result).toEqual({ ok: true, recipe: sponge });
    const params = parse.mock.calls[0][0 as never] as Record<string, any>;
    expect(params.model).toBe(MODEL);
    expect(params.fallbacks).toBe('default');
    expect(params.betas).toContain('server-side-fallback-2026-07-01');
    expect(params.output_config.effort).toBe('low');
    expect(params.messages[0].content[0].text).toContain('<recipe>');
  });

  it('sends photos as images', async () => {
    const { client, parse } = fakeClient({ parsed_output: sponge });
    await parseRecipe({ kind: 'image', mediaType: 'image/jpeg', data: 'aGVsbG8=' }, { client });
    const params = parse.mock.calls[0][0 as never] as Record<string, any>;
    expect(params.messages[0].content[0]).toMatchObject({
      type: 'image',
      source: { type: 'base64', media_type: 'image/jpeg', data: 'aGVsbG8=' },
    });
  });

  it('reads structured recipe data from a web page without sending the whole page', async () => {
    const { client, parse } = fakeClient({ parsed_output: sponge });
    const html = `<html><head><script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [{ '@type': 'WebPage' }, { '@type': 'Recipe', name: 'Sponge', recipeIngredient: ['225g butter'], author: 'x' }],
    })}</script></head><body>Lots of adverts</body></html>`;
    const fetchImpl = vi.fn(async () => new Response(html, { headers: { 'content-type': 'text/html' } }));
    const result = await parseRecipe({ kind: 'url', url: 'https://example.co.uk/sponge' }, { client, fetchImpl });
    expect(result.ok).toBe(true);
    const text = (parse.mock.calls[0][0 as never] as Record<string, any>).messages[0].content[0].text as string;
    expect(text).toContain('225g butter');
    expect(text).not.toContain('adverts');
    expect(text).not.toContain('author');
  });

  it('asks the baker to paste the recipe when a site blocks us', async () => {
    const { client, parse } = fakeClient({ parsed_output: sponge });
    const fetchImpl = vi.fn(async () => new Response('Forbidden', { status: 403, headers: { 'content-type': 'text/html' } }));
    const result = await parseRecipe({ kind: 'url', url: 'https://example.co.uk/sponge' }, { client, fetchImpl });
    expect(result).toEqual({ ok: false, message: expect.stringMatching(/copy and paste/i) });
    expect(parse).not.toHaveBeenCalled();
  });

  it('refuses redirects to private addresses', async () => {
    const { client } = fakeClient({ parsed_output: sponge });
    const fetchImpl = vi.fn(
      async () => new Response(null, { status: 302, headers: { location: 'http://169.254.169.254/latest' } }),
    );
    const result = await parseRecipe({ kind: 'url', url: 'https://example.co.uk/sponge' }, { client, fetchImpl });
    expect(result).toEqual({ ok: false, message: 'We can’t open that address.' });
  });

  it('says so when the input is not a recipe', async () => {
    const { client } = fakeClient({ parsed_output: { ...sponge, isRecipe: false, ingredients: [] } });
    const result = await parseRecipe({ kind: 'text', text: 'This is my shopping list for the week ahead' }, { client });
    expect(result).toEqual({ ok: false, message: expect.stringMatching(/couldn’t find a baking recipe/i) });
  });

  it('handles a refusal without crashing', async () => {
    const { client } = fakeClient({ stop_reason: 'refusal' });
    const result = await parseRecipe({ kind: 'text', text: 'Some recipe text that is long enough' }, { client });
    expect(result.ok).toBe(false);
  });

  it('gives a friendly message when the API key is missing or wrong', async () => {
    const error = new Anthropic.AuthenticationError(401, { type: 'error' }, 'invalid x-api-key', new Headers());
    const { client } = fakeClient(error);
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const result = await parseRecipe({ kind: 'text', text: 'Some recipe text that is long enough' }, { client });
    expect(result).toEqual({ ok: false, message: 'The recipe reader isn’t set up yet. Please try again later.' });
  });

  it('rejects text that is too short to be a recipe without calling Claude', async () => {
    const { client, parse } = fakeClient({ parsed_output: sponge });
    const result = await parseRecipe({ kind: 'text', text: 'cake' }, { client });
    expect(result.ok).toBe(false);
    expect(parse).not.toHaveBeenCalled();
  });
});

describe('checkUrl', () => {
  it.each(['http://localhost:3000', 'http://127.0.0.1/', 'http://[::1]/', 'http://10.0.0.5/', 'file:///etc/passwd', 'http://intranet/', 'https://user:pw@site.com'])(
    'blocks %s',
    (url) => {
      expect(() => checkUrl(url)).toThrow();
    },
  );

  it('allows ordinary recipe sites', () => {
    expect(checkUrl('https://www.bbcgoodfood.com/recipes/classic-victoria-sandwich-recipe').hostname).toBe(
      'www.bbcgoodfood.com',
    );
  });
});

describe('findRecipeJsonLd', () => {
  it('returns null when a page has no recipe data', () => {
    expect(findRecipeJsonLd('<script type="application/ld+json">{"@type":"Article"}</script>')).toBeNull();
  });
});

describe('readSource', () => {
  it('only accepts known request shapes', () => {
    expect(readSource({ kind: 'text', text: 'x' })).toEqual({ kind: 'text', text: 'x' });
    expect(readSource({ kind: 'image', mediaType: 'image/gif', data: 'x' })).toBeNull();
    expect(readSource({ kind: 'shell', cmd: 'rm' })).toBeNull();
    expect(readSource(null)).toBeNull();
  });
});

describe('unexpected failures', () => {
  it('turns an unknown error, like a missing key, into a calm message', async () => {
    const { client } = fakeClient(new Error('Could not resolve authentication method'));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const result = await parseRecipe({ kind: 'text', text: 'Some recipe text that is long enough' }, { client });
    expect(result).toEqual({ ok: false, message: 'The recipe reader isn’t working right now. Please try again later.' });
  });
});
