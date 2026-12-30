import { version } from 'soaring-symbols/package.json'
import { FRAMEWORKS } from '~/utils/usage'

// The release line of the package the site is built with, e.g. '0.5' for
// 0.5.2: each minor release is a new line, so the copy follows the
// dependency instead of being edited on every minor release
export const RELEASE_LINE = version.split('.').slice(0, 2).join('.')

// Places outside the npm package where the marks can be used, from raw
// files and data to apps built on them. A shipped entry offers a link, a
// one-line snippet to copy, or both; one that hasn't shipped yet, or not
// as stable, carries a status (still being built, waiting for a store's
// review, out as a beta, or a private app that each user builds and adds
// to their own workspace, with no store page) and links to its source until
// its store page is public.
//
// The homepage lists each entry under its group's name, linking to
// /ecosystem#<id>.
// The ecosystem page gives every entry, in any group, the same card in a
// grid: its name, description and buttons, with its install steps, or its
// snippet, examples and details, if any, in a slideover its How to install
// or How to use button opens. A new entry only fills in these fields; the
// page lays it out.
export interface EcosystemEntry {
  id: string
  name: string
  // Who made it, for an entry made by someone outside the project, which
  // makes it a community entry; the project's own entries leave it out
  author?: { name: string; to: string }
  icon: string
  // Its brand's color, as Simple Icons gives it, for the homepage and
  // /ecosystem. A brand in black, or close to it, leaves it out
  color?: string
  group: EcosystemGroup
  // A sentence or two on what it is and what it does
  description: string
  // Each path, parameter, option or feature (term) with what it does, in a
  // sentence
  details?: EcosystemDetail[]
  // Longer code to copy, such as a config to paste into another app, in
  // tabs when there's more than one way to set it up
  examples?: EcosystemExample[]
  // Its main link. One to a site everyone knows, such as npm or draw.io,
  // takes the site's name and icon in place of the arrow, and the neutral
  // color of the Source button beside it
  link?: { label: string; to: string; icon?: string }
  // The project's own repository for an app whose main link is a store, so
  // users can report a problem or fix one; shown as a GitHub button beside
  // the link
  source?: string
  // Its full reference on this site, linked from the foot of its slideover,
  // whose details then keep to the main uses
  docs?: { label: string; to: string }
  // One line, such as a URL, with a label above it saying what it is
  snippet?: { label: string; code: string }
  // How to install an app with no store page to install it from yet
  install?: EcosystemInstall
  // Files opened one at a time, such as each draw.io library: a row each,
  // with a button for each version of it
  files?: EcosystemFile[]
  status?: 'In development' | 'In review' | 'Beta' | 'Private app'
}

export interface EcosystemDetail {
  term: string
  text: string
}

// One tab of examples: each item a block of code with a label above it, and
// a link under them to the rest, such as a package's README
export interface EcosystemExample {
  id: string
  label: string
  // Beside the label in the tab, such as the app's brand icon
  icon?: string
  items: { label: string; code: string }[]
  link?: { label: string; to: string }
}

// What an install needs, then each step in a sentence with, where it takes
// one, the commands to copy or a file to download in one click, and a link
// under them to the full guide
export interface EcosystemInstall {
  intro?: string
  steps: {
    text: string
    code?: string
    download?: { label: string; to: string }
  }[]
  link: { label: string; to: string }
}

// One file, what it holds, a link for each version of it and, for an app
// that opens it from disk, each version to download, saved under the URL's
// file name
export interface EcosystemFile {
  name: string
  text: string
  links: { label: string; to: string }[]
  downloads?: { label: string; to: string }[]
}

// Where people use the marks: in code, in design tools, or in the
// assistants that look an airline up for them (AI assistants, a launcher, a
// smart home dashboard)
export type EcosystemGroup = 'code' | 'design' | 'apps'

