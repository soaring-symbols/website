<template>
  <!-- Every group of the ecosystem in one panel, a row each: its pictogram
       and name on the left, linking to the group on /ecosystem, its entries
       on a grid every row shares, so their columns line up, each linking to
       its card -->
  <div class="divide-y divide-default rounded-lg bg-surface ring ring-default">
    <section
      v-for="group in groups"
      :key="group.id"
      class="grid gap-4 p-4 sm:p-5 lg:grid-cols-[16.5rem_minmax(0,1fr)] lg:gap-6"
      :aria-labelledby="`ecosystem-${group.id}`"
    >
      <NuxtLink
        :id="`ecosystem-${group.id}`"
        :to="`/ecosystem#${group.id}`"
        class="flex items-center gap-3 self-start rounded-md lg:mt-1 font-bold text-highlighted hover:underline hover:decoration-accented hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-primary"
      >
        <EcosystemPictogram :icon="group.icon" />
        <span class="cap-center">{{ group.title }}</span>
      </NuxtLink>

      <ul class="grid grid-cols-2 gap-1 sm:grid-cols-3 xl:grid-cols-5">
        <li v-for="entry in group.entries" :key="entry.id">
          <NuxtLink
            :to="`/ecosystem#${entry.id}`"
            class="flex h-12 items-center gap-2.5 rounded-md px-2.5 hover:bg-elevated focus-visible:outline-2 focus-visible:outline-primary"
          >
            <UIcon :name="entry.icon" class="size-5 shrink-0 text-primary" />
            <!-- Every item the same height, with or without a note, so the
                 rows stay level -->
            <span class="flex min-w-0 flex-col">
              <span
                class="cap-center truncate text-sm font-semibold text-highlighted"
                >{{ entry.name }}</span
              >
              <!-- Beta, In review, or Community for one made outside the
                   project -->
              <span v-if="entry.note" class="truncate text-xs text-muted">
                {{ entry.note }}
              </span>
            </span>
          </NuxtLink>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup>
import { ecosystemEntries, ecosystemGroups } from '~/data/ecosystem'

const groups = ecosystemGroups.map((group) => ({
  ...group,
  entries: ecosystemEntries(group.id).map((entry) => ({
    ...entry,
    note: entry.status ?? (entry.author ? 'Community' : undefined),
  })),
}))
</script>
