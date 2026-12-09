<template>
  <!-- The line a changelog ticket's printer sets above its title: an icon,
       when it has one, then its parts, such as ARRIVAL · TERMINAL DESIGN ·
       LANDED. Each part after the first carries its dot, so a line that
       wraps on a phone never ends on one -->
  <p
    class="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs font-semibold tracking-[0.08em] text-muted uppercase"
  >
    <span
      v-for="(part, i) in parts"
      :key="part.label"
      class="inline-flex items-center gap-2"
    >
      <UIcon v-if="i === 0 && icon" :name="icon" class="size-4 shrink-0" />
      <span v-if="i > 0" class="text-dimmed" aria-hidden="true">·</span>
      <span class="cap-center" :class="part.class">{{ part.label }}</span>
    </span>
  </p>
</template>

<script setup>
defineProps({
  icon: { type: String, default: '' },
  // { label, class? }: its words, and a text color where it has one
  parts: { type: Array, required: true },
})
</script>
