import type { Airline, Alliance, AssetType } from 'soaring-symbols'
import {
  findAirlines,
  getAirline,
  getAlliance,
  listAirlines,
  listAlliances,
} from 'soaring-symbols'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js'
import { z } from 'zod'
import airports from '#airports-data'

// The MCP server behind /mcp: the same data and marks as the JSON and image
// API, as tools an AI assistant can call. Every tool only reads, and the
// answers change only with a package release.

const SEARCH_LIMIT = { default: 20, max: 100 }

// Latitude and longitude of every hub in the catalog, by IATA code, from the
// package's dist/airports.json
const HUBS = airports as Record<string, { lat: number; lon: number }>

const READ_ONLY = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
} as const

// The answer as JSON text, for every client, and as structured content,
// for clients that read it without parsing the text
const json = (value: Record<string, unknown>): CallToolResult => ({
  content: [{ type: 'text', text: JSON.stringify(value, null, 2) }],
  structuredContent: value,
})

const failure = (message: string): CallToolResult => ({
  isError: true,
  content: [{ type: 'text', text: message }],
})

const lower = (value: string) => value.trim().toLowerCase()

// What a search lists for each airline: enough to pick one and call
// get_airline with its slug
function summarize(airline: Airline, origin: string) {
  return {
    name: airline.name,
    slug: airline.slug,
    iata: airline.iata,
    icao: airline.icao,
    country: airline.country,
    ...(airline.alliance && { alliance: airline.alliance }),
    ...(airline.flag_carrier && { flag_carrier: true }),
    ...(airline.parent && { parent: airline.parent }),
    ...(airline.cargo && { cargo: true }),
    ...(airline.business_model && { business_model: airline.business_model }),
    ...(airline.defunct && { defunct: true, ceased: airline.ceased }),
    marks: Object.keys(airline.assets),
    page: new URL(`/airlines/${airline.slug}`, origin).href,
  }
}

// How well an airline matches free text: 4 for a code it holds, 3 for a
// name it goes or went by, 2 for a code it held before, 1 for part of a
// name; 0 for no match. holders: the package's findAirlines for the text,
// current holders first
function matchScore(airline: Airline, query: string, holders: Airline[]) {
  const holds = holders.includes(airline)
  if (holds && [airline.iata, airline.icao].some((c) => lower(c) === query)) {
    return 4
  }
  const names = [
    airline.name,
    airline.slug,
    airline.callsign,
    ...(airline.aliases ?? []).map(({ name }) => name),
    ...(airline.former ?? []).map(({ name }) => name),
  ].flatMap((name) => (name ? [lower(name)] : []))
  if (names.includes(query)) return 3
  if (holds) return 2
  if (names.some((name) => name.includes(query))) return 1

  return 0
}

// Whether an airline left the alliance, from its alliance_history
const leftAlliance = (airline: Airline, name: string) =>
  airline.alliance !== name &&
  !!airline.alliance_history?.some((stay) => stay.alliance === name)

// An alliance's airlines in the catalog: the ones in it now, and those
// that left it (every member of a disbanded one), with when they flew in it
function membersOf(alliance: Alliance, origin: string) {
  const airlines = listAirlines()

  return {
    members: airlines
      .filter((airline) => airline.alliance === alliance.name)
      .map((airline) => summarize(airline, origin)),
    former_members: airlines
      .filter((airline) => leftAlliance(airline, alliance.name))
      .flatMap((airline) =>
        airline
          .alliance_history!.filter((stay) => stay.alliance === alliance.name)
          .map(({ since, until }) => ({
            ...summarize(airline, origin),
            ...(since !== undefined && { since }),
            until,
          })),
      ),
  }
}

// Uint8Array → base64 in pieces, since a Worker has no Buffer by default
function toBase64(bytes: Uint8Array) {
  let binary = ''
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  }

  return btoa(binary)
}

