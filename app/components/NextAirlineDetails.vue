<template>
  <!-- An airline waiting for the next release, beside the changelog: its
       marks and data as they are in the repository. No downloads, CDN links
       or code, which only work once it is released. -->
  <div class="flex flex-col gap-6">
    <ul class="grid grid-cols-2 gap-3">
      <li v-for="file in tiles" :key="file.label">
        <div
          class="flex aspect-[4/3] items-center justify-center rounded-lg p-4"
          :class="file.dark ? 'bg-tile-dark' : 'bg-tile'"
          :style="!file.dark && { backgroundImage: brandTint(airline) }"
        >
          <img
            :src="file.src"
            :alt="`${airline.name} ${file.label.toLowerCase()}`"
            class="size-full object-contain"
          />
        </div>
        <p class="mt-1.5 text-sm text-muted">{{ file.label }}</p>
      </li>
    </ul>

    <dl class="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
      <div
        v-for="fact in facts"
        :key="fact.label"
        class="min-w-0"
        :class="fact.wide && 'col-span-2'"
      >
        <dt class="text-muted">{{ fact.label }}</dt>
        <dd class="font-semibold text-highlighted">
          <ULink
            v-if="fact.to"
            :to="fact.to"
            target="_blank"
            raw
            class="block truncate link-underline"
          >
            {{ fact.value }}
          </ULink>
          <span v-else class="flex items-center gap-1.5">
            <CountryFlag v-if="fact.iso" :iso="fact.iso" />
            <span
              v-if="fact.color"
              class="size-4 shrink-0 rounded-full ring-1 ring-black/10 ring-inset dark:ring-white/25"
              :style="{ backgroundColor: fact.color }"
            />
            {{ fact.value }}
          </span>
        </dd>
      </div>
    </dl>
  </div>
</template>

<script setup>
const props = defineProps({
  // One of useNextRelease()
  airline: { type: Object, required: true },
})

const tiles = computed(() =>
  props.airline.files.flatMap(({ type, color, dark }) => {
    const { label } = MARK_TYPES.find(({ variant }) => variant === type)
    return [
      { label, src: color },
      ...(dark ? [{ label: `${label}, dark`, src: dark, dark: true }] : []),
    ]
  }),
)

const facts = computed(() => {
  const { airline } = props
  const hubs = airline.hubs ?? []
  const color = airline.branding?.primary_color

  return [
    { label: 'IATA code', value: airline.iata ?? '—' },
    { label: 'ICAO code', value: airline.icao ?? '—' },
    { label: 'Callsign', value: airline.callsign ?? '—' },
    {
      label: airline.ceased ? 'Operated' : 'Founded',
      value: operatingYears(airline) ?? '—',
    },
    {
      label: 'Country',
      value: countryName(airline.country),
      iso: airline.country,
    },
    { label: 'Alliance', value: airline.alliance ?? 'None' },
    color && { label: 'Primary color', value: color.toUpperCase(), color },
    hubs.length && {
      label: hubs.length > 1 ? 'Hubs' : 'Hub',
      value: hubs.join(', '),
      wide: hubs.length > 4,
    },
    airline.website && {
      label: 'Website',
      value: cleanUrl(airline.website),
      to: airline.website,
      wide: true,
    },
  ].filter(Boolean)
})
</script>
