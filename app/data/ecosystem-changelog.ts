import type { MinimarkNode } from '@nuxt/content'
import { ecosystem } from './ecosystem'

// The website isn't an ecosystem entry: it is where they are listed. Its
// globe is Solar's bold one, filled like the apps' brand logos beside it.
// jsDelivr and unpkg serve the same files and change together, so they
// share one file and one ticket, under jsDelivr's icon
const apps = new Map([
  ['website', { name: 'Website', icon: 'solar:global-bold', to: '/' }],
  [
    'cdn',
    {
      name: 'jsDelivr and unpkg',
      icon: 'simple-icons:jsdelivr',
      to: '/ecosystem#jsdelivr',
      terminal: 'code',
    },
  ],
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

// Apps released together share a ticket on a day more than one of them
// changes: on top, the name they go by together under one icon, and the
// text of that day's section in content/changelog/<group>.md, what they
// have in common; below, each app's row
export const changelogGroups: Record<
  string,
  // scope: what goes before an app's id to make its package's name, for
  // the heading of its list on the stub
  { name: string; icon: string; to: string; scope?: string }
> = {
  packages: {
    name: '@soaring-symbols/react, vue and svelte',
    scope: '@soaring-symbols/',
    icon: 'simple-icons:npm',
    to: '/ecosystem#react',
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
  // Its group's text that day, which the shared ticket shows on top
  groupText?: string
}

// An app out but still in review, or in beta, keeps its ecosystem status
const statuses = new Map(
  ecosystem
    .filter((entry) => entry.status)
    .map((entry) => [entry.id, entry.status] as const),
)

// An id that names no app fails the build rather than showing under the
// wrong one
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

// A change as written in content/changelog: a dated section of its app's
// Markdown file
interface ChangelogEntry {
  date: string
  app: string
  group?: string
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
  group?: string | null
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
      entries.push({ date, app, group: file.group ?? undefined, text: '' })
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
// so apps released together keep the order they are listed in
const order = [...apps.keys()]

// Every change, newest first, then each app not out yet ahead of them
export function ecosystemChanges(written: ChangelogEntry[]): EcosystemChange[] {
  // A group's file holds the text its apps' shared ticket shows that day
  const groupTexts = new Map(
    written
      .filter((entry) => entry.app in changelogGroups)
      .map((entry) => [`${entry.app}-${entry.date}`, entry.text]),
  )
  const entries = written.filter((entry) => !(entry.app in changelogGroups))
  const changes = [...entries].sort(
    (a, b) =>
      b.date.localeCompare(a.date) ||
      order.indexOf(a.app) - order.indexOf(b.app),
  )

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
      groupText:
        change.group && groupTexts.get(`${change.group}-${change.date}`),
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
