<template>
  <div class="pt-8 pb-16 sm:pt-12">
    <UPageHeader
      :title="meta.title"
      :description="meta.description"
      :links="[
        {
          label: 'Tell us about yours',
          icon: 'solar:chat-round-line-linear',
          to: DISCUSSIONS_URL,
          target: '_blank',
          color: 'neutral',
          variant: 'outline',
          ui: { label: 'block' },
        },
      ]"
    />

    <!-- The featured projects first, two a row from sm up, then the rest
         three a row, in the ecosystem page's cards -->
    <UPageSection
      title="Featured"
      :ui="{
        container:
          'px-0 sm:px-0 lg:px-0 pt-12 pb-8 sm:pt-16 sm:pb-8 lg:pt-16 lg:pb-8',
        features: 'gap-4 sm:grid-cols-2 lg:grid-cols-2',
      }"
    >
      <template #features>
        <EcosystemFeature
          v-for="entry in featured"
          :key="entry.id"
          :entry="entry"
          :community="false"
        />
      </template>
    </UPageSection>

    <UPageSection
      v-if="others.length"
      title="More projects"
      :ui="{
        container: 'px-0 sm:px-0 lg:px-0 py-8 sm:py-8 lg:py-8',
        features: 'gap-4 sm:grid-cols-2 lg:grid-cols-3',
      }"
    >
      <template #features>
        <EcosystemFeature
          v-for="entry in others"
          :key="entry.id"
          :entry="entry"
          :community="false"
        />
      </template>
    </UPageSection>
  </div>
</template>

<script setup lang="ts">
import { showcase } from '~/data/showcase'

// Where to ask for a project to be listed
const DISCUSSIONS_URL =
  'https://github.com/soaring-symbols/soaring-symbols/discussions'

const featured = showcase.filter((entry) => entry.featured)
const others = showcase.filter((entry) => !entry.featured)

const meta = {
  title: 'Used by',
  description:
    'Apps and sites that show their airlines with Soaring Symbols’ marks, open source or not. Built something with them? Tell us in GitHub Discussions.',
}

useSeoMeta({
  title: meta.title,
  description: meta.description,
  ogTitle: meta.title,
  ogDescription: meta.description,
})

defineOgImage('Site', { title: meta.title, description: meta.description })
</script>
