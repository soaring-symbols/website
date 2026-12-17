<template>
  <div>
    <!-- Hero: what this is and a way in, beside the globe; below, the
         board and the pass for the airline picked on it, as one ticket -->
    <section class="pt-6 pb-16 sm:pt-12 lg:pb-24">
      <div
        class="grid items-center gap-12 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] xl:gap-14"
      >
        <!-- Pushed down to sit level with the part of the globe left above
             the ticket -->
        <div class="xl:pt-20">
          <h1
            class="text-4xl font-extrabold tracking-tight text-highlighted text-balance sm:text-6xl sm:leading-[1.05]"
          >
            Airline logos and icons, drawn as clean SVG.
          </h1>
          <p class="mt-5 text-lg text-toned text-pretty">
            Soaring Symbols collects the logos, icons and brand colors of
            {{ stats.total }} airlines from {{ stats.countries }} countries.
            Browse them, download them, or install the whole set from npm.
          </p>

          <!-- Opens the site search. Outside a dashboard the button has
               nothing to open of its own, so it opens ours -->
          <UDashboardSearchButton
            size="xl"
            label="Name, code or callsign"
            class="mt-8 w-full max-w-xl"
            :ui="{
              base: 'bg-surface ring-default',
              label: 'block flex-1 text-start text-dimmed',
              // The keys only where there is a keyboard
              trailing: 'hidden sm:flex',
            }"
            @click="open = true"
          />
          <p class="mt-3 text-sm text-muted">
            Airlines by name, IATA or ICAO code, or callsign, plus alliances and
            pages, from any page.
          </p>
        </div>

        <!-- Taller than its row: the bottom of the globe tucks under the
             ticket -->
        <HeroGlobe
          class="-mt-4 -mb-16 h-96 sm:-mb-20 sm:h-[32rem] xl:mt-0 xl:-mb-48 xl:h-[44rem]"
        />
      </div>

      <BoardingPass :airline="selected" class="relative mt-4 xl:mt-8">
        <DepartureBoard v-model:selected="selectedSlug" :airlines="airlines" />
      </BoardingPass>
    </section>

    <!-- The whole collection at a glance -->
    <UPageSection>
      <!-- A page header, so the link sits on the title row -->
      <template #header>
        <UPageHeader
          :as="{ title: 'h2' }"
          :title="`${withIcons.length} icons, one canvas`"
          description="Every icon is drawn on the same 24×24 grid and keeps the airline’s official colors, so a row of them lines up wherever you use it."
          :links="[
            {
              to: '/airlines',
              label: 'Browse all airlines',
              trailingIcon: 'solar:arrow-right-linear',
              size: 'lg',
              // Phones get the button under the wall instead
              class: 'max-sm:hidden',
              ui: { label: 'block' },
            },
          ]"
          :ui="{ title: 'text-3xl sm:text-3xl', description: 'text-base' }"
        />
      </template>

      <ul class="icon-wall">
        <li v-for="airline in withIcons" :key="airline.slug">
          <!-- The name on hover or keyboard focus, right away -->
          <UTooltip :text="airline.name" :delay-duration="0">
            <NuxtLink
              :to="`/airlines/${airline.slug}`"
              class="grid aspect-square place-items-center rounded-lg bg-tile p-3 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-primary"
              :class="
                darkTile(airline, 'icon')
                  ? 'dark:bg-tile-dark dark:hover:bg-neutral-800'
                  : 'dark:hover:bg-slate-200'
              "
            >
              <ThemedMark
                :airline="airline"
                type="icon"
                :alt="airline.name"
                class="size-full object-contain"
              />
            </NuxtLink>
          </UTooltip>
        </li>
      </ul>

      <!-- On phones the wall stops after a few rows (see .icon-wall) -->
      <UButton
        to="/airlines"
        :label="`See all ${withIcons.length} icons`"
        trailing-icon="solar:arrow-right-linear"
        size="lg"
        variant="solid"
        block
        class="-mt-4 sm:hidden"
        :ui="{ label: 'block' }"
      />
    </UPageSection>

    <!-- The tails, standing in a row like aircraft at their stands: every
         tail is drawn on one fin, so their roots line up on their own -->
    <UPageSection>
      <template #header>
        <UPageHeader
          :as="{ title: 'h2' }"
          :title="`${withTails.length} tails, one fin`"
          description="Tails are drawn by hand on one shared fin, from the livery each airline flies, so they line up like aircraft at the gate. More join with each release."
          :links="[
            {
              to: '/docs/tails',
              label: 'Draw a tail',
              trailingIcon: 'solar:arrow-right-linear',
              size: 'lg',
              variant: 'outline',
              color: 'neutral',
              ui: { label: 'block' },
            },
          ]"
          :ui="{ title: 'text-3xl sm:text-3xl', description: 'text-base' }"
        />
      </template>

      <!-- On the same panel as the code below: light grey keeps white fins
           (JAL) in sight, and in dark mode it turns to the departure board
           and every tail to its -dark file -->
      <div class="rounded-lg bg-code">
        <!-- On phones the row stops after five rows (see .tail-row) -->
        <ul
          class="tail-row"
          :class="{ 'tail-row-capped': withTails.length > TAILS_ON_PHONES }"
        >
          <li v-for="airline in withTails" :key="airline.slug">
            <UTooltip :text="airline.name" :delay-duration="0">
              <NuxtLink
                :to="`/airlines/${airline.slug}`"
                class="group flex flex-col items-center focus-visible:outline-2 focus-visible:outline-primary"
              >
                <span class="stand">
                  <ThemedMark
                    :airline="airline"
                    type="tail"
                    :alt="airline.name"
                    class="w-full transition-transform group-hover:-translate-y-1"
                  />
                </span>
                <span class="stand-code">{{ airline.iata }}</span>
              </NuxtLink>
            </UTooltip>
          </li>
        </ul>
      </div>

      <!-- On phones, when the row stops short (see .tail-row), the rest
           are on the airlines page, filtered to those with a tail -->
      <UButton
        v-if="withTails.length > TAILS_ON_PHONES"
        to="/airlines?tail=true"
        :label="`See all ${withTails.length} tails`"
        trailing-icon="solar:arrow-right-linear"
        size="lg"
        variant="solid"
        block
        class="-mt-4 sm:hidden"
        :ui="{ label: 'block' }"
      />
    </UPageSection>

    <!-- For developers -->
    <UPageSection
      id="use"
      title="Use them in your project"
      description="The npm package ships every SVG with its airline’s codes, callsign, country, alliance, hubs, founding year and brand colors. Look an airline up by IATA code, ICAO code or name."
      orientation="horizontal"
      :ui="{ body: 'mt-6' }"
    >
      <template #body>
        <div class="rounded-lg bg-code text-code-ink">
          <UTabs
            v-model="packageManager"
            :items="packageManagerTabs"
            variant="link"
            aria-label="Package manager"
            :ui="BOARD_TABS_UI"
          >
            <template #content>
              <div
                class="flex items-center justify-between gap-3 py-2 ps-4 pe-2"
              >
                <code class="truncate font-mono text-sm">
                  {{ installCommand }}
                </code>
                <UButton
                  :icon="copied ? 'solar:check-linear' : 'solar:copy-linear'"
                  :aria-label="copied ? 'Copied' : 'Copy install command'"
                  variant="ghost"
                  class="text-code-ink hover:bg-code-ink/10"
                  @click="copy(installCommand)"
                />
              </div>
            </template>
          </UTabs>
        </div>

        <ul class="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
          <li v-for="link in packageLinks" :key="link.to">
            <ULink
              :to="link.to"
              target="_blank"
              class="inline-flex items-center gap-1.5 text-highlighted link-underline"
            >
              <UIcon :name="link.icon" class="size-4" />
              {{ link.label }}
            </ULink>
          </li>
        </ul>
      </template>

      <pre
        class="overflow-x-auto rounded-xl bg-code p-5 font-mono text-[0.8125rem] leading-relaxed text-code-ink"
      ><code><span class="text-code-ink/50">import</span> { getAirline, getAssetPath } <span class="text-code-ink/50">from</span> 'soaring-symbols'

