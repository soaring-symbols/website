<template>
  <figure class="hub-map">
    <svg
      :viewBox="`${view.x} ${view.y} ${view.w} ${view.h}`"
      role="img"
      :aria-label="label"
      class="block h-auto w-full"
      :style="{ '--k': view.k }"
    >
      <path
        :d="land.d"
        class="land"
        :stroke-width="land.step * 0.5"
        :stroke-dasharray="`0 ${land.step}`"
      />

      <g v-for="hub in hubs" :key="hub.code" class="hub">
        <title>{{ hub.code }}: {{ hub.airlines.join(', ') }}</title>
        <circle
          :cx="hub.x"
          :cy="hub.y"
          :r="hub.r + 1.6 * view.k"
          class="hub-hit"
        />
        <circle :cx="hub.x" :cy="hub.y" :r="hub.r" class="hub-dot" />
      </g>

      <!-- The codes over every dot, so no dot drawn later hides one -->
      <g aria-hidden="true">
        <template v-for="hub in hubs" :key="hub.code">
          <text
            v-if="hub.label"
            :x="hub.label.x"
            :y="hub.y"
            :text-anchor="hub.label.anchor"
            class="hub-label"
          >
            {{ hub.code }}
          </text>
        </template>
      </g>
    </svg>
  </figure>
</template>

<script setup>
import { HUBS } from '~/data/hubs'
import { LAND_DOTS, LAND_STEP } from '~/data/land-dots'

// A flat map (longitude and latitude as they are, the plate carrée),
// dotted like the hero globe, with the airlines' hubs on it, closed in on
// the part of the world they are in. No routes: the catalog knows an
// airline's hubs, not where it flies from them, and lines drawn without
// that data would show flights that may not exist

const props = defineProps({
  // The airlines whose hubs it shows
  airlines: { type: Array, required: true },
  // What it shows, for screen readers
  label: { type: String, default: 'Map of the airlines’ hubs' },
})

// Latitudes the map can show: from north of Svalbard to south of Patagonia
const TOP = 90 - 80
const BOTTOM = 90 + 58
// Its shape, as the whole world shows it
const ASPECT = 360 / (BOTTOM - TOP)
// Room around the hubs, and the narrowest part of the world it shows (about
// Southeast Asia), in degrees
const PAD = 14
const MIN_WIDTH = 80
// Degrees between land dots on the whole world, closer as the map closes
// in, down to LAND_STEP, the finest the land data holds
const STEP = 1.8

// A three-letter code's size, and its gap from the dot, on the whole world
// (the font is 2.6 units of Overpass Mono, whose letters are 0.6 em wide)
const LABEL = { width: 4.8, height: 2.6, gap: 0.9 }

// Where a place falls on the map
const project = ({ lat, lon }) => ({ x: lon + 180, y: 90 - lat })

const places = computed(() => {
  const byCode = new Map()
  for (const airline of props.airlines) {
    for (const code of airline.hubs ?? []) {
      const place = HUBS[code]
      if (!place) continue
      if (!byCode.has(code)) {
        byCode.set(code, { code, ...project(place), airlines: [] })
      }
      byCode.get(code).airlines.push(airline.name)
    }
  }

  return [...byCode.values()]
})

// The part of the world in view: the hubs with room around them, in the
// map's shape, within the latitudes it can show. k is its width as a share
// of the world's, which every size on the map is scaled by
const view = computed(() => {
  const xs = places.value.map((p) => p.x)
  const ys = places.value.map((p) => p.y)
  const span = {
    left: Math.min(...xs) - PAD,
    right: Math.max(...xs) + PAD,
    top: Math.min(...ys) - PAD,
    bottom: Math.max(...ys) + PAD,
  }
  const w = Math.min(
    360,
    Math.max(
      span.right - span.left,
      (span.bottom - span.top) * ASPECT,
      MIN_WIDTH,
    ),
  )
  const h = w / ASPECT
  const clamp = (n, min, max) => Math.min(Math.max(n, min), max)
  const x = clamp((span.left + span.right - w) / 2, 0, 360 - w)
  const y = clamp((span.top + span.bottom - h) / 2, TOP, BOTTOM - h)

  return { x, y, w, h, k: w / 360 }
})

const land = computed(() => landPath(view.value))

const box = (x, y, halfWidth, halfHeight) => ({
  left: x - halfWidth,
  right: x + halfWidth,
  top: y - halfHeight,
  bottom: y + halfHeight,
})

