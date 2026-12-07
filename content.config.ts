import { fileURLToPath } from 'node:url'
import { defineCollection, defineContentConfig, z } from '@nuxt/content'
import { docsPages, packageDocsDir } from './app/data/docs'

const ROOT = fileURLToPath(new URL('.', import.meta.url)).replace(/\/$/, '')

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
  },
})
