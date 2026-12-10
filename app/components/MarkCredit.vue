<template>
  <!-- The credit the CC BY sources of a set of marks ask for, one line
       under its files; nothing when none is owed -->
  <p v-if="credits.length" class="mt-6 text-sm text-muted">
    Made from
    <template v-for="(item, i) in credits" :key="item.source">
      {{ i ? '; ' : '' }}
      <ULink :to="item.source" target="_blank" :class="linkClass">
        {{ sourceLabel(item.source) }}</ULink
      >
      by {{ item.author }},
      <ULink :to="licenseUrl(item.license)" target="_blank" :class="linkClass">
        {{ item.license }}</ULink>{{
        item.changes ? ` (${item.changes})` : ''
      }}</template
    >.
  </p>
</template>

<script setup>
// The `attribution` of an airline's or an alliance's current marks, or of
// one of the older marks in its `history`
defineProps({ credits: { type: Array, default: () => [] } })

const linkClass = 'text-highlighted link-underline'
</script>
