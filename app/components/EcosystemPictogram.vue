<template>
  <!-- An icon on a square of the departure board, as the page features show
       theirs (app.config.ts): its lettering in light mode, signal yellow in
       dark mode. An ecosystem entry's logo is in color, on a plain square
       that doesn't compete with it -->
  <span
    class="inline-flex size-10 shrink-0 items-center justify-center rounded-md"
    :class="
      entry ? 'bg-elevated' : 'bg-board text-flap-ink dark:text-signal-500'
    "
    aria-hidden="true"
  >
    <EcosystemLogo v-if="entry" :entry="entry" class="size-5" />
    <UIcon v-else :name="icon" class="size-5" />
  </span>
</template>

<script setup>
defineProps({
  icon: { type: String, default: undefined },
  // An entry of ~/data/ecosystem, for its logo in color
  entry: { type: Object, default: undefined },
})
</script>