getAirline('VN')
<span class="text-code-ink/50">// {
//   name: 'Vietnam Airlines',
//   iata: 'VN',
//   icao: 'HVN',
//   country: 'VN',
//   alliance: 'SkyTeam',
//   branding: { primary_color: '#d99e09', ... }
// }</span>

getAssetPath('VN', 'logo')
<span class="text-code-ink/50">// 'soaring-symbols/airlines/vietnam-airlines/logo.svg'</span></code></pre>
    </UPageSection>

    <!-- Other tools that ship the same marks, in full on /ecosystem -->
    <UPageSection id="ecosystem">
      <template #header>
        <UPageHeader
          :as="{ title: 'h2' }"
          title="Ecosystem"
          description="The same marks wherever you work: in your code, in your design tools, and in the assistants that look an airline up for you."
          :links="[
            {
              to: '/ecosystem',
              label: 'See the ecosystem',
              trailingIcon: 'solar:arrow-right-linear',
              size: 'lg',
              ui: { label: 'block' },
            },
          ]"
          :ui="{ title: 'text-3xl sm:text-3xl', description: 'text-base' }"
        />
      </template>

      <EcosystemGroups />

      <AiAccess class="mt-6" />

      <!-- The featured projects made with the marks, each linking to its own
           site; /used-by lists them all. Its columns line up with the
           panel's above -->
      <div
        id="used-by"
        class="mt-6 grid gap-8 lg:grid-cols-rail lg:gap-6 lg:px-5"
      >
        <div class="flex flex-col items-start gap-4">
          <div>
            <h3 class="text-lg font-bold text-highlighted">Used by</h3>
            <p class="mt-2 text-sm text-muted text-pretty">
              Apps and sites that show their airlines with these marks.
              <ULink
                :to="DISCUSSIONS_URL"
                target="_blank"
                class="font-semibold text-highlighted link-underline"
                >Tell us about yours</ULink
              >.
            </p>
          </div>
          <UButton
            to="/used-by"
            label="See them all"
            trailing-icon="solar:arrow-right-linear"
            variant="outline"
            color="neutral"
            :ui="{ label: 'block' }"
          />
        </div>

        <ul class="grid gap-x-8 gap-y-6 sm:grid-cols-2">
          <li
            v-for="entry in featured"
            :key="entry.id"
            class="flex flex-col gap-2 border-t border-default pt-4"
          >
            <div class="flex items-baseline justify-between gap-3">
              <h4 class="font-semibold text-highlighted">{{ entry.name }}</h4>
              <span v-if="entry.author" class="truncate text-xs text-muted">
                by {{ entry.author.name }}
              </span>
            </div>
            <p class="text-sm text-toned text-pretty">
              {{ entry.description }}
            </p>
            <ULink
              :to="entry.link.to"
              target="_blank"
              :aria-label="`${entry.name}: ${hostname(entry.link.to)}`"
              class="mt-auto inline-flex w-fit items-center gap-1 text-sm font-semibold text-highlighted link-underline"
            >
              <span class="cap-center">{{ hostname(entry.link.to) }}</span>
              <UIcon name="solar:arrow-right-up-linear" class="size-4" />
            </ULink>
          </li>
        </ul>
      </div>
    </UPageSection>

    <!-- Contributing -->
    <UPageSection
      title="Add an airline"
      description="Missing a carrier, or spotted an outdated logo? Contributions go through GitHub in three steps."
    >
      <template #features>
        <UPageFeature
          v-for="(step, i) in steps"
          :key="step.title"
          as="li"
          :title="step.title"
          orientation="horizontal"
          :ui="{ leading: 'size-auto bg-transparent' }"
        >
          <template #leading>
            <FlapText :text="String(i + 1)" :length="1" class="step-number" />
          </template>
          <template #description>
            <p>{{ step.description }}</p>
            <ULink
              :to="step.to"
              :target="step.external ? '_blank' : undefined"
              class="mt-3 inline-block font-semibold text-highlighted link-underline"
            >
              {{ step.action }}
            </ULink>
          </template>
        </UPageFeature>
      </template>
    </UPageSection>
  </div>
