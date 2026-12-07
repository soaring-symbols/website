<template>
  <!-- How to install or use one entry of ~/data/ecosystem, in the body of
       the slideover its card opens (the header names it): the install steps,
       the files, the line to copy, the examples, then every path and
       option, stacked to fit the panel -->
  <div class="flex flex-col gap-6">
    <!-- What the install needs, then each step numbered, its commands in a
         block of code with a copy button, and the full guide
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
              class="flex items-start gap-3 rounded-lg bg-code py-3 ps-4 pe-2 text-code-ink"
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
                class="shrink-0 text-code-ink hover:bg-code-ink/10"
                @click="copy(step.code)"
              />
            </div>
            <!-- A file to download: the link starts the download itself -->
            <UButton
              v-if="step.download"
              :to="step.download.to"
              :label="step.download.label"
              :aria-label="`Download ${step.download.label}`"
              icon="solar:download-minimalistic-linear"
              variant="subtle"
              class="self-start"
              :ui="{ label: 'break-all' }"
            />
          </div>
        </li>
      </ol>
      <ULink
        :to="entry.install.link.to"
        target="_blank"
        class="inline-flex items-center gap-1 self-start text-toned link-underline"
      >
        {{ entry.install.link.label }}
        <UIcon name="solar:arrow-right-up-linear" class="size-4" />
      </ULink>
    </div>
    <!-- Each file on a row, what it holds under its name, a button
         opening each version of it and a menu downloading each -->
    <ul
      v-if="entry.files?.length"
      class="divide-y divide-default rounded-lg border border-default text-sm"
    >
      <li
        v-for="file in entry.files"
        :key="file.name"
        class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3"
      >
        <div class="min-w-0">
          <p class="font-semibold text-highlighted">{{ file.name }}</p>
          <p class="text-muted">{{ file.text }}</p>
        </div>
        <div class="flex gap-2">
          <UButton
            v-for="link in file.links"
            :key="link.label"
            :to="link.to"
            target="_blank"
            :label="link.label"
            :aria-label="`Open ${file.name} (${link.label}) in a new tab`"
            trailing-icon="solar:arrow-right-up-linear"
            color="neutral"
            variant="outline"
            size="sm"
          />
          <UDropdownMenu
            v-if="file.downloads?.length"
            :items="
              file.downloads.map((download) => ({
                label: download.label,
                icon: 'solar:download-minimalistic-linear',
                onSelect: () => save(download.to),
              }))
            "
            :content="{ align: 'end' }"
          >
            <UButton
              icon="solar:download-minimalistic-linear"
              :loading="saving"
              :aria-label="`Download ${file.name}`"
              color="neutral"
              variant="outline"
              size="sm"
            />
          </UDropdownMenu>
        </div>
      </li>
    </ul>
    <!-- The snippet in a block like every other block of code, with its
         label above it and its copy button at the end of the line -->
    <div
      v-if="entry.snippet"
      class="flex flex-col gap-1.5 rounded-xl bg-code py-4 ps-5 pe-3 text-code-ink"
    >
      <p class="text-xs font-semibold text-code-ink/55">
        {{ entry.snippet.label }}
      </p>
      <div class="flex items-start gap-3">
        <code
          class="min-w-0 flex-1 font-mono text-[0.8125rem] leading-relaxed [overflow-wrap:anywhere]"
          >{{ entry.snippet.code }}</code
        >
        <UButton
          :icon="
            copied === entry.snippet.code
              ? 'solar:check-linear'
              : 'solar:copy-linear'
          "
          :aria-label="
            copied === entry.snippet.code
              ? 'Copied'
              : `Copy ${entry.snippet.label.toLowerCase()}`
          "
          variant="ghost"
          size="sm"
          class="-mt-1 shrink-0 text-code-ink hover:bg-code-ink/10"
          @click="copy(entry.snippet.code)"
        />
      </div>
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

    <!-- The details keep to the main uses: the full reference is a docs
         page, linked last as an install's full guide is -->
    <ULink
      v-if="entry.docs"
      :to="entry.docs.to"
      class="inline-flex items-center gap-1 self-start text-sm text-toned link-underline"
    >
      {{ entry.docs.label }}
      <UIcon name="solar:arrow-right-linear" class="size-4" />
    </ULink>
  </div>
</template>

<script setup>
defineProps({
  // An entry of ~/data/ecosystem
  entry: { type: Object, required: true },
})

// The copy button shows a check for a moment, as in the usage tabs
const { copy, copied } = useCopy()

const toast = useToast()
const saving = ref(false)

// A file on another site, such as a library on jsDelivr, which a link would
// open in the browser rather than download: fetched and saved under its
// own name
async function save(url) {
  saving.value = true

  try {
    const response = await fetch(url)
    if (!response.ok) throw new Error(`${url}: ${response.status}`)
    saveBlob(await response.blob(), url.split('/').pop())
  } catch {
    toast.add({
      title: 'Couldn’t download the file',
      description: 'Check your connection and try again.',
      color: 'error',
    })
  } finally {
    saving.value = false
  }
}
</script>
