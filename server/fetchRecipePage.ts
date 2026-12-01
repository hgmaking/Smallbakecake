/**
 * Fetches a recipe web page for the recipe reader.
 *
 * Most recipe sites include a machine-readable copy of the recipe
 * (schema.org "Recipe" JSON-LD) for search engines. We use that when it's
 * there, since it's short and clean; otherwise we fall back to the page text.
 */

const MAX_BYTES = 3_000_000;
const MAX_TEXT_CHARS = 150_000;
const MAX_REDIRECTS = 3;
const TIMEOUT_MS = 10_000;

export class PageError extends Error {}

export type PageContent = { kind: 'structured'; json: string } | { kind: 'text'; text: string };

/** Only public http(s) addresses: no local machines or private networks. */
export function checkUrl(raw: string): URL {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    throw new PageError('That doesn’t look like a web address. It should start with https://');
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new PageError('That doesn’t look like a web address. It should start with https://');
  }
  if (url.username || url.password || (url.port && url.port !== '80' && url.port !== '443')) {
    throw new PageError('We can’t open that address.');
  }
  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  const isIpLiteral = /^[\d.]+$/.test(host) || host.includes(':');
  if (
    isIpLiteral ||
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    !host.includes('.')
  ) {
    throw new PageError('We can’t open that address.');
  }
  return url;
}

export async function fetchRecipePage(raw: string, fetchImpl: typeof fetch = fetch): Promise<PageContent> {
  let url = checkUrl(raw);
  let response: Response | undefined;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    try {
      response = await fetchImpl(url, {
        redirect: 'manual',
        signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: { accept: 'text/html,application/xhtml+xml', 'user-agent': 'Mozilla/5.0 (compatible; RecipeReader/1.0)' },
      });
    } catch {
      throw new PageError('We couldn’t reach that website. Check the link, or copy and paste the recipe instead.');
    }
    const location = response.headers.get('location');
    if (response.status >= 300 && response.status < 400 && location) {
      url = checkUrl(new URL(location, url).toString());
      continue;
    }
    break;
  }
  if (!response || (response.status >= 300 && response.status < 400)) {
    throw new PageError('That website kept redirecting. Copy and paste the recipe instead.');
  }
  if (!response.ok) {
    throw new PageError('That website didn’t let us read the recipe. Copy and paste it instead.');
  }
  const type = response.headers.get('content-type') ?? '';
  if (!type.includes('html')) {
    throw new PageError('That link isn’t a web page. Copy and paste the recipe instead.');
  }
  const length = Number(response.headers.get('content-length') ?? 0);
  if (length > MAX_BYTES) throw new PageError('That page is too big to read. Copy and paste the recipe instead.');
  const html = await response.text();
  if (html.length > MAX_BYTES) throw new PageError('That page is too big to read. Copy and paste the recipe instead.');

  const structured = findRecipeJsonLd(html);
  if (structured) return { kind: 'structured', json: JSON.stringify(structured) };

  const text = htmlToText(html);
  if (text.length > MAX_TEXT_CHARS) {
    throw new PageError('That page has too much on it to find the recipe. Copy and paste the recipe instead.');
  }
  return { kind: 'text', text };
}

/** Finds a schema.org Recipe in the page's JSON-LD, keeping only the useful fields. */
export function findRecipeJsonLd(html: string): Record<string, unknown> | null {
  const scripts = html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi);
  for (const [, body] of scripts) {
    let data: unknown;
    try {
      data = JSON.parse(body.trim());
    } catch {
      continue;
    }
    const recipe = findRecipe(data);
    if (recipe) {
      const keep = ['name', 'recipeYield', 'recipeIngredient', 'recipeInstructions', 'cookTime', 'totalTime', 'description'];
      return Object.fromEntries(keep.filter((k) => k in recipe).map((k) => [k, recipe[k]]));
    }
  }
  return null;
}

function findRecipe(node: unknown): Record<string, unknown> | null {
  if (Array.isArray(node)) {
    for (const item of node) {
      const found = findRecipe(item);
      if (found) return found;
    }
    return null;
  }
  if (node && typeof node === 'object') {
    const obj = node as Record<string, unknown>;
    const type = obj['@type'];
    if (type === 'Recipe' || (Array.isArray(type) && type.includes('Recipe'))) return obj;
    if (obj['@graph']) return findRecipe(obj['@graph']);
  }
  return null;
}

function htmlToText(html: string): string {
  return html
    .replace(/<(script|style|noscript|svg|nav|footer|header)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<br\s*\/?>|<\/(p|li|h\d|div|tr)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;|&rsquo;/g, '’')
    .replace(/&quot;/g, '"')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n')
    .trim();
}
