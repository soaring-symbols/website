<template>
  <!-- The top of an airline's page: who it is, its codes and relations, and
       its brand colors, with its hubs on a globe. One layout for every
       airline; only the data, the marks and the colors change. On a wide
       screen the globe takes a third; narrower, or for an airline without
       a hub to show, it is left out. -->
  <article class="grid gap-10 xl:grid-cols-3">
    <div
      class="flex min-w-0 flex-col gap-8"
      :class="mappedHubs.length ? 'xl:col-span-2' : 'xl:col-span-3'"
    >
      <!-- Identity: the logo, then the name with its tagline and a line of
           where it is from, its alliance and its years -->
      <header
        class="grid items-center gap-6 sm:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] lg:gap-10"
      >
        <!-- In dark mode, the logo for dark backgrounds on a dark tile when
             the package has one, else the color logo on the light tile -->
        <div
          class="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl bg-tile p-3"
          :class="darkTile(airline, 'logo')"
          :style="{ backgroundImage: logoTint }"
        >
          <!-- Named, though the h1 beside it says the same: image search
               reads the alt to tie the airline's main logo to its name -->
          <ThemedMark
            :airline="airline"
            type="logo"
            :alt="`${airline.name} logo`"
            loading="eager"
            class="size-full object-contain"
          />
        </div>

        <div class="flex min-w-0 flex-col gap-4">
          <div>
            <h1
              class="text-3xl font-extrabold tracking-tight text-highlighted text-balance sm:text-4xl"
            >
              {{ airline.name }}
            </h1>
            <!-- The other names it goes by, such as SWISS -->
            <p v-if="aliases.length" class="mt-1 text-muted text-pretty">
              Also known as
              <span class="font-semibold text-highlighted">{{
                aliases.join(', ')
              }}</span>
            </p>
            <p
              v-if="airline.branding?.tagline"
              class="mt-1.5 text-lg text-muted text-pretty"
            >
              “{{ airline.branding.tagline }}”
            </p>
          </div>

          <ul class="flex flex-wrap items-center gap-2 text-sm">
            <li :class="chipClass">
              <CountryFlag :iso="airline.country" />
              <span class="cap-center">{{ countryName(airline.country) }}</span>
            </li>
            <!-- A flag carrier says so; a joint one (Scandinavian Airlines)
               names the countries it flies the flag of, with their flags -->
            <li v-if="airline.flag_carrier_countries" :class="chipClass">
              <CountryFlag
                v-for="code in airline.flag_carrier_countries"
                :key="code"
                :iso="code"
              />
              <span class="cap-center"
                >Flag carrier of
                {{ countryList(airline.flag_carrier_countries) }}</span
              >
            </li>
            <li v-else-if="airline.flag_carrier" :class="chipClass">
              <UIcon name="solar:flag-bold-duotone" class="size-4 text-muted" />
              <span class="cap-center">Flag carrier</span>
            </li>
            <!-- An airline that flies only freight, or a passenger
               airline's cargo brand -->
            <li v-if="airline.cargo" :class="chipClass">
              <UIcon name="solar:box-bold-duotone" class="size-4 text-muted" />
              <span class="cap-center">Cargo</span>
            </li>
            <!-- How it sells its flights: full-service, low-cost… -->
            <li v-if="airline.business_model" :class="chipClass">
              <UIcon
                name="solar:ticket-bold-duotone"
                class="size-4 text-muted"
              />
              <span class="cap-center">{{
                businessModelLabel(airline.business_model)
              }}</span>
            </li>
            <!-- Its alliance, with the alliance's icon, leads to the
               alliance's page -->
            <li v-if="alliance">
              <ULink
                :to="`/alliances/${alliance.slug}`"
                :class="[chipClass, 'transition-colors hover:bg-accented']"
              >
                <AllianceMark :alliance="alliance" class="size-4" />
                <span class="cap-center">{{ alliance.name }}</span>
              </ULink>
            </li>
            <!-- The year it started; a ceased airline's end year is in its
               badge, so this says "Founded" rather than "Since" -->
            <li v-if="airline.founded" :class="chipClass">
              <UIcon
                name="solar:calendar-bold-duotone"
                class="size-4 text-muted"
              />
              <span class="cap-center"
                >{{ airline.defunct ? 'Founded' : 'Since' }}
                {{ airline.founded }}</span
              >
            </li>
            <li v-if="airline.defunct" :class="chipClass">
              <UIcon
                name="solar:forbidden-circle-bold-duotone"
                class="size-4 text-muted"
              />
              <span class="cap-center">{{ ceasedLabel(airline) }}</span>
            </li>
          </ul>

          <!-- Its website, and its brand guidelines when the catalog links
               them: the source of its marks and colors -->
          <div
            v-if="airline.website || airline.branding?.guidelines"
            class="flex flex-wrap items-center gap-x-5 gap-y-2"
          >
            <ULink
              v-if="airline.website"
              :to="airline.website"
              target="_blank"
              raw
              :class="externalLinkClass"
            >
              <UIcon name="solar:global-bold-duotone" class="size-4 shrink-0" />
              <span class="cap-center truncate">{{
                cleanUrl(airline.website)
              }}</span>
            </ULink>
            <ULink
              v-if="airline.branding?.guidelines"
              :to="airline.branding.guidelines"
              target="_blank"
              raw
              :class="externalLinkClass"
            >
              <UIcon
                name="solar:book-bookmark-bold-duotone"
                class="size-4 shrink-0"
              />
              <span class="cap-center truncate">Brand guidelines</span>
            </ULink>
          </div>

          <!-- One way down to everything it was before: names and codes,
             alliances and logos, in the History section of the page. A
             link styled as a button: UButton's own click handling lets the
             router scroll back to the top after the smooth scroll -->
          <ULink
            v-if="historySummary"
            :to="historyLink"
            class="inline-flex w-fit max-w-full items-center gap-1.5 rounded-md bg-elevated px-2.5 py-1.5 text-sm font-medium text-default transition-colors hover:bg-accented/75 focus-visible:outline-2 focus-visible:outline-primary"
            @click="scrollToHistory"
          >
            <UIcon name="solar:history-bold-duotone" class="size-5 shrink-0" />
            <span class="cap-center truncate">
              History
              <span class="font-normal text-muted">· {{ historySummary }}</span>
            </span>
            <UIcon name="solar:arrow-down-linear" class="size-5 shrink-0" />
          </ULink>
        </div>
      </header>

      <!-- Codes first, a cell each; relations to other airlines take a wider
         cell, since some list a dozen names. No boxes: the icon tiles and
         the spacing set the cells apart. -->
      <dl class="grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-3">
        <div
          v-for="item in facts"
          :key="item.label"
          class="flex min-w-0 items-center gap-3"
          :class="span(item)"
        >
          <span
            class="grid size-11 shrink-0 place-items-center rounded-lg bg-surface text-muted"
          >
            <UIcon :name="item.icon" class="size-6" />
          </span>
          <div class="min-w-0">
            <dt class="text-xs text-muted">{{ item.label }}</dt>
            <dd class="mt-0.5 font-semibold text-highlighted">
              <template v-if="item.links">
                <template v-for="(link, i) in item.links" :key="link.label">
                  <ULink :to="link.to" :class="linkClass">
                    {{ link.label }}
                  </ULink>
                  <span v-if="i < item.links.length - 1" class="text-muted"
                    >,
                  </span>
                </template>
              </template>
              <template v-else>{{ item.value }}</template>
            </dd>
          </div>
        </div>
      </dl>

      <!-- The colors drawn in its logo and icon, each copied on click -->
      <section v-if="colors.length" aria-labelledby="brand-colors">
        <h2 id="brand-colors" class="mb-2.5 text-sm font-semibold text-muted">
          Brand colors
        </h2>
        <ul class="flex flex-wrap gap-2">
          <li v-for="color in shownColors" :key="color" class="flex">
            <UButton
              :label="color.toUpperCase()"
              trailing-icon="solar:copy-linear"
              variant="soft"
              size="sm"
              class="group gap-2 rounded-full bg-surface hover:bg-elevated py-1 ps-1 pe-2.5 font-mono font-semibold text-highlighted"
              :ui="{
                label: 'block',
                trailingIcon:
                  'size-3.5 text-dimmed transition-colors group-hover:text-highlighted',
              }"
              :aria-label="`Copy ${color.toUpperCase()}`"
              @click="copyColor(color)"
            >
              <template #leading>
                <span
                  class="size-5 rounded-full ring-1 ring-black/10 ring-inset dark:ring-white/25"
                  :style="{ backgroundColor: color }"
                />
              </template>
            </UButton>
          </li>
          <li v-if="colors.length > COLOR_LIMIT" class="flex items-center">
            <UButton
              :label="showAllColors ? 'Show less' : `${hiddenCount} more`"
              variant="link"
              size="xs"
              class="font-semibold text-highlighted link-underline hover:text-highlighted"
              :ui="{ label: 'block' }"
              :aria-expanded="showAllColors"
              @click="showAllColors = !showAllColors"
            />
          </li>
        </ul>
      </section>
    </div>

    <!-- Its hubs on the globe, with flights leaving and reaching them:
         only for an airline with a hub to show. Decoration; the hubs are
         listed with the facts. -->
    <HeroGlobe
      v-if="mappedHubs.length"
      :hubs="mappedHubs"
      :country="airline.country"
      class="hidden aspect-square w-full self-center xl:block"
    />
  </article>
