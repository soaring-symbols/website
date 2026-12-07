// The Raycast extension's releases, from the CHANGELOG.md in its repository,
// for the changelog's Ecosystem tab. The Raycast Store names each release
// and dates it when its pull request merges, so a section still dated
// {PR_MERGE_DATE} isn't out yet and is left out.
export const RAYCAST_CHANGELOG_URL =
  'https://github.com/soaring-symbols/raycast/blob/main/CHANGELOG.md'

const RAW_URL =
  'https://raw.githubusercontent.com/soaring-symbols/raycast/main/CHANGELOG.md'

export interface RaycastRelease {
  name: string
  date: string
  items: string[]
}

// Newest first, as the file lists them. Throws when GitHub can't be reached.
export async function fetchRaycastChangelog(): Promise<RaycastRelease[]> {
  const markdown = await $fetch<string>(RAW_URL, { responseType: 'text' })
  return parseChangelog(markdown)
}

// `## [Name] - 2026-11-15` opens a release, `- text` is one of its changes
function parseChangelog(markdown: string): RaycastRelease[] {
  const releases: RaycastRelease[] = []
  let current: RaycastRelease | undefined

  for (const line of markdown.split('\n')) {
    const heading = /^##\s+\[(.+?)\]\s+-\s+(.+?)\s*$/.exec(line)
    if (heading) {
      const date = heading[2]!
      current = /^\d{4}-\d{2}-\d{2}$/.test(date)
        ? { name: heading[1]!, date, items: [] }
        : undefined
      if (current) releases.push(current)
      continue
    }
    const item = /^[-*]\s+(.+)$/.exec(line)
    if (item && current) current.items.push(item[1]!.trim())
  }

  return releases
}

// Read while the page is prerendered and again in the browser once `shown`
// is true, as the package's releases are: the extension ships on the
// store's schedule, not the site's. A failed read keeps what the page has,
// an empty list when the build couldn't reach GitHub either, and the page
// then shows only the extension's launch, from content/changelog/raycast.md.
export function useRaycastChangelog(shown: () => boolean = () => true) {
  const { data } = useAsyncData('raycast-changelog', () =>
    fetchRaycastChangelog().catch(() => []),
  )

  let read = false
  onMounted(() => {
    watch(
      shown,
      async (isShown) => {
        if (!isShown || read) return
        read = true
        try {
          data.value = await fetchRaycastChangelog()
        } catch {
          // Keep the prerendered list
        }
      },
      { immediate: true },
    )
  })

  return data
}
