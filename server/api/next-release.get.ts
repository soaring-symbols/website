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

  // Cloudflare's cache at the edge, so that not every visitor has the list
  // put together again; Node has none
  const cache = import.meta.dev
    ? undefined
    : (globalThis.caches as { default?: Cache } | undefined)?.default
  const key = new URL('/api/next-release', getRequestURL(event)).href
  const cached = await cache?.match(key)
  if (cached) return cached

  try {
    const airlines = await readNextRelease(
      listAirlines().map(({ slug }) => slug),
      pretend,
    )
    const response = Response.json(
      { airlines },
      { headers: { 'cache-control': 'public, max-age=300' } },
    )
    await cache?.put(key, response.clone())
    return response
  } catch (error) {
    console.error('Next release:', error)
    throw createError({
      statusCode: 502,
      statusMessage: 'The next release could not be read',
    })
  }
})
