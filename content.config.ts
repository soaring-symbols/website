import { fileURLToPath } from 'node:url'
import { defineCollection, defineContentConfig, z } from '@nuxt/content'
import { docsPages } from './app/data/docs'

// The docs pages (app/data/docs.ts): those written here, one Markdown file
// each under content/docs, and the references read from installed packages
// (modules/package-docs.ts gives those their path and title)
export default defineContentConfig({
  collections: {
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
                  cwd: fileURLToPath(
                    new URL(
                      `./node_modules/${source.package}`,
                      import.meta.url,
                    ),
                  ),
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
  },
})
