import { defineCollection, defineContentConfig, z } from '@nuxt/content'

// The docs pages, one Markdown file each under content/docs, served at
// /docs/<name>
export default defineContentConfig({
  collections: {
    docs: defineCollection({
      type: 'page',
      source: 'docs/**/*.md',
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
