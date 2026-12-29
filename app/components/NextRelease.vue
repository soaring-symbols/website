<template>
  <!-- The ticket above the changelog's releases: the airlines on the
       package's main branch that no release has yet -->
  <UChangelogVersion id="next-release" title="Next release" date="Not set yet">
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
      {{ newAirlines(airlines.length) }} in the collection, available in the
      next release of the package.
    </template>

    <template #body>
      <div>
        <NextAirlineList :airlines="airlines" />

        <ULink
          :to="COMPARE_URL"
          target="_blank"
          class="mt-5 inline-block text-sm font-semibold text-highlighted link-underline"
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
