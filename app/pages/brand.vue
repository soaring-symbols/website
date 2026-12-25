<template>
  <div class="pt-8 pb-16 sm:pt-12">
    <UPageHeader
      :title="meta.title"
      :description="meta.description"
      :links="[
        {
          label: 'Brand repository',
          icon: 'simple-icons:github',
          to: BRAND_REPO_URL,
          target: '_blank',
          ui: { label: 'block' },
        },
      ]"
    />

    <UPageSection
      id="logos"
      title="Logos"
      description="Two split-flap tiles reading SS, like a departure board, beside the name or above it. Each comes in color, in one color, and for dark backgrounds."
      :ui="logosUi"
    >
      <template #links>
        <UTooltip :text="`${files.length} files in one zip`">
          <UButton
            label="Download all"
            icon="solar:download-square-linear"
            variant="subtle"
            :loading="busy"
            :ui="{ label: 'block' }"
            @click="downloadAll"
          />
        </UTooltip>
      </template>

      <div class="flex flex-col gap-3">
        <div
          class="hidden gap-6 text-sm font-semibold text-muted lg:grid lg:grid-cols-[10rem_repeat(3,minmax(0,1fr))]"
          aria-hidden="true"
        >
          <span />
          <span v-for="kind in KINDS" :key="kind">
            {{ BRAND_KIND_LABELS[kind] }}
          </span>
        </div>

        <div class="flex flex-col gap-10 lg:gap-6">
          <section
            v-for="row in brandRows"
            :key="row.id"
            class="grid gap-4 sm:grid-cols-3 lg:grid-cols-[10rem_repeat(3,minmax(0,1fr))] lg:gap-6"
          >
            <div class="sm:col-span-3 lg:col-span-1 lg:pt-2">
              <h3 class="font-bold text-highlighted">{{ row.label }}</h3>
              <p class="mt-1 text-sm text-pretty text-muted">
                {{ row.description }}
              </p>
            </div>

            <!-- Each file printed as a ticket, as on an airline's page: its
                 preview on the ticket, its name and download on the stub.
                 The row's three take its columns as a subgrid -->
            <UPageGrid
              as="ul"
              class="sm:col-span-3 sm:grid-cols-subgrid sm:gap-[inherit]"
            >
              <UPageCard
                v-for="kind in KINDS"
                :key="kind"
                :as="{ root: 'li' }"
                :ui="{
                  leading: 'p-4',
                  footer:
                    'flex min-w-0 items-center justify-between gap-3 px-4 py-3',
                }"
              >
                <!-- The dark file on a dark ground in either theme, the
                     others on the light ground they are drawn for, a logo's
                     tile taller than the icon's -->
                <template #leading>
                  <div
                    class="relative w-full overflow-hidden rounded-lg"
                    :class="[
                      kind === 'dark' ? 'bg-tile-dark' : 'bg-tile',
                      row.id.startsWith('logo')
                        ? 'aspect-[4/3]'
                        : 'aspect-[5/2]',
                    ]"
                  >
                    <!-- Set in from the edges by its own box, as on an
                         airline's page: Safari can't size it against the
                         tile's aspect-ratio height -->
                    <img
                      :src="fileUrl(row.files[kind])"
                      :alt="`Soaring Symbols ${row.label.toLowerCase()} ${BRAND_KIND_LABELS[kind].toLowerCase()}`"
                      loading="lazy"
                      class="absolute inset-6 size-[calc(100%-3rem)] object-contain"
                    />
                  </div>
                </template>

                <template #footer>
                  <div class="min-w-0">
                    <p class="font-semibold text-highlighted lg:sr-only">
                      {{ BRAND_KIND_LABELS[kind] }}
                    </p>
                    <p class="truncate font-mono text-xs text-muted">
                      {{ row.files[kind] }}
                    </p>
                  </div>
                  <UButton
                    :to="fileUrl(row.files[kind])"
                    external
                    :download="`soaring-symbols-${row.files[kind]}`"
                    label="SVG"
                    icon="solar:download-minimalistic-linear"
                    variant="subtle"
                    :ui="{ label: 'block' }"
                    :aria-label="`Download ${row.files[kind]}`"
                  />
                </template>
              </UPageCard>
            </UPageGrid>
          </section>
        </div>
      </div>
    </UPageSection>

    <UPageSection
      id="app-icon"
      title="App icon"
      description="One flap of the board with a single S, for where the mark stands alone: app stores, plugin lists and avatars. Signal yellow keeps it visible on light and dark screens alike. The files fill their frame, so the place that shows them rounds or crops the corners, as below."
      :ui="sectionUi"
    >
      <!-- Each file printed as a ticket: its preview on the ticket, rounded
           as an app would and cropped to a circle as a profile would, its name and download on the stub -->
      <UPageGrid as="ul" class="sm:grid-cols-2 lg:grid-cols-2">
        <UPageCard
          v-for="icon in brandAppIcons"
          :key="icon.file"
          :as="{ root: 'li' }"
          :ui="{
            leading: 'p-4',
            footer: 'flex min-w-0 items-center justify-between gap-3 px-4 py-3',
          }"
        >
          <template #leading>
            <div class="w-full">
              <div
                class="flex items-center justify-center gap-6 rounded-lg bg-tile py-8"
              >
                <img
                  v-for="(crop, shape) in APP_ICON_CROPS"
                  :key="shape"
                  :src="fileUrl(icon.file)"
                  :alt="`Soaring Symbols app icon, ${icon.label.toLowerCase()}, ${shape}`"
                  width="112"
                  height="112"
                  loading="lazy"
                  class="size-24 sm:size-28"
                  :class="crop"
                />
              </div>
              <h3 class="mt-4 font-bold text-highlighted">{{ icon.label }}</h3>
              <p class="mt-1 text-sm text-pretty text-muted">
                {{ icon.description }}
              </p>
            </div>
          </template>
          <template #footer>
            <p class="min-w-0 truncate font-mono text-xs text-muted">
              {{ icon.file.replace('.svg', '') }}
            </p>
            <UButton
              :to="fileUrl(icon.file)"
              external
              :download="`soaring-symbols-${icon.file}`"
              label="SVG"
              icon="solar:download-minimalistic-linear"
              variant="subtle"
              :ui="{ label: 'block' }"
              :aria-label="`Download ${icon.file}`"
            />
          </template>
        </UPageCard>
      </UPageGrid>
    </UPageSection>

    <UPageSection
      id="colors"
      title="Colors"
      description="Signal yellow is the one accent, on the dark of the board and the paper white of its letters."
      :ui="sectionUi"
    >
      <!-- Each color printed as a ticket: its swatch beside its name and
           use on the ticket, its hex to copy on the stub -->
      <UPageGrid as="ul">
        <UPageCard
          v-for="color in brandColors"
          :key="color.hex"
          :as="{ root: 'li' }"
          :ui="{
            leading: 'flex items-center gap-4 p-4',
            footer: 'flex items-center justify-between gap-3 px-4 py-2',
          }"
        >
          <!-- Its swatch with its name and use beside it, on one row -->
          <template #leading>
            <span
              class="size-12 shrink-0 rounded-lg ring-1 ring-accented ring-inset"
              :style="{ backgroundColor: color.hex }"
            />
            <div class="min-w-0">
              <p class="font-semibold text-highlighted">{{ color.name }}</p>
              <p class="text-sm text-pretty text-muted">{{ color.use }}</p>
            </div>
          </template>
          <template #footer>
            <span class="font-mono text-sm text-muted">{{ color.hex }}</span>
            <UButton
              label="Copy"
              icon="solar:copy-linear"
              variant="subtle"
              :ui="{ label: 'block' }"
              :aria-label="`Copy ${color.name}, ${color.hex}`"
              @click="copyHex(color)"
            />
          </template>
        </UPageCard>
      </UPageGrid>

      <!-- The flaps' own shades, on smaller tickets -->
      <div>
        <h3 class="font-semibold text-highlighted">Shades of the flaps</h3>
        <p class="mt-1 text-sm text-pretty text-muted">
          Already in the files, listed for reference.
        </p>
        <UPageGrid
          as="ul"
          class="mt-4 grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-4"
        >
          <UPageCard
            v-for="shade in brandShades"
            :key="shade.hex"
            :as="{ root: 'li' }"
            :ui="{
              leading: 'flex items-center gap-3 p-3',
              footer: 'flex items-center justify-between gap-2 px-3 py-1.5',
            }"
          >
            <template #leading>
              <span
                class="size-8 shrink-0 rounded-md ring-1 ring-accented ring-inset"
                :style="{ backgroundColor: shade.hex }"
              />
              <p
                class="cap-center min-w-0 text-sm font-semibold text-highlighted"
              >
                {{ shade.name }}
              </p>
            </template>
            <template #footer>
              <span class="font-mono text-xs text-muted">{{ shade.hex }}</span>
              <UButton
                icon="solar:copy-linear"
                size="sm"
                variant="subtle"
                :aria-label="`Copy ${shade.name}, ${shade.hex}`"
                @click="copyHex(shade)"
              />
            </template>
          </UPageCard>
        </UPageGrid>
      </div>
    </UPageSection>

    <UPageSection id="typeface" title="Typeface" :ui="sectionUi">
      <template #description>
        The name is set in
        <ULink
          to="https://fonts.google.com/specimen/Overpass"
          target="_blank"
          class="font-semibold text-highlighted link-underline"
          >Overpass</ULink
        >
        ExtraBold, which descends from Highway Gothic, the lettering of road and
        airport signs. The logos carry it as outlines, so they need no font.
      </template>

      <!-- The specimen printed as a ticket, the typeface on its stub -->
      <UPageGrid as="ul" class="sm:grid-cols-1 lg:grid-cols-1">
        <UPageCard
          :as="{ root: 'li' }"
          :ui="{
            body: 'p-6 sm:p-8',
            footer: 'flex items-center justify-between gap-3 px-6 py-3 sm:px-8',
          }"
        >
          <template #body>
            <p
              class="text-4xl font-extrabold tracking-tight text-highlighted sm:text-6xl"
            >
              Soaring Symbols
            </p>
            <p class="mt-4 text-lg text-muted">
              ABCDEFGHIJKLMNOPQRSTUVWXYZ · abcdefghijklmnopqrstuvwxyz ·
              0123456789
            </p>
          </template>
          <template #footer>
            <span class="text-sm font-semibold text-highlighted">
              Overpass ExtraBold
            </span>
            <UButton
              to="https://fonts.google.com/specimen/Overpass"
              target="_blank"
              label="Google Fonts"
              trailing-icon="solar:arrow-right-up-linear"
              variant="subtle"
              :ui="{ label: 'block' }"
            />
          </template>
        </UPageCard>
      </UPageGrid>
    </UPageSection>

    <UPageSection id="usage" title="Using the mark" :ui="sectionUi">
      <template #description>
        All rights to the Soaring Symbols name and mark are reserved. You may
        show them unchanged to refer or link to the project and its
        integrations, in an article, a talk or a list of tools.
      </template>

      <!-- Each list printed as a ticket, what to do next on its stub -->
      <UPageGrid as="ul" class="lg:grid-cols-2">
        <UPageCard
          v-for="list in USAGE"
          :key="list.title"
          :as="{ root: 'li' }"
          :ui="{
            leading: 'px-6 pt-6',
            body: 'px-6 pt-4 pb-6',
            footer: 'flex items-center gap-2 px-6 py-3',
          }"
        >
          <template #leading>
            <h3 class="flex items-center gap-2 font-bold text-highlighted">
              <UIcon :name="list.icon" class="size-5" :class="list.iconClass" />
              <span class="cap-center">{{ list.title }}</span>
            </h3>
          </template>
          <template #body>
            <ul class="flex flex-col gap-2 text-sm text-muted">
              <li v-for="item in list.items" :key="item" class="text-pretty">
                {{ item }}
              </li>
            </ul>
          </template>
          <template #footer>
            <UButton
              v-bind="list.action"
              variant="subtle"
              :ui="{ label: 'block' }"
            />
          </template>
        </UPageCard>
      </UPageGrid>

      <p class="text-sm text-pretty text-muted">
        This page covers the project's own mark. The airline logos in the
        collection belong to their airlines; read the
        <ULink
          :to="DISCLAIMER_URL"
          class="underline underline-offset-2 hover:text-highlighted"
          >disclaimer</ULink
        >
        before using them.
      </p>
    </UPageSection>
  </div>