// Each group lists its entries in the order written below, or by name
// (after the ones it puts first), so a long list needs no place picked for
// each new entry
export const ecosystemGroups: {
  id: EcosystemGroup
  title: string
  description: string
  // A line under its name in the header's phone menu
  summary: string
  // The group's pictogram, on the homepage, in the menu and in search
  icon: string
  sortByName?: boolean
  // With sortByName, the entries shown before the others, in this order
  first?: string[]
}[] = [
  {
    id: 'code',
    title: 'In your code',
    description:
      'Alongside the npm package: components for React, Vue and Svelte, or the data and files over the web, from the JSON and image API or a CDN, with no key.',
    summary: 'Components, the JSON and image API, and CDNs.',
    icon: 'solar:code-square-linear',
  },
  {
    id: 'design',
    title: 'In your designs',
    description:
      'Find an airline by name or code and place its marks, alliance marks and earlier logos included, without leaving the design and diagram tools you work in.',
    summary: 'Plugins for design, whiteboard and diagram tools.',
    icon: 'solar:pen-tool-linear',
    sortByName: true,
  },
  {
    id: 'apps',
    title: 'In your assistants',
    description:
      'Look an airline up from an AI assistant, a launcher or a dashboard, and get its marks there.',
    summary: 'The MCP server, Raycast and more.',
    icon: 'solar:bot-linear',
    sortByName: true,
    // The ones people look for first
    first: ['mcp', 'raycast'],
  },
]

// The props the React, Vue and Svelte packages share
const PACKAGE_DETAILS: EcosystemDetail[] = [
  {
    term: 'airline, alliance',
    text: 'An IATA or ICAO code, slug or name, current or former, or another name it goes by; an alliance by name or slug.',
  },
  {
    term: 'type',
    text: 'icon (the default), logo, logo-stacked or tail.',
  },
  {
    term: 'variant',
    text: 'The file to show: color (the default), mono, or dark for dark backgrounds. Which suits the background behind the mark is yours to pick.',
  },
  {
    term: 'since',
    text: 'An older logo, by the year it came in.',
  },
  {
    term: 'tail',
    text: 'With type tail, one of the other tail designs an airline flies at once, by its slug, in place of its usual tail.',
  },
  {
    term: 'color',
    text: 'Paints a mono mark in any CSS color, currentColor for the text’s.',
  },
  {
    term: 'fallback',
    text: 'Shown when the airline or the mark doesn’t exist, instead of a broken image.',
  },
  {
    term: 'size, baseUrl',
    text: 'Its size, and files served from your own site or another CDN: the docs, linked below, have every prop.',
  },
]

// The ecosystem entry of a framework package, its sample in that
// framework's syntax
const FRAMEWORK_ICONS: Record<string, string> = {
  react: 'simple-icons:react',
  vue: 'simple-icons:vuedotjs',
  svelte: 'simple-icons:svelte',
}

const FRAMEWORK_COLORS: Record<string, string> = {
  react: '#61dafb',
  vue: '#4fc08d',
  svelte: '#ff3e00',
}

// What each package is, in a line, so the three cards side by side don't
// repeat what they share
const FRAMEWORK_DESCRIPTIONS: Record<string, string> = {
  react:
    'AirlineLogo and AllianceLogo for React 18 or later, rendered on the server too, in Next.js or Remix.',
  vue: 'AirlineLogo and AllianceLogo for Vue 3.3 or later, rendered on the server too, in Nuxt, which can serve the marks from the package itself.',
  svelte:
    'AirlineLogo and AllianceLogo for Svelte 5 or later, rendered on the server too, in SvelteKit.',
}

