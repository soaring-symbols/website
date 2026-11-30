<template>
  <!-- One entry of ~/data/ecosystem as a card in its group's grid: its
       pictogram, name and what it is, and its buttons at the bottom, so a
       row's buttons line up; how to use it opens beside the page. The
       spotlight lights the border under the pointer, so the card being
       hovered stands out from its neighbours -->
  <UPageCard
    :id="entry.id"
    :as="{ root: 'li', title: 'h3' }"
    variant="outline"
    spotlight
    class="scroll-mt-24"
    :ui="{
      container: 'p-5 sm:p-5',
      footer: 'flex flex-wrap items-center gap-2',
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
          variant="subtle"
          size="sm"
        />
        <!-- Made outside the project: who made it, with a link to them,
             marked Community unless its whole section is -->
        <template v-if="entry.author">
          <UBadge
            v-if="community"
            label="Community"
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
      {{ entry.description }}
    </template>
    <!-- Its main link first, then how to use it and its source, all
         outlined, the main link in the site's color -->
    <template #footer>
      <UButton
        v-if="entry.link"
        :to="entry.link.to"
        target="_blank"
        :label="entry.link.label"
        trailing-icon="solar:arrow-right-up-linear"
        variant="outline"
        :ui="{ label: 'block' }"
      />
      <!-- Its install steps, for an app with no store to install it from -->
      <UButton
        v-if="entry.install"
        label="How to install"
        icon="solar:download-minimalistic-linear"
        variant="outline"
        aria-haspopup="dialog"
        :ui="{ label: 'block' }"
        @click="$emit('open', entry)"
      />
      <UButton
        v-else-if="hasMore"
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
    </template>
  </UPageCard>
</template>

<script setup>
const props = defineProps({
  // An entry of ~/data/ecosystem
  entry: { type: Object, required: true },
  // Mark an entry with an author as made by the community: off in a section
  // of only such entries, such as Used by
  community: { type: Boolean, default: true },
})

defineEmits(['open'])

// How to use it, beyond the feature: files, a line to copy, details or
// examples
const hasMore = computed(
  () =>
    !!props.entry.files?.length ||
    !!props.entry.snippet ||
    !!props.entry.details?.length ||
    !!props.entry.examples?.length,
)
</script>
