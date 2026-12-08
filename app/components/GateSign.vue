<template>
  <!-- An airport sign, as an accent only (the error page's "Gate closed"):
       black lettering on the signal yellow for a gate's code, then, given a
       slot, the yellow lettering on black that signs point the way in. Its colors are the same in light
       and dark mode, as signs are. Decoration, hidden from screen readers:
       what it says is said by the heading or text beside it. -->
  <span
    class="inline-flex shrink-0 items-stretch overflow-hidden rounded-[0.2em] bg-board align-middle leading-none font-extrabold tracking-wide text-signal-400 uppercase ring-1 ring-board dark:ring-white/15"
    aria-hidden="true"
  >
    <span
      v-if="code"
      class="flex items-center bg-signal-400 px-[0.35em] py-[0.25em] text-board"
    >
      <span class="cap-center">{{ code }}</span>
    </span>
    <span
      v-if="$slots.default"
      class="flex items-center gap-[0.4em] px-[0.5em] py-[0.25em]"
    >
      <slot />
    </span>
  </span>
</template>

<script setup>
defineProps({
  // The gate's code, such as A1
  code: { type: String, default: '' },
})
</script>