function frameworkPackage({
  id,
  label,
  attr,
  file,
}: (typeof FRAMEWORKS)[number]): EcosystemEntry {
  const pkg = `@soaring-symbols/${id}`

  return {
    id,
    name: label,
    icon: FRAMEWORK_ICONS[id]!,
    color: FRAMEWORK_COLORS[id]!,
    group: 'code',
    description: FRAMEWORK_DESCRIPTIONS[id]!,
    details: PACKAGE_DETAILS,
    examples: [
      {
        id: 'usage',
        label: 'Usage',
        items: [
          { label: 'Install', code: `npm install ${pkg}` },
          {
            label: 'Use',
            code: file(`import { AirlineLogo, AllianceLogo } from '${pkg}'`, [
              '<AirlineLogo airline="VN" />',
              `<AirlineLogo airline="vietnam-airlines" type="logo" ${attr('size', 64)} />`,
              '<AllianceLogo alliance="SkyTeam" />',
            ]),
          },
          {
            // Sun PhuQuoc Airways' first logo, used from 2025 until its 2026 one
            label: 'An older logo, by the year it came in',
            code: `<AirlineLogo airline="9G" type="logo" ${attr('since', 2025)} />`,
          },
          {
            // JetBlue Airways stands in: no airline has other tails yet
            label: 'One of the other tails an airline flies, by its slug',
            code: '<AirlineLogo airline="B6" type="tail" tail="dots" />',
          },
        ],
      },
    ],
    link: {
      label: 'npm',
      icon: 'simple-icons:npm',
      to: `https://www.npmjs.com/package/${pkg}`,
    },
    source: `https://github.com/soaring-symbols/soaring-symbols/tree/main/packages/${id}`,
    docs: { label: `The ${label} docs`, to: `/docs/${id}` },
  }
}

// The draw.io libraries, each also as a -mono file: the card opens the
// color ones together, its slideover each on its own
const DRAWIO_LIBRARIES = [
  { file: 'icons', name: 'Airline Icons', text: 'Every airline’s icon' },
  {
    file: 'logos',
    name: 'Airline Logos',
    text: 'Every airline’s logo, and stacked logo where it has one',
  },
  { file: 'tails', name: 'Airline Tails', text: 'Every tail' },
  { file: 'alliances', name: 'Alliances', text: 'The alliance marks' },
]
const DRAWIO_COLOR = DRAWIO_LIBRARIES.map((library) => library.file)
// Where they are on jsDelivr, from the release line of
// @soaring-symbols/drawio, which shares the package's version
const DRAWIO_DIST = `https://cdn.jsdelivr.net/npm/@soaring-symbols/drawio@${RELEASE_LINE}/dist/`

