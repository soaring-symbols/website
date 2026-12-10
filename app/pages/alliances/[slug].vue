<template>
  <div class="pt-6 pb-16 sm:pt-10">
    <UBreadcrumb :items="breadcrumb" class="mb-6" />

    <!-- Who it is: its mark, name, slogan, years and website -->
    <header
      class="grid items-center gap-6 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] lg:gap-10"
    >
      <div
        class="flex aspect-square w-40 items-center justify-center overflow-hidden rounded-xl bg-tile p-6 sm:w-auto sm:p-8"
        :class="darkTile(alliance, allianceMark(alliance))"
        :style="{ backgroundImage: tint }"
      >
        <AllianceMark :alliance="alliance" class="size-full" />
      </div>

      <div class="flex min-w-0 flex-col gap-4">
        <div>
          <h1
            class="text-3xl font-extrabold tracking-tight text-highlighted text-balance sm:text-4xl"
          >
            {{ alliance.name }}
          </h1>
          <p
            v-if="alliance.branding?.tagline"
            class="mt-1.5 text-lg text-muted text-pretty"
          >
            “{{ alliance.branding.tagline }}”
          </p>
        </div>

        <ul class="flex flex-wrap items-center gap-2 text-sm">
          <li :class="chipClass">
            <UIcon
              name="solar:users-group-rounded-bold-duotone"
              class="size-4 text-muted"
            />
            <span class="cap-center">{{ memberCount }}</span>
          </li>
          <li v-if="alliance.founded" :class="chipClass">
            <UIcon
              name="solar:calendar-bold-duotone"
              class="size-4 text-muted"
            />
            <span class="cap-center"
              >{{ alliance.defunct ? 'Founded' : 'Since' }}
              {{ alliance.founded }}</span
            >
          </li>
          <li v-if="alliance.defunct" :class="chipClass">
            <UIcon
              name="solar:forbidden-circle-bold-duotone"
              class="size-4 text-muted"
            />
            <span class="cap-center">{{ disbandedLabel(alliance) }}</span>
          </li>
          <li v-if="color" :class="chipClass">
            <span
              class="size-4 rounded-full ring-1 ring-black/10 ring-inset dark:ring-white/25"
              :style="{ backgroundColor: color }"
            />
            <span class="cap-center font-mono">{{ color.toUpperCase() }}</span>
          </li>
        </ul>

        <ULink
          v-if="alliance.website"
          :to="alliance.website"
          target="_blank"
          raw
          class="inline-flex w-fit max-w-full items-center gap-1.5 text-sm font-semibold text-highlighted link-underline"
        >
          <UIcon name="solar:global-bold-duotone" class="size-4 shrink-0" />
          <span class="cap-center truncate">{{
            cleanUrl(alliance.website)
          }}</span>
        </ULink>
      </div>
    </header>

    <!-- Every SVG the alliance ships, with where to get it -->
    <UPageSection
      title="Files"
      description="Download a file as SVG or PNG, copy its code, or link it straight from the npm package through jsDelivr. Monochrome files use currentColor, so they take the color of the text around them; pick a color to get them in another."
      class="mt-16"
      :ui="filesUi"
    >
      <template #links>
        <DownloadAllButton :entry="alliance" source="alliances" />
      </template>

      <MarkFileRows :entry="alliance" source="alliances" />

      <MarkCredit :credits="alliance.attribution" />
    </UPageSection>

    <!-- The same marks and data in code: package, CDN and API -->
    <UPageSection
      title="In your project"
      :description="`Use ${alliance.name}’s ${mark ? 'marks and data' : 'data'} in your own code. None of it needs a key or an account.`"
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
      <AllianceUsage :alliance="alliance" />
    </UPageSection>

    <!-- Where its members fly from: their hubs on a map -->
    <UPageSection
      v-if="mappedMembers.length"
      title="Hubs"
      :description="hubsDescription"
      :ui="sectionUi"
    >
      <HubMap
        :airlines="mappedMembers"
        :label="`Map of the hubs of ${alliance.name}’s members`"
      />
    </UPageSection>

    <!-- The airlines in it, the ones that ceased while members, and the
         ones that left, one part each when it has them -->
    <UPageSection
      title="Members"
      :description="membersDescription"
      :ui="sectionUi"
    >
      <div class="flex flex-col gap-12">
        <!-- Its members as the airlines page prints them, boarding passes
             with the logo large enough to read, four a row from xl as
             there, each linking its airline -->
        <UPageGrid v-if="members.length" as="ul" class="gap-y-6 xl:grid-cols-4">
          <AirlineGridCard
            v-for="airline in members"
            :key="airline.slug"
            :airline="airline"
            :to="`/airlines/${airline.slug}`"
            heading="h3"
          />
        </UPageGrid>
        <p v-else class="text-muted">
          No airline in the collection is a member of {{ alliance.name }}.
        </p>

        <section v-if="ceasedMembers.length">
          <h3 class="text-lg font-bold text-highlighted">Ceased members</h3>
          <p class="mt-1 mb-5 text-muted">
            Airlines that were members of {{ alliance.name }} when they ceased
            operations.
          </p>
          <UTable
            :data="ceasedMembers"
            :columns="ceasedColumns"
            class="rounded-lg border border-default"
          >
            <template #name-cell="{ row }">
              <div class="flex items-center gap-3">
                <div class="grid size-9 shrink-0 place-items-center">
                  <ThemedMark
                    v-if="hasAsset(row.original, 'icon')"
                    :airline="row.original"
                    loading="lazy"
                    class="size-8 object-contain"
                  />
                </div>
                <ULink
                  :to="`/airlines/${row.original.slug}`"
                  :class="linkClass"
                >
                  {{ row.original.name }}
                </ULink>
              </div>
            </template>
          </UTable>
        </section>

        <section v-if="formerMembers.length">
          <h3 class="text-lg font-bold text-highlighted">Former members</h3>
          <p class="mt-1 mb-5 text-muted">
            Airlines that left {{ alliance.name }}, with the years each joined
            and left.
          </p>
          <UTable
            :data="formerMembers"
            :columns="formerColumns"
            class="rounded-lg border border-default"
          >
            <template #name-cell="{ row }">
              <div class="flex items-center gap-3">
                <div class="grid size-9 shrink-0 place-items-center">
                  <ThemedMark
                    v-if="hasAsset(row.original, 'icon')"
                    :airline="row.original"
                    loading="lazy"
                    class="size-8 object-contain"
                  />
                </div>
                <ULink
                  :to="`/airlines/${row.original.slug}`"
                  :class="linkClass"
                >
                  {{ row.original.name }}
                </ULink>
              </div>
            </template>
          </UTable>
        </section>
      </div>
    </UPageSection>
  </div>
