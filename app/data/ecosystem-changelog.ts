// What changed around the package, for the changelog's Ecosystem tab: the
// website and its API, the CDNs and the apps. The package's own releases come
// from GitHub (useReleases); these happen on each app's schedule, so each is
// dated by when users could have it (deployed, published on its store, or
// ready to install by hand, from a release file or a manifest URL, while its
// store reviews it; never when only developers could build it) rather than
// by a package version. One still in review keeps its ecosystem status, in
// the color of its date, and its launch says how to get it until then. A
// private app, which each user builds and adds to their own workspace while
// no store lists it, counts from when that worked, and keeps its status too.
//
// Only what users notice: a new app, or a feature in one, never small fixes
// or polish. A launch says in one short sentence what the app does, and
// lists in a few `items` what it did then, as its store listing or README
// puts it, without what came later; how to install it is on the ecosystem
// page, which the app's name links to.
// Newest first, one entry per app and change; `app` is an ecosystem entry's
// id (app/data/ecosystem.ts), such as 'json-api' or 'image-api' for the
// website's APIs, 'website' for its pages, or 'react', 'vue' and 'svelte'
// for the framework packages. A change that reaches both gets an entry for
// each. Changes released together, such as the three framework packages,
// share a `group`, any name for them: the page shows the ones on the same
// day as one entry, each app in a row of its own.
// Text in backticks shows as code.
//
// The tab lists every change on its own, newest first, as an arrivals
// board lists flights: an app's first change is its launch, which carries
// where the app stands (landed, in review, in beta), the rest are its
// updates. The Raycast extension keeps its own CHANGELOG.md
// (useRaycastChangelog), whose releases replace its updates here once read;
// its entries below stay as the fallback.
import { ecosystem } from './ecosystem'

