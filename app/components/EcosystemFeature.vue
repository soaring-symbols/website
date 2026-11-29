<template>
  <!-- One entry of ~/data/ecosystem as a card in its group's grid: its
       pictogram, name and what it is, and its buttons at the bottom, so a
       row's buttons line up; how to use it opens beside the page -->
  <UPageFeature
    :id="entry.id"
    as="li"
    :title="entry.name"
    orientation="vertical"
    class="scroll-mt-24"
    :ui="{
      root: 'flex flex-col rounded-xl border border-default p-5 transition-colors hover:border-accented',
      wrapper: 'flex flex-1 flex-col',
      description: 'flex flex-1 flex-col',
    }"
  >
    <template #leading>
      <EcosystemPictogram :icon="entry.icon" />
    </template>
    <template #title>
      <span class="inline-flex flex-wrap items-center gap-2">
        {{ entry.name }}
        <UBadge
          v-if="entry.status"
          :label="entry.status"
          color="neutral"
          variant="subtle"
          size="sm"
        />
        <!-- Made outside the project: who made it, with a link to them -->
        <template v-if="entry.author">
          <UBadge
            label="Community"
            color="neutral"
            variant="outline"
            size="sm"
          />
          <span class="text-sm font-normal text-muted">
            by
            <ULink
              :to="entry.author.to"
              target="_blank"
              class="text-toned underline decoration-accented underline-offset-4 hover:decoration-current"
              >{{ entry.author.name }}</ULink
            >
          </span>
        </template>
      </span>
    </template>
    <template #description>
      <p>{{ entry.description }}</p>
      <!-- Its main link first, then how to use it and its source, all
           outlined, the main link in the site's color -->
      <div class="mt-auto flex flex-wrap items-center gap-2 pt-4">
        <UButton
          v-if="entry.link"
          :to="entry.link.to"
          target="_blank"
          :label="entry.link.label"
          trailing-icon="solar:arrow-right-up-linear"
          variant="outline"
          :ui="{ label: 'block' }"
        />
        <UButton
          v-if="hasMore"
          label="How to use"
          icon="solar:code-linear"
          color="neutral"
          variant="outline"
          aria-haspopup="dialog"
          :ui="{ label: 'block' }"
          @click="$emit('open', entry)"
        />
        <!-- The source, for an app the main link takes to a store -->
        <UButton
          v-if="entry.source"
          :to="entry.source"
          target="_blank"
          label="Source"
          icon="simple-icons:github"
          color="neutral"
          variant="outline"
          :aria-label="`${entry.name} source on GitHub`"
          :ui="{ label: 'block' }"
        />
      </div>
    </template>
  </UPageFeature>
</template>

<script setup>
const props = defineProps({
  // An entry of ~/data/ecosystem
  entry: { type: Object, required: true },
})

defineEmits(['open'])

// How to use it, beyond the feature: a line to copy, details or examples
const hasMore = computed(
  () =>
    !!props.entry.snippet ||
    !!props.entry.details?.length ||
    !!props.entry.examples?.length,
)
</script>
