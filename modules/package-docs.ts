import { watch } from 'node:fs'
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { defineNuxtModule } from '@nuxt/kit'
import {
  docsPages,
  packageDocsDir,
  packageDocsLink,
  sourcedPages,
  sourcePrefix,
} from '../app/data/docs'

const REPO = 'https://github.com/soaring-symbols/soaring-symbols'
const RAW =
  'https://raw.githubusercontent.com/soaring-symbols/soaring-symbols/main'

// The docs pages read from packages or the package's repository, and the
// disclaimer (app/data/docs.ts and their sources in content.config.ts). First, fetch the files of packages the site doesn't
// install from their release on jsDelivr, into .data/package-docs, before
// Nuxt Content reads its sources (on modules:done). Then, before it parses
// one, give it the
// frontmatter a page in content/docs would have (path, title, description,
// links), drop its own # title, which the page header shows instead, and
// point its relative links where they lead on GitHub, or to the docs page
// of a file that has one
export default defineNuxtModule({
  meta: { name: 'package-docs' },
  async setup(_options, nuxt) {
    for (const { source } of docsPages) {
      if (!source) continue
      if (!source.package) {
        await copyRepoFile(source, nuxt.options.rootDir, nuxt.options.dev)
      } else if (source.versionOf) {
        await fetchPackageFile(
          { ...source, package: source.package },
          nuxt.options.rootDir,
        )
      }
    }

    nuxt.hook('content:file:beforeParse', ({ file }) => {
      const page = sourcedPages.find(({ source }) =>
        file.id.endsWith(`${sourcePrefix(source!)}/${source!.file}`),
      )
      if (!page?.source) return
      const { source } = page

      const frontmatter = {
        path: page.path,
        title: source.title,
        description: source.description,
        links: [
          // A package's reference links its package
          ...(source.package && page.path.startsWith('/docs')
            ? [
                {
                  label: 'npm',
                  icon: 'simple-icons:npm',
                  to: `https://www.npmjs.com/package/${source.package}`,
                },
              ]
            : []),
          {
            label: 'Edit on GitHub',
            icon: 'simple-icons:github',
            to: `${REPO}/blob/main/${[source.repoDir, source.file].filter(Boolean).join('/')}`,
          },
        ],
      }
      // JSON is YAML, so each value needs no quoting of its own
      const yaml = Object.entries(frontmatter)
        .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
        .join('\n')

      const body = alerts(
        installTabs(
          rewriteLinks(
            String(file.body).replace(/^# .*\n+/, ''),
            source.repoDir,
          ),
        ),
      )
      file.body = `---\n${yaml}\n---\n\n${body}`
    })
  },
})

// An npm install alone in a shell block, as tabs for each package manager
// (their icons are in app.config.ts); the one picked is kept for every
// page's tabs
function installTabs(markdown: string) {
  return markdown.replace(
    /^```(?:sh|bash)\nnpm install ([^\n]+)\n```$/gm,
    (_, packages: string) =>
      [
        '::code-group{sync="package-manager"}',
        ...[
          ['npm', 'npm install'],
          ['yarn', 'yarn add'],
          ['pnpm', 'pnpm add'],
          ['bun', 'bun add'],
        ].map(([name, command]) =>
          ['```sh [' + name + ']', `${command} ${packages}`, '```'].join('\n'),
        ),
        '::',
      ].join('\n\n'),
  )
}

// GitHub's alerts (> [!NOTE] and the like) as Nuxt UI's callouts. A
// callout unwraps its paragraphs into one, so they are kept apart by line
// breaks instead
const CALLOUTS: Record<string, string> = {
  NOTE: 'note',
  TIP: 'tip',
  IMPORTANT: 'warning',
  WARNING: 'warning',
  CAUTION: 'caution',
}

function alerts(markdown: string) {
  return markdown.replace(
    /^> \[!(\w+)\]\n((?:>.*\n?)*)/gm,
    (match, type: string, quote: string) =>
      CALLOUTS[type]
        ? [
            `::${CALLOUTS[type]}`,
            quote
              .replace(/^> ?/gm, '')
              .trim()
              .replace(/\n{2,}/g, '\n<br><br>\n'),
            '::\n',
          ].join('\n')
        : match,
  )
}

// Markdown links outside code blocks, [text](href) and ![alt](src)
function rewriteLinks(markdown: string, repoDir: string) {
  return markdown
    .split(/(^[ \t]*```[\s\S]*?^[ \t]*```)/m)
    .map((part, i) =>
      i % 2
        ? part
        : part.replace(
            /(\]\()([^)\s]+)(\))/g,
            (_, open, href, close) =>
              `${open}${packageDocsLink(href, repoDir)}${close}`,
          ),
    )
    .join('')
}

// A file of the repository no package ships, copied into .data/package-docs
// for Nuxt Content: from the checkout RELEASES_CHECKOUT names (in .env), as
// the release notes are, else from GitHub's main. Not read in place, since
// Nuxt Content would watch the whole checkout in dev, more files than the
// system lets it open. In dev the checkout's file is watched alone, and
// copied again when it changes. A failed fetch fails the build: the page
// would be missing otherwise
async function copyRepoFile(
  source: NonNullable<(typeof docsPages)[number]['source']>,
  rootDir: string,
  dev: boolean,
) {
  const target = join(packageDocsDir(source, rootDir), source.file)
  await mkdir(dirname(target), { recursive: true })

  const checkout = process.env.RELEASES_CHECKOUT
  if (checkout) {
    const file = resolve(rootDir, checkout, source.repoDir, source.file)
    await copyFile(file, target)
    if (dev) watch(file, () => copyFile(file, target).catch(() => {}))
    return
  }

  const url = `${RAW}/${[source.repoDir, source.file].filter(Boolean).join('/')}`
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Couldn’t fetch the docs page ${url}: ${response.status}`)
  }
  await writeFile(target, await response.text())
}

// The file from the release of source.package that shares the installed
// source.versionOf's version, kept until that version changes. A failed
// fetch fails the build: the page would be missing otherwise
async function fetchPackageFile(
  source: NonNullable<(typeof docsPages)[number]['source']> & {
    package: string
  },
  rootDir: string,
) {
  const installed = JSON.parse(
    await readFile(
      join(rootDir, 'node_modules', source.versionOf!, 'package.json'),
      'utf8',
    ),
  )
  const dir = packageDocsDir(source, rootDir)
  const versionFile = join(dir, '.version')
  const kept = await readFile(versionFile, 'utf8').catch(() => '')
  if (kept === installed.version) return

  const url = `https://cdn.jsdelivr.net/npm/${source.package}@${installed.version}/${source.file}`
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Couldn’t fetch the docs page ${url}: ${response.status}`)
  }
  const file = join(dir, source.file)
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, await response.text())
  await writeFile(versionFile, installed.version)
}