</template>

<script setup>
import { HUBS } from '~/data/hubs'

const props = defineProps({
  airline: { type: Object, required: true },
})

const aliases = computed(() => aliasNames(props.airline))

// Its alliance's entry, for the chip's icon and link
const alliance = computed(() => allianceByName(props.airline.alliance))

// The hubs the globe can place
const mappedHubs = computed(() =>
  (props.airline.hubs ?? []).filter((code) => HUBS[code]),
)

// The logo's tile, in one faint tint of the airline's color: no gradient,
// which many brand guidelines don't allow behind their marks
const logoTint = computed(() => brandTint(props.airline))

const {
  historySummary,
  historyLink,
  scrollToHistory,
  related,
  colors,
  shownColors,
  hiddenCount,
  showAllColors,
  copyColor,
  COLOR_LIMIT,
} = useAirlineProfile(() => props.airline)

const chipClass =
  'flex items-center gap-1.5 rounded-full bg-accented/70 py-1 ps-2 pe-3 font-semibold text-highlighted dark:bg-elevated'
const linkClass = 'text-highlighted link-underline'
const externalLinkClass =
  'inline-flex w-fit max-w-full items-center gap-1.5 text-sm font-semibold text-highlighted link-underline'

const RELATION_ICONS = {
  'Part of': 'solar:buildings-bold-duotone',
  Subsidiaries: 'solar:buildings-2-bold-duotone',
  'Former subsidiaries': 'solar:buildings-2-bold-duotone',
  'Succeeded by': 'solar:arrow-right-bold-duotone',
  'Preceded by': 'solar:arrow-left-bold-duotone',
}

