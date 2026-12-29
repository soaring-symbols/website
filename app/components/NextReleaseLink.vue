<template>
  <!-- "4 new airlines in the next release", with a few of their marks: on
       the airlines page, to the changelog's ticket -->
  <ULink
    :to="to"
    class="flex items-center gap-2.5 font-semibold text-highlighted"
  >
    <span class="flex gap-1" aria-hidden="true">
      <span
        v-for="airline in marked"
        :key="airline.slug"
        class="grid size-7 place-items-center rounded-md bg-tile p-1"
        :style="{ backgroundImage: brandTint(airline) }"
      >
        <img :src="nextMark(airline)" alt="" class="size-full object-contain" />
      </span>
    </span>
    <span class="cap-center link-underline"
      >{{ newAirlines(airlines.length) }} in the next release</span
    >
  </ULink>
</template>

<script setup>
const props = defineProps({
  // From useNextRelease()
  airlines: { type: Array, required: true },
})

const marked = computed(() => props.airlines.filter(nextMark).slice(0, 3))

// The dev server's sample data goes along (useNextRelease)
const route = useRoute()
const to = computed(() => ({
  path: '/changelog',
  query: import.meta.dev ? { next: route.query.next } : {},
}))
</script>
