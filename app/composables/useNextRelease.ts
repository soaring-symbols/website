import type { NextAirline } from '../../server/utils/next-release'

// The airlines waiting for the package's next release. Read in the browser
// only, as they change with every commit to the package: a prerendered list
// could name airlines released since. Empty until then, or when it can't be
// read.
export function useNextRelease() {
  const airlines = shallowRef<NextAirline[]>([])
  const route = useRoute()

  async function read() {
    try {
      const next = await $fetch<{ airlines: NextAirline[] }>(
        '/api/next-release',
        // Sample data for the dev server: see server/api/next-release.get.ts
        { query: import.meta.dev ? { next: route.query.next } : {} },
      )
      airlines.value = next.airlines
    } catch (error) {
      // No ticket; on the dev server, say why
      if (import.meta.dev) console.warn('Next release:', error)
    }
  }

  onMounted(read)
  // The dev server's sample data, changed without leaving the page
  if (import.meta.dev) watch(() => route.query.next, read)

  return airlines
}

// "4 new airlines"
export const newAirlines = (count: number) =>
  `${count} new airline${count > 1 ? 's' : ''}`

// The mark to show for one: its icon, or without one its first, the logo
export const nextMark = ({ files }: NextAirline) =>
  (files.find(({ type }) => type === 'icon') ?? files[0])?.color
