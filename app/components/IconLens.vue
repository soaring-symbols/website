<template>
  <!-- The icons on a wall that stands still: those near the pointer grow,
       as under a lens -->
  <ul
    ref="wall"
    class="icon-lens"
    @pointermove="magnify"
    @pointerleave="flatten"
  >
    <li v-for="airline in airlines" :key="airline.slug">
      <!-- The name on hover or keyboard focus, right away -->
      <UTooltip :text="airline.name" :delay-duration="0">
        <NuxtLink
          :to="`/airlines/${airline.slug}`"
          class="tile grid aspect-square place-items-center rounded-lg bg-tile p-3 focus-visible:outline-2 focus-visible:outline-primary"
          :class="darkTile(airline, 'icon') && 'dark:bg-tile-dark'"
        >
          <ThemedMark
            :airline="airline"
            type="icon"
            :alt="airline.name"
            class="size-full object-contain"
          />
        </NuxtLink>
      </UTooltip>
    </li>
  </ul>
</template>

<script setup>
defineProps({
  airlines: { type: Array, required: true },
})

const wall = useTemplateRef('wall')

// A finger scrolls the page or taps an icon, so only a mouse or pen is
// a lens
function magnify({ clientX, clientY, pointerType }) {
  if (pointerType === 'touch') return
  const box = wall.value.getBoundingClientRect()
  const cells = [...wall.value.children]
  // Offsets, which the scale doesn't change, all read before any is set
  const nearness = cells.map((cell) => {
    const size = cell.offsetWidth
    const x = box.left + cell.offsetLeft + size / 2 - clientX
    const y = box.top + cell.offsetTop + size / 2 - clientY
    return Math.exp(-(x * x + y * y) / (2 * (size * 0.75) ** 2))
  })
  cells.forEach((cell, i) => {
    const near = nearness[i]
    cell.style.setProperty('--near', near > 0.02 ? near.toFixed(3) : 0)
  })
}

function flatten() {
  for (const cell of wall.value.children) {
    cell.style.removeProperty('--near')
  }
}
</script>

<style scoped>
/* Stacked on its own, so a grown icon stays under the site's header */
.icon-lens {
  isolation: isolate;
  position: relative;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(3.5rem, 1fr));
  gap: 0.5rem;
}

/* On phones the whole wall runs to over thirty rows: show the first
   thirty icons, fading out, and leave the rest to /airlines. Thirty fills
   every row at five and six columns, what phones 360-430px wide get */
@media (width < 40rem) {
  .icon-lens {
    mask-image: linear-gradient(to bottom, #000 70%, transparent);
  }

  .icon-lens > li:nth-child(n + 31) {
    display: none;
  }
}

/* --near: how close the pointer is, from 0 to 1 right on the icon */
.icon-lens > li {
  position: relative;
  z-index: calc(var(--near, 0) * 100);
  scale: calc(1 + var(--near, 0) * 0.6);
}

/* The keyboard's lens */
.icon-lens > li:has(:focus-visible) {
  --near: 1 !important;
}

/* Lifts a grown icon off those it covers */
.tile {
  box-shadow: 0 0.25rem 1rem rgb(0 0 0 / calc(var(--near, 0) * 0.25));
}

@media (prefers-reduced-motion: no-preference) {
  .icon-lens > li {
    transition: scale 120ms ease-out;
  }
}
</style>
