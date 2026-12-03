// What changed around the package, for the changelog's Ecosystem tab: the
// website and its API, the CDNs and the apps. The package's own releases come
// from GitHub (useReleases); these happen on each app's schedule, so each is
// dated by when users could have it (deployed, published on its store, or
// ready to build and install by hand while its store reviews it) rather than
// by a package version. One still in review keeps its ecosystem status as a
// badge, and its launch says how to get it until then.
//
// Only what users notice: a new app, or a feature in one, never small fixes
// or polish. A launch says in one short sentence what the app does; how to
// install it is on the ecosystem page, which the app's name links to.
// Newest first, one entry per app and change; `app` is an ecosystem entry's
// id (app/data/ecosystem.ts), such as 'json-api' or 'image-api' for the
// website's APIs, 'website' for its pages, or 'packages' for the framework
// packages together. A change that reaches both gets an entry for each.
// Text in backticks shows as code.
//
// Most apps change rarely once out: later releases mostly follow the
// package's, which the Package tab covers. So the tab lists each app once,
// by launch, with its updates under it. The Raycast extension keeps its own
// CHANGELOG.md (useRaycastChangelog), which replaces its updates here once
// read; its entries below stay as the fallback.
import { ecosystem } from './ecosystem'
import { PACKAGES_BETA, PACKAGES_ICON } from '~/utils/usage'

interface EcosystemChange {
  date: string
  app: string
  text: string
}

const changes: EcosystemChange[] = [
  {
    date: '2026-12-03',
    app: 'sketch',
    text: 'Click marks to insert them into Sketch as vector layers. Install it from its GitHub release.',
  },
  {
    date: '2026-12-02',
    app: 'figma',
    text: 'On the Figma Community, to install in one click.',
  },
  {
    date: '2026-12-02',
    app: 'penpot',
    text: 'Click marks to insert them into Penpot as vector layers. Until Penpot Hub lists it, install it from its manifest URL.',
  },
  {
    date: '2026-11-29',
    app: 'packages',
    text: 'AirlineLogo and AllianceLogo components for React, Vue and Svelte, in beta.',
  },
  {
    date: '2026-11-27',
    app: 'miro',
    text: 'Search airlines on a Miro board and click or drag their marks onto it.',
  },
  {
    date: '2026-11-27',
    app: 'mcp',
    text: 'AI assistants such as Claude, Cursor and VS Code search airlines and fetch their marks.',
  },
  {
    date: '2026-11-26',
    app: 'webflow',
    text: 'Insert marks into the Webflow Designer as images with alt text.',
  },
  {
    date: '2026-11-25',
    app: 'framer',
    text: 'Drop marks onto the Framer canvas as SVG layers, from the Framer Marketplace.',
  },
  {
    date: '2026-11-21',
    app: 'drawio',
    text: 'Every mark as a shape library in draw.io, found by name or code in its shape search.',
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
    date: '2026-11-12',
    app: 'unpkg',
    text: 'unpkg joins jsDelivr as a CDN for the marks and the library.',
  },
  {
    date: '2026-11-09',
    app: 'figma',
    text: 'Click or drag marks onto the Figma or FigJam canvas as vector layers. Until the Figma Community approves it, build it and import it into the desktop app.',
  },
  {
    date: '2026-11-07',
    app: 'image-api',
    text: 'Any mark as SVG or PNG by code, like `/api/airlines/VN/logo.svg`.',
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
  },
  {
    date: '2026-11-04',
    app: 'website',
    text: 'Browse and search the collection, with a page per airline and an SVG validator.',
  },
  {
    date: '2026-06-03',
    app: 'raycast',
    text: 'Browse and search the marks from Raycast, on the Raycast Store.',
  },
]

// The website isn't an ecosystem entry: it is where they are listed. The
// framework packages, released together, share one entry as their group
const apps = new Map([
  ['website', { name: 'Website', icon: 'solar:global-linear', to: '/' }],
  [
    'packages',
    {
      name: 'Framework packages',
      icon: PACKAGES_ICON,
      to: '/ecosystem#code',
    },
  ],
  ...ecosystem.map(
    (entry) =>
      [
        entry.id,
        { name: entry.name, icon: entry.icon, to: `/ecosystem#${entry.id}` },
      ] as const,
  ),
])

// One log per app, newest launch first: its first change is its launch, the
// rest its updates, newest first. Entries not out yet, which have no
// changes, come first, as the next launches. An id that names no app fails
// the build rather than showing under the wrong one.
export interface EcosystemLog {
  id: string
  name: string
  icon: string
  to: string
  status?: string
  launch?: { date: string; text: string }
  updates: { date: string; text: string }[]
}

const logs = new Map<string, EcosystemLog>()
for (const change of [...changes].reverse()) {
  const app = apps.get(change.app)
  if (!app)
    throw new Error(`Unknown app in the ecosystem changelog: ${change.app}`)
  const log = logs.get(change.app)
  if (log) log.updates.unshift({ date: change.date, text: change.text })
  else
    logs.set(change.app, {
      id: change.app,
      ...app,
      launch: { date: change.date, text: change.text },
      updates: [],
    })
}

const upcoming: EcosystemLog[] = ecosystem
  .filter((entry) => entry.status && entry.status !== 'Beta')
  .filter((entry) => !logs.has(entry.id))
  .map((entry) => ({
    id: entry.id,
    name: entry.name,
    icon: entry.icon,
    to: `/ecosystem#${entry.id}`,
    status: entry.status,
    updates: [],
  }))

// An app out but still in review, or in beta, keeps its ecosystem status
const statuses = new Map(
  ecosystem
    .filter((entry) => entry.status)
    .map((entry) => [entry.id, entry.status]),
)

export const ecosystemLogs: EcosystemLog[] = [
  ...upcoming,
  ...[...logs.values()]
    .map((log) =>
      // The framework packages are in beta together
      log.id === 'packages' && PACKAGES_BETA
        ? { ...log, status: 'Beta' }
        : { ...log, status: statuses.get(log.id) },
    )
    .reverse(),
]