const overlaps = (a, b) =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom

const hubs = computed(() => {
  const { x, w, k } = view.value
  // Busier hubs first, so they get their codes when two would overlap
  const list = places.value
    .map((place) => ({
      ...place,
      r: Math.min(1.3 + 0.35 * (place.airlines.length - 1), 2.4) * k,
    }))
    .sort((a, b) => b.airlines.length - a.airlines.length || a.x - b.x)

  // Each code to the right of its dot, else to the left, wherever it covers
  // no other dot and no code placed before it, and stays on the map; with
  // no room, the code stays in the hub's tooltip
  const width = LABEL.width * k
  const height = LABEL.height * k
  const boxes = list.map((hub) => box(hub.x, hub.y, hub.r, hub.r))
  for (const hub of list) {
    const gap = hub.r + LABEL.gap * k
    const sides = [
      { x: hub.x + gap, anchor: 'start', left: hub.x + gap },
      { x: hub.x - gap, anchor: 'end', left: hub.x - gap - width },
    ]
    hub.label = sides.find((side) => {
      const label = box(side.left + width / 2, hub.y, width / 2, height / 2)
      return (
        label.left >= x &&
        label.right <= x + w &&
        !boxes.some((other, i) => list[i] !== hub && overlaps(label, other))
      )
    })
    if (hub.label) {
      boxes.push(box(hub.label.left + width / 2, hub.y, width / 2, height / 2))
    }
  }

  return list
})

// The land in view, as one path: a line along each run of land in a row,
// which the stroke's dashes turn into a dot every `step` degrees
function landPath({ x, y, w, h, k }) {
  const step = Math.max(LAND_STEP, STEP * k)
  const RAD = Math.PI / 180
  const bytes = Uint8Array.from(atob(LAND_DOTS), (ch) => ch.charCodeAt(0))
  // LAND_DOTS' rows of LAND_STEP degrees, fewer dots towards the poles
  const rows = Array.from({ length: Math.round(180 / LAND_STEP) }, (_, r) => {
    const lat = 90 - (r + 0.5) * LAND_STEP
    return Math.max(1, Math.round((360 / LAND_STEP) * Math.cos(lat * RAD)))
  })
  const starts = []
  let start = 0
  for (const cols of rows) {
    starts.push(start)
    start += cols
  }
  const onLand = (px, py) => {
    const r = Math.min(rows.length - 1, Math.floor(py / LAND_STEP))
    const i = starts[r] + Math.floor((px / 360) * rows[r])
    return bytes[i >> 3] & (128 >> (i & 7))
  }
  const round = (n) => Math.round(n * 100) / 100

  let d = ''
  // Rows and columns on one grid for the whole world, so a dot sits in the
  // same place whatever the view
  const first = (from) => (Math.floor(from / step) + 0.5) * step
  for (let py = first(y - step); py < y + h + step; py += step) {
    let run = null
    let end = null
    for (let px = first(x - step); px < x + w + step; px += step) {
      if (px > 0 && px < 360 && py > 0 && py < 180 && onLand(px, py)) {
        run ??= px
        end = px
        continue
      }
      if (run !== null) d += `M${round(run)} ${round(py)}H${round(end)}`
      run = null
    }
    if (run !== null) d += `M${round(run)} ${round(py)}H${round(end)}`
  }

  return { d, step }
}
</script>

<style scoped>
.land {
  fill: none;
  stroke: var(--ui-text-dimmed);
  stroke-linecap: round;
  opacity: 0.45;
}

/* Hubs in the hero globe's route color */
.hub-hit {
  fill: transparent;
}

.hub-dot {
  fill: var(--color-signal-600);
  stroke: var(--ui-bg);
  stroke-width: calc(0.5px * var(--k));
}

.hub:hover .hub-dot {
  fill: var(--ui-text-highlighted);
}

.hub-label {
  fill: var(--ui-text-highlighted);
  font-family: var(--font-mono);
  font-size: calc(2.6px * var(--k));
  font-weight: 600;
  dominant-baseline: central;
  paint-order: stroke;
  stroke: var(--ui-bg);
  stroke-width: calc(0.6px * var(--k));
  stroke-linejoin: round;
}

:global(.dark .hub-map .hub-dot) {
  fill: var(--color-signal-500);
}

/* Too small to read on a phone: the codes stay in each hub's tooltip */
@media (width < 40rem) {
  .hub-label {
    display: none;
  }
}
</style>
