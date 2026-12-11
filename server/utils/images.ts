import type { Airline, Alliance, AssetType } from 'soaring-symbols'
import type { H3Event } from 'h3'
import { initWasm, Resvg } from '@resvg/resvg-wasm'
// Compiled once at build time: Workers refuse to compile WebAssembly at runtime
import resvgWasm from '@resvg/resvg-wasm/index_bg.wasm?module'

export const PNG_SIZE = { default: 256, min: 16, max: 1024 }

export interface ImageRequest {
  type: AssetType
  mono: boolean
  dark: boolean
  format: 'svg' | 'png'
}

// The marks each kind of entry ships: alliances have no tail, and no
// stacked logo
export const MARK_TYPES = {
  airlines: ['icon', 'logo', 'logo-stacked', 'tail'],
  alliances: ['icon', 'logo'],
} as const satisfies Record<string, readonly AssetType[]>

export type MarkSource = keyof typeof MARK_TYPES

// One of the other tail designs an airline flies beside its usual tail,
// from its `tails`: declared here, since releases of soaring-symbols before
// it have neither the field nor its type
export interface OtherTail {
  name: string
  slug: string
  // Only `tail`
  assets: Airline['assets']
}

// The airline's other tails, in its own order; none for most, and for
// alliances
export function entryTails(entry: Airline | Alliance): OtherTail[] {
  return [...((entry as { tails?: OtherTail[] }).tails ?? [])]
}

// 'logo.svg', 'icon-mono.png', 'logo-stacked-dark.svg': the package's file names, as SVG or PNG,
// for a type the source ships
export function parseImageFile(
  file: string,
  source: MarkSource,
): ImageRequest | undefined {
  const match = /^([a-z]+(?:-stacked)?)(-mono|-dark)?\.(svg|png)$/.exec(
    file.toLowerCase(),
  )
  if (!match) return undefined
  if (!(MARK_TYPES[source] as readonly string[]).includes(match[1]!)) {
    return undefined
  }

  return {
    type: match[1] as AssetType,
    mono: match[2] === '-mono',
    dark: match[2] === '-dark',
    format: match[3] as 'svg' | 'png',
  }
}

// 'fff', '#00ccff' → '#00ccff'; anything else → undefined
export function parseHexColor(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const hex = value.replace(/^#/, '').toLowerCase()
  if (/^[0-9a-f]{6}$/.test(hex)) return `#${hex}`
  if (/^[0-9a-f]{3}$/.test(hex)) {
    return `#${[...hex].map((digit) => digit + digit).join('')}`
  }

  return undefined
}

// The older marks an entry introduced that year, from its history
export const markEra = (entry: Airline | Alliance, since: number) =>
  entry.history?.find((era) => era.since === since)

// The SVG as the package ships it, from the copy of the airlines' or the
// alliances' marks bundled into the Worker; with since, the older mark
// introduced that year (history/<since>/), with tail, the slug of one of
// the airline's other tails (tails/<tail>/), as the package's
// getAssetPath(airline, type, { since } or { tail }) finds it
export async function readMarkSvg(
  source: MarkSource,
  entry: Airline | Alliance,
  { type, mono, dark }: Pick<ImageRequest, 'type' | 'mono' | 'dark'>,
  { since, tail }: { since?: number; tail?: string } = {},
) {
  const assets =
    tail !== undefined
      ? type === 'tail'
        ? entryTails(entry).find((other) => other.slug === tail)?.assets
        : undefined
      : since === undefined
        ? entry.assets
        : markEra(entry, since)?.assets
  const asset = (assets as Airline['assets'] | undefined)?.[type]
  const variant = mono ? 'mono' : dark ? 'dark' : 'color'
  if (!asset?.[variant]) return undefined
  const suffix = variant === 'color' ? '' : `-${variant}`
  const folder =
    tail !== undefined
      ? `tails:${tail}:`
      : since === undefined
        ? ''
        : `history:${since}:`
  const name = `${entry.slug}:${folder}${type}${suffix}.svg`

  // Bundled files come back as bytes on Workers, and as text elsewhere
  const raw = await useStorage(`assets:${source}`).getItemRaw(name)
  if (!raw) return undefined

  return typeof raw === 'string' ? raw : new TextDecoder().decode(raw)
}

// Monochrome marks paint with currentColor, which an <img> or a PNG renders
// black: set the color on the root, and a second one for dark mode
export function tintMonoSvg(
  svg: string,
  { color, dark }: { color?: string; dark?: string },
) {
  const tinted = color
    ? svg.replace('fill="currentColor"', `fill="${color}"`)
    : svg
  if (!dark) return tinted

  return insertFirst(
    tinted,
    `<style>@media (prefers-color-scheme:dark){svg{fill:${dark}}}</style>`,
  )
}

// Markup put first in the drawing, after the <title>, which stays the first
// child for screen readers
function insertFirst(svg: string, markup: string) {
  return svg.includes('</title>')
    ? svg.replace('</title>', `</title>${markup}`)
    : svg.replace(/(<svg\b[^>]*>)/, `$1${markup}`)
}

// The root viewBox as numbers, with the attribute as written
function parseViewBox(svg: string) {
  const match = /\bviewBox="([^"]*)"/.exec(svg)
  if (!match) return undefined
  const [x = 0, y = 0, width = 0, height = 0] = match[1]!
    .trim()
    .split(/[\s,]+/)
    .map(Number)

  return { attribute: match[0], x, y, width, height }
}

