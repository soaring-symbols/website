import slugify from 'slugify'
import type { Airline } from 'soaring-symbols'

// The airlines on the package's main branch that no release has yet, for
// the changelog's Next release ticket

const RAW_URL =
  'https://raw.githubusercontent.com/soaring-symbols/soaring-symbols/main'
const REPO_URL =
  'https://github.com/soaring-symbols/soaring-symbols/tree/main/airlines'
// The latest release on npm, which may be newer than the one the site was
// deployed with: an airline it has is no longer waiting for a release
const RELEASED_URL =
  'https://cdn.jsdelivr.net/npm/soaring-symbols/dist/airlines.json'

// How long Cloudflare keeps what it read, in seconds
const TTL = 600

const TYPES = ['logo', 'logo-stacked', 'icon', 'tail'] as const
type MarkType = (typeof TYPES)[number]

// An entry of the repository's airlines.json: hand-written fields only, so
// no `assets`, and a cargo brand under its parent's codes lacks those
type RepoAirline = Omit<Airline, 'assets'> & {
  marks?: string
  marks_types?: MarkType[]
}

export interface NextAirline extends RepoAirline {
  // The marks it has, each SVG as a data URI: jsDelivr keeps a branch's
  // files for up to 12 hours, and GitHub serves them as plain text. `dark`
  // only when drawn by hand; the build makes the others
  files: { type: MarkType; color: string; dark?: string }[]
  // Which of them it has, as a released airline says it, for the filters
  assets: Partial<Record<MarkType, { color: boolean; dark: boolean }>>
  // The folder its marks are in on GitHub
  source: string
}

// A file's text, or undefined when there is none. Throws on anything else,
// so an outage never reads as an airline without marks
async function read(url: string) {
  const response = await fetch(url, {
    // Cloudflare's own cache; Node ignores it
    cf: {
      cacheEverything: true,
      cacheTtlByStatus: { '200-299': TTL, '404': TTL, '500-599': 0 },
    },
  } as RequestInit)
  if (response.status === 404) return undefined
  if (!response.ok) throw new Error(`${response.status} from ${url}`)
  return response.text()
}

async function readCatalog<T>(url: string): Promise<T[]> {
  const text = await read(url)
  if (!text) throw new Error(`No catalog at ${url}`)
  return JSON.parse(text)
}

const toSlug = (name: string) => slugify(name, { lower: true, strict: true })

// The entries no release has. A renamed airline has a new slug but isn't
// new: one of its former names is released
export function unreleased(main: RepoAirline[], released: Set<string>) {
  return main.filter(
    ({ slug, former = [] }) =>
      !released.has(slug) &&
      !former.some(({ name }) => name && released.has(toSlug(name))),
  )
}

// The folder a type's file is in: the airline's own, or that of the airline
// it borrows the type from
function folderOf(
  airline: RepoAirline,
  type: MarkType,
  bySlug: Map<string, RepoAirline>,
): string {
  const { marks, marks_types: types } = airline
  const lender =
    marks && (!types || types.includes(type)) ? bySlug.get(marks) : undefined
  return lender ? folderOf(lender, type, bySlug) : airline.slug
}

const toDataUri = (svg: string) =>
  `data:image/svg+xml,${encodeURIComponent(svg)}`

async function withFiles(
  airline: RepoAirline,
  bySlug: Map<string, RepoAirline>,
): Promise<NextAirline> {
  const found = await Promise.all(
    TYPES.map(async (type) => {
      const base = `${RAW_URL}/airlines/${folderOf(airline, type, bySlug)}/${type}`
      const [color, dark] = await Promise.all([
        read(`${base}.svg`),
        read(`${base}-dark.svg`),
      ])
      return color
        ? {
            type,
            color: toDataUri(color),
            dark: dark && toDataUri(dark),
          }
        : undefined
    }),
  )
  const files = found.filter((file) => file !== undefined)
  // The build fills these in from the parent
  const parent = bySlug.get(airline.parent ?? '')

  return {
    ...airline,
    iata: airline.iata ?? (airline.icao ? undefined : parent?.iata),
    icao: airline.icao ?? parent?.icao,
    callsign: airline.callsign ?? (airline.icao ? undefined : parent?.callsign),
    country: airline.country ?? parent?.country,
    files,
    assets: Object.fromEntries(
      files.map(({ type, dark }) => [type, { color: true, dark: !!dark }]),
    ),
    source: `${REPO_URL}/${folderOf(airline, 'logo', bySlug)}`,
  } as NextAirline
}

// `installed`: the slugs of the release the site was deployed with.
// `pretend`: released airlines to list as if they weren't, to see the ticket
// while nothing is waiting
export async function readNextRelease(
  installed: string[],
  pretend: string[] = [],
) {
  const [main, latest] = await Promise.all([
    readCatalog<RepoAirline>(`${RAW_URL}/airlines.json`),
    readCatalog<Airline>(RELEASED_URL),
  ])
  const released = new Set([...installed, ...latest.map(({ slug }) => slug)])
  for (const slug of pretend) released.delete(slug)
  const bySlug = new Map(main.map((airline) => [airline.slug, airline]))

  return Promise.all(
    unreleased(main, released).map((airline) => withFiles(airline, bySlug)),
  )
}