</template>

<script setup>
import { HUBS } from '~/data/hubs'

const route = useRoute()
const { airlines } = useAirlines()

const alliance = allianceBySlug(route.params.slug)

if (!alliance) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Alliance not found',
    fatal: true,
  })
}

const members = membersOf(alliance, airlines)
// Each row the airline itself, for its icon and codes, with the years
const ceasedMembers = membersOf(alliance, airlines, { defunct: true }).map(
  (airline) => ({ ...airline, ceased: airline.ceased ?? '—' }),
)
const formerMembers = formerMembersOf(alliance, airlines).map(
  ({ airline, since, until }) => ({ ...airline, since: since ?? '—', until }),
)

// The members with a hub the map can place
const mappedMembers = members.filter((airline) =>
  airline.hubs?.some((code) => HUBS[code]),
)
const hubCount = new Set(
  mappedMembers.flatMap((airline) => airline.hubs.filter((code) => HUBS[code])),
).size
const hubsDescription = `The ${hubCount} hubs of ${alliance.name}’s members in the collection. Point at a hub to see whose it is.`

// The airline with its icon and codes, then its years
const airlineColumns = [
  { accessorKey: 'name', header: 'Airline' },
  { accessorKey: 'iata', header: 'IATA' },
  { accessorKey: 'icao', header: 'ICAO' },
]
const ceasedColumns = [
  ...airlineColumns,
  { accessorKey: 'ceased', header: 'Ceased' },
]
const formerColumns = [
  ...airlineColumns,
  { accessorKey: 'since', header: 'Joined' },
  { accessorKey: 'until', header: 'Left' },
]

// The same count as on the alliance's card, never its own member count
const memberCount = collectionCount(alliance, airlines)

const membersDescription = alliance.defunct
  ? `The airlines in the collection that flew in ${alliance.name}. Affiliates flying under a member’s membership aren’t listed.`
  : `The airlines in the collection that fly in ${alliance.name}, and those that ceased or left. Affiliates flying under a member’s membership aren’t listed.`

const color = alliance.branding?.primary_color

// The mark's tile, in one faint tint of the alliance's color as an
// airline's logo is
const tint = brandTint(alliance)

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

const chipClass =
  'flex items-center gap-1.5 rounded-full bg-accented/70 py-1 ps-2 pe-3 font-semibold text-highlighted dark:bg-elevated'
const linkClass = 'font-semibold text-highlighted link-underline'

// The CDN only serves files, so it is left out until there is a mark
const usageFeatures = [
  {
    title: 'npm package',
    description:
      'The alliance’s data and marks, typed, for Node and the browser. Look it up by name or slug and get file paths to bundle.',
    icon: 'simple-icons:npm',
  },
  allianceMark(alliance) && {
    title: 'React, Vue and Svelte',
    description: packagesFeature('finds the alliance by name'),
    icon: PACKAGES_ICON,
  },
  allianceMark(alliance) && {
    title: 'CDN',
    description:
      'Link a file straight from the package on jsDelivr or unpkg, with nothing to install. Pin a release line to keep it stable.',
    icon: 'simple-icons:jsdelivr',
  },
  {
    title: 'API',
    description:
      'Fetch the data as JSON, or a mark as SVG or PNG, with monochrome marks in the color you pick.',
    icon: 'simple-icons:json',
  },
].filter(Boolean)

const breadcrumb = [
  {
    label: 'Alliances',
    to: '/alliances',
    icon: 'solar:users-group-rounded-linear',
  },
  { label: alliance.name },
]

const description = [
  `Icon and brand colors of ${alliance.name} as SVG,`,
  `and the airlines in the collection that fly or flew in it.`,
].join(' ')

useSeoMeta({
  title: alliance.name,
  description,
  ogTitle: `${alliance.name} icon`,
  ogDescription: description,
  twitterTitle: `${alliance.name} icon`,
  twitterDescription: description,
})

// The airline card, with the alliance's mark in place of a logo and no
// codes; the site's own card until the collection has a mark
const mark = allianceMark(alliance)
if (mark) {
  defineOgImage('Airline', {
    name: alliance.name,
    codes: [],
    country: 'Airline alliance',
    logo: allianceAssetUrl(alliance, mark),
    color: brandColor(alliance),
  })
} else {
  defineOgImage('Site', { title: alliance.name, description })
}
</script>