// ?padding= and ?background=: the viewBox grown by the same margin on every
// side, padding percent of the result's shorter side (so 15 leaves the
// middle 70% of a square, which a circle cut from it keeps whole), and a
// rectangle of the background color under the drawing
export function frameMark(
  svg: string,
  { padding = 0, background }: { padding?: number; background?: string },
) {
  if (!padding && !background) return svg
  const box = parseViewBox(svg)
  if (!box) return svg

  const share = padding / 100
  const margin = (share / (1 - 2 * share)) * Math.min(box.width, box.height)
  const [x, y, width, height] = [
    box.x - margin,
    box.y - margin,
    box.width + 2 * margin,
    box.height + 2 * margin,
  ].map(round3)
  const framed = svg.replace(
    box.attribute,
    `viewBox="${x} ${y} ${width} ${height}"`,
  )
  if (!background) return framed

  return insertFirst(
    framed,
    `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${background}"/>`,
  )
}

let ready: Promise<void> | undefined

function loadResvg() {
  ready ??= initWasm(resvgWasm)

  return ready
}

// ?viewbox=auto: the mark on its square canvas shrunk to the drawing, so a
// horizontal logo fills a wide box instead of sitting in the middle of an
// empty square. resvg measures the drawing in the
// canvas's own units, which map onto the root viewBox.
export async function cropToDrawing(svg: string) {
  const box = parseViewBox(svg)
  if (!box) return svg

  await loadResvg()
  const resvg = new Resvg(svg)
  try {
    const bbox = resvg.getBBox()
    if (!bbox || !bbox.width || !bbox.height) return svg
    const sx = box.width / resvg.width
    const sy = box.height / resvg.height
    const cropped = [
      box.x + bbox.x * sx,
      box.y + bbox.y * sy,
      bbox.width * sx,
      bbox.height * sy,
    ]
      .map(round3)
      .join(' ')
    bbox.free()

    return svg.replace(box.attribute, `viewBox="${cropped}"`)
  } finally {
    resvg.free()
  }
}

// To three decimals: resvg measures in 32-bit floats, a few ten-thousandths
// off (63.99967 for 64), and a thousandth of a unit is far below a pixel.
// + 0 turns -0 into 0
function round3(value: number) {
  return Math.round(value * 1000) / 1000 + 0
}

// A PNG the given width, or height with side 'height'; crop does what
// cropToDrawing does to an SVG, on the one parse, and the length applies to
// the cropped drawing
export async function renderPng(
  svg: string,
  length: number,
  crop = false,
  side: 'width' | 'height' = 'width',
) {
  await loadResvg()
  const resvg = new Resvg(svg, { fitTo: { mode: side, value: length } })
  try {
    const bbox = crop ? resvg.getBBox() : undefined
    if (bbox?.width && bbox.height) resvg.cropByBBox(bbox)
    bbox?.free()

    return resvg.render().asPng()
  } finally {
    resvg.free()
  }
}

// ?preset=: the sizes the digital wallets ask for, as PNG. A parameter
// given in the query overrides the preset's.
// - apple-wallet: a pass's logo.png, at most 160 × 50 points, and @2x, @3x
// - google-wallet: a pass's 660 px square logo, which Google cuts to a
//   circle: padding 15 keeps a square mark whole inside it
export const PRESETS: Record<string, ImagePreset> = {
  'apple-wallet': { viewbox: true, fit: [160, 50] },
  'apple-wallet@2x': { viewbox: true, fit: [320, 100] },
  'apple-wallet@3x': { viewbox: true, fit: [480, 150] },
  'google-wallet': { size: 660, padding: 15 },
}

interface ImagePreset {
  viewbox?: boolean
  fit?: [number, number]
  size?: number
  padding?: number
}

export const PADDING_MAX = 40