export function createMcpServer(origin: string) {
  const server = new McpServer(
    { name: 'soaring-symbols', version: packageVersion },
    {
      instructions: [
        'Soaring Symbols is a curated collection of airline and alliance logos, icons and tail designs as SVG, with each airline’s codes, country, hubs, alliance and brand color.',
        'Find an airline with search_airlines, read it with get_airline, and fetch a mark with get_mark (SVG source to put in code, or a PNG to look at). Alliances: list_alliances and get_alliance.',
        'An airline’s older marks are in its history (get_mark with since), and other tail designs it flies at the same time in its tails (get_mark with tail). For rules on using a mark, point to the airline’s own brand guidelines when its branding has a guidelines link.',
        'Marks are trademarks of their airlines: they are for identifying the airline, never to imply endorsement.',
        'A few marks were made from files under a Creative Commons Attribution license: get_mark then adds the credit, which has to go wherever the mark is used.',
        `Data from soaring-symbols ${packageVersion}.`,
      ].join(' '),
    },
  )

  server.registerTool(
    'search_airlines',
    {
      title: 'Search airlines',
      description:
        'Find airlines by name, alias, former name, IATA or ICAO code or callsign, and filter by country, alliance (now or before), flag carrier, parent group, hub, cargo, business model or defunct. Returns a short summary of each (best matches first when query is given); call get_airline for the full entry.',
      inputSchema: {
        query: z
          .string()
          .optional()
          .describe(
            'Text to match: a code (VN, HVN), a name or part of one (vietnam), an alias (SWISS) or a former name',
          ),
        country: z
          .string()
          .length(2)
          .optional()
          .describe('ISO 3166-1 alpha-2 country code, e.g. VN'),
        alliance: z
          .string()
          .optional()
          .describe('Alliance name or slug, e.g. SkyTeam or star-alliance'),
        former_alliance_members: z
          .boolean()
          .optional()
          .describe(
            'With alliance: true to include the airlines that left it (every member of a defunct alliance)',
          ),
        flag_carrier: z
          .boolean()
          .optional()
          .describe(
            'true for flag carriers (national airlines) only, false for the others',
          ),
        parent: z
          .string()
          .optional()
          .describe(
            'Code, slug or name of a group or parent airline, for the airlines it owns or that fly its brand, e.g. lufthansa',
          ),
        hub: z
          .string()
          .length(3)
          .optional()
          .describe('IATA airport code of a hub, e.g. SGN'),
        cargo: z
          .boolean()
          .optional()
          .describe('true for cargo airlines only, false for the others'),
        business_model: z
          .enum(BUSINESS_MODELS.map(({ value }) => value))
          .optional()
          .describe(
            'How the airline sells its flights; airlines without one yet never match',
          ),
        defunct: z
          .boolean()
          .optional()
          .describe(
            'true for airlines that ceased only, false for active ones only',
          ),
        limit: z
          .number()
          .int()
          .min(1)
          .max(SEARCH_LIMIT.max)
          .optional()
          .describe(
            `At most this many results (default ${SEARCH_LIMIT.default})`,
          ),
      },
      annotations: { ...READ_ONLY, title: 'Search airlines' },
    },
    ({
      query,
      country,
      alliance,
      former_alliance_members,
      flag_carrier,
      parent,
      hub,
      cargo,
      business_model,
      defunct,
      limit,
    }) => {
      let allianceName: string | undefined
      if (alliance) {
        allianceName = getAlliance(alliance)?.name
        if (!allianceName) {
          return failure(
            `No alliance matches "${alliance}". list_alliances lists them.`,
          )
        }
      }
      let parentSlug: string | undefined
      if (parent) {
        parentSlug = getAirline(parent)?.slug
        if (!parentSlug) {
          return failure(
            `No airline matches "${parent}". Try search_airlines to find it.`,
          )
        }
      }
      const text = query ? lower(query) : ''
      const holders = text ? findAirlines(text, { former: true }) : []
      const inAlliance = (airline: Airline) =>
        airline.alliance === allianceName ||
        (!!former_alliance_members && leftAlliance(airline, allianceName!))
      const matches = listAirlines()
        .filter(
          (airline) =>
            (!country || lower(airline.country) === lower(country)) &&
            (!allianceName || inAlliance(airline)) &&
            (flag_carrier === undefined ||
              !!airline.flag_carrier === flag_carrier) &&
            (!parentSlug || airline.parent === parentSlug) &&
            (!hub ||
              airline.hubs?.some((code) => lower(code) === lower(hub))) &&
            (cargo === undefined || !!airline.cargo === cargo) &&
            (!business_model || airline.business_model === business_model) &&
            (defunct === undefined || !!airline.defunct === defunct),
        )
        .map((airline) => ({
          airline,
          score: text ? matchScore(airline, text, holders) : 1,
        }))
        .filter(({ score }) => score > 0)
        // Holders of the code in the package's order (SL: Thai Lion Air
        // before SAS Connect), else stable, so equal scores stay in the
        // catalog's order, by name
        .sort(
          (a, b) =>
            b.score - a.score ||
            (a.score % 2 === 0
              ? holders.indexOf(a.airline) - holders.indexOf(b.airline)
              : 0),
        )
      const shown = matches.slice(0, limit ?? SEARCH_LIMIT.default)

      return json({
        version: packageVersion,
        total: matches.length,
        airlines: shown.map(({ airline }) => summarize(airline, origin)),
      })
    },
  )

  server.registerTool(
    'get_airline',
    {
      title: 'Get an airline',
      description:
        'The full catalog entry of one airline, found by IATA code, ICAO code, slug or name (current, alias or former): codes, callsign, country, website, hubs, alliance, business model, founding year, parent, brand color, which marks exist (assets, with their colors and whether mono and dark versions exist), older marks (history), other tail designs it flies (tails, if any), the latitude and longitude of its hubs (hub_locations), the airlines it owns or that fly its brand (subsidiaries), plus links to its page and every SVG.',
      inputSchema: {
        airline: z
          .string()
          .describe('IATA code, ICAO code, slug or name, e.g. VN or swiss'),
      },
      annotations: { ...READ_ONLY, title: 'Get an airline' },
    },
    ({ airline: query }) => {
      const airline = getAirline(query)
      if (!airline) {
        return failure(
          `No airline matches "${query}". Try search_airlines to find it.`,
        )
      }

      const subsidiaries = listAirlines()
        .filter((other) => other.parent === airline.slug)
        .map((other) => summarize(other, origin))
      const hubLocations = Object.fromEntries(
        (airline.hubs ?? []).flatMap((code) =>
          HUBS[code] ? [[code, HUBS[code]]] : [],
        ),
      )

      return json({
        ...toApiAirline(airline, origin),
        ...(airline.hubs?.length && { hub_locations: hubLocations }),
        ...(subsidiaries.length && { subsidiaries }),
      })
    },
  )

  server.registerTool(
    'list_alliances',
    {
      title: 'List alliances',
      description:
        'Every airline alliance in the catalog (Star Alliance, SkyTeam, oneworld, Vanilla Alliance, cargo alliances, defunct ones), with how many of the catalog’s airlines belong to each now and how many left it (all of a defunct one’s), and which marks it has.',
      inputSchema: {},
      annotations: { ...READ_ONLY, title: 'List alliances' },
    },
    () =>
      json({
        version: packageVersion,
        alliances: listAlliances().map((alliance) => {
          const { members, former_members } = membersOf(alliance, origin)

          return {
            name: alliance.name,
            slug: alliance.slug,
            ...(alliance.defunct && { defunct: true, ceased: alliance.ceased }),
            members: members.length,
            ...(former_members.length && {
              former_members: former_members.length,
            }),
            marks: Object.keys(alliance.assets),
          }
        }),
      }),
  )

  server.registerTool(
    'get_alliance',
    {
      title: 'Get an alliance',
      description:
        'One alliance by name or slug: its website, founding year, brand color, marks with links, its member airlines in the catalog (members), and the airlines that left it, with the years they flew in it (former_members; every member of a defunct alliance).',
      inputSchema: {
        alliance: z.string().describe('Name or slug, e.g. SkyTeam or oneworld'),
      },
      annotations: { ...READ_ONLY, title: 'Get an alliance' },
    },
    ({ alliance: query }) => {
      const alliance = getAlliance(query)
      if (!alliance) {
        return failure(
          `No alliance matches "${query}". list_alliances lists them.`,
        )
      }

      return json({
        ...toApiAlliance(alliance, origin),
        ...membersOf(alliance, origin),
      })
    },
  )

  server.registerTool(
    'get_mark',
    {
      title: 'Get a mark',
      description: [
        'One logo, icon or tail of an airline or alliance, as SVG source (to put in code or a design) or as a PNG image (to look at it).',
        'variant: color (the full-color mark), mono (one color: tint it with color, else it paints with currentColor in SVG and black in PNG) or dark (for dark backgrounds).',
        'since: a year from the entry’s history, for an older mark.',
        'tail: the slug of one of the airline’s other tails (its tails), with type tail.',
        'A mark made from a Creative Commons Attribution file comes with its credit.',
        'Check get_airline or get_alliance first for which types and variants exist.',
      ].join(' '),
      inputSchema: {
        airline: z
          .string()
          .optional()
          .describe('IATA code, ICAO code, slug or name; or give alliance'),
        alliance: z
          .string()
          .optional()
          .describe('Alliance name or slug, instead of airline'),
        type: z
          .enum(['icon', 'logo', 'logo-stacked', 'tail'])
          .default('logo')
          .describe(
            'icon (square symbol), logo (horizontal lockup), logo-stacked (vertical lockup) or tail (fin design)',
          ),
        variant: z.enum(['color', 'mono', 'dark']).default('color'),
        color: z
          .string()
          .optional()
          .describe('Hex color for a mono mark, e.g. fff or #00ccff'),
        since: z
          .number()
          .int()
          .optional()
          .describe('Year an older mark was introduced, from history'),
        tail: z
          .string()
          .optional()
          .describe(
            'Slug of one of the airline’s other tails, from tails; type tail only',
          ),
        format: z
          .enum(['svg', 'png'])
          .default('svg')
          .describe('svg for the source, png to see the image'),
        size: z
          .number()
          .int()
          .min(PNG_SIZE.min)
          .max(PNG_SIZE.max)
          .optional()
          .describe(`PNG width in pixels (default ${PNG_SIZE.default})`),
        crop: z
          .boolean()
          .default(false)
          .describe(
            'Crop the square canvas to the drawing, so a wide logo fills a wide box',
          ),
      },
      annotations: { ...READ_ONLY, title: 'Get a mark' },
    },
    async (input) => {
      if (!!input.airline === !!input.alliance) {
        return failure('Give one of airline or alliance.')
      }
      const source: MarkSource = input.airline ? 'airlines' : 'alliances'
      const entry = input.airline
        ? getAirline(input.airline)
        : getAlliance(input.alliance!)
      if (!entry) {
        return failure(
          input.airline
            ? `No airline matches "${input.airline}". Try search_airlines.`
            : `No alliance matches "${input.alliance}". Try list_alliances.`,
        )
      }
      const type = input.type as AssetType
      if (!(MARK_TYPES[source] as readonly string[]).includes(type)) {
        return failure(`Alliances have no ${type}; try icon or logo.`)
      }
      if (
        input.since !== undefined &&
        !entry.history?.some((era) => era.since === input.since)
      ) {
        const years = entry.history?.map((era) => era.since) ?? []

        return failure(
          years.length
            ? `${entry.name} has no older marks from ${input.since}; its older marks are from ${years.join(', ')}.`
            : `${entry.name} has no older marks.`,
        )
      }
      if (input.tail !== undefined) {
        if (type !== 'tail') {
          return failure('tail picks one of the other tails: set type to tail.')
        }
        if (input.since !== undefined) {
          return failure('Give since or tail, not both.')
        }
        const tails = entryTails(entry)
        if (!tails.some((other) => other.slug === input.tail)) {
          return failure(
            tails.length
              ? `${entry.name} has no tail "${input.tail}"; its other tails are ${tails.map((other) => other.slug).join(', ')}.`
              : `${entry.name} has no other tails.`,
          )
        }
      }
      const color = input.color && parseHexColor(input.color)
      if (input.color && !color) {
        return failure('color must be a hex color such as fff or 00ccff.')
      }
      if (color && input.variant !== 'mono') {
        return failure('Only mono marks take a color: set variant to mono.')
      }

      const mono = input.variant === 'mono'
      const dark = input.variant === 'dark'
      const svg = await readMarkSvg(
        source,
        entry,
        { type, mono, dark },
        { since: input.since, tail: input.tail },
      )
      const file = `${type}${mono ? '-mono' : dark ? '-dark' : ''}`
      // ' from 2003' for an older mark, ' (dots)' for another tail
      const set =
        input.tail !== undefined
          ? ` (${input.tail})`
          : input.since === undefined
            ? ''
            : ` from ${input.since}`
      if (!svg) {
        return failure(
          `${entry.name} has no ${file}${set}. get_${source === 'airlines' ? 'airline' : 'alliance'} lists the marks it has.`,
        )
      }

      const tinted = mono && color ? tintMonoSvg(svg, { color }) : svg
      const url = markUrl(origin, source, entry.slug, file, {
        since: input.since,
        tail: input.tail,
        format: input.format,
        color,
        size: input.size,
        crop: input.crop,
      })
      // The credit a CC BY source file asks for: an older mark's from its
      // history, else the current marks'
      const credit =
        input.since === undefined
          ? entry.attribution
          : entry.history?.find((era) => era.since === input.since)?.attribution
      const about = [
        `${entry.name} ${file}${input.tail !== undefined ? ` (${input.tail})` : input.since === undefined ? '' : ` (${input.since})`}: ${url}`,
        ...(credit ?? []).map(
          (item) => `Credit, to keep with the mark: ${creditLine(item)}`,
        ),
      ].join('\n')

      if (input.format === 'png') {
        const png = await renderPng(
          tinted,
          input.size ?? PNG_SIZE.default,
          input.crop,
        )

        return {
          content: [
            { type: 'image', data: toBase64(png), mimeType: 'image/png' },
            { type: 'text', text: about },
          ],
        }
      }

      return {
        content: [
          {
            type: 'text',
            text: input.crop ? await cropToDrawing(tinted) : tinted,
          },
          { type: 'text', text: about },
        ],
      }
    },
  )

  return server
}

// Where the same mark lives on the web: the image API, which can tint,
// crop and render it (another tail with ?tail=), or for an older mark the
// static file (the image API serves current marks only)
function markUrl(
  origin: string,
  source: MarkSource,
  slug: string,
  file: string,
  options: {
    since?: number
    tail?: string
    format: 'svg' | 'png'
    color?: string
    size?: number
    crop: boolean
  },
) {
  if (options.since !== undefined) {
    return new URL(
      `/${source}/${slug}/history/${options.since}/${file}.svg`,
      origin,
    ).href
  }
  const url = new URL(
    `/api/${source}/${slug}/${file}.${options.format}`,
    origin,
  )
  if (options.tail !== undefined) url.searchParams.set('tail', options.tail)
  if (options.color) url.searchParams.set('color', options.color.slice(1))
  if (options.format === 'png' && options.size) {
    url.searchParams.set('size', String(options.size))
  }
  if (options.crop) url.searchParams.set('viewbox', 'auto')

  return url.href
}
