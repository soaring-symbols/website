import type { Airline, Alliance } from 'soaring-symbols'
import { listAirlines, listAlliances } from 'soaring-symbols'
import { PACKAGES_BETA, packageInstall } from '../../app/utils/usage'

// /llms.txt and /llms-full.txt (https://llmstxt.org): what the site, its
// API, the MCP server and the package offer, for AI assistants that read the
// web. Prerendered like the sitemap, so they always match the package.

const REPO = 'https://github.com/soaring-symbols/soaring-symbols'

// The summary and the sections both files start with
function llmsIndex(origin: string) {
  const url = (path: string) => new URL(path, origin).href
  const airlines = listAirlines()

  return `# Soaring Symbols

> A curated collection of airline and alliance logos, icons and tail designs in SVG, with each airline's IATA and ICAO codes, callsign, country, hubs, alliance, founding year and brand color. ${airlines.length} airlines and ${listAlliances().length} alliances, from soaring-symbols ${packageVersion} on npm.

Each airline has a slug, its name in lowercase with hyphens (vietnam-airlines). Its marks are \`icon\` (square symbol), \`logo\` (horizontal lockup), \`logo-stacked\` (vertical lockup, for some) and \`tail\` (fin design), each in color, often in a monochrome \`-mono\` version that takes any color, and in a \`-dark\` version for dark backgrounds. Older marks are kept by the year they came in, and an airline's other tail designs (\`tails\`) by their slug. The marks are trademarks of their airlines: use them to identify the airline, never to suggest endorsement.

## Use the marks

- [MCP server](${url('/docs/mcp')}): \`${url('/mcp')}\` over Streamable HTTP, no key needed (\`claude mcp add --transport http soaring-symbols ${url('/mcp')}\`, or \`{ "url": "${url('/mcp')}" }\` in a client's config). Tools: search_airlines (by name, alias, code or callsign; filter by country, alliance (members now or before), flag carrier, parent group, hub, cargo, business model or defunct), get_airline (with hub coordinates and subsidiaries), get_mark (an airline's or alliance's icon, logo, logo-stacked or tail, color, mono or dark, as SVG source or PNG, with color, size, since, tail and crop), list_alliances, get_alliance.
- [JSON API](${url('/api/airlines/VN')}): \`/api/airlines/<code>\` finds one airline by IATA or ICAO code, slug or name and returns its data with links to every SVG; \`/api/airlines\` lists all, \`?code=SL\` every airline holding a code (\`&former=true\` adds those that held it before), \`?cargo=true\` the cargo ones; \`/api/alliances\` and \`/api/alliances/<slug>\` for alliances. Open to any site, no key needed.
- [Image API](${url('/api/airlines/VN/icon.png')}): \`/api/airlines/<code>/<file>\`, where file is logo, logo-stacked, icon or tail, with -mono or -dark, ending in .svg or .png. \`?tail=<slug>\` picks one of an airline's other tails for a tail file, \`?color=fff\` tints a monochrome mark, \`?dark=\` sets its color in dark mode (SVG), \`?size=\` the PNG width (16 to 1024, default 256), \`?fit=160x50\` the largest PNG inside a box, \`?viewbox=auto\` crops the canvas to the drawing, \`?padding=15\` adds a margin (percent, 0 to 40) and \`?background=fff\` fills the canvas. Alliances at \`/api/alliances/<slug>/<file>\`.
- [Wallet API](${url('/docs/api#digital-wallets')}): \`?preset=\` on a PNG gives the logos digital wallet passes ask for, and any parameter added overrides the preset's. \`apple-wallet\`, \`apple-wallet@2x\` and \`apple-wallet@3x\` are a pass's logo.png, logo@2x.png and logo@3x.png, cropped to the drawing within 160x50, 320x100 and 480x150 (\`/api/airlines/LH/logo-mono.png?color=ffffff&preset=apple-wallet@2x\`); \`google-wallet\` is a pass's 660 px logo with a 15% margin, safe from the circle Google cuts it to, best with an icon (\`/api/airlines/LH/icon.png?preset=google-wallet&background=ffffff\`). Neither wallet takes SVG; fetch the PNGs once, when building a pass.
- [Docs](${url('/docs')}): the [JavaScript API](${url('/docs/package')}) and what to change when [upgrading](${url('/docs/upgrading')}), the [CDN](${url('/docs/cdn')}) paths and versions, the [React](${url('/docs/react')}), [Vue](${url('/docs/vue')}) and [Svelte](${url('/docs/svelte')}) components, every endpoint and parameter of the [JSON and image API](${url('/docs/api')}) with Apple Wallet and Google Wallet recipes, and the [MCP server](${url('/docs/mcp')})'s tools and setup.
- [jsDelivr CDN](https://www.jsdelivr.com/package/npm/soaring-symbols): \`https://cdn.jsdelivr.net/npm/soaring-symbols/dist/airlines/<slug>/logo.svg\`, older marks under \`<slug>/history/<year>/\`, other tails under \`<slug>/tails/<tail slug>/\`, alliances under \`dist/alliances/<slug>/\`. unpkg serves the same paths.
- [npm package](https://www.npmjs.com/package/soaring-symbols): the SVGs, \`airlines.json\` and \`alliances.json\`, and a small JavaScript API (\`getAirline\`, \`findAirlines\`, \`listAirlines\`, \`getAssetPath\`, \`getAssetUrl\`, \`getAlliance\`).
- [React, Vue and Svelte packages](${url('/ecosystem#code')}): \`@soaring-symbols/react\`, \`@soaring-symbols/vue\` and \`@soaring-symbols/svelte\`${PACKAGES_BETA ? ', in beta' : ''} (\`${packageInstall('@soaring-symbols/vue')}\`). \`<AirlineLogo airline="VN" />\` finds an airline by IATA or ICAO code, slug, name, alias or former name and shows its mark as an \`<img>\` from jsDelivr, pinned to the installed soaring-symbols release; \`<AllianceLogo alliance="SkyTeam" />\` does the same for an alliance (type icon or logo). Props: \`type\` (icon by default, logo, logo-stacked, tail), \`variant\` (color by default, mono, or dark, which falls back to the color file), \`size\` (pixels or a CSS length, 24 by default), \`color\` (mono only: any CSS color or currentColor, rendered as a masked \`<span role="img">\`), \`since\` (the year of an older mark), \`tail\` (with type tail, one of the airline's other tails by its slug) and \`baseUrl\` (\`base-url\` in Vue templates: the folder holding \`airlines/\` and \`alliances/\`, to serve the files yourself or from another CDN). Any other attribute, \`alt\` included, goes to the \`<img>\`; \`alt\` defaults to the airline's name. A missing airline or file renders \`fallback\`: a prop in React, a slot in Vue, a snippet in Svelte. They render on the server too (React Server Components included); React 18+, Vue 3.3+, Svelte 5+.
- [API reference](${REPO}/blob/main/API.md): every function of the package and the fields of its data.
- [Ecosystem](${url('/ecosystem')}): every integration, from the CDNs, the API and the React, Vue and Svelte packages to the apps and plugins for design tools, launchers and AI assistants, with each parameter and setup step.

## Browse

- [Airlines](${url('/airlines')}): every airline, with its marks, codes, hubs and history
- [Alliances](${url('/alliances')}): each alliance's marks and members
- [Changelog](${url('/changelog')}): what each release added
- [Used by](${url('/used-by')}): apps and sites that show airlines with these marks

## Contribute

- [Contributing guide](${REPO}/blob/main/CONTRIBUTING.md): how to add or update an airline, and the rules each SVG follows
- [Drawing a tail](${REPO}/blob/main/docs/TAILS.md): how a tail is drawn by hand on the shared fin, from the livery the airline flies
- [Validate](${url('/validate')}): checks SVGs against those rules and fixes what it can, in the browser
`
}

