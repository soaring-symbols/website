import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineCollection, defineContentConfig, z } from '@nuxt/content'
import {
  packageDocsDir,
  REPO,
  sourcedPages,
  sourceFile,
  sourcePrefix,
} from './app/data/docs'

const ROOT = fileURLToPath(new URL('.', import.meta.url)).replace(/\/$/, '')

// The package's repository (release notes, CONTRIBUTING.md): cloned from
// GitHub, or under `bun run dev:local` the local checkout it sets in
// SOARING_SYMBOLS_PATH, to see changes not yet on main. Absolute, since
// Nuxt Content joins ~~/ without a slash
const CHECKOUT = process.env.SOARING_SYMBOLS_PATH
const releasesRepository = CHECKOUT
  ? { cwd: resolve(ROOT, CHECKOUT) }
  : { repository: REPO }

export default defineContentConfig({
  collections: {
    // The docs pages (app/data/docs.ts) and the disclaimer: written in
    // content/docs, or read from soaring-symbols (modules/package-docs.ts)
    docs: defineCollection({
      type: 'page',
      source: [
        { include: 'docs/**/*.md' },
        ...sourcedPages.map(({ source }) => ({
          // A checkout's file is read from modules/package-docs.ts's copy:
          // watching the whole checkout in dev runs out of open files
          ...(source.package || CHECKOUT
            ? { cwd: packageDocsDir(source, ROOT, !!CHECKOUT) }
            : { repository: REPO }),
          include: sourceFile(source),
          prefix: `/${sourcePrefix(source)}`,
        })),
      ],
      schema: z.object({
        // Buttons beside the page's title, as on the other pages' headers
        links: z
          .array(
            z.object({
              label: z.string(),
              to: z.string(),
              icon: z.string().optional(),
            }),
          )
          .optional(),
      }),
    }),
    // The changelog's Ecosystem tab: one Markdown file per app, a section
    // per change, as content/changelog/README.md explains
    changelog: defineCollection({
      type: 'page',
      source: {
        include: 'changelog/*.md',
        exclude: ['changelog/README.md'],
      },
      schema: z.object({
        // Apps released together share one, such as packages
        group: z.string().optional(),
      }),
    }),
    // The package's releases: one Markdown file each (releases/v<version>.md
    // in its repository, from which its GitHub releases are copied), read at
    // build time; modules/release-notes.ts takes out each one's summary
    releases: defineCollection({
      type: 'page',
      source: {
        ...releasesRepository,
        // Not releases/v*.md: Nuxt Content would take releases/v for the
        // folder
        include: 'releases/*.md',
        exclude: ['releases/README.md', 'releases/unreleased.md'],
      },
      schema: z.object({
        // The release's name (its optional `title`, which most releases go
        // without), copied by modules/release-notes.ts
        name: z.string().optional(),
        date: z.date(),
        // The notes' opening sentence, shown under the title
        summary: z.string(),
        // GitHub usernames, or a name with an icon (and its color) or an
        // avatar, and a link, for authors without one
        authors: z
          .array(
            z.union([
              z.string(),
              z.object({
                name: z.string(),
                icon: z.string().optional(),
                color: z.string().optional(),
                avatar: z.string().optional(),
                to: z.string().optional(),
              }),
            ]),
          )
          .optional(),
      }),
    }),
  },
})