</template>

<script setup>
import { showcase } from '~/data/showcase'

// The projects made with the marks that the homepage shows
const featured = showcase.filter((entry) => entry.featured)

// A project's site as people would type it
const hostname = (url) => new URL(url).hostname.replace(/^www\./, '')

const { airlines, stats } = useAirlines()

defineOgImage('Site')

// One tile per drawn icon: an airline flying another's marks (a subsidiary
// using its parent's logo) would only repeat that icon
const withIcons = airlines.filter((a) => !a.marks && hasAsset(a, 'icon'))

// One stand per drawn tail, for the same reason
const withTails = airlines.filter((a) => !a.marks && hasAsset(a, 'tail'))
// Five rows of four on phones; .tail-row's nth-child below matches it
const TAILS_ON_PHONES = 20

// The first row of the departure board, set here so the pass renders
// the same on the server and in the browser
const selectedSlug = ref('vietnam-airlines')
const selected = computed(() =>
  airlines.find((a) => a.slug === selectedSlug.value),
)

const { open } = useSiteSearch()

const packageManagers = [
  {
    name: 'npm',
    icon: 'simple-icons:npm',
    command: 'npm install soaring-symbols',
  },
  {
    name: 'yarn',
    icon: 'simple-icons:yarn',
    command: 'yarn add soaring-symbols',
  },
  {
    name: 'pnpm',
    icon: 'simple-icons:pnpm',
    command: 'pnpm add soaring-symbols',
  },
  { name: 'bun', icon: 'simple-icons:bun', command: 'bun add soaring-symbols' },
]
const packageManagerTabs = packageManagers.map(({ name, icon }) => ({
  label: name,
  value: name,
  icon,
}))
const packageManager = ref('npm')
const installCommand = computed(
  () => packageManagers.find((m) => m.name === packageManager.value).command,
)
const { copy, copied } = useCopy()

