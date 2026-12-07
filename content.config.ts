import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineCollection, defineContentConfig, z } from '@nuxt/content'
import { docsPages, packageDocsDir } from './app/data/docs'

const ROOT = fileURLToPath(new URL('.', import.meta.url)).replace(/\/$/, '')

// The package's repository, whose releases/ holds its release notes: cloned
// from GitHub, or a local checkout named by RELEASES_CHECKOUT (in .env, e.g.
// ../soaring-symbols), to see notes not yet on main. Absolute: Nuxt Content
// joins ~~/ to the root without a slash between them
const RELEASES_CHECKOUT = process.env.RELEASES_CHECKOUT
const releasesRepository = RELEASES_CHECKOUT
  ? { cwd: resolve(ROOT, RELEASES_CHECKOUT) }
  : { repository: 'https://github.com/soaring-symbols/soaring-symbols' }

export default defineContentConfig({
  collections: {
    // The docs pages (app/data/docs.ts): those written here, one Markdown
    // file each under content/docs, and the references read from installed
    // packages (modules/package-docs.ts gives those their path and title)
    docs: defineCollection({
      type: 'page',
      source: [
        { include: 'docs/**/*.md' },
        ...docsPages.flatMap(({ source }) =>
          source
            ? [
                {
                  // Absolute: Nuxt Content joins ~~/ to the root without a
                  // slash between them
                  cwd: packageDocsDir(source, ROOT),
                  include: source.file,
                  prefix: `/package-docs/${source.package}`,
                },
              ]
            : [],
        ),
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
