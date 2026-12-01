import type { Plugin } from 'vite';

/** Serves /api/parse-recipe from the Vite dev server, so the app works locally. */
export function devApi(): Plugin {
  return {
    name: 'smallbake-dev-api',
    configureServer(server) {
      server.middlewares.use('/api/parse-recipe', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end();
          return;
        }
        const chunks: Buffer[] = [];
        for await (const chunk of req) chunks.push(chunk as Buffer);
        const request = new Request('http://localhost/api/parse-recipe', {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'content-length': String(Buffer.concat(chunks).length) },
          body: Buffer.concat(chunks),
        });
        // Loaded per request so code changes apply without restarting the dev server.
        const { POST } = (await server.ssrLoadModule('/api/parse-recipe.ts')) as typeof import('../api/parse-recipe');
        const response = await POST(request);
        res.statusCode = response.status;
        response.headers.forEach((value, key) => res.setHeader(key, value));
        res.end(await response.text());
      });
    },
  };
}
