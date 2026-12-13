<template>
  <div class="pt-6 pb-16 sm:pt-10">
    <UBreadcrumb :items="breadcrumb" class="mb-6" />

    <AirlineHero :airline="airline" />

    <!-- Every SVG the airline ships, with where to get it -->
    <UPageSection title="Files" class="mt-16" :ui="filesUi">
      <!-- A lead on getting the files, then a point for each kind of file
           that needs a word -->
      <template #description>
        <p>{{ filesLead }}</p>
        <ul class="mt-2 list-disc space-y-1 ps-5">
          <li v-for="note in filesNotes" :key="note">{{ note }}</li>
        </ul>
      </template>
      <template #links>
        <DownloadAllButton :entry="airline" />
      </template>

      <MarkFileRows :entry="airline" />

      <!-- Tail designs it flies beside its usual one, a row each, labelled
           with the tail's name -->
      <section v-if="tails.length" id="tails" class="mt-6 scroll-mt-20">
        <h3 class="text-lg font-bold text-highlighted">Other tails</h3>
        <p class="mt-1 mb-6 text-muted">
          Tail designs {{ airline.name }} flies at the same time as its usual
          one.
        </p>
        <div class="flex flex-col gap-10 lg:gap-6">
          <MarkFileRows
            v-for="tail in tails"
            :key="tail.slug"
            :entry="airline"
            :mark="tail"
          />
        </div>
      </section>

      <MarkCredit :credits="airline.attribution" />
    </UPageSection>

    <!-- The same marks and data in code: package, components, CDN and API -->
    <UPageSection
      title="In your project"
      :description="`Use ${airline.name}’s marks and data in your own code. None of it needs a key or an account.`"
      orientation="horizontal"
      :features="usageFeatures"
      :links="[
        {
          to: '/ecosystem',
          label: 'See the ecosystem',
          trailingIcon: 'solar:arrow-right-linear',
          variant: 'outline',
          size: 'md',
          ui: { label: 'block' },
        },
      ]"
      :ui="{ ...sectionUi, features: 'gap-5', footer: 'mt-6' }"
    >
      <AirlineUsage :airline="airline" />
    </UPageSection>

    <!-- What the airline was before: its names and codes, the alliances
         it left and its older marks, one part each when it has them. The
         hero's History button leads here. -->
    <UPageSection
      v-if="hasHistory"
      id="history"
      title="History"
      :description="historyDescription"
      :ui="sectionUi"
      class="scroll-mt-20"
    >
      <div class="flex flex-col gap-12">
        <section v-if="former.length" id="former" class="scroll-mt-20">
          <h3 class="text-lg font-bold text-highlighted">
            Earlier names and codes
          </h3>
          <p class="mt-1 mb-5 text-muted">
            What {{ airline.name }} flew under before, with the year each
            stopped. A row lists only what changed then; a dash means it stayed
            the same.
          </p>
          <UTable
            :data="former"
            :columns="formerColumns"
            class="rounded-lg border border-default"
          />
        </section>

        <section
          v-if="pastAlliances.length"
          id="alliances"
          class="scroll-mt-20"
        >
          <h3 class="text-lg font-bold text-highlighted">Alliances</h3>
          <p class="mt-1 mb-5 text-muted">{{ allianceDescription }}</p>
          <UTable
            :data="pastAlliances"
            :columns="allianceColumns"
            class="rounded-lg border border-default"
          >
            <template #alliance-cell="{ row }">
              <ULink
                :to="`/alliances/${row.original.slug}`"
                class="font-semibold text-highlighted link-underline"
              >
                {{ row.original.alliance }}
              </ULink>
            </template>
          </UTable>
        </section>

        <!-- Marks the airline used before its current ones, newest first -->
        <section v-if="history.length" id="marks" class="scroll-mt-20">
          <h3 class="text-lg font-bold text-highlighted">Earlier marks</h3>
          <p class="mt-1 mb-6 text-muted">
            Logos {{ airline.name }} used before its current ones, kept for
            reference, with the years each was in use.
          </p>
          <div class="flex flex-col gap-10">
            <section v-for="mark in history" :key="mark.since">
              <h4 class="mb-5 font-bold text-highlighted">
                {{ markHeading(airline, mark) }}
              </h4>
              <MarkFileRows :entry="airline" :mark="mark" />
              <MarkCredit :credits="mark.attribution" />
            </section>
          </div>
        </section>
      </div>
    </UPageSection>
  </div>
</template>

<script setup>
const route = useRoute()
const { airlines } = useAirlines()

const airline = airlines.find((a) => a.slug === route.params.slug)

if (!airline) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Airline not found',
    fatal: true,
  })
}

