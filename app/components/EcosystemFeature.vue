<template>
  <!-- One entry of ~/data/ecosystem, or of Used by's ~/data/showcase, as
       a card in its grid, printed as a ticket as the changelog prints its
       entries (.printed-card in main.css): its pictogram, name and what it
       is on the ticket, and its buttons on the stub, which a row's cards
       line up at their foot; how to use it opens beside the page -->
  <UPageCard
    :id="entry.id"
    :as="{ root: 'li', title: 'h3' }"
    variant="naked"
    class="printed-card scroll-mt-24"
    :ui="{
      leading: 'px-5 pt-5',
      body: 'px-5 pb-5',
      footer: 'flex flex-wrap items-center gap-2 p-5 mt-0',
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
        <!-- Made outside the project: who made it, with a link to them. An
             ecosystem entry (one with a group) is marked Community too; Used
             by's projects, all made outside it, go without -->
        <template v-if="entry.author">
          <UBadge
            v-if="entry.group"
            label="Community"
            variant="outline"
            size="sm"
          />
          <span class="text-sm font-normal text-muted">
            by
            <ULink
              :to="entry.author.to"
              target="_blank"
              class="text-toned link-underline"
              >{{ entry.author.name }}</ULink
            >
          </span>
        </template>
      </span>
    </template>
    <template #description>
      {{ entry.description }}
    </template>
    <!-- On the left, how to install or use it, on this page, then its main
         link to a store or site of its own, in the site's color. On the
         right, the sites everyone knows, each by its icon: its main link
         when it is one, such as npm, then its source. All outlined -->
    <template #footer>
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
      <UButton
        v-if="entry.link"
        :to="entry.link.to"
        target="_blank"
        :label="entry.link.label"
        :icon="entry.link.icon"
        :trailing-icon="
          entry.link.icon ? undefined : 'solar:arrow-right-up-linear'
        "
        :aria-label="`${entry.name}: ${entry.link.label}`"
        :color="entry.link.icon ? 'neutral' : 'primary'"
        variant="outline"
        :class="{ 'ms-auto': entry.link.icon }"
        :ui="{ label: 'block' }"
      />
      <!-- The source, for an app the main link takes to a store: GitHub's
           icon alone, so three buttons fit on one row in a card as narrow
           as a phone's or a third of a laptop's -->
      <UTooltip v-if="entry.source" text="Source on GitHub">
        <UButton
          :to="entry.source"
          target="_blank"
          icon="simple-icons:github"
          color="neutral"
          variant="outline"
          :class="{ 'ms-auto': !entry.link?.icon }"
          :aria-label="`${entry.name} source on GitHub`"
        />
      </UTooltip>
    </template>
  </UPageCard>
</template>

<script setup>
const props = defineProps({
  // An entry of ~/data/ecosystem
  entry: { type: Object, required: true },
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