const packageLinks = [
  {
    label: 'npm package',
    icon: 'simple-icons:npm',
    to: 'https://www.npmjs.com/package/soaring-symbols',
  },
  {
    label: 'Source on GitHub',
    icon: 'simple-icons:github',
    to: 'https://github.com/soaring-symbols/soaring-symbols',
  },
]

const steps = [
  {
    title: 'Draw the SVG',
    description:
      'Trace the logo on a 64×64 canvas and the icon on 24×24, using the official colors.',
    action: 'Read the guidelines',
    to: CONTRIBUTING_URL,
  },
  {
    title: 'Check it',
    description:
      'The validator flags transforms, stray scripts and artwork that does not fill the canvas, and fixes what it can.',
    action: 'Open the validator',
    to: '/validate',
  },
  {
    title: 'Open a pull request',
    description:
      'Add the files and the airline’s details. A maintainer reviews it before release.',
    action: 'Go to GitHub',
    to: 'https://github.com/soaring-symbols/soaring-symbols/pulls',
    external: true,
  },
]
</script>

<style scoped>
.icon-wall {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(3.5rem, 1fr));
  gap: 0.5rem;
}

/* On phones the whole wall runs to some twenty rows: show the first
   thirty icons, fading out, and leave the rest to /airlines. Thirty fills
   every row at five and six columns, what phones 360-430px wide get */
@media (width < 40rem) {
  .icon-wall {
    mask-image: linear-gradient(to bottom, #000 70%, transparent);
  }

  .icon-wall > li:nth-child(n + 31) {
    display: none;
  }
}

/* Twelve tails to a row at most, fewer where the page is narrower, each
   column as wide as the panel allows so no wide margin is left at its
   sides; the rows after the first start at the left like a grid's */
.tail-row {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  padding: 1.5rem 1rem 0.75rem;
  row-gap: 0.75rem;
}

@media (width >= 40rem) {
  .tail-row {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }
}

@media (width >= 48rem) {
  .tail-row {
    grid-template-columns: repeat(8, minmax(0, 1fr));
  }
}

@media (width >= 64rem) {
  .tail-row {
    grid-template-columns: repeat(12, minmax(0, 1fr));
  }
}

.tail-row > li {
  padding-inline: 0.375rem;
}

/* On phones, five rows of four (TAILS_ON_PHONES): the rest are hidden and,
   only when some are, the last row fades out to say the row goes on */
@media (width < 40rem) {
  .tail-row > li:nth-child(n + 21) {
    display: none;
  }

  .tail-row-capped {
    mask-image: linear-gradient(to bottom, #000 75%, transparent);
  }
}

.stand {
  display: block;
  width: 100%;
  max-width: 5.5rem;
}

.stand-code {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1.25rem;
  color: color-mix(in srgb, var(--code-ink) 60%, transparent);
}

.step-number {
  --flap: 2rem;
}
</style>
