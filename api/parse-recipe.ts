import { parseRecipe, readSource } from '../server/parseRecipe';

const MAX_BODY_BYTES = 8_000_000;

/**
 * POST /api/parse-recipe — reads a recipe from text, a link or a photo.
 * Uses the standard Web Request/Response, so it runs on most serverless hosts.
 * Nothing is stored: the recipe is read, returned and discarded.
 */
export async function POST(request: Request): Promise<Response> {
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY_BYTES) {
    return json({ ok: false, message: 'That’s too big to read. Try a smaller photo.' }, 413);
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, message: 'Something went wrong sending your recipe. Please try again.' }, 400);
  }
  const source = readSource(body);
  if (!source) return json({ ok: false, message: 'Something went wrong sending your recipe. Please try again.' }, 400);

  try {
    const result = await parseRecipe(source);
    return json(result, 200);
  } catch (error) {
    console.error('Unexpected error reading recipe:', error);
    return json({ ok: false, message: 'Something went wrong reading your recipe. Please try again.' }, 500);
  }
}

function json(data: unknown, status: number): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });
}
