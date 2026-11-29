<template>
  <!-- One entry of ~/data/ecosystem, the same in every group: its name and
       main action on one line, and under it what it is -->
  <li :id="entry.id" class="scroll-mt-24 py-8 first:pt-0 last:pb-0">
    <div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <h3
        class="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg font-semibold text-highlighted"
      >
        <EcosystemPictogram :icon="entry.icon" />
        <span class="cap-center">{{ entry.name }}</span>
        <UBadge
          v-if="entry.status"
          :label="entry.status"
          color="neutral"
          variant="subtle"
          size="sm"
        />
        <!-- Made outside the project: who made it, with a link to them -->
        <UBadge
          v-if="entry.author"
          label="Community"
          color="neutral"
          variant="outline"
          size="sm"
        />
        <span
          v-if="entry.author"
          class="cap-center text-sm font-normal text-muted"
        >
          by
          <ULink
            :to="entry.author.to"
            target="_blank"
            class="text-toned underline decoration-accented underline-offset-4 hover:decoration-current"
            >{{ entry.author.name }}</ULink
          >
        </span>
      </h3>
      <!-- The main action, and the source on GitHub beside it for an app
           the main link takes to a store -->
      <div class="flex items-center gap-2">
        <UButton
          v-if="hasMore"
          label="How to use"
          icon="solar:code-linear"
          color="neutral"
          variant="soft"
          aria-haspopup="dialog"
          :ui="{ label: 'block' }"
          @click="$emit('open', entry)"
        />
        <UButton
          v-if="entry.link"
          :to="entry.link.to"
          target="_blank"
          :label="entry.link.label"
          trailing-icon="solar:arrow-right-up-linear"
          variant="outline"
          :ui="{ label: 'block' }"
        />
        <UTooltip
          v-if="entry.source"
          text="Source on GitHub"
          :delay-duration="0"
        >
          <UButton
            :to="entry.source"
            target="_blank"
            icon="simple-icons:github"
            color="neutral"
            variant="outline"
            square
            :aria-label="`${entry.name} source on GitHub`"
          />
        </UTooltip>
      </div>
    </div>

    <!-- Under the name, what it is; how to use it (the line to copy,
         examples, every path and option) opens beside the list -->
    <p class="mt-4 max-w-3xl text-toned">{{ entry.description }}</p>
  </li>
</template>

<script setup>
const props = defineProps({
  // An entry of ~/data/ecosystem
  entry: { type: Object, required: true },
})

defineEmits(['open'])

// How to use it, beyond the row: a line to copy, details or examples
const hasMore = computed(
  () =>
    !!props.entry.snippet ||
    !!props.entry.details?.length ||
    !!props.entry.examples?.length,
)
</script>
