# Smallbakecake

A new product project. All content here is fictional or public sample material.

## Running locally

```bash
npm install
npm run dev     # http://localhost:5173
npm test
```

Small Bake is a static webpage: everything runs in the baker's browser, with
no server, no API key and nothing stored.

## Publishing

The site is published to GitHub Pages at
https://hgmaking.github.io/Smallbakecake/. To publish your latest changes:

```bash
npm run deploy
```

This runs the tests, builds the site and uploads it to the `gh-pages` branch,
which GitHub Pages serves. The new version is live within a minute or two.

To check the published version locally:

```bash
npm run build
npx vite preview   # http://localhost:4173/Smallbakecake/
```
