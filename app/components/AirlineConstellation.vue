<template>
  <!-- Airlines adrift around the site's own mark. Only a picture, so hidden
       from screen readers -->
  <div class="relative aspect-[3/2] w-full sm:aspect-[5/3]" aria-hidden="true">
    <!-- The mark with its name, as in the header -->
    <div
      class="absolute top-1/2 left-1/2 flex -translate-1/2 items-center gap-3 sm:gap-4"
    >
      <FlapText text="SS" :length="2" class="mark" />
      <span
        class="cap-center text-xl font-extrabold tracking-tight whitespace-nowrap text-highlighted sm:text-2xl"
      >
        Soaring Symbols
      </span>
    </div>

    <!-- Upright, as the airlines show their marks -->
    <div
      v-for="(star, i) in STARS"
      :key="star.airline.slug"
      class="absolute -translate-1/2"
      :style="{ left: `${star.x}%`, top: `${star.y}%` }"
    >
      <div
        class="star"
        :style="{
          animationDuration: `${6 + (i % 4)}s`,
          animationDelay: `${i * -1.7}s`,
        }"
      >
        <ThemedMark :airline="star.airline" class="size-full" />
      </div>
    </div>
  </div>
</template>

<script setup>
// Where each drifts, in percent of the picture, clear of the band across the
// middle that the name takes. Picked for a mix of colors, as most airlines
// are red or blue
const STARS = [
  { x: 16, y: 24, slug: 'turkish-airlines' },
  { x: 37, y: 12, slug: 'singapore-airlines' },
  { x: 57, y: 19, slug: 'aer-lingus' },
  { x: 78, y: 20, slug: 'lufthansa' },
  { x: 95, y: 9, slug: 'korean-air' },
  { x: 93, y: 46, slug: 'vietnam-airlines' },
  { x: 6, y: 52, slug: 'cathay-pacific' },
  { x: 25, y: 78, slug: 'thai-airways-international' },
  { x: 8, y: 89, slug: 'garuda-indonesia' },
  { x: 48, y: 85, slug: 'air-canada' },
  { x: 74, y: 80, slug: 'southwest-airlines' },
].map(({ slug, ...star }) => ({ ...star, airline: airlineBySlug(slug) }))
</script>

<style scoped>
.mark {
  --flap: 1.375rem;
}

.star {
  width: 1.875rem;
  height: 1.875rem;
}

@media (width >= 40rem) {
  .mark {
    --flap: 1.625rem;
  }

  .star {
    width: 2.5rem;
    height: 2.5rem;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .star {
    animation: drift ease-in-out infinite alternate;
  }
}

@keyframes drift {
  from {
    transform: translate(-2px, -5px);
  }

  to {
    transform: translate(2px, 5px);
  }
}
</style>
