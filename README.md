# Smallbakecake

A new product project. All content here is fictional or public sample material.

## Running locally

```bash
npm install
npm run dev     # http://localhost:5173
npm test
```

Reading recipes (text, links and photos) uses the Claude API through a small
server function in `api/parse-recipe.ts`. To try it locally, copy
`.env.example` to `.env.local` and add your own Anthropic API key. The key is
only used on the server side and is never sent to the browser. Nothing a baker
shares is stored.
