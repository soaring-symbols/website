<template>
  <!-- A boarding pass, printed as a ticket (pageCard's ticket variant):
       the airline's logo on the pass, and past the tear the stub with its
       code, name and where it flies from. With `to` it links there, as an
       alliance's members link their airlines' pages; without, a click
       anywhere on it opens the airline beside the page, and a button laid
       over it, as UPageCard lays its own link, takes it from the keyboard -->
  <UPageCard
    :as="{ root: 'li' }"
    :to="to"
    :aria-label="to && airline.name"
    :ui="{
      leading: 'flex p-3',
      footer: 'flex items-center gap-3 p-3',
    }"
    @click="to || $emit('open', airline)"
  >
    <!-- In dark mode, the logo for dark backgrounds on a dark tile when
         the package has one, else the color logo on the light tile -->
    <template #leading>
      <span
        class="flex aspect-[2/1] w-full items-center justify-center overflow-hidden rounded-lg bg-tile p-6 sm:aspect-[4/3]"
        :class="darkTile(airline, 'logo')"
        :style="{ backgroundImage: brandTint(airline) }"
      >
        <ThemedMark
          :airline="airline"
          type="logo"
          class="size-full object-contain"
        />
      </span>
    </template>

    <!-- The stub: its code and name, and where it flies from (that it flies
         cargo, and that it no longer does) in the chips the airline and
         alliance pages use -->
    <template #footer>
      <FlapText :text="airline.iata ?? '--'" :length="2" class="code" />
      <span class="flex min-w-0 flex-col gap-2">
        <component :is="heading" class="truncate font-bold text-highlighted">
          {{ airline.name }}
        </component>
        <span class="flex flex-wrap gap-1.5 text-xs">
          <span :class="chipClass">
            <CountryFlag :iso="airline.country" />
            <span class="cap-center truncate">{{
              countryName(airline.country)
            }}</span>
          </span>
          <span v-if="airline.cargo" :class="chipClass">
            <UIcon name="solar:box-bold-duotone" class="size-3.5 text-muted" />
            <span class="cap-center">Cargo</span>
          </span>
          <span v-if="airline.defunct" :class="chipClass">
            <UIcon
              name="solar:forbidden-circle-bold-duotone"
              class="size-3.5 text-muted"
            />
            <span class="cap-center">{{ ceasedLabel(airline) }}</span>
          </span>
        </span>
      </span>
    </template>

    <ULink
      v-if="!to"
      raw
      class="absolute inset-0 cursor-pointer focus:outline-none"
      :aria-label="airline.name"
      aria-haspopup="dialog"
    />
  </UPageCard>
</template>

<script setup>
defineProps({
  airline: { type: Object, required: true },
  // The airline's page, for a card that links there instead of opening it
  to: { type: String, default: undefined },
  // The name's heading level, one below the heading of the cards' section
  heading: { type: String, default: 'h2' },
})

defineEmits(['open'])

const chipClass =
  'flex min-w-0 items-center gap-1 rounded-full bg-accented/70 px-2.5 py-0.5 font-semibold text-highlighted dark:bg-white/10'
</script>

<style scoped>
.code {
  --flap: 1.15rem;
  flex-shrink: 0;
}
</style>
