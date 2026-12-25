# Animal Clobbering

A turn-based Animal Crossing villager battle game, built with Svelte 5 + Vite.

Requires Node.js 20.19+ or 22.12+ (see `.nvmrc`).

## Development

```sh
npm install
npm run dev
```

Vite serves static files from `public/` at the site root, so the game loads villager data from `/api/villagers.json` locally with no external API or CORS setup.

## Build

```sh
npm run build
npm run preview
```

The production bundle is written to `dist/`, including the villager JSON and self-hosted icons/portraits.

## Villager data

The dataset in `public/api/` is a clone of the archived [ACNHAPI](https://github.com/alexislours/ACNHAPI) `villagers.json` (CC BY 4.0 data; villager images are Nintendo property). `icon_uri` and `image_uri` are rewritten to local `/api/villagers/...` paths. To refresh it:

```sh
node scripts/fetch-villagers.mjs
```

## Deployment

- **Netlify:** connect the repo; `netlify.toml` sets build command `npm run build` and publish directory `dist`.
- **Vercel:** import the repo; `vercel.json` uses the Vite preset with output directory `dist`.
