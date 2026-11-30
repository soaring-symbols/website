<template>
  <!-- How to install or use one entry of ~/data/ecosystem, in the body of
       the slideover its card opens (the header names it): the install steps,
       the line to copy, the examples, then every path and option, stacked to
       fit the panel -->
  <div class="flex flex-col gap-6">
    <!-- What the install needs, then each step numbered, its commands in a
         block of the departure board with a copy button, and the full guide
         under them -->
    <div v-if="entry.install" class="flex flex-col gap-5 text-sm">
      <p v-if="entry.install.intro" class="text-toned">
        {{ entry.install.intro }}
      </p>
      <ol class="flex flex-col gap-5">
        <li
          v-for="(step, i) in entry.install.steps"
          :key="step.text"
          class="flex gap-3"
        >
          <span
            class="flex size-6 shrink-0 items-center justify-center rounded-full bg-board font-mono text-xs font-semibold text-flap-ink dark:text-signal-500"
            aria-hidden="true"
            >{{ i + 1 }}</span
          >
          <div class="flex min-w-0 flex-1 flex-col gap-2 pt-0.5">
            <p class="text-highlighted">{{ step.text }}</p>
            <div
              v-if="step.code"
              class="flex items-start gap-3 rounded-lg bg-board py-3 ps-4 pe-2 text-flap-ink"
            >
              <pre
                class="min-w-0 flex-1 font-mono text-[0.8125rem] leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]"
              ><code>{{ step.code }}</code></pre>
              <UButton
                :icon="
                  copied === step.code
                    ? 'solar:check-linear'
                    : 'solar:copy-linear'
                "
                :aria-label="copied === step.code ? 'Copied' : 'Copy commands'"
                variant="ghost"
                size="sm"
                class="shrink-0 text-flap-ink hover:bg-white/10"
                @click="copy(step.code)"
              />
            </div>
          </div>
        </li>
      </ol>
      <ULink
        :to="entry.install.link.to"
        target="_blank"
        class="inline-flex items-center gap-1 self-start text-toned underline decoration-accented underline-offset-4 hover:decoration-current"
      >
        {{ entry.install.link.label }}
        <UIcon name="solar:arrow-right-up-linear" class="size-4" />
      </ULink>
    </div>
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