// /llms.txt: the summary, plus a link to the full list
export function llmsTxt(origin: string) {
  return `${llmsIndex(origin)}
## Optional

- [Full list](${new URL('/llms-full.txt', origin).href}): every airline and alliance in the collection, with codes, country, hubs, alliance, brand color and marks
`
}

// One line per airline: what to find it by and which marks it has
function airlineLine(airline: Airline, origin: string) {
  const facts = [
    [airline.iata, airline.icao].filter(Boolean).join('/'),
    airline.callsign && `callsign ${airline.callsign}`,
    airline.country,
    airline.alliance,
    airline.hubs?.length && `hubs ${airline.hubs.join(', ')}`,
    airline.founded && `founded ${airline.founded}`,
    airline.cargo && 'cargo',
    airline.business_model,
    airline.defunct &&
      (airline.ceased ? `defunct since ${airline.ceased}` : 'defunct'),
    airline.branding?.primary_color,
    markList(airline.assets),
    airline.history?.length &&
      `older marks from ${airline.history.map((era) => era.since).join(', ')}`,
    tailList(airline),
    otherNames(airline),
    `slug ${airline.slug}`,
  ].filter(Boolean)

  return `- [${airline.name}](${new URL(`/airlines/${airline.slug}`, origin).href}): ${facts.join('; ')}`
}