export const ecosystem: EcosystemEntry[] = [
  ...FRAMEWORKS.map(frameworkPackage),
  {
    id: 'json-api',
    name: 'JSON API',
    icon: 'simple-icons:json',
    group: 'code',
    description:
      'Look up an airline and get its codes, callsign, hubs, brand colors, history and links to every SVG, or an alliance and its marks. Open to any site, no key needed.',
    details: [
      {
        term: '/api/airlines',
        text: 'Every airline, with the package version and a count.',
      },
      {
        term: '?code=<code>',
        text: 'Every airline holding an IATA or ICAO code, such as SL for Thai Lion Air and SAS Connect; add &former=true for those that held it before.',
      },
      {
        term: '/api/airlines/<code>',
        text: 'One airline by IATA or ICAO code, slug or name, current or former, or another name it goes by (SWISS); a 404 with a hint when nothing matches.',
      },
      {
        term: '/api/alliances',
        text: 'Every alliance; /api/alliances/<name> takes a name or slug, such as skyteam, with its slogan, years, color and marks.',
      },
    ],
    snippet: {
      label: 'Vietnam Airlines, by its IATA code',
      code: 'https://soaringsymbols.org/api/airlines/VN',
    },
    docs: { label: 'The API docs', to: '/docs/api#airlines' },
  },
  {
    id: 'image-api',
    name: 'Image API',
    icon: 'simple-icons:svg',
    color: '#ffb13b',
    group: 'code',
    description:
      'Load any airline’s mark by IATA or ICAO code, or an alliance’s by name, as SVG or as PNG for apps that can’t render SVG, sized for Apple Wallet and Google Wallet passes or with monochrome marks in the color you pick.',
    details: [
      {
        term: '<file>',
        text: 'logo, logo-stacked, icon or tail, with -mono for the monochrome mark or -dark for dark backgrounds, ending in .svg or .png.',
      },
      {
        term: '?color=',
        text: 'A hex color for a monochrome mark, such as fff.',
      },
      {
        term: '?size=',
        text: 'The PNG width in pixels, from 16 to 1024 (256 by default).',
      },
      {
        term: '?viewbox=auto',
        text: 'Crops the square canvas to the drawing, so a horizontal logo fills a wide box instead of a square with space above and below.',
      },
      {
        term: '?preset=',
        text: 'The PNG sizes Apple Wallet and Google Wallet ask for: apple-wallet (with @2x and @3x) or google-wallet.',
      },
      {
        term: '?tail=',
        text: 'With a tail file, one of the other tail designs an airline flies, by its slug, such as tail.svg?tail=dots.',
      },
    ],
    snippet: {
      label: 'Vietnam Airlines’ mono icon, in white, as a 128 px PNG',
      code: 'https://soaringsymbols.org/api/airlines/VN/icon-mono.png?color=fff&size=128',
    },
    // A boarding pass's logo, for each wallet
    examples: [
      {
        id: 'apple-wallet',
        label: 'Apple Wallet',
        icon: 'simple-icons:apple',
        items: [
          {
            label: 'A boarding pass’s logo.png, in white',
            code: 'https://soaringsymbols.org/api/airlines/VN/logo-mono.png?color=ffffff&preset=apple-wallet',
          },
          {
            label: 'Its logo@2x.png, and @3x for logo@3x.png',
            code: 'https://soaringsymbols.org/api/airlines/VN/logo-mono.png?color=ffffff&preset=apple-wallet@2x',
          },
        ],
      },
      {
        id: 'google-wallet',
        label: 'Google Wallet',
        icon: 'simple-icons:google',
        items: [
          {
            label:
              'The logo of a boarding pass, safe from the circle Google cuts it to',
            code: 'https://soaringsymbols.org/api/airlines/VN/icon.png?preset=google-wallet&background=ffffff',
          },
        ],
      },
    ],
    docs: {
      label: 'The API docs, with every parameter',
      to: '/docs/api#images',
    },
  },
  {
    id: 'jsdelivr',
    name: 'jsDelivr CDN',
    icon: 'simple-icons:jsdelivr',
    color: '#e84d3d',
    group: 'code',
    description:
      'Link any mark straight from the npm package, with nothing to install. The slug is the airline’s name in lowercase with hyphens, like vietnam-airlines.',
    details: [
      {
        term: 'icon, tail, logo-stacked',
        text: 'The other marks, in place of logo; logo-stacked is the vertical lockup, for airlines that have one.',
      },
      {
        term: '-mono, -dark',
        text: 'Before .svg: the monochrome mark, or the one for dark backgrounds.',
      },
      {
        term: '<slug>/history/<year>/',
        text: 'Older logos, by the year each came in.',
      },
      {
        term: '<slug>/tails/<tail slug>/',
        text: 'The other tail designs an airline flies, tail.svg with its -mono and -dark, by each one’s slug.',
      },
      {
        term: `soaring-symbols@${RELEASE_LINE}`,
        text: 'A release line, for new airlines and fixes with nothing removed; pin an exact release to keep files as they are.',
      },
      {
        term: '<old slug>/',
        text: 'A renamed airline’s old slug shows its current marks.',
      },
    ],
    snippet: {
      label: 'An airline’s logo, by its slug',
      code: 'https://cdn.jsdelivr.net/npm/soaring-symbols/dist/airlines/<slug>/logo.svg',
    },
    docs: { label: 'The CDN docs', to: '/docs/cdn' },
  },
  {
    id: 'unpkg',
    name: 'unpkg CDN',
    icon: 'simple-icons:unpkg',
    group: 'code',
    description:
      'The same files from the npm package on another CDN, at the same paths, so either one can stand in for the other.',
    details: [
      {
        term: `soaring-symbols@${RELEASE_LINE}`,
        text: 'Redirects to the newest release in the line within minutes of publishing.',
      },
      {
        term: 'dist/index.js',
        text: 'The library as an ES module, for pages without a bundler.',
      },
      {
        term: '?module',
        text: 'Imports the SVG fixer, which then loads its resvg dependency from unpkg too.',
      },
    ],
    snippet: {
      label: 'An airline’s logo, by its slug',
      code: 'https://unpkg.com/soaring-symbols/dist/airlines/<slug>/logo.svg',
    },
    docs: { label: 'The CDN docs', to: '/docs/cdn#unpkg' },
  },
  {
    id: 'mcp',
    name: 'MCP server',
    icon: 'simple-icons:modelcontextprotocol',
    group: 'apps',
    description:
      'Let an AI assistant such as Claude, Grok Build or VS Code look up airlines and fetch their marks, as SVG source for your code or as images it can see. A remote server over Streamable HTTP, with no key and nothing to install.',
    details: [
      {
        term: 'search_airlines',
        text: 'Find airlines by name, code or callsign, and filter by country, alliance, flag carrier, parent group, hub, cargo, business model or defunct.',
      },
      {
        term: 'get_airline',
        text: 'One airline’s full entry, as the JSON API returns it, with where its hubs are and the airlines it owns.',
      },
      {
        term: 'get_mark',
        text: 'A logo, icon or tail of an airline or alliance, in color, monochrome in any color or for dark backgrounds, earlier logos and other tails included, as SVG or PNG.',
      },
      {
        term: 'list_alliances, get_alliance',
        text: 'The alliances, each with its marks, member airlines and the airlines that left it.',
      },
    ],
    examples: [
      {
        id: 'claude',
        label: 'Claude',
        icon: 'simple-icons:claude',
        items: [
          {
            label: 'Claude Code: run in a terminal',
            code: 'claude mcp add --transport http soaring-symbols https://soaringsymbols.org/mcp',
          },
          {
            label:
              'Claude apps: in Settings, Connectors, add a custom connector with this URL',
            code: 'https://soaringsymbols.org/mcp',
          },
        ],
      },
      {
        id: 'codex',
        label: 'Codex',
        icon: 'simple-icons:openai',
        items: [
          {
            label: 'Run in a terminal',
            code: 'codex mcp add soaring-symbols --url https://soaringsymbols.org/mcp',
          },
          {
            label: 'Or in ~/.codex/config.toml',
            code: '[mcp_servers.soaring-symbols]\nurl = "https://soaringsymbols.org/mcp"',
          },
        ],
      },
      {
        id: 'vscode',
        label: 'VS Code',
        icon: 'simple-icons:visualstudiocode',
        items: [
          {
            label: 'In .vscode/mcp.json',
            code: JSON.stringify(
              {
                servers: {
                  'soaring-symbols': {
                    type: 'http',
                    url: 'https://soaringsymbols.org/mcp',
                  },
                },
              },
              null,
              2,
            ),
          },
        ],
      },
      {
        // Cursor until November 2026, when it took the name of xAI's own
        // coding tool; its project folder kept Cursor's name
        id: 'grok-build',
        label: 'Grok Build',
        icon: 'bxl:grok',
        items: [
          {
            label: 'In .cursor/mcp.json, as Grok Build was called Cursor',
            code: JSON.stringify(
              {
                mcpServers: {
                  'soaring-symbols': { url: 'https://soaringsymbols.org/mcp' },
                },
              },
              null,
              2,
            ),
          },
        ],
      },
      {
        id: 'antigravity',
        label: 'Antigravity',
        icon: 'bxl:google-antigravity',
        items: [
          {
            label:
              'In mcp_config.json, from the agent panel’s MCP servers: Manage MCP Servers, then View raw config',
            code: JSON.stringify(
              {
                mcpServers: {
                  'soaring-symbols': {
                    serverUrl: 'https://soaringsymbols.org/mcp',
                  },
                },
              },
              null,
              2,
            ),
          },
        ],
      },
    ],
    snippet: {
      label: 'The server’s URL',
      code: 'https://soaringsymbols.org/mcp',
    },
    link: {
      label: 'MCP Registry',
      to: 'https://registry.modelcontextprotocol.io/?q=org.soaringsymbols%2Fmcp',
    },
    docs: { label: 'The MCP server docs', to: '/docs/mcp' },
  },
  {
    id: 'raycast',
    name: 'Raycast extension',
    icon: 'simple-icons:raycast',
    color: '#ff6363',
    group: 'apps',
    description:
      'From your launcher: see an airline’s codes, hubs and history, and grab its SVGs. Also runs in Vicinae, SuperCmd and Tinycast, which run Raycast extensions.',
    link: {
      label: 'Open in Raycast',
      to: 'https://www.raycast.com/anhthang/soaring-symbols',
    },
    source: 'https://github.com/soaring-symbols/raycast',
  },
  {
    id: 'figma',
    name: 'Figma plugin',
    icon: 'simple-icons:figma',
    color: '#f24e1e',
    group: 'design',
    description:
      'Click or drag marks onto the canvas in Figma or FigJam as editable vector layers, with monochrome marks in any color.',
    link: {
      label: 'Open in Figma',
      to: 'https://www.figma.com/community/plugin/1701522206126108009',
    },
    source: 'https://github.com/soaring-symbols/figma',
  },
  {
    id: 'framer',
    name: 'Framer plugin',
    icon: 'simple-icons:framer',
    color: '#0055ff',
    group: 'design',
    description:
      'Click or drag marks onto the Framer canvas as SVG layers, with monochrome marks in any color or the airline’s own.',
    link: {
      label: 'Open in Framer',
      to: 'https://www.framer.com/marketplace/plugins/soaring-symbols/',
    },
    source: 'https://github.com/soaring-symbols/framer',
  },
  {
    id: 'webflow',
    name: 'Webflow app',
    icon: 'simple-icons:webflow',
    color: '#146ef5',
    group: 'design',
    description:
      'Select an element in the Designer and click a mark: it goes in as an image, uploaded to the site’s assets with alt text. Not on the Webflow Marketplace, whose review asks for a demo video on Loom or YouTube: add it to your workspace as a private app, or offer a video in an issue on GitHub to help bring it there.',
    status: 'Private app',
    install: {
      intro:
        'Add it to your workspace as a private app. You need Node 22.18 or newer, and a Webflow account that is an admin of the workspace with two-factor authentication on, which Webflow asks for before it takes an extension upload.',
      steps: [
        {
          text: 'Build the extension, which writes bundle.zip.',
          code: 'git clone https://github.com/soaring-symbols/webflow.git\ncd webflow\nnpm install\nnpm run bundle',
        },
        {
          text: 'In Webflow, open Workspace settings → Apps & Integrations → Develop and create an app: name it Soaring Symbols, upload store/icon.png as its icon, and turn on the Designer Extension building block. It needs no Data API scopes.',
        },
        {
          text: 'In the app, choose Publish extension version and upload bundle.zip.',
        },
        { text: 'Install the app on a site from the same page.' },
        {
          text: 'Open the site in the Designer, press E for the Apps panel, choose Soaring Symbols and Launch App.',
        },
      ],
      link: {
        label: 'The app’s README',
        to: 'https://github.com/soaring-symbols/webflow#add-it-to-your-workspace',
      },
    },
    source: 'https://github.com/soaring-symbols/webflow',
  },
  {
    id: 'miro',
    name: 'Miro app',
    icon: 'simple-icons:miro',
    group: 'design',
    description:
      'Click a mark to add it to the middle of your view, or drag it where it goes on the board. Not on the Miro Marketplace yet, which lists apps once many teams use them: install it from its link.',
    link: {
      label: 'Install in Miro',
      to: 'https://miro.com/app-install/?response_type=code&client_id=3458764691750850052&redirect_uri=%2Fapp-install%2Fconfirm%2F',
    },
    source: 'https://github.com/soaring-symbols/miro',
  },
  {
    id: 'penpot',
    name: 'Penpot plugin',
    icon: 'simple-icons:penpot',
    group: 'design',
    description:
      'Click a mark to insert it as vector layers at the center of your view or into the selected board, with monochrome marks in any color.',
    status: 'In review',
    // Until Penpot Hub lists it, it is installed from its manifest URL,
    // which keeps serving it once listed
    install: {
      intro:
        'Until Penpot Hub lists the plugin, install it from its manifest URL. Updates reach it without reinstalling.',
      steps: [
        {
          text: 'In a Penpot file, open the Plugin Manager with Ctrl + Alt + P, or from Plugins in the main menu.',
        },
        {
          text: 'Paste the manifest URL, choose Install and allow what it asks for: changing the file’s content, and keeping your size and color.',
          code: 'https://penpot.soaringsymbols.org/manifest.json',
        },
        {
          text: 'Open Soaring Symbols from the list.',
        },
      ],
      link: {
        label: 'The plugin’s README',
        to: 'https://github.com/soaring-symbols/penpot#install',
      },
    },
    source: 'https://github.com/soaring-symbols/penpot',
  },
  {
    id: 'sketch',
    name: 'Sketch plugin',
    icon: 'simple-icons:sketch',
    color: '#f7b500',
    group: 'design',
    description:
      'Click a mark to insert it as vector layers in the middle of your canvas or into the selected artboard, with monochrome marks in any color.',
    // Listed in the Sketch plugin directory since
    // sketchplugins/plugin-directory#1473, which only lists it: it is
    // installed from its GitHub release either way, which also serves the
    // updates Sketch offers
    install: {
      intro:
        'The Sketch plugin directory lists it; install it from its GitHub release. It needs Sketch 97 or newer, and Sketch offers its updates from then on.',
      steps: [
        {
          text: 'Download the plugin from its latest GitHub release.',
          download: {
            label: 'soaring-symbols.sketchplugin.zip',
            to: 'https://github.com/soaring-symbols/sketch/releases/latest/download/soaring-symbols.sketchplugin.zip',
          },
        },
        {
          text: 'Unzip it, if your browser hasn’t already, and double-click soaring-symbols.sketchplugin. Sketch installs it.',
        },
        {
          text: 'If Sketch doesn’t install it, copy it in yourself: in Finder, choose Go → Go to Folder (Shift + Command + G), paste this folder and move soaring-symbols.sketchplugin into it. Restart Sketch if Plugins doesn’t list it yet.',
          code: '~/Library/Application Support/com.bohemiancoding.sketch3/Plugins',
        },
        {
          text: 'Open it from Plugins → Soaring Symbols → Open Soaring Symbols, or with Control + Option + Command + A.',
        },
      ],
      link: {
        label: 'The plugin’s README',
        to: 'https://github.com/soaring-symbols/sketch#install',
      },
    },
    source: 'https://github.com/soaring-symbols/sketch',
  },
  {
    id: 'drawio',
    name: 'draw.io libraries',
    icon: 'simple-icons:diagramsdotnet',
    color: '#f08705',
    group: 'design',
    description:
      'Open every mark as a shape library in draw.io (diagrams.net), find an airline in its shape search, and recolor the monochrome marks for light and dark diagrams.',
    link: { label: 'Open in draw.io', to: drawioUrl(DRAWIO_COLOR) },
    files: DRAWIO_LIBRARIES.map((library) => ({
      name: library.name,
      text: library.text,
      links: [
        { label: 'Color', to: drawioUrl([library.file]) },
        { label: 'Mono', to: drawioUrl([`${library.file}-mono`]) },
      ],
      downloads: [
        {
          label: `Color (${library.file}.xml)`,
          to: `${DRAWIO_DIST}${library.file}.xml`,
        },
        {
          label: `Mono (${library.file}-mono.xml)`,
          to: `${DRAWIO_DIST}${library.file}-mono.xml`,
        },
      ],
    })),
    examples: [
      {
        id: 'url',
        label: 'Library URL',
        items: [
          {
            label: 'Airline Icons, for File > Open Library from > URL',
            code: `${DRAWIO_DIST}icons.xml`,
          },
        ],
      },
    ],
    details: [
      {
        term: 'URL',
        text: 'Swap icons for logos, tails or alliances, and add -mono for a mono library (icons-mono.xml). For draw.io desktop, download a library from its row above and open it with File > Open Library.',
      },
      {
        term: 'Shape search',
        text: 'Finds an airline by its name, code or former name.',
      },
      {
        term: 'Mono',
        text: 'Change Fill in the Style panel to paint a mark any color.',
      },
    ],
    source:
      'https://github.com/soaring-symbols/soaring-symbols/tree/main/packages/drawio',
  },
  {
    id: 'home-assistant',
    name: 'Home Assistant',
    author: { name: 'Springvar', to: 'https://github.com/Springvar' },
    icon: 'simple-icons:homeassistant',
    color: '#18bcf2',
    group: 'apps',
    description:
      'Show each flight’s airline beside it in the Flightradar24 card, loaded from the image API by the flight’s ICAO code: paste one of these into the card’s YAML. A flight with no airline, or one whose airline lacks the mark, shows nothing rather than a broken image.',
    details: [
      {
        term: 'templates',
        text: 'The card’s own option for its HTML.',
      },
      {
        term: 'airline_logo',
        text: 'A new template holding the mark.',
      },
      {
        term: 'header',
        text: 'The card’s template for a flight’s first line, redefined to put the mark before the flight’s name.',
      },
    ],
    // The card's templates are JavaScript template literals, so
    // ${flight.airline_icao} is filled in by the card, not here
    examples: [
      {
        // A missing icon is a 404: onerror swaps in the logo, then drops the
        // image if that is missing too. viewbox=auto crops each mark to its
        // drawing, so a logo fills the 24px height; size is the PNG's
        // width, so 192 keeps a wide mark sharp, and object-fit keeps one
        // wider than 4:1 in shape
        id: 'color',
        label: 'Icon or logo',
        items: [
          {
            label: 'In color, with the logo for an airline without an icon',
            code: haCard([
              '<img style="float: left; height: 24px; max-width: 96px; margin-right: 5px; object-fit: contain;"',
              `src="${haMark('icon.png?size=192&viewbox=auto')}"`,
              `onerror="this.onerror = () => this.remove(); this.src = '${haMark('logo.png?size=192&viewbox=auto')}'" />`,
            ]),
          },
        ],
      },
      {
        // The monochrome SVG as a CSS mask over the text color: a mask has
        // no onerror, so an airline without one leaves a blank space
        id: 'mono',
        label: 'Monochrome',
        items: [
          {
            label: 'In the card’s text color, following the theme',
            code: haCard([
              '<span style="float: left; width: 24px; height: 24px; margin-right: 5px;',
              'background-color: currentColor;',
              `-webkit-mask: url(${haMark('icon-mono.svg')}) center / contain no-repeat;`,
              `mask: url(${haMark('icon-mono.svg')}) center / contain no-repeat;"></span>`,
            ]),
          },
        ],
      },
    ],
    source: 'https://github.com/Springvar/home-assistant-flightradar24-card',
  },
]