</template>

<script setup>
import {
  BRAND_KIND_LABELS,
  BRAND_REPO_URL,
  brandAppIcons,
  brandColors,
  brandRows,
  brandShades,
} from '~/data/brand'

const meta = {
  title: 'Brand',
  description:
    'The Soaring Symbols logos, colors and typeface, for articles, talks and links to the project.',
}

useSeoMeta({
  title: meta.title,
  description: meta.description,
  ogTitle: meta.title,
  ogDescription: meta.description,
})

defineOgImage('Site', { title: meta.title, description: meta.description })

const KINDS = ['color', 'mono', 'dark']

const toast = useToast()

const fileUrl = (file) => `/brand/${file}`

const sectionUi = { container: 'px-0 sm:px-0 lg:px-0 py-12 sm:py-16 lg:py-16' }

// As the Files section of an airline's page: Download all on the title's
// line, at the right, and after the description on a phone
const logosUi = {
  ...sectionUi,
  wrapper: 'relative',
  title: 'sm:pe-56',
  footer: 'mt-5 sm:absolute sm:end-0 sm:top-0 sm:mt-0',
  links: 'justify-start',
}

const files = [
  ...brandRows.flatMap((row) => KINDS.map((kind) => row.files[kind])),
  ...brandAppIcons.map((icon) => icon.file),
]

