// The docs pages, in the order of the sidebar, under their group's name.
// This list also feeds the prerendered routes (nuxt.config.ts) and the
// sitemap: a page missing here is never built.
//
// A page is either written here, as content/docs/<name>.md, or read from
// soaring-symbols/soaring-symbols (source), so it is edited in one place:
// from a package, installed or fetched from the same release on jsDelivr,
// for the reference that ships with it and matches the version the site is
// built with, or from the repository itself for a file no package ships.
// modules/package-docs.ts gives such a file its path, title and
// description, and points its relative links at GitHub.
export interface DocsPage {
  path: string
  // Its name in the sidebar
  label: string
  icon: string
  source?: {
    // The package and the file in it, or without a package, the file in
    // the repository: its main branch, or the checkout RELEASES_CHECKOUT
    // names (content.config.ts)
    package?: string
    file: string
    // For a package the site doesn't install: the installed package whose
    // version it shares, to fetch the file from that release on jsDelivr
    // at build time (modules/package-docs.ts) rather than install it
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

const REPO_BLOB = 'https://github.com/soaring-symbols/soaring-symbols/blob/main'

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
      {
        path: '/docs/contributing',
        label: 'Contributing',
        icon: 'solar:pen-new-square-linear',
        source: {
          file: 'CONTRIBUTING.md',
          repoDir: '',
          title: 'Contributing',
          description:
            'How to add or update an airline or alliance: file names, SVG specifications, the catalog data and pull requests.',
        },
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
]

export const docsPages = docsGroups.flatMap((group) => group.pages)

// The disclaimer, read from the package like a docs page but shown on a
// page of its own beside the terms (app/pages/disclaimer.vue)
export const disclaimerPage = {
  path: '/disclaimer',
  label: 'Disclaimer',
  icon: 'solar:shield-warning-linear',
  source: {
    package: 'soaring-symbols',
    file: 'DISCLAIMER.md',
    repoDir: '',
    title: 'Disclaimer',
    description:
      'The airline and alliance marks belong to their owners: what that means for using them, how accurate they are and how to have one removed.',
  },
} satisfies DocsPage

// Every page read from soaring-symbols/soaring-symbols
export const sourcedPages = [...docsPages, disclaimerPage].filter(
  (page) => page.source,
)

// Where Nuxt Content files a page's source, which modules/package-docs.ts
// matches it by
export function sourcePrefix(source: NonNullable<DocsPage['source']>) {
  return source.package ? `package-docs/${source.package}` : 'repo-docs'
}

// A relative link in a package's file, as GitHub would resolve it: to
// another docs page when the file has one, else to the file on GitHub
export function packageDocsLink(href: string, repoDir: string) {
  // A link to a file on GitHub that has a docs page leads there too
  if (href.startsWith(`${REPO_BLOB}/`)) {
    const local = packageDocsLink(href.slice(REPO_BLOB.length + 1), '')
    return local.startsWith('/') ? local : href
  }
  if (href.startsWith('#')) return headingHash(href)
  if (/^([a-z]+:|\/)/i.test(href)) return href
  const url = new URL(href, `https://repo/${repoDir ? `${repoDir}/` : ''}`)
  const target = decodeURIComponent(url.pathname.slice(1))
  const page = sourcedPages.find(
    (doc) =>
      [doc.source!.repoDir, doc.source!.file].filter(Boolean).join('/') ===
      target,
  )

  return page
    ? `${page.path}${headingHash(url.hash)}`
    : `${REPO_BLOB}/${target}${url.hash}`
}

// A heading's anchor as Nuxt Content writes it: GitHub's, with an
// underscore before a leading digit (#2-svg-specifications becomes
// #_2-svg-specifications), since an id can't start with one
function headingHash(hash: string) {
  return hash.replace(/^#(\d)/, '#_$1')
}

// Where Nuxt Content reads a page's file: the installed package, or the
// folder modules/package-docs.ts copies it into, for a package the site
// doesn't install or a file from the repository
export function packageDocsDir(
  source: NonNullable<DocsPage['source']>,
  rootDir: string,
) {
  if (!source.package) return `${rootDir}/.data/package-docs/repo`
  return source.versionOf
    ? `${rootDir}/.data/package-docs/${source.package}`
    : `${rootDir}/node_modules/${source.package}`
}