// One group's entries in the order the pages show them (see
// ecosystemGroups): code as listed above, the packages, then the APIs, then
// the CDNs; design tools and apps by name, easy to scan, after any the
// group puts first
export function ecosystemEntries(group: EcosystemGroup) {
  const entries = ecosystem.filter((entry) => entry.group === group)
  const { sortByName, first = [] } =
    ecosystemGroups.find((g) => g.id === group) ?? {}
  if (!sortByName) return entries
  // Those not put first rank after them, by name
  const rank = (id: string) =>
    first.includes(id) ? first.indexOf(id) : first.length

  return entries.sort(
    (a, b) =>
      rank(a.id) - rank(b.id) ||
      a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }),
  )
}

// A file from the image API for the Home Assistant examples, with the
// card's own ${flight.airline_icao} left in for it to fill
function haMark(file: string) {
  return `https://soaringsymbols.org/api/airlines/\${flight.airline_icao}/${file}`
}

// The Flightradar24 card's YAML around an airline_logo template
function haCard(logo: string[]) {
  return [
    'type: custom:flightradar24-radar-card',
    'templates:',
    '  airline_logo: >-',
    ...logo.map((line) => `    ${line}`),
    '  header: <div>${tpl.airline_logo}${tpl.flight_info_element}</div>',
  ].join('\n')
}

// app.diagrams.net with these libraries open
function drawioUrl(files: string[]) {
  const libraries = files.map((file) => `U${DRAWIO_DIST}${file}.xml`)

  return `https://app.diagrams.net/?clibs=${libraries.join(';')}`
}