const busy = ref(false)

// The files in one zip, laid out as soaring-symbols-brand/<file>
async function downloadAll() {
  busy.value = true

  try {
    // Loaded on the first click: no other part of the page needs it
    const [{ zipSync, strToU8 }, contents] = await Promise.all([
      import('fflate'),
      Promise.all(
        files.map(async (file) => {
          const response = await fetch(fileUrl(file))
          if (!response.ok) throw new Error(`${file}: ${response.status}`)

          return response.text()
        }),
      ),
    ])

    const zip = zipSync(
      Object.fromEntries(
        files.map((file, i) => [
          `soaring-symbols-brand/${file}`,
          strToU8(contents[i]),
        ]),
      ),
    )

    const link = document.createElement('a')
    link.href = URL.createObjectURL(
      new Blob([zip], { type: 'application/zip' }),
    )
    link.download = 'soaring-symbols-brand.zip'
    link.click()
    URL.revokeObjectURL(link.href)
  } catch {
    toast.add({ title: 'The download failed', color: 'error' })
  } finally {
    busy.value = false
  }
}

// The two ways a place shows the app icon
const APP_ICON_CROPS = {
  rounded: 'rounded-[22%]',
  circle: 'rounded-full',
}

const USAGE = [
  {
    title: 'Do',
    icon: 'solar:check-circle-linear',
    iconClass: 'text-success',
    action: {
      label: 'Get the logos',
      icon: 'solar:arrow-up-linear',
      to: '#logos',
    },
    items: [
      'Use the files as they are, the color logo on light backgrounds and the dark one on dark.',
      'Use the app icon where the mark stands alone among others, such as an avatar or a list of apps.',
      'Use the monochrome logo where only one color prints, in black or white.',
      'Leave clear space around the mark, at least the width of one tile.',
      'Link the logo to soaringsymbols.org or the GitHub repository.',
    ],
  },
  {
    title: "Don't",
    icon: 'solar:close-circle-linear',
    iconClass: 'text-error',
    action: {
      label: 'Ask about another use',
      icon: 'solar:chat-round-line-linear',
      to: `${BRAND_REPO_URL}/issues`,
      target: '_blank',
    },
    items: [
      'Recolor, stretch, rotate or redraw the mark, or add effects to it.',
      'Set the name in another typeface, or rearrange the mark and the name.',
      'Use the mark in your own product or logo, or to suggest the project endorses you.',
      'Put the color logo on a busy photo or a dark background.',
    ],
  },
]

const { copy } = useCopy()

async function copyHex(color) {
  if (!(await copy(color.hex))) return
  toast.add({ title: `Copied ${color.name}, ${color.hex}`, duration: 1500 })
}
</script>
