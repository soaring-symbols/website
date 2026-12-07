import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { defineNuxtModule } from '@nuxt/kit'
import { docsPages, packageDocsDir, packageDocsLink } from '../app/data/docs'

const REPO = 'https://github.com/soaring-symbols/soaring-symbols'

// The docs pages read from packages (app/data/docs.ts and their sources in
// content.config.ts). First, fetch the files of packages the site doesn't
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
      if (source?.versionOf) {
        await fetchPackageFile(source, nuxt.options.rootDir)
      }
    }

    nuxt.hook('content:file:beforeParse', ({ file }) => {
      const page = docsPages.find(
        ({ source }) =>
          source &&
          file.id.endsWith(`package-docs/${source.package}/${source.file}`),
      )
      if (!page?.source) return
      const { source } = page

      const frontmatter = {
        path: page.path,
        title: source.title,
        description: source.description,
        links: [
          {
            label: 'npm',
            icon: 'simple-icons:npm',
            to: `https://www.npmjs.com/package/${source.package}`,
          },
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

      const body = installTabs(
        rewriteLinks(String(file.body).replace(/^# .*\n+/, ''), source.repoDir),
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

// The file from the release of source.package that shares the installed
// source.versionOf's version, kept until that version changes. A failed
// fetch fails the build: the page would be missing otherwise
async function fetchPackageFile(
  source: NonNullable<(typeof docsPages)[number]['source']>,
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
