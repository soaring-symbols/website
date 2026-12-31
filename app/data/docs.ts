// The docs pages, in the order of the sidebar, under their group's name.
// This list also feeds the prerendered routes (nuxt.config.ts) and the
// sitemap: a page missing here is never built.
//
// A page is written here, as content/docs/<name>.md, or read from
// soaring-symbols (source) so it is edited in one place: from a package,
// matching the version the site is built with, or from the repository for
// a file no package ships (modules/package-docs.ts).
export interface DocsPage {
  path: string
  // Its name in the sidebar
  label: string
  icon: string
  source?: {
    // The file in the package, or without one, in the repository
    package?: string
    file: string
    // For a package the site doesn't install: the installed package whose
    // version it shares, to fetch the file from jsDelivr
    versionOf?: string
    // Where the file lives in soaring-symbols/soaring-symbols, for its
    // relative links
    repoDir: string
    title: string
    description: string
  }
}

export interface DocsGroup {
  title: string
  pages: DocsPage[]
}

export type DocsSource = NonNullable<DocsPage['source']>

export const REPO = 'https://github.com/soaring-symbols/soaring-symbols'
export const REPO_BLOB = `${REPO}/blob/main`
// The repository's files on jsDelivr, for images: GitHub serves an SVG's
// blob as a page and its raw file as text
export const REPO_CDN =
  'https://cdn.jsdelivr.net/gh/soaring-symbols/soaring-symbols@main'

function frameworkPage(
  id: 'react' | 'vue' | 'svelte',
  name: string,
  icon: string,
) {
  return {
    path: `/docs/${id}`,
    label: name,
    icon,
    source: {
      package: `@soaring-symbols/${id}`,
      file: 'README.md',
      // The three share their version, and the site installs the Vue one
      versionOf: '@soaring-symbols/vue',
      repoDir: `packages/${id}`,
      title: name,
      description: `AirlineLogo and AllianceLogo for ${name}: an airline’s mark by code, slug or name, and an alliance’s, as an image from jsDelivr or from your own copy of the files.`,
    },
  } satisfies DocsPage
}

export const docsGroups: DocsGroup[] = [
  {
    title: 'Overview',
    pages: [
      {
        path: '/docs',
        label: 'Introduction',
        icon: 'solar:plane-3-linear',
      },
    ],
  },
  {
    title: 'Package',
    pages: [
      {
        path: '/docs/package',
        label: 'JavaScript API',
        icon: 'simple-icons:npm',
        source: {
          package: 'soaring-symbols',
          file: 'API.md',
          repoDir: '',
          title: 'JavaScript API',
          description:
            'The functions the soaring-symbols package exports, the airline and alliance data they return, and how releases stay compatible.',
        },
      },
      {
        path: '/docs/upgrading',
        label: 'Upgrading',
        icon: 'solar:checklist-minimalistic-linear',
        source: {
          package: 'soaring-symbols',
          file: 'UPGRADING.md',
          repoDir: '',
          title: 'Upgrading',
          description:
            'What to change in your code for each soaring-symbols release that changed something it relied on, and from the old API.',
        },
      },
      { path: '/docs/cdn', label: 'CDN', icon: 'simple-icons:jsdelivr' },
    ],
  },
  {
    title: 'Frameworks',
    pages: [
      frameworkPage('react', 'React', 'simple-icons:react'),
      frameworkPage('vue', 'Vue', 'simple-icons:vuedotjs'),
      frameworkPage('svelte', 'Svelte', 'simple-icons:svelte'),
    ],
  },
  {
    title: 'Web',
    pages: [
      {
        path: '/docs/api',
        label: 'JSON and image API',
        icon: 'simple-icons:json',
      },
      {
        path: '/docs/mcp',
        label: 'MCP server',
        icon: 'simple-icons:modelcontextprotocol',
      },
    ],
  },
  {
    title: 'Contribute',
    pages: [
      {
        path: '/docs/contributing',
        label: 'Guidelines',
        icon: 'solar:pen-new-square-linear',
        source: {
          file: 'CONTRIBUTING.md',
          repoDir: '',
          title: 'Contributing',
          description:
            'How to add or update an airline or alliance: file names, SVG specifications, the catalog data and pull requests.',
        },
      },
      {
        path: '/docs/mark-from-svg',
        label: 'Mark from an SVG',
        icon: 'solar:layers-linear',
        source: {
          file: 'mark-from-svg.md',
          repoDir: 'docs',
          title: 'Making a Mark from an SVG',
          description:
            'How to turn an airline’s own SVG into a logo or an icon that follows the guidelines, by hand in a vector editor, and compare it with the original, with two experimental scripts that can save some of the steps.',
        },
      },
      {
        path: '/docs/tails',
        label: 'Drawing a tail',
        icon: 'solar:ruler-pen-linear',
        source: {
          file: 'tails.md',
          repoDir: 'docs',
          title: 'Drawing a Tail',
          description:
            'How to draw an airline’s tail by hand on the shared fin: its sources, the guides for placing a mark, and the steps in Figma and Inkscape.',
        },
      },
    ],
  },
]

