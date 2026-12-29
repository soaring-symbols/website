<template>
  <!-- Airlines waiting for the next release, on the changelog's ticket and
       under the airlines page's search results: each opened beside the
       page, as they have no page of their own until then -->
  <div>
    <ul class="-mx-2 grid gap-1 sm:grid-cols-2">
      <li v-for="airline in airlines" :key="airline.slug" class="min-w-0">
        <UButton
          variant="ghost"
          block
          class="justify-start gap-3 p-2 text-start"
          aria-haspopup="dialog"
          @click="open(airline)"
        >
          <span
            class="grid size-11 shrink-0 place-items-center rounded-lg bg-tile p-1.5"
            :style="{ backgroundImage: brandTint(airline) }"
          >
            <img
              v-if="nextMark(airline)"
              :src="nextMark(airline)"
              alt=""
              class="size-full object-contain"
            />
          </span>
          <span class="min-w-0">
            <span class="block truncate font-bold text-highlighted">{{
              airline.name
            }}</span>
            <span class="block text-sm font-normal text-muted">{{
              [airline.iata, airline.icao].filter(Boolean).join(' / ')
            }}</span>
          </span>
        </UButton>
      </li>
    </ul>

    <USlideover
      v-model:open="detailOpen"
      :title="active?.name"
      description="Available in the next release"
      :ui="{ content: 'max-w-lg' }"
    >
      <template #body>
        <NextAirlineDetails v-if="active" :airline="active" />
      </template>
      <template v-if="active" #footer>
        <UButton
          :to="active.source"
          target="_blank"
          label="SVG files on GitHub"
          icon="simple-icons:github"
          size="lg"
          block
          :ui="{ label: 'block' }"
        />
      </template>
    </USlideover>
  </div>
</template>

<script setup>
defineProps({
  // From useNextRelease()
  airlines: { type: Array, required: true },
})

// Kept once closed, so the panel isn't emptied as it slides out
const active = ref(null)
const detailOpen = ref(false)
function open(airline) {
  active.value = airline
  detailOpen.value = true
}
</script>