const changes: {
  date: string
  app: string
  group?: string
  text: string
  items?: string[]
}[] = [
  {
    date: '2026-12-07',
    app: 'image-api',
    text: 'PNGs sized for Apple Wallet and Google Wallet, and a page with the full API docs.',
    items: [
      '`?preset=apple-wallet` (and `@2x`, `@3x`) fits a logo into a pass’s 160 × 50 box; `?preset=google-wallet` makes a 660 px square that survives Google’s circle.',
      '`?fit=160x50` makes the largest PNG inside a box, `?padding=` adds a margin and `?background=` fills the canvas.',
    ],
  },
  {
    date: '2026-12-03',
    app: 'sketch',
    text: 'Click marks to insert them into Sketch as vector layers. Install it from its GitHub release.',
    items: [
      'Search airlines and alliances by name, IATA or ICAO code, or callsign.',
      'Marks go in the middle of your canvas, or into the selected artboard.',
      'Paint monochrome marks in any color.',
      'Sketch offers later versions in Settings → Plugins, with nothing to download again.',
    ],
  },
  // Counted from the Figma Community: before it, the plugin had to be built
  // from its repository, which only developers would do
  {
    date: '2026-12-02',
    app: 'figma',
    text: 'Click or drag marks onto the Figma or FigJam canvas as vector layers.',
    items: [
      'Search by name, IATA or ICAO code, callsign or a name the airline goes by, like SWISS; alliances too.',
      'Click a mark to insert it, inside the selected frame if there is one, or drag it anywhere on the canvas.',
      'Pick a size from 16 to 256 px, and paint monochrome marks in any color or the airline’s own.',
      'Color, monochrome and dark-background versions side by side, and earlier logos under the years they were used.',
    ],
  },
  {
    date: '2026-12-02',
    app: 'penpot',
    text: 'Click marks to insert them into Penpot as vector layers. Until Penpot Hub lists it, install it from its manifest URL.',
    items: [
      'Search airlines and alliances by name or code.',
      'Marks go in at the center of your view, or into the selected board.',
      'Paint monochrome marks in any color; Penpot keeps your size and color for next time.',
    ],
  },
  {
    date: '2026-11-29',
    app: 'react',
    group: 'packages',
    text: 'AirlineLogo and AllianceLogo for React 18 or later, in Next.js or Remix too.',
  },
  {
    date: '2026-11-29',
    app: 'vue',
    group: 'packages',
    text: 'AirlineLogo and AllianceLogo for Vue 3.3 or later, in Nuxt too.',
  },
  {
    date: '2026-11-29',
    app: 'svelte',
    group: 'packages',
    text: 'AirlineLogo and AllianceLogo for Svelte 5 or later, in SvelteKit too.',
  },
  {
    date: '2026-11-27',
    app: 'miro',
    text: 'Search airlines on a Miro board and click or drag their marks onto it.',
    items: [
      'Click a mark to add it to the middle of your view, or drag it where it goes on the board.',
      'Install it from its link: the Miro Marketplace lists apps once many teams use them.',
    ],
  },
  {
    date: '2026-11-27',
    app: 'mcp',
    text: 'AI assistants such as Claude, Cursor and VS Code search airlines and fetch their marks.',
    items: [
      '`search_airlines` finds airlines by name, code or callsign, filtered by country, alliance, hub, cargo or defunct.',
      '`get_mark` returns a logo, icon or tail as SVG source for your code, or as a PNG the assistant can see.',
      'A remote server over Streamable HTTP, with no key and nothing to install.',
    ],
  },
  {
    date: '2026-11-26',
    app: 'webflow',
    text: 'Insert marks into the Webflow Designer as images with alt text.',
    items: [
      'Search airlines and alliances by name, or by IATA or ICAO code.',
      'Select an element and click a mark: it is uploaded to the site’s assets and inserted with alt text.',
      'Add it to your workspace as a private app while the Webflow Marketplace review waits on a demo video.',
    ],
  },
  {
    date: '2026-11-25',
    app: 'framer',
    text: 'Drop marks onto the Framer canvas as SVG layers, from the Framer Marketplace.',
    items: [
      'Search by name, IATA or ICAO code, callsign or a name the airline goes by; alliances too.',
      'Click a mark to insert it or to replace the selected SVG, or drag it onto the canvas.',
      'Pick a size from 16 to 256 px, and paint monochrome marks in any color or the airline’s own.',
    ],
  },
  {
    date: '2026-11-21',
    app: 'drawio',
    text: 'Every mark as a shape library in draw.io, found by name or code in its shape search.',
    items: [
      'A library each for logos, icons, tails and alliance marks, in color or mono.',
      'Shape search finds an airline by its name, code or former name.',
      'Change Fill in the Style panel to paint a mono mark any color, for light or dark diagrams.',
    ],
  },
  {
    date: '2026-11-21',
    app: 'website',
    text: 'The validate page compares two SVGs by shape alone, and zooms into previews with a pinch or drag.',
  },
  {
    date: '2026-11-20',
    app: 'website',
    text: 'The validate page flags near misses with the commands that fix them.',
  },
  {
    date: '2026-11-20',
    app: 'raycast',
    text: 'Cargo airlines are marked "Cargo", and searching "cargo" lists them.',
  },
  {
    date: '2026-11-18',
    app: 'website',
    text: 'A passenger or cargo filter, and a "Cargo" badge on cargo airlines.',
  },
  {
    date: '2026-11-18',
    app: 'json-api',
    text: '`?cargo=true` or `?cargo=false` lists only cargo or passenger airlines.',
  },
  {
    date: '2026-11-15',
    app: 'raycast',
    text: 'Browse alliances and their airlines, and see every country of a joint flag carrier.',
  },
  {
    date: '2026-11-15',
    app: 'website',
    text: 'Filter by any country, with flag carriers marked on airline pages.',
  },
  {
    date: '2026-11-14',
    app: 'json-api',
    text: 'Alliances at `/api/alliances` and `/api/alliances/skyteam`, and `?code=` lists every airline holding a code, like `/api/airlines?code=SL`.',
  },
  {
    date: '2026-11-14',
    app: 'image-api',
    text: 'Alliance marks by name, like `/api/alliances/skyteam/icon.png`.',
  },
  {
    date: '2026-11-14',
    app: 'website',
    text: 'A page per alliance, with its marks and the airlines that fly in it.',
  },
  {
    date: '2026-11-13',
    app: 'website',
    text: "Airline pages gain a history section and a globe of the airline's hubs, and this changelog page arrives.",
  },
  {
    date: '2026-11-07',
    app: 'image-api',
    text: 'Any mark as SVG or PNG by code, like `/api/airlines/VN/logo.svg`.',
    items: [
      'Logos, icons and tails, with `-mono` for the monochrome mark, ending in `.svg` or `.png`.',
      '`?size=` sets the PNG width, from 16 to 1024 px.',
      '`?color=` paints a monochrome mark, and `?dark=` gives the color an SVG switches to in dark mode.',
    ],
  },
  {
    date: '2026-11-07',
    app: 'website',
    text: 'An ecosystem page listing every integration.',
  },
  {
    date: '2026-11-05',
    app: 'json-api',
    text: 'Every airline at `/api/airlines`, or one at `/api/airlines/VN`.',
    items: [
      'Each airline’s codes, country, brand colors and links to every SVG.',
      'Find one by IATA code (VN), ICAO code (HVN), slug or name, in any case.',
      'Open to any site, with no key.',
    ],
  },
  {
    date: '2026-11-04',
    app: 'website',
    text: 'Browse and search the collection, with a page per airline and an SVG validator.',
  },
  // Both CDNs serve every package on npm on their own, so they count from
  // 0.2.0, the package's first release out of alpha
  {
    date: '2026-11-04',
    app: 'jsdelivr',
    group: 'cdn',
    text: 'Link any mark or the library straight from the npm package, with nothing to install.',
  },
  {
    date: '2026-11-04',
    app: 'unpkg',
    group: 'cdn',
    text: 'The same files at the same paths, so either CDN can stand in for the other.',
  },
  {
    date: '2026-06-03',
    app: 'raycast',
    text: 'Browse and search the marks from Raycast, on the Raycast Store.',
  },
]