const marksSince = currentMarksSince(airline)
const filesLead = [
  marksSince && `${airline.name} has used these marks since ${marksSince}.`,
  'Download a file as SVG or PNG, copy its code, or link it straight from the npm package through jsDelivr.',
]
  .filter(Boolean)
  .join(' ')
const filesNotes = [
  'Monochrome files use currentColor, so they take the color of the text around them; pick a color to get them in another.',
  'Files for dark backgrounds show the mark as the airline does on dark: in its own colors, or in white.',
  // Tails are drawn over photos on one fin outline, not measured
  airline.assets.tail?.color &&
    'Tails reproduce the livery rather than measure it: where a mark sits on the fin and how big it is may differ a little from the aircraft.',
].filter(Boolean)

// Sections here sit closer together, under smaller titles, than on the home page
const sectionUi = {
  container: 'py-12 sm:py-12 lg:py-12 gap-8 sm:gap-8',
  title: 'text-2xl sm:text-2xl lg:text-2xl',
  description: 'mt-2',
}

// The Files section keeps its Download all button on its title's line, at
// the right as a page header does its links, with the description across
// the whole width below; on a phone the button follows the description
const filesUi = {
  ...sectionUi,
  wrapper: 'relative',
  title: `${sectionUi.title} sm:pe-56`,
  footer: 'mt-5 sm:absolute sm:end-0 sm:top-0 sm:mt-0',
  links: 'justify-start',
}

// What each tab of the usage block is for, beside it
const usageFeatures = [
  {
    title: 'npm package',
    description:
      'Every SVG with the airline’s data, typed, for Node and the browser. Look it up by code or name and get file paths to bundle.',
    icon: 'simple-icons:npm',
  },
  {
    title: 'React, Vue and Svelte',
    description: packagesFeature('finds the airline by code or name'),
    icon: PACKAGES_ICON,
  },
  {
    title: 'CDN',
    description:
      'Link a file straight from the package on jsDelivr or unpkg, with nothing to install. Pin a release line to keep it stable.',
    icon: 'simple-icons:jsdelivr',
  },
  {
    title: 'API',
    description:
      'Fetch the data as JSON, or any mark as SVG or PNG, with monochrome marks in the color you pick.',
    icon: 'simple-icons:json',
  },
]

const breadcrumb = [
  { label: 'Airlines', to: '/airlines', icon: 'solar:plane-3-linear' },
  { label: airline.name },
]

// Older marks, newest first
const history = markHistory(airline)
// Other tails, in the airline's order
const tails = otherTails(airline)

// Former names and codes, oldest first, one row each
const former = formerIdentities(airline).map((item) => ({
  name: item.name ?? '—',
  iata: item.iata ?? '—',
  icao: item.icao ?? '—',
  callsign: item.callsign ?? '—',
  until: item.until,
}))
const formerColumns = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'iata', header: 'IATA' },
  { accessorKey: 'icao', header: 'ICAO' },
  { accessorKey: 'callsign', header: 'Callsign' },
  { accessorKey: 'until', header: 'Until' },
]

// Alliances it left, oldest first, one row each
const pastAlliances = (airline.alliance_history ?? []).map((item) => ({
  alliance: item.alliance,
  // Every alliance an airline may name has an entry (validateAlliances)
  slug: allianceByName(item.alliance).slug,
  since: item.since ?? '—',
  until: item.until,
}))
const allianceColumns = [
  { accessorKey: 'alliance', header: 'Alliance' },
  { accessorKey: 'since', header: 'Joined' },
  { accessorKey: 'until', header: 'Left' },
]
const allianceDescription = `The alliances ${airline.name} was a member of before${airline.alliance ? ` joining ${airline.alliance}` : ''}, with the years it joined and left.`

const hasHistory =
  former.length > 0 || pastAlliances.length > 0 || history.length > 0
const historyDescription = `What ${airline.name} was before: ${[
  former.length && 'the names and codes it flew under',
  pastAlliances.length && 'the alliances it left',
  history.length && 'the logos it used',
]
  .filter(Boolean)
  .join(', ')
  .replace(/, ([^,]*)$/, ' and $1')}.`

const description = [
  `Logo, icon and brand colors of ${airline.name}`,
  `(${[airline.iata, airline.icao].filter(Boolean).join(' / ')}),`,
  `${countryName(airline.country)}, as SVG.`,
].join(' ')

useSeoMeta({
  title: airline.name,
  description,
  ogTitle: `${airline.name} logo and icon`,
  ogDescription: description,
  twitterTitle: `${airline.name} logo and icon`,
  twitterDescription: description,
})

defineOgImage('Airline', {
  name: airline.name,
  codes: [airline.iata, airline.icao].filter(Boolean),
  country: countryName(airline.country),
  logo: assetUrl(airline, 'logo'),
  color: brandColor(airline),
})
</script>
