import { watch } from 'node:fs'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, extname, join, relative, resolve } from 'node:path'
import type { Nuxt } from 'nuxt/schema'
import { addDevServerHandler, defineNuxtModule } from '@nuxt/kit'
import { createError, defineEventHandler, setResponseHeader } from 'h3'
import {
  docsPages,
  type DocsSource,
  packageDocsDir,
  packageDocsImage,
  packageDocsLink,
  REPO_BLOB,
  REPO_CDN,
  repoPath,
  sourceFile,
  sourcedPages,
  sourcePrefix,
} from '../app/data/docs'

// The pages read from soaring-symbols (sourcedPages in app/data/docs.ts).
// Before Nuxt Content reads them, put the files it can't read in place into
// .data/package-docs (every one, from the SOARING_SYMBOLS_PATH checkout
// under dev:local); before it parses one, give it a docs page's frontmatter,
// drop its # title and point its relative links at the site
export default defineNuxtModule({
  meta: { name: 'package-docs' },
  async setup(_options, nuxt) {
    const checkout = process.env.SOARING_SYMBOLS_PATH
    // Images come from the checkout in dev, as they may not be on main yet
    const imageBase =
      checkout && nuxt.options.dev
        ? serveCheckoutImages(resolve(nuxt.options.rootDir, checkout), nuxt)
        : REPO_CDN
    await Promise.all(
      sourcedPages.map(({ source }) => {
        if (checkout) return copyRepoFile(source, checkout, nuxt)
        if (!source.package) return
        return (
          source.versionOf &&
          fetchPackageFile(source, source.package, source.versionOf, nuxt)
        )
      }),
    )

    nuxt.hook('content:file:beforeParse', ({ file }) => {
      const page = sourcedPages.find(({ source }) =>
        file.id.endsWith(`${sourcePrefix(source)}/${sourceFile(source)}`),
      )
      if (!page) return
      const { source } = page

      const frontmatter = {
        path: page.path,
        title: source.title,
        description: source.description,
        links: [
          // A docs page read from a package links the package
          ...(source.package && docsPages.some((doc) => doc.path === page.path)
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
            to: `${REPO_BLOB}/${repoPath(source)}`,
          },
        ],
      }
      // JSON is YAML, so each value needs no quoting of its own
      const yaml = Object.entries(frontmatter)
        .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
        .join('\n')

      let body = String(file.body).replace(/^# .*\n+/, '')
      body = rewriteLinks(body, source.repoDir, imageBase)
      body = installTabs(body)
      body = alerts(body)
      file.body = `---\n${yaml}\n---\n\n${body}`
    })
  },
})

// An npm install alone in a shell block, as one tab per package manager,
// synced across pages (icons in app.config.ts)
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

// GitHub's alerts (> [!NOTE]) as Nuxt UI's callouts, whose paragraphs are
// unwrapped into one, so line breaks keep them apart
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

// Markdown links outside code blocks, [text](href), and images, ![alt](src)
function rewriteLinks(markdown: string, repoDir: string, imageBase: string) {
  return markdown
    .split(/(^[ \t]*```[\s\S]*?^[ \t]*```)/m)
    .map((part, i) =>
      i % 2
        ? part
        : part.replace(
            /(!?)(\[[^\]]*\]\()([^)\s]+)(\))/g,
            (_, image, open, href, close) =>
              `${image}${open}${
                image
                  ? packageDocsImage(href, repoDir, imageBase)
                  : packageDocsLink(href, repoDir)
              }${close}`,
          ),
    )
    .join('')
}

// The images a checkout's docs show, served by the dev server under
// CHECKOUT_IMAGES; returns that route's full URL, for rewriteLinks: Nuxt
// Image hands a relative one to IPX, which only reads public/
const CHECKOUT_IMAGES = '/_checkout'
const IMAGE_TYPES: Record<string, string> = {
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
}
function serveCheckoutImages(checkout: string, nuxt: Nuxt) {
  addDevServerHandler({
    route: CHECKOUT_IMAGES,
    handler: defineEventHandler(async (event) => {
      const file = resolve(
        checkout,
        `.${decodeURIComponent(event.path.split('?')[0]!)}`,
      )
      const type = IMAGE_TYPES[extname(file)]
      if (!type || relative(checkout, file).startsWith('..'))
        throw createError({ statusCode: 404 })
      setResponseHeader(event, 'content-type', type)
      return readFile(file).catch(() => {
        throw createError({ statusCode: 404 })
      })
    }),
  })

  return `http://localhost:${nuxt.options.devServer.port}${CHECKOUT_IMAGES}`
}

// A repository file copied from the checkout, so Nuxt Content watches it
// alone, and in dev copied again when it changes
async function copyRepoFile(source: DocsSource, checkout: string, nuxt: Nuxt) {
  const { rootDir } = nuxt.options
  const file = resolve(rootDir, checkout, repoPath(source))
  const dir = packageDocsDir(source, rootDir, true)
  const target = join(dir, sourceFile(source))
  await mkdir(dirname(target), { recursive: true })
  // Fetch a package's file again once the checkout is no longer read
  await rm(join(dir, '.version'), { force: true })

  let copied = await readFile(file, 'utf8')
  await writeFile(target, copied)
  if (!nuxt.options.dev) return

  // A save fires several events
  const watcher = watch(file, async () => {
    const text = await readFile(file, 'utf8').catch(() => copied)
    if (text === copied) return
    copied = text
    await writeFile(target, text)
  })
  nuxt.hook('close', () => watcher.close())
}

// A file from the jsDelivr release of a package the site doesn't install,
// at the installed versionOf's version, kept until it changes. A failed
// fetch fails the build rather than drop the page
async function fetchPackageFile(
  source: DocsSource,
  pkg: string,
  versionOf: string,
  nuxt: Nuxt,
) {
  const { rootDir } = nuxt.options
  const installed = JSON.parse(
    await readFile(
      join(rootDir, 'node_modules', versionOf, 'package.json'),
      'utf8',
    ),
  )
  const dir = packageDocsDir(source, rootDir)
  const versionFile = join(dir, '.version')
  const kept = await readFile(versionFile, 'utf8').catch(() => '')
  if (kept === installed.version) return

  const url = `https://cdn.jsdelivr.net/npm/${pkg}@${installed.version}/${source.file}`
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Couldn’t fetch the docs page ${url}: ${response.status}`)
  }
  const file = join(dir, source.file)
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, await response.text())
  await writeFile(versionFile, installed.version)
}
