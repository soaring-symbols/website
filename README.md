# Soaring Symbols website

The site for [Soaring Symbols](https://github.com/soaring-symbols/soaring-symbols), a curated collection of airline logos, icons and brand colors in SVG. Browse the collection, download any mark, and check new SVGs against the contribution guidelines.

Live at <https://soaringsymbols.org>.

## Pages

- `/airlines` and `/airlines/[slug]`: every airline, with its marks (color, monochrome and dark side by side, plus earlier ones), codes, hubs, founding year, former names, alliance, and the airlines it succeeded or was succeeded by
- `/alliances` and `/alliances/[slug]`: each alliance's marks, slogan and members, past ones included
- `/validate`: checks SVGs against the contribution guidelines and fixes what it can, in the browser
- `/ecosystem`: every integration (npm, CDN, the API, the MCP server, the apps and plugins and more), with each one's main uses
- `/docs` and its pages: the JavaScript API, the CDN, the React, Vue and Svelte components, the JSON and image API and the MCP server. The package's own references are read from it: `API.md` from `node_modules`, each framework package's `README.md` from jsDelivr at build time, the rest written in `content/docs/` (`app/data/docs.ts` lists them)
- `/changelog`: the package's releases, from the notes files in its repository, and what changed around it
- `/brand`: the Soaring Symbols logos and icons, to download
- `/privacy` and `/terms`: the privacy policy and terms of service, for the website, the API, the package and every app (the app stores ask for both)
- `/api/airlines` and `/api/alliances`: JSON and image API, no key needed (every parameter on `/docs/api`)
- `/mcp`: MCP server over Streamable HTTP, so AI assistants can search airlines and fetch their marks (`server/utils/mcp.ts`; setup on the ecosystem page)
- `/llms.txt` and `/llms-full.txt`: what the site, the API, the MCP server and the package offer, for AI assistants ([llmstxt.org](https://llmstxt.org)); the full one adds a line per airline and alliance (`server/utils/llms.ts`)

## Development

The airline data and SVGs come from the `soaring-symbols` npm package, so a version bump there is all it takes to update the collection.

```bash
bun install
bun run dev
```

To see changes to the package before they are released, with its repository checked out next to this one (or at `SOARING_SYMBOLS_PATH`):

```bash
bun run dev:local
```

It builds the package, copies its `dist/` into `node_modules` and starts the dev server reading the release notes and the package's docs from the same checkout, so everything comes from it (`node scripts/use-local-package.mjs --no-build` only copies). Restart it after each change to the package, since `nuxt.config.ts` reads the data when the server starts. The next `bun run dev` goes back to the release (`node scripts/use-local-package.mjs --restore` does too, before a `bun run build`).

Otherwise the changelog's Package tab reads the release notes (`releases/` in the package's repository) from its `main` on GitHub, at build time and when the dev server starts, and the docs pages read from the package (`API.md`, `UPGRADING.md`, `DISCLAIMER.md`, the framework packages' READMEs) come from the installed release and jsDelivr. `bun run dev:local` is how to preview notes and docs not yet on `main`.

Nuxt DevTools is off, since its command palette takes ⌘K before the site's search. Set `NUXT_DEVTOOLS=true` in `.env` and restart the dev server to turn it on.

## Deployment

The site runs on Cloudflare Workers through Workers Builds. Nitro merges `wrangler.jsonc` into the config it generates in `.output/server`, so keep Worker settings in that file rather than in the dashboard.

Every page, the sitemap and the social card images (`app/components/OgImage/`) are prerendered at build time, one page per airline in the package, so the Worker mostly serves static files.

To try a production build locally:

```bash
WORKERS_CI=1 bun run build
npx wrangler --cwd .output dev
```

## Roadmap

### Website

- [ ] Run ESLint again, once typescript-eslint supports TypeScript 7 (or pin TypeScript 6 for linting)

### Ecosystem

Plans for the API on this site and for other integrations are tracked in the [main repository's roadmap](https://github.com/soaring-symbols/soaring-symbols#roadmap), so they don't need updating in two places. The integrations shown on the ecosystem page and the homepage, shipped or in development, are listed in `app/data/ecosystem.ts`.

## License

The site's code is [MIT](LICENSE). The airline and alliance marks it shows are trademarks of their owners and are not covered by it (see the package's [Disclaimer](https://github.com/soaring-symbols/soaring-symbols/blob/main/DISCLAIMER.md)), and neither is the Soaring Symbols name and mark.