export const docsPages = docsGroups.flatMap((group) => group.pages)

// The disclaimer, read like a docs page but shown on its own page
export const disclaimerPage = {
  path: '/disclaimer',
  source: {
    package: 'soaring-symbols',
    file: 'DISCLAIMER.md',
    repoDir: '',
    title: 'Disclaimer',
    description:
      'The airline and alliance marks belong to their owners: what that means for using them, how accurate they are and how to have one removed.',
  },
} satisfies Pick<DocsPage, 'path' | 'source'>

// Every page read from soaring-symbols/soaring-symbols
export const sourcedPages = (
  [...docsPages, disclaimerPage] as Pick<DocsPage, 'path' | 'source'>[]
).filter((page): page is { path: string; source: DocsSource } => !!page.source)

// The prefix Nuxt Content files a source under, and the .data folder it is
// copied into
export function sourcePrefix(source: DocsSource) {
  return `package-docs/${source.package ?? 'repo'}`
}

// The file's path in soaring-symbols/soaring-symbols
export function repoPath(source: DocsSource) {
  return [source.repoDir, source.file].filter(Boolean).join('/')
}

// The file's path under the folder Nuxt Content reads it from: a package's
// own, or the repository's for a file no package ships
export function sourceFile(source: DocsSource) {
  return source.package ? source.file : repoPath(source)
}

// A relative link in a package's file, as GitHub would resolve it: to
// another docs page when the file has one, else to the file on GitHub
export function packageDocsLink(href: string, repoDir: string): string {
  // A link to a file on GitHub that has a docs page leads there too
  if (href.startsWith(`${REPO_BLOB}/`)) {
    const local = packageDocsLink(href.slice(REPO_BLOB.length + 1), '')
    return local.startsWith('/') ? local : href
  }
  if (href.startsWith('#')) return headingHash(href)
  if (/^([a-z]+:|\/)/i.test(href)) return href
  const url = new URL(href, `https://repo/${repoDir ? `${repoDir}/` : ''}`)
  const target = decodeURIComponent(url.pathname.slice(1))
  const page = sourcedPages.find((doc) => repoPath(doc.source) === target)

  return page
    ? `${page.path}${headingHash(url.hash)}`
    : `${REPO_BLOB}/${target}${url.hash}`
}

// A relative image in a package's file, from the repository on jsDelivr,
// or from another base such as the checkout's in dev
export function packageDocsImage(
  src: string,
  repoDir: string,
  base = REPO_CDN,
): string {
  if (/^([a-z]+:|\/)/i.test(src)) return src
  const url = new URL(src, `https://repo/${repoDir ? `${repoDir}/` : ''}`)

  return `${base}${url.pathname}`
}

// Nuxt Content's anchor for a GitHub one: a leading digit gets an
// underscore (#_2-svg-specifications)
function headingHash(hash: string) {
  return hash.replace(/^#(\d)/, '#_$1')
}

// Where Nuxt Content reads a source: the installed package, or .data, where
// every source is copied when they come from a checkout (fromCheckout)
export function packageDocsDir(
  source: DocsSource,
  rootDir: string,
  fromCheckout = false,
) {
  return source.package && !source.versionOf && !fromCheckout
    ? `${rootDir}/node_modules/${source.package}`
    : `${rootDir}/.data/${sourcePrefix(source)}`
}
