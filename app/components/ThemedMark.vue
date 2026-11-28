<template>
  <!-- An airline's or alliance's mark that follows the site's theme switch:
       its color file, and in dark mode the -dark.svg when the package ships
       one. Put darkTile() on the tile behind it, so a dark file sits on a
       dark ground. -->
  <component
    :is="logo"
    v-bind="{ ...$attrs, [query]: entry }"
    :type="type"
    :class="hasDark && 'dark:hidden'"
  />
  <component
    :is="logo"
    v-if="hasDark"
    v-bind="{ ...$attrs, [query]: entry }"
    :type="type"
    variant="dark"
    class="hidden dark:block"
  />
</template>

<script setup>
import { AirlineLogo, AllianceLogo } from '@soaring-symbols/vue'

// Two roots: attributes such as alt or a class go on both
defineOptions({ inheritAttrs: false })

const props = defineProps({
  airline: { type: Object, default: undefined },
  alliance: { type: Object, default: undefined },
  // 'icon', 'logo', 'logo-stacked' or 'tail'
  type: { type: String, default: 'icon' },
})

const entry = computed(() => props.airline ?? props.alliance)
const query = computed(() => (props.airline ? 'airline' : 'alliance'))
const logo = computed(() => (props.airline ? AirlineLogo : AllianceLogo))
const hasDark = computed(() => hasAsset(entry.value, `${props.type}-dark`))
</script>
