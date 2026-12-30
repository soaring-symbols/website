<template>
  <!-- The logo of an ecosystem entry, or of an assistant in the footer, in
       its brand's color. A brand in black (JSON, unpkg, MCP, Miro, Penpot,
       ChatGPT, Grok) takes the text's color, so it turns white in dark mode -->
  <UIcon
    :name="entry.icon"
    class="shrink-0 text-highlighted"
    :style="entry.color && { color: entry.color }"
    aria-hidden="true"
  />
</template>

<script setup>
defineProps({
  // An entry of ~/data/ecosystem, or anything with an `icon` and a `color`
  entry: { type: Object, required: true },
})
</script>
