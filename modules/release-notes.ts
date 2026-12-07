import { defineNuxtModule } from '@nuxt/kit'

const REPO = 'https://github.com/soaring-symbols/soaring-symbols'

// The package's release notes (the releases collection in content.config.ts,
// releases/v<version>.md in its repository). Before Nuxt Content parses one,
// copy its `title`, the release's name, to `name` (a page without a title
// gets one made from its file name), move its opening sentence, the summary
// shown under the name, into the frontmatter as `summary`, and link pull
// request numbers (#112) as GitHub does on its releases
export default defineNuxtModule({
  meta: { name: 'release-notes' },
  setup(_options, nuxt) {
    nuxt.hook('content:file:beforeParse', ({ file }) => {
      if (!/^releases\/releases\/v[^/]+\.md$/.test(file.id)) return

      const match = /^---\n([\s\S]*?)\n---\n+([\s\S]*)$/.exec(String(file.body))
      if (!match) return
      const [, frontmatter, notes] = match
      const [summary, ...rest] = notes!.split(/\n{2,}/)
      const title = /^title:[ \t]*(.+)$/m.exec(frontmatter!)?.[1]?.trim()

      // JSON is YAML, so the values need no quoting of their own; the title
      // is YAML already
      file.body = [
        '---',
        frontmatter,
        ...(title ? [`name: ${title}`] : []),
        `summary: ${JSON.stringify(summary!.trim())}`,
        '---',
        '',
        linkPullRequests(rest.join('\n\n')),
      ].join('\n')
    })
  },
})

// #123 outside code blocks and spans, as a link to the pull request (GitHub
// sends an issue's number on to the issue)
function linkPullRequests(markdown: string) {
  return markdown
    .split(/(^```[\s\S]*?^```|`[^`\n]*`)/m)
    .map((part, i) =>
      i % 2
        ? part
        : part.replace(
            /(^|[\s(])#(\d+)\b/g,
            (_, before, number) =>
              `${before}[#${number}](${REPO}/pull/${number})`,
          ),
    )
    .join('')
}