// The website isn't an ecosystem entry: it is where they are listed. Its
// globe is Solar's bold one, filled like the apps' brand logos beside it
const apps = new Map([
  ['website', { name: 'Website', icon: 'solar:global-bold', to: '/' }],
  ...ecosystem.map(
    (entry) =>
      [
        entry.id,
        {
          name: entry.name,
          icon: entry.icon,
          to: `/ecosystem#${entry.id}`,
          terminal: entry.group,
        },
      ] as const,
  ),
])

// Every change, newest first, then each app not out yet ahead of them, as
// the next to arrive. An id that names no app fails the build rather than
// showing under the wrong one.
export interface EcosystemApp {
  id: string
  name: string
  icon: string
  to: string
  // Its ecosystem group, which the changelog shows as the terminal it
  // arrives at; the website has none
  terminal?: string
}

export interface EcosystemChange {
  // The change's anchor on the page, such as figma-2026-12-02
  id: string
  app: EcosystemApp
  // The name of the apps it was released with, if any, such as packages
  group?: string
  // Left out for an app not out yet
  date?: string
  // The app's launch, rather than an update to it
  launch: boolean
  // Where the app stands, on its launch only, in an arrivals board's
  // words: Landed once out, In review, Beta or Private app while its
  // ecosystem entry says so, and Expected while still being built
  status?: string
  text?: string
  // What it did at launch, or a release from the app's own changelog: its
  // name and changes
  title?: string
  items?: string[]
  // Where the rest of a release's changes are
  source?: string
}

// An app out but still in review, or in beta, keeps its ecosystem status
const statuses = new Map(
  ecosystem
    .filter((entry) => entry.status)
    .map((entry) => [entry.id, entry.status] as const),
)

function appOf(id: string): EcosystemApp {
  const app = apps.get(id)
  if (!app) throw new Error(`Unknown app in the ecosystem changelog: ${id}`)
  return { id, ...app }
}

// A change's anchor on the page
function changeId(app: string, date: string) {
  return `${app}-${date}`
}

// Where an app stands on its launch: its ecosystem status once it can be
// had, and otherwise Landed once dated
function statusOf(id: string, date?: string) {
  const status = statuses.get(id)
  if (status && status !== 'In development') return status
  return date ? 'Landed' : 'Expected'
}

// An app's first change is its launch: the last of its in the list
const dated: EcosystemChange[] = changes.map((change) => {
  const launch = changes.findLast((c) => c.app === change.app) === change
  return {
    id: changeId(change.app, change.date),
    app: appOf(change.app),
    group: change.group,
    date: change.date,
    launch,
    status: launch ? statusOf(change.app, change.date) : undefined,
    text: change.text,
    items: change.items,
  }
})

const launched = new Set(changes.map((change) => change.app))
const upcoming: EcosystemChange[] = ecosystem
  .filter((entry) => entry.status && entry.status !== 'Beta')
  .filter((entry) => !launched.has(entry.id))
  .map((entry) => ({
    id: entry.id,
    app: appOf(entry.id),
    launch: true,
    status: statusOf(entry.id),
  }))

export const ecosystemChanges: EcosystemChange[] = [...upcoming, ...dated]

// The changes with an app's updates replaced by the releases in its own
// changelog, each an entry of its own, in the same order: apps not out yet
// first, then newest first. Without releases, the hand-written updates stay.
export function withAppReleases(
  appId: string,
  releases: { name: string; date: string; items: string[] }[] | undefined,
  source: string,
): EcosystemChange[] {
  if (!releases?.length) return ecosystemChanges
  const launch = ecosystemChanges.find(
    (change) => change.app.id === appId && change.launch,
  )
  if (!launch?.date) return ecosystemChanges
  const fromChangelog = releases
    .filter((release) => release.date > launch.date!)
    .map((release) => ({
      id: changeId(appId, release.date),
      app: launch.app,
      date: release.date,
      launch: false,
      title: release.name,
      items: release.items,
      source,
    }))
  return [
    ...ecosystemChanges.filter(
      (change) => change.app.id !== appId || change.launch,
    ),
    ...fromChangelog,
  ].sort((a, b) => (b.date ?? '9').localeCompare(a.date ?? '9'))
}
