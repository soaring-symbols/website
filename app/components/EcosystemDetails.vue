<template>
  <!-- How to use one entry of ~/data/ecosystem, in the body of the
       slideover its card opens (the header names it): the line to copy, the
       examples, then every path and option, stacked to fit the panel -->
  <div class="flex flex-col gap-6">
    <!-- The snippet, its copy button inside the box at the end of the
         line -->
    <div
      v-if="entry.snippet"
      class="flex w-full items-center rounded-md border border-accented bg-elevated"
    >
      <code
        class="min-w-0 flex-1 overflow-x-auto px-3 py-2 font-mono text-xs whitespace-nowrap text-highlighted"
        >{{ entry.snippet.code }}</code
      >
      <UButton
        :icon="copied ? 'solar:check-linear' : 'solar:copy-linear'"
        :aria-label="copied ? 'Copied' : entry.snippet.label"
        color="neutral"
        variant="ghost"
        size="sm"
        class="me-1 shrink-0"
        @click="copy(entry.snippet.code)"
      />
    </div>

    <UsageTabs v-if="entry.examples?.length" :tabs="entry.examples" />

    <!-- Each term over its explanation on phones, beside it from sm up -->
    <dl
      v-if="entry.details?.length"
      class="grid content-start gap-x-5 gap-y-2.5 text-sm sm:grid-cols-[9rem_minmax(0,1fr)]"
    >
      <template v-for="detail in entry.details" :key="detail.term">
        <dt class="pt-0.5">
          <code
            class="rounded bg-accented/60 box-decoration-clone px-1.5 py-0.5 font-mono text-xs break-words text-highlighted"
            >{{ detail.term }}</code
          >
        </dt>
        <dd class="mb-1.5 text-toned sm:mb-0">{{ detail.text }}</dd>
      </template>
    </dl>
  </div>
</template>

<script setup>
defineProps({
  // An entry of ~/data/ecosystem
  entry: { type: Object, required: true },
})

// The copy button shows a check for a moment, as in the usage tabs
const { copy, copied } = useCopy()
</script>
