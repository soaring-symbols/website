import { getAirline } from 'soaring-symbols'

// One mark of an airline, found by IATA code, ICAO code, slug or name:
// /api/airlines/VN/logo.svg, /api/airlines/hvn/icon-mono.png?color=fff&size=64
// (the query is described at sendMark); ?tail=<slug> picks one of its other
// tails for a tail file: /api/airlines/B6/tail.svg?tail=dots
export default defineEventHandler(async (event) => {
  setApiHeaders(event)
  const code = getRouterParam(event, 'code', { decode: true }) ?? ''
  const file = getRouterParam(event, 'file', { decode: true }) ?? ''

  const image = parseImageFile(file, 'airlines')
  if (!image) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Unknown file',
      message: `"${file}" is not a mark. Try logo.svg, icon-mono.svg, logo-stacked.svg or tail.png.`,
    })
  }

  const airline = getAirline(code)
  if (!airline) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Airline not found',
      message: `No airline matches "${code}". Try an IATA or ICAO code, or a slug.`,
    })
  }

  const tail = getQuery(event).tail
  if (tail !== undefined && typeof tail !== 'string') {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid tail',
      message: 'Give one tail, by its slug.',
    })
  }
  if (tail !== undefined) {
    if (image.type !== 'tail') {
      throw createError({
        statusCode: 400,
        statusMessage: 'Tail needs a tail file',
        message: `tail picks one of the other tails, for tail files only. Try tail.${image.format}?tail=${encodeURIComponent(tail)}.`,
      })
    }
    const tails = entryTails(airline)
    if (!tails.some((other) => other.slug === tail)) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Tail not found',
        message: tails.length
          ? `${airline.name} has no tail "${tail}"; its other tails are ${tails.map((other) => other.slug).join(', ')}.`
          : `${airline.name} has no other tails.`,
      })
    }
  }

  const svg = await readMarkSvg('airlines', airline, image, { tail })
  if (!svg) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Mark not found',
      message: `${airline.name} has no ${file.toLowerCase()}${tail === undefined ? '' : ` for its ${tail} tail`}. Its links are listed at /api/airlines/${airline.slug}.`,
    })
  }

  return sendMark(event, svg, image)
})
