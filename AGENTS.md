# AGENTS.md

Instructions for AI coding agents working on the Soaring Symbols website. `README.md` covers development, deployment and the roadmap; the airline data and SVGs come from the `soaring-symbols` npm package, whose own `AGENTS.md` lives in [soaring-symbols/soaring-symbols](https://github.com/soaring-symbols/soaring-symbols).

## Project

- Nuxt 4 + Vue 3, deployed on Cloudflare Workers. Every page is prerendered (`nitro.prerender.routes` in `nuxt.config.ts`): add a new page there and to `server/routes/sitemap.xml.ts`.
- `app/pages/` pages, `app/components/` components, `app/composables/` shared logic, `app/data/` static data, `app/utils/` helpers, `server/` the JSON and image API.
- `content/docs/` and `app/data/docs.ts`: the docs pages at `/docs/<name>`, rendered by Nuxt Content and Nuxt UI's prose components (`app/pages/docs/[...slug].vue`, collection in `content.config.ts`). `app/data/docs.ts` lists them in sidebar order and feeds the prerendered routes and the sitemap, so a new page goes there: the Worker has no content database, and a docs page that isn't prerendered fails. Pages with a `source` are read from the packages: `API.md` from the installed `soaring-symbols`, and the `README.md` of `@soaring-symbols/react`, `vue` and `svelte` fetched at build time from jsDelivr, at the version of the installed `@soaring-symbols/vue`, into `.data/package-docs/` (the build needs the network, and fails without it). Edit those in soaring-symbols/soaring-symbols, never here. `modules/package-docs.ts` fetches them, gives them their frontmatter and points their relative links at GitHub. Pages written here name the release line (`soaring-symbols@0.6`) in their examples: update them with each minor release.
- `content/changelog/`: the changelog's Ecosystem tab, one Markdown file per app (`<app>.md`, a `## <date>` section per change; the Raycast extension's updates come from its own `CHANGELOG.md`), read through Nuxt Content (collection `changelog` in `content.config.ts`) by `app/pages/changelog.vue`, which `app/data/ecosystem-changelog.ts` turns into the tab's entries. What goes in and how a file is written is in `content/changelog/README.md`: read it before adding a change, such as an app's launch.
- The changelog's Package tab: the package's release notes, `releases/v<version>.md` in soaring-symbols/soaring-symbols (frontmatter `date`, `authors`, optional `title`), cloned from its `main` at build time by Nuxt Content (collection `releases` in `content.config.ts`; the build needs the network), or read from the checkout `RELEASES_CHECKOUT` names in `.env`, to see notes not yet on `main`. `modules/release-notes.ts` copies each one's `title` to `name` and its opening sentence to `summary`, and links pull request numbers. Its GitHub releases are copies of those files: write and fix notes there, never here or on GitHub. A release, or a fix to its notes, shows on the site from its next deploy.
- Data that changes without a package release (GitHub stars, the Raycast extension's changelog) is read while prerendering and again in the browser, and a failed read must never fail the build.

## UI

- Use Nuxt UI components for every UI element rather than custom HTML; they are auto-imported. Site-wide component styles live in `app/app.config.ts`, theme tokens and utilities in `app/assets/main.css`. The Nuxt UI MCP server (`.mcp.json`) has the component docs.
- Icons: Solar's linear style (`solar:*-linear`), `simple-icons:*` for brand logos. Another set only where Solar has nothing fitting (e.g. `carbon:plane`, an aircraft), with a comment saying why.
- Every component works in light and dark mode: use Nuxt UI's color tokens (`text-muted`, `bg-default`, `var(--ui-primary)`) rather than fixed colors.
- Cards are printed as tickets: a header, and a stub below it past a perforation with a notch on either side, outlined in `--ui-border` (`app/assets/main.css`). The changelog's entries get `.printed-ticket` through `changelogVersion` in `app.config.ts`. Every other card is a `UPageCard` in a `UPageGrid` (`as="ul"`, the card's root `li`), printed with `.printed-card` and `variant="naked"`: its leading and body on the ticket, its footer on the stub, each slot's padding in its `ui`, as `EcosystemFeature.vue` (Ecosystem and Used by), `AirlineGridCard.vue` and `alliances/index.vue` do. A card that opens something as a whole lights both parts on hover: it takes `to`, or, to open a slideover, a raw `ULink` over it as `AirlineGridCard.vue` lays one. A new card stays a Nuxt UI component styled this way, never hand-written markup. The homepage's boarding pass (`BoardingPass.vue`) is a ticket of its own, in the departure board's colors.
- Vue files use `<script setup>`, in plain JavaScript by default, with blocks in the order `<template>`, `<script setup>`, `<style scoped>`. `lang="ts"` is fine where types help a caller, such as a component's props or the OgImage templates; nothing type-checks `.vue` files, so types there only help the editor.

### Line up text with `cap-center`

Overpass, the site's font, sits its capitals high in the line box, so text set next to an icon or inside a button, badge or other box looks about a tenth of an em too high. The `cap-center` utility (`app/assets/main.css`) moves it down to line up.

`app.config.ts` already applies it to button, badge and tab labels, radio labels and descriptions, dropdown menu item labels, the navigation menu's link labels, changelog dates and page header titles (`pageHeader.title`), so don't add it to those; check `app.config.ts` for any slot added since. A button label shown on phones only needs `ui: { label: 'block' }`. Add it yourself, without being asked, everywhere else text lines up with an icon or box:

- Text beside an icon in the same row: `<UIcon … /><span class="cap-center">Label</span>`.
- A component whose label `app.config.ts` doesn't cover: add it to that component's slot there rather than on each use, when every use needs it.
- Social cards (`app/components/OgImage/`) lift the mark instead: a dot or icon centered beside text takes `mb-[0.2em]`, with the text size set on their row so `em` matches it.

Leave it off paragraphs and other running text, and never nest it (the shift adds up). Check the result in a zoomed screenshot: the middle of the capitals should sit level with the middle of the icon or box.