function allianceLine(alliance: Alliance, members: number, origin: string) {
  const facts = [
    alliance.founded && `founded ${alliance.founded}`,
    alliance.defunct &&
      (alliance.ceased ? `defunct since ${alliance.ceased}` : 'defunct'),
    `${members} member${members === 1 ? '' : 's'} in the collection`,
    alliance.branding?.primary_color,
    markList(alliance.assets),
    `slug ${alliance.slug}`,
  ].filter(Boolean)

  return `- [${alliance.name}](${new URL(`/alliances/${alliance.slug}`, origin).href}): ${facts.join('; ')}`
}

// 'icon (mono, dark), logo': each mark with the versions besides color
function markList(assets: Airline['assets'] | Alliance['assets']) {
  const marks = Object.entries(assets).map(([type, asset]) => {
    const versions = [asset?.mono && 'mono', asset?.dark && 'dark'].filter(
      Boolean,
    )

    return versions.length ? `${type} (${versions.join(', ')})` : type
  })

  return marks.length ? `marks ${marks.join(', ')}` : 'no marks yet'
}

// 'other tails Dots (dots), Stripes (stripes)': each by name and slug
function tailList(airline: Airline) {
  const tails = entryTails(airline)

  return (
    tails.length &&
    `other tails ${tails.map(({ name, slug }) => `${name} (${slug})`).join(', ')}`
  )
}

// Shorter names it goes by, and names it flew under before
function otherNames(airline: Airline) {
  const aliases = (airline.aliases ?? []).map(({ name }) => name)
  const former = (airline.former ?? []).flatMap(({ name, until }) =>
    name ? [`${name} until ${until}`] : [],
  )

  return [
    aliases.length && `also ${aliases.join(', ')}`,
    former.length && `formerly ${former.join(', ')}`,
  ]
    .filter(Boolean)
    .join('; ')
}

export function llmsFull(origin: string) {
  const airlines = listAirlines()
  const alliances = listAlliances().map((alliance) =>
    allianceLine(
      alliance,
      airlines.filter((airline) => airline.alliance === alliance.name).length,
      origin,
    ),
  )

  return `${llmsIndex(origin)}
## Airlines

Each line: IATA/ICAO codes; callsign; country (ISO 3166-1); alliance; hubs (IATA airport codes); founding year; cargo or business model (full-service, low-cost…); defunct; brand color; marks, with their monochrome and dark versions; other names; slug. The JSON API has the full entry at /api/airlines/<slug>.

${airlines.map((airline) => airlineLine(airline, origin)).join('\n')}

## Alliances

${alliances.join('\n')}
`
}
