import { defineNuxtModule } from '@nuxt/kit'
import { docsPages, packageDocsLink } from '../app/data/docs'

const REPO = 'https://github.com/soaring-symbols/soaring-symbols'

// The docs pages read from installed packages (app/data/docs.ts and their
// sources in content.config.ts): before Nuxt Content parses one, give it the
// frontmatter a page in content/docs would have (path, title, description,
// links), drop its own # title, which the page header shows instead, and
// point its relative links where they lead on GitHub, or to the docs page
// of a file that has one
export default defineNuxtModule({
  meta: { name: 'package-docs' },
  setup(_options, nuxt) {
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

      const body = rewriteLinks(
        String(file.body).replace(/^# .*\n+/, ''),
        source.repoDir,
      )
      file.body = `---\n${yaml}\n---\n\n${body}`
    })
  },
})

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
