<template>
  <!-- Airlines waiting for the next release, on the changelog's ticket and
       under the airlines page's search results: each opened beside the
       page, as they have no page of their own until then -->
  <div>
    <ul class="-mx-2 grid gap-1 sm:grid-cols-2">
      <li v-for="airline in shown" :key="airline.slug" class="min-w-0">
        <UButton
          variant="ghost"
          block
          class="justify-start text-start"
          :class="compact ? 'gap-2.5 px-2 py-1' : 'gap-3 p-2'"
          aria-haspopup="dialog"
          @click="open(airline)"
        >
          <span
            class="grid shrink-0 place-items-center bg-tile"
            :class="
              compact ? 'size-7 rounded-md p-1' : 'size-11 rounded-lg p-1.5'
            "
            :style="{ backgroundImage: brandTint(airline) }"
          >
            <img
              v-if="nextMark(airline)"
              :src="nextMark(airline)"
              alt=""
              class="size-full object-contain"
            />
          </span>
          <span
            class="min-w-0"
            :class="compact && 'cap-center flex items-baseline gap-2'"
          >
            <span
              class="block truncate text-highlighted"
              :class="compact ? 'font-medium' : 'font-bold'"
              >{{ airline.name }}</span
            >
            <span
              class="block shrink-0 font-normal text-muted"
              :class="compact ? 'text-xs' : 'text-sm'"
              >{{
                [airline.iata, airline.icao].filter(Boolean).join(' / ')
              }}</span
            >
          </span>
        </UButton>
      </li>
    </ul>

    <UButton
      v-if="airlines.length > limit"
      :label="showAll ? 'Show fewer' : `Show all ${airlines.length} airlines`"
      :trailing-icon="
        showAll ? 'solar:alt-arrow-up-linear' : 'solar:alt-arrow-down-linear'
      "
      variant="soft"
      size="sm"
      class="mt-3"
      :ui="{ label: 'block' }"
      :aria-expanded="showAll"
      @click="showAll = !showAll"
    />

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
const props = defineProps({
  // From useNextRelease()
  airlines: { type: Array, required: true },
  // How many to show before the rest are asked for
  limit: { type: Number, default: Infinity },
  // Small marks and a line each, to sit among the changelog's text
  compact: Boolean,
})

const showAll = ref(false)
const shown = computed(() =>
  showAll.value ? props.airlines : props.airlines.slice(0, props.limit),
)

// Kept once closed, so the panel isn't emptied as it slides out
const active = ref(null)
const detailOpen = ref(false)
function open(airline) {
  active.value = airline
  detailOpen.value = true
}
</script>
