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

      <IconLens :airlines="withIcons" />

      <!-- The header's link, on phones -->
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

    <!-- The tails, parked at their gates: every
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
        <TailGates :airlines="withTails" />
      </div>

      <!-- On phones, the airlines page filtered to those with a tail -->
      <UButton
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

    <!-- The npm package and the tools that ship the same marks, in full on
         /ecosystem -->
    <UPageSection id="ecosystem">
      <template #header>
        <UPageHeader
          :as="{ title: 'h2' }"
          title="Built for developers and designers"
          description="Install the package, or use the same marks in your design tools and in the assistants that look an airline up for you."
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

      <!-- The package first, then what is built on it -->
      <InstallCommand />

      <EcosystemGroups class="-mt-4" />

      <AiAccess class="-mt-4" />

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

    <!-- An airline that isn't here: ask for it, or add it in three steps -->
    <UPageSection
      id="contribute"
      title="Missing an airline?"
      description="Tell us which one, with a link to its logo or press kit."
      orientation="horizontal"
      :ui="{ container: 'lg:items-center', body: 'mt-6' }"
    >
      <template #body>
        <UButton
          :to="AIRLINE_REQUEST_URL"
          target="_blank"
          label="Request an airline"
          icon="simple-icons:github"
          size="lg"
          color="primary"
          variant="solid"
          :ui="{ label: 'block' }"
        />
      </template>

      <AirlineConstellation />

      <!-- The other way: the same trip, in your own hands -->
      <div class="mt-4 lg:col-span-2 lg:mt-8">
        <h3 class="text-2xl font-bold tracking-tight text-highlighted">
          Or add it yourself
        </h3>
        <p class="mt-2 text-toned text-pretty">
          New airlines and updated logos both go through GitHub, in three steps.
        </p>
        <ol class="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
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
        </ol>
      </div>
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

useSeoMeta({
  // The social preview of the project's GitHub repository, a copy of
  // github/social-preview.png in soaring-symbols/brand, in place of a drawn
  // card
  ogImage: {
    url: `${useSiteConfig().url}/social-preview.png`,
    type: 'image/png',
    width: 2560,
    height: 1280,
    alt: 'Soaring Symbols among airline icons and tails: airline logos, icons and tails in SVG',
  },
})

// One tile per drawn icon: an airline flying another's marks (a subsidiary
// using its parent's logo) would only repeat that icon
const withIcons = airlines.filter((a) => !a.marks && hasAsset(a, 'icon'))

// One stand per drawn tail, for the same reason
const withTails = airlines.filter((a) => !a.marks && hasAsset(a, 'tail'))

// The first row of the departure board, set here so the pass renders
// the same on the server and in the browser
const selectedSlug = ref('vietnam-airlines')
const selected = computed(() =>
  airlines.find((a) => a.slug === selectedSlug.value),
)

const { open } = useSiteSearch()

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
.step-number {
  --flap: 2rem;
}
</style>
