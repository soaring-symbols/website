import { listAirlines } from 'soaring-symbols'

// The airlines waiting for the package's next release, for the changelog.
// The site's own: not part of the documented API, whose answers are always
// what a release has
export default defineEventHandler(async (event) => {
  // In dev only, /changelog?next=air-seoul,jazeera-airways
  const pretend = import.meta.dev
    ? String(getQuery(event).next ?? '')
        .split(',')
        .filter(Boolean)
    : []

  try {
    const airlines = await readNextRelease(
      listAirlines().map(({ slug }) => slug),
      pretend,
    )
    setResponseHeader(event, 'cache-control', 'public, max-age=300')
    return { airlines }
  } catch (error) {
    console.error('Next release:', error)
    throw createError({
      statusCode: 502,
      statusMessage: 'The next release could not be read',
    })
  }
})
