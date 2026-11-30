<template>
  <div class="pt-8 pb-16 sm:pt-12">
    <UPageHeader
      :title="meta.title"
      :description="meta.description"
      :links="[
        {
          label: 'npm package',
          icon: 'simple-icons:npm',
          to: 'https://www.npmjs.com/package/soaring-symbols',
          target: '_blank',
          ui: { label: 'block' },
        },
      ]"
    />

    <!-- Each group's entries as a grid of cards, three to a row on wide
         screens -->
    <UPageSection
      v-for="group in groups"
      :id="group.id"
      :key="group.id"
      :title="group.title"
      :description="group.description"
      :ui="{
        container: 'px-0 sm:px-0 lg:px-0 py-12 sm:py-16 lg:py-16',
        // Over the theme's one column: cards hold no long lines
        features: 'gap-4 sm:grid-cols-2 lg:grid-cols-3',
      }"
    >
      <template #features>
        <EcosystemFeature
          v-for="entry in group.entries"
          :key="entry.id"
          :entry="entry"
          @open="show"
        />
      </template>
    </UPageSection>

    <!-- How to install one entry (its steps) or use it (its snippet,
         examples and details), opened from its button beside the page -->
    <USlideover v-model:open="detailOpen" :ui="{ content: 'sm:max-w-2xl' }">
      <!-- Its pictogram beside the title, in the header the close button
           shares -->
      <template #title>
        <span class="flex items-center gap-3">
          <EcosystemPictogram v-if="active" :icon="active.icon" />
          How to {{ active?.install ? 'install' : 'use' }} {{ active?.name }}
        </span>
      </template>
      <template #body>
        <EcosystemDetails v-if="active" :entry="active" />
      </template>
    </USlideover>
  </div>
</template>

<script setup lang="ts">
import { ecosystemEntries, ecosystemGroups } from '~/data/ecosystem'

const meta = {
  title: 'Ecosystem',
  description:
    'Beyond the npm package, the same marks and airline data come as files on a CDN, a JSON and image API, and apps and plugins for the tools you already use.',
}

useSeoMeta({
  title: meta.title,
  description: meta.description,
  ogTitle: meta.title,
  ogDescription: meta.description,
})

defineOgImage('Site', { title: meta.title, description: meta.description })

const groups = ecosystemGroups.map((group) => ({
  ...group,
  entries: ecosystemEntries(group.id),
}))

type Entry = (typeof groups)[number]['entries'][number]
const active = ref<Entry>()
const detailOpen = ref(false)

function show(entry: Entry) {
  active.value = entry
  detailOpen.value = true
}
</script>
