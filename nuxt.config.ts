import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { defineEventHandler, sendRedirect } from 'h3'
import app from './package.json'
import { disclaimerPage, docsPages } from './app/data/docs'

const require = createRequire(import.meta.url)
const soaringSymbolsDir = resolve(
  require.resolve('soaring-symbols/package.json'),
  '..',
)
const airlinesDir = resolve(soaringSymbolsDir, 'dist/airlines')
const airlinesFile = resolve(soaringSymbolsDir, 'dist/airlines.json')
// Where each airline's hubs are, for the globe on its page
const airportsFile = resolve(soaringSymbolsDir, 'dist/airports.json')
// The alliances airlines name, and the marks of those the collection has
// (from soaring-symbols 0.4.0)
const alliancesFile = resolve(soaringSymbolsDir, 'dist/alliances.json')
const allianceAssetsDir = resolve(soaringSymbolsDir, 'dist/alliances')
const alliances: { slug: string }[] = JSON.parse(
  readFileSync(alliancesFile, 'utf8'),
)
const airlines: {
  slug: string
  aliases?: { slug?: string }[]
  former?: { slug?: string }[]
}[] = JSON.parse(readFileSync(airlinesFile, 'utf8'))
// A renamed airline's page moves to its new slug; old links get a permanent
// redirect (the slugs in `former`, from soaring-symbols 0.3.2), and so do
// the slugs of its other names (`aliases`: /airlines/swiss for Swiss
// International Air Lines). Its SVGs stay at the old path too, since the
// package ships them there.
const formerSlugRedirects = Object.fromEntries(
  airlines.flatMap((airline) =>
    [...(airline.aliases ?? []), ...(airline.former ?? [])]
      .flatMap(({ slug }) => (slug ? [slug] : []))
      .map((slug) => [
        `/airlines/${slug}`,
        {
          redirect: {
            to: `/airlines/${airline.slug}`,
            statusCode: 301 as const,
          },
        },
      ]),
  ),
)
// Changes with the package's code, for the `vite` plugin below
const soaringSymbolsHash = readdirSync(resolve(soaringSymbolsDir, 'dist'), {
  recursive: true,
  encoding: 'utf8',
})
  .filter((file) => file.endsWith('.js'))
  .sort()
  .reduce(
    (hash, file) =>
      hash.update(readFileSync(resolve(soaringSymbolsDir, 'dist', file))),
    createHash('sha256'),
  )
  .digest('hex')
  .slice(0, 8)
