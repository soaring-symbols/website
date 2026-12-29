import type { MinimarkNode } from '@nuxt/content'
import { PACKAGES_ICON } from '~/utils/usage'
import { ecosystem } from './ecosystem'

// The website isn't an ecosystem entry: it is where they are listed. Its
// globe is Solar's bold one, filled like the apps' brand logos beside it
const apps = new Map<string, Omit<EcosystemApp, 'id'>>([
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

// Apps that change together share a file, content/changelog/<group>.md, where
// what they have in common is written once. Each of its sections is one
// ticket under the group's name, which the sections its apps' own files have
// for the same day join, each app's row below. A day the group's file has no
// section for leaves each app a ticket of its own.
const groups: Record<
  string,
  // apps: their ids, in the order their rows show. scope: what goes before
  // an app's id to make its package's name, for the heading of its list on
  // the stub
  { name: string; icon: string; to: string; apps: string[]; scope?: string }
> = {
  packages: {
    name: 'Framework packages',
    scope: '@soaring-symbols/',
    icon: PACKAGES_ICON,
    to: '/ecosystem#react',
    apps: ['react', 'vue', 'svelte'],
  },
  // The same files on both, under jsDelivr's icon
  cdn: {
    name: 'jsDelivr and unpkg',
    icon: 'simple-icons:jsdelivr',
    to: '/ecosystem#jsdelivr',
    apps: ['jsdelivr', 'unpkg'],
  },
  plugins: {
    name: 'Design plugins',
    icon: 'solar:palette-round-bold',
    to: '/ecosystem#design',
    apps: ['figma', 'framer', 'webflow', 'miro', 'penpot', 'sketch'],
  },
}

interface EcosystemApp {
  id: string
  name: string
  icon: string
  to: string
  // Its ecosystem group, which the changelog shows as the terminal it
  // arrives at; the website has none
  terminal?: string
}

// A change as the page shows it
export interface EcosystemChange {
  // The change's anchor on the page, such as figma-2026-12-02
  id: string
  app: EcosystemApp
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
  // On a group's change, what its apps' own files add to it that day, each
  // named as its row's heading would (`title`)
  members?: EcosystemChange[]
}

// An app out but still in review, or in beta, keeps its ecosystem status
const statuses = new Map(
  ecosystem
    .filter((entry) => entry.status)
    .map((entry) => [entry.id, entry.status] as const),
)

// An app, or a group under its shared name. An id that names neither fails
// the build rather than showing under the wrong one
function appOf(id: string): EcosystemApp {
  const group = groups[id]
  if (group) {
    const { name, icon, to } = group
    return { id, name, icon, to, terminal: appOf(group.apps[0]!).terminal }
  }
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

// A change as written in content/changelog: a dated section of its app's
// Markdown file
interface ChangelogEntry {
  date: string
  app: string
  text: string
  items?: string[]
}

// A node's text, with code back in backticks for CodeText
function textOf(node: MinimarkNode): string {
  if (typeof node === 'string') return node
  const [tag, , ...children] = node
  const text = children.map(textOf).join('')
  return tag === 'code' ? `\`${text}\`` : text
}

// The changes in a file of the changelog collection, content/changelog/<app>.md:
// each `## <date>` opens one, whose first paragraph is its text and whose
// list, if any, its items
export function changelogEntries(file: {
  stem: string
  body: { value: MinimarkNode[] }
}): ChangelogEntry[] {
  const app = file.stem.split('/').pop()!
  const entries: ChangelogEntry[] = []
  for (const node of file.body.value) {
    if (typeof node === 'string') continue
    const [tag] = node
    if (tag === 'h2') {
      const date = textOf(node).trim()
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        throw new Error(`Not a date in content/changelog/${app}.md: ${date}`)
      }
      entries.push({ date, app, text: '' })
      continue
    }
    const entry = entries.at(-1)
    if (!entry) continue
    if (tag === 'p' && !entry.text) entry.text = textOf(node).trim()
    if (tag === 'ul') {
      const [, , ...children] = node
      entry.items = children
        .filter((item) => typeof item !== 'string')
        .map((item) => textOf(item).trim())
    }
  }
  for (const entry of entries) {
    if (!entry.text) {
      throw new Error(`No text in content/changelog/${app}.md: ${entry.date}`)
    }
  }
  return entries
}

// Changes on the same day in the ecosystem page's order, the website first,
// and a group where its first app is
const order = [...apps.keys()]
const placeOf = (id: string) => order.indexOf(groups[id]?.apps[0] ?? id)

// Every change, newest first, then each app not out yet ahead of them
export function ecosystemChanges(written: ChangelogEntry[]): EcosystemChange[] {
  // An app's first change is its launch. A group's is one when its apps have
  // none of their own before it (the CDNs), or launch in it (the packages)
  const isFirst = (entry: ChangelogEntry) => {
    const ids = [entry.app, ...(groups[entry.app]?.apps ?? [])]
    return !written.some((e) => ids.includes(e.app) && e.date < entry.date)
  }
  const toChange = (entry: ChangelogEntry): EcosystemChange => {
    const launch = isFirst(entry)
    return {
      id: changeId(entry.app, entry.date),
      app: appOf(entry.app),
      date: entry.date,
      launch,
      status: launch ? statusOf(entry.app, entry.date) : undefined,
      text: entry.text,
      items: entry.items,
    }
  }

  // The apps' own sections that join their group's ticket that day
  const joined = new Set<ChangelogEntry>()
  const membersOf = (entry: ChangelogEntry) => {
    const { apps: ids = [], scope } = groups[entry.app] ?? {}
    return ids.flatMap((id) => {
      const own = written.find((e) => e.app === id && e.date === entry.date)
      if (!own) return []
      joined.add(own)
      const change = toChange(own)
      return [{ ...change, title: scope ? scope + id : change.app.name }]
    })
  }
  const members = new Map(written.map((entry) => [entry, membersOf(entry)]))

  const dated = written
    .filter((entry) => !joined.has(entry))
    .sort(
      (a, b) => b.date.localeCompare(a.date) || placeOf(a.app) - placeOf(b.app),
    )
    .map((entry) => ({ ...toChange(entry), members: members.get(entry) }))

  const launched = new Set(written.map((entry) => entry.app))
  const upcoming: EcosystemChange[] = ecosystem
    .filter((entry) => entry.status && entry.status !== 'Beta')
    .filter((entry) => !launched.has(entry.id))
    .map((entry) => ({
      id: entry.id,
      app: appOf(entry.id),
      launch: true,
      status: statusOf(entry.id),
    }))

  return [...upcoming, ...dated]
}

// The changes with an app's updates replaced by the releases in its own
// changelog, each an entry of its own, in the same order: apps not out yet
// first, then newest first. Without releases, the hand-written updates stay.
export function withAppReleases(
  changes: EcosystemChange[],
  appId: string,
  releases: { name: string; date: string; items: string[] }[] | undefined,
  source: string,
): EcosystemChange[] {
  if (!releases?.length) return changes
  const launch = changes.find(
    (change) => change.app.id === appId && change.launch,
  )
  if (!launch?.date) return changes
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
    ...changes.filter((change) => change.app.id !== appId || change.launch),
    ...fromChangelog,
  ].sort((a, b) => (b.date ?? '9').localeCompare(a.date ?? '9'))
}