// The image API's answer for a mark that exists: the SVG as is or tinted,
// or a PNG of it, after checking the query asks for something it can do
//
// - color: hex for a monochrome mark (default: black, or currentColor in SVG)
// - dark: hex for a monochrome SVG when the viewer is in dark mode
// - size: PNG width in pixels, 16 to 1024 (default 256)
// - fit: WxH, the largest PNG inside that box, each side 16 to 1024
// - viewbox: auto to crop the canvas to the drawing (see cropToDrawing)
// - padding: percent, 0 to 40, of margin around the mark (see frameMark)
// - background: hex to fill the canvas, transparent by default
// - preset: a set of the above (see PRESETS), PNG only
export async function sendMark(
  event: H3Event,
  svg: string,
  image: ImageRequest,
) {
  const query = getQuery(event)
  const preset = readPreset(query.preset, image)
  const color = readColor(query.color, 'color')
  const dark = readColor(query.dark, 'dark')
  const background = readColor(query.background, 'background')
  if ((color || dark) && !image.mono) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Color needs a monochrome mark',
      message: `Only monochrome marks take a color. Try ${image.type}-mono.${image.format}.`,
    })
  }
  if (dark && image.format === 'png') {
    throw createError({
      statusCode: 400,
      statusMessage: 'Dark mode needs an SVG',
      message: 'A PNG has one color; request one per theme with color instead.',
    })
  }
  const box = readBox(query, image, preset)
  const autoViewBox = given(query.viewbox)
    ? readViewBox(query.viewbox)
    : (preset?.viewbox ?? false)
  const padding = given(query.padding)
    ? readPadding(query.padding)
    : (preset?.padding ?? 0)

  let mark = image.mono ? tintMonoSvg(svg, { color, dark }) : svg
  // A PNG with nothing else to change crops as it renders, on one parse
  const cropFirst =
    autoViewBox && (!box || 'fit' in box || padding > 0 || !!background)
  if (cropFirst) mark = await cropToDrawing(mark)
  mark = frameMark(mark, { padding, background })

  if (!box) {
    setResponseHeader(event, 'content-type', 'image/svg+xml; charset=utf-8')

    return mark
  }

  setResponseHeader(event, 'content-type', 'image/png')
  if ('size' in box) {
    return renderPng(mark, box.size, autoViewBox && !cropFirst)
  }

  // Whichever side of the box the mark's shape reaches first
  const [width, height] = box.fit
  const shape = parseViewBox(mark)
  const wide = !shape || shape.width / shape.height >= width / height

  return wide
    ? renderPng(mark, width)
    : renderPng(mark, height, false, 'height')
}

function given(value: unknown) {
  return value !== undefined && value !== ''
}

function readPreset(value: unknown, image: ImageRequest) {
  if (!given(value)) return undefined
  const preset = PRESETS[String(value).toLowerCase()]
  if (!preset) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Unknown preset',
      message: `preset takes ${Object.keys(PRESETS).join(', ')}.`,
    })
  }
  if (image.format !== 'png') {
    throw createError({
      statusCode: 400,
      statusMessage: 'Presets make PNGs',
      message: `The wallets take PNG only. Try ${image.type}${image.mono ? '-mono' : image.dark ? '-dark' : ''}.png.`,
    })
  }

  return preset
}

// A PNG's size: size (a width) or fit (a box), from the query before the
// preset; undefined for an SVG, which scales to any size
function readBox(
  query: Record<string, unknown>,
  image: ImageRequest,
  preset: ImagePreset | undefined,
): { size: number } | { fit: [number, number] } | undefined {
  const fit = given(query.fit) ? readFit(query.fit) : undefined
  if (image.format !== 'png') {
    if (fit) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Fit needs a PNG',
        message: `An SVG scales to any box. Try ${image.type}.png for a PNG.`,
      })
    }
    return undefined
  }
  if (fit && given(query.size)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Size or fit',
      message: 'Give size for a width, or fit for a box, not both.',
    })
  }
  if (fit) return { fit }
  if (given(query.size)) return { size: readSize(query.size) }
  if (preset?.fit) return { fit: preset.fit }

  return { size: preset?.size ?? PNG_SIZE.default }
}

// '160x50' → [160, 50]
function readFit(value: unknown): [number, number] {
  const match = /^(\d+)x(\d+)$/i.exec(String(value))
  const sides = match ? [Number(match[1]), Number(match[2])] : []
  if (
    sides.length !== 2 ||
    sides.some((side) => side < PNG_SIZE.min || side > PNG_SIZE.max)
  ) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid fit',
      message: `fit must be a box such as 160x50, each side from ${PNG_SIZE.min} to ${PNG_SIZE.max}.`,
    })
  }

  return sides as [number, number]
}

function readPadding(value: unknown) {
  const padding = Number(value)
  if (!Number.isInteger(padding) || padding < 0 || padding > PADDING_MAX) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid padding',
      message: `padding must be a whole percent from 0 to ${PADDING_MAX}.`,
    })
  }

  return padding
}

// Only auto: the canvas as shipped is the default
function readViewBox(value: unknown) {
  if (value === 'auto') return true
  throw createError({
    statusCode: 400,
    statusMessage: 'Invalid viewbox',
    message: 'viewbox only takes auto, to crop the mark to its drawing.',
  })
}

function readColor(value: unknown, name: string) {
  if (!given(value)) return undefined
  const color = parseHexColor(value)
  if (!color) {
    throw createError({
      statusCode: 400,
      statusMessage: `Invalid ${name}`,
      message: `${name} must be a hex color such as fff or 00ccff.`,
    })
  }

  return color
}

function readSize(value: unknown) {
  const size = Number(value)
  if (!Number.isInteger(size) || size < PNG_SIZE.min || size > PNG_SIZE.max) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid size',
      message: `size must be a whole number from ${PNG_SIZE.min} to ${PNG_SIZE.max}.`,
    })
  }

  return size
}