// Every cell of the grid: both codes always, a dash for one it lacks, then
// whatever else the airline has: callsign, hubs and relations. What it
// doesn't have is left out rather than shown empty; its history is a button
// in the card above.
const facts = computed(() => {
  const { airline } = props
  const hubs = airline.hubs ?? []

  return [
    {
      label: 'IATA code',
      value: airline.iata ?? '—',
      icon: 'solar:ticket-bold-duotone',
    },
    {
      label: 'ICAO code',
      value: airline.icao ?? '—',
      icon: 'solar:ticket-star-bold-duotone',
    },
    airline.callsign && {
      label: 'Callsign',
      value: airline.callsign,
      icon: 'solar:phone-calling-bold-duotone',
    },
    hubs.length && {
      label: hubs.length > 1 ? 'Hubs' : 'Hub',
      value: hubs.join(', '),
      icon: 'solar:map-point-bold-duotone',
      wide: hubs.length > 4,
    },
    ...related.value.map((row) => ({
      label: row.label,
      icon: RELATION_ICONS[row.label],
      wide: true,
      links: row.airlines.map((other) => ({
        label: other.name,
        to: `/airlines/${other.slug}`,
      })),
    })),
  ].filter(Boolean)
})

// A long list takes two columns, or the whole row past three airlines
function span(item) {
  if (!item.wide) return ''

  return item.links?.length > 3 ? 'col-span-2 md:col-span-3' : 'col-span-2'
}
</script>
