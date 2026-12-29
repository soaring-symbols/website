<template>
  <!-- The ticket above the changelog's releases: the airlines on the
       package's main branch that no release has yet. Only those: its other
       changes are in the release's notes, once it is out -->
  <UChangelogVersion
    id="next-release"
    title="New airlines in the next release"
    date="Not set yet"
  >
    <!-- The slot shows only with a `date`; the sign reads TBA -->
    <template #date>
      <GateDate />
    </template>

    <template #badge>
      <TicketLine
        :parts="[
          { label: 'Boarding soon', class: 'text-primary' },
          { label: 'Not on npm yet' },
        ]"
      />
    </template>

    <template #description>
      {{ newAirlines(airlines.length) }} so far, available once the next version
      of the package is published.
    </template>

    <template #body>
      <div>
        <!-- The first few, so a long list leaves the latest release in reach -->
        <NextAirlineList :airlines="airlines" :limit="6" compact />

        <ULink
          :to="COMPARE_URL"
          target="_blank"
          class="mt-5 block w-fit text-sm font-semibold text-highlighted link-underline"
        >
          See every change on GitHub
        </ULink>
      </div>
    </template>
  </UChangelogVersion>
</template>

<script setup>
import { version } from 'soaring-symbols/package.json'

defineProps({
  // From useNextRelease()
  airlines: { type: Array, required: true },
})

const COMPARE_URL = `https://github.com/soaring-symbols/soaring-symbols/compare/v${version}...main`
</script>