// Country flags, served as files so each loads once, cached, and only where
// it is shown: a few carry detailed arms that would weigh down every page
const flagsDir = resolve(
  require.resolve('flag-icons/package.json'),
  '..',
  'flags/4x3',
)

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  css: ['~/assets/main.css'],

  modules: [
    // Listed even though @nuxt/ui installs it too: without this entry,
    // nuxt-og-image doesn't hand the site fonts to the social cards
    '@nuxt/fonts',
    '@nuxt/ui',
    // After @nuxt/ui, whose prose components then style the Markdown
    '@nuxt/content',
    '@nuxt/image',
    'nuxt-og-image',
  ],

  compatibilityDate: '2025-07-15',

  // Off unless NUXT_DEVTOOLS=true: its command palette takes ⌘K (Ctrl+K)
  // before the site's search, even with its panel hidden
  devtools: { enabled: process.env.NUXT_DEVTOOLS === 'true' },

  // nuxt.config.ts and modules/ run in Node: give them its types
  typescript: {
    nodeTsConfig: { compilerOptions: { types: ['node'] } },
  },

  fonts: {
    defaults: {
      weights: [400, 600, 800],
    },
  },

  // The docs pages, written in Markdown under content/docs. Every one is
  // prerendered, and a navigation in the browser loads its payload, so the
  // Worker never queries the content database
  content: {
    // Node's own SQLite (Node 22.5 or later) for the build, with nothing
    // native to compile
    experimental: { sqliteConnector: 'native' },
    // Code blocks in Catppuccin: Latte in light mode, Macchiato in dark,
    // Frappé where neither applies
    build: {
      markdown: {
        highlight: {
          theme: {
            default: 'catppuccin-frappe',
            light: 'catppuccin-latte',
            dark: 'catppuccin-macchiato',
          },
        },
      },
    },
  },

  routeRules: formerSlugRedirects,

  // Read by nuxt-og-image for absolute image URLs, and by the sitemap
  site: {
    url: app.homepage,
    name: app.displayName,
  },

  ogImage: {
    // Every page with a social card is prerendered, so the images are built
    // once at build time and the Worker ships no renderer
    zeroRuntime: true,
    defaults: {
      height: 630,
    },
  },

  alias: {
    '#airlines-data': airlinesFile,
    '#airports-data': airportsFile,
    '#alliances-data': alliancesFile,
  },

  runtimeConfig: {
    public: {
      site: {
        name: app.displayName,
        description: app.description,
        homepage: app.homepage,
      },
    },
  },

  hooks: {
    // nuxt-og-image reads local images from public/ while prerendering, and
    // the SVGs are served from the package instead; mount them where it looks
    'nitro:init'(nitro) {
      nitro.hooks.hook('prerender:config', (config) => {
        config.storage ||= {}
        config.storage['root:public:airlines'] = {
          driver: 'fs-lite',
          base: airlinesDir,
        }
        config.storage['root:public:alliances'] = {
          driver: 'fs-lite',
          base: allianceAssetsDir,
        }
      })
    },
  },

  vite: {
    optimizeDeps: {
      exclude: ['soaring-symbols'],
    },
    // Does nothing but carry the hash in its name. Vite serves the package's
    // files as `?v=<hash>`, cached by the browser for a year, and that hash
    // comes from the lockfile and the config (plugin names included), not
    // the files: without this, a browser that had seen `bun run dev` kept
    // the release's code under `bun run dev:local`, linking marks to
    // jsDelivr, where unreleased ones don't exist.
    plugins: [{ name: `soaring-symbols-${soaringSymbolsHash}` }],
  },

  // The dev server's static files, under the same prefix as these pages, fail
  // on a query right after it (/airlines?q=air, as the filters write it): add
  // the slash they expect
  devServerHandlers: ['/airlines', '/alliances'].map((route) => ({
    route,
    handler: defineEventHandler((event) =>
      event.path.startsWith('?')
        ? sendRedirect(event, `${route}/${event.path}`)
        : undefined,
    ),
  })),

  nitro: {
    publicAssets: [
      {
        baseURL: '/airlines',
        dir: airlinesDir,
        // Airline pages live under the same prefix as the SVGs
        fallthrough: true,
      },
      // Alliance marks, under the prefix of the alliance pages like the
      // airlines'
      { baseURL: '/alliances', dir: allianceAssetsDir, fallthrough: true },
      { baseURL: '/flags', dir: flagsDir, maxAge: 60 * 60 * 24 * 365 },
    ],
    // The image API reads the SVGs to tint and render them, and a Worker
    // cannot read its static files: bundle a copy of the airlines' and the
    // alliances' as server assets
    serverAssets: [
      { baseName: 'airlines', dir: airlinesDir },
      { baseName: 'alliances', dir: allianceAssetsDir },
    ],
    // Lets the image API import resvg's WebAssembly module
    experimental: {
      wasm: true,
    },
    // The airline data only changes with a package release, so every page
    // is built ahead of time and served as a static file
    prerender: {
      // Write /airlines.html rather than /airlines/index.html: Workers serves a
      // folder index only at its trailing-slash URL and redirects to it,
      // which would put every page one redirect away from its canonical URL
      autoSubfolderIndex: false,
      crawlLinks: true,
      routes: [
        '/',
        '/airlines',
        '/validate',
        '/ecosystem',
        ...docsPages.map((page) => page.path),
        '/used-by',
        '/brand',
        '/changelog',
        '/alliances',
        '/privacy',
        '/terms',
        disclaimerPage.path,
        '/sitemap.xml',
        '/llms.txt',
        '/llms-full.txt',
        ...airlines.map((airline) => `/airlines/${airline.slug}`),
        ...alliances.map((alliance) => `/alliances/${alliance.slug}`),
      ],
      failOnError: true,
      // The MCP server answers POSTs only, so a link to it must not be
      // crawled
      ignore: ['/mcp'],
    },
  },
})
