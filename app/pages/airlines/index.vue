<template>
  <div class="pt-8 pb-16 sm:pt-12">
    <UPageHeader :title="meta.title" :description="meta.description" />

    <!-- Filters stay in reach while the list scrolls; on phones the bar
         would cover a third of the screen, so it scrolls away there -->
    <div
      class="z-10 sm:sticky sm:top-(--ui-header-height) -mx-4 mt-8 bg-default/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8"
    >
      <!-- In even columns: the search on its own row and the three menus
           side by side (all four in one row from lg), and on the row under
           them the two switches, each in a column as the menus above -->
      <div
        class="grid grid-cols-2 items-center gap-3 sm:grid-cols-3 lg:grid-cols-4"
      >
        <UInput
          v-model="search"
          placeholder="Name, code or callsign"
          icon="solar:magnifier-linear"
          aria-label="Search airlines"
          class="col-span-2 w-full sm:col-span-3 lg:col-span-1"
          :ui="{ base: 'bg-surface' }"
        />

        <USelect
          v-model="selectedAlliances"
          multiple
          placeholder="Any alliance"
          aria-label="Alliance"
          :items="allianceOptions"
          class="w-full"
          :ui="{ base: 'bg-surface' }"
        />

        <USelectMenu
          v-model="selectedCountries"
          multiple
          value-key="value"
          placeholder="Any country"
          aria-label="Country"
          :items="countryOptions"
          :filter-fields="['label', 'value']"
          :search-input="{ placeholder: 'Country or code' }"
          class="w-full"
          :ui="{ base: 'bg-surface' }"
        >
          <template #item-leading="{ item }">
            <CountryFlag :iso="item.value" />
          </template>
        </USelectMenu>

        <USelect
          v-model="selectedType"
          aria-label="Type"
          :items="typeOptions"
          class="col-span-2 w-full sm:col-span-1"
          :ui="{ base: 'bg-surface' }"
        />

        <USwitch v-model="flagCarrierOnly" label="Flag carriers only" />
        <USwitch v-model="withTailOnly" label="With a tail" />
      </div>

      <!-- A–Z by the name's first letter, spelled as over the radio: the
           letter picked reads in full (Bravo) from sm, the rest show their
           word on hover. The digits some airline's name starts with come
           first (9 Air under Niner). A letter no airline in the other
           filters files under is off. On phones they sit in two rows, the
           word in the count below -->
      <div
        role="group"
        aria-label="First letter"
        class="mt-3 grid grid-cols-[repeat(var(--columns),minmax(0,1fr))] gap-0.5 sm:flex sm:flex-wrap sm:gap-1"
        :style="{ '--columns': Math.ceil(initials.length / 2) }"
      >
        <UTooltip
          v-for="{ letter, word } in initials"
          :key="word"
          :text="word"
          :disabled="selectedLetter === letter"
        >
          <UButton
            :aria-label="word"
            :aria-pressed="selectedLetter === letter"
            :disabled="!availableLetters.has(letter)"
            :variant="selectedLetter === letter ? 'solid' : 'ghost'"
            :color="selectedLetter === letter ? 'primary' : 'neutral'"
            size="sm"
            class="justify-center px-0 font-semibold sm:min-w-8 sm:px-2"
            @click="toggleLetter(letter)"
          >
            <span class="cap-center sm:hidden">{{ letter }}</span>
            <span class="cap-center hidden sm:inline">
              {{ selectedLetter === letter ? word : letter }}
            </span>
          </UButton>
        </UTooltip>
      </div>
    </div>

    <div
      class="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-sm text-muted"
    >
      <div class="flex items-center gap-3" role="status">
        <span>
          <template v-if="filtered.length === total">
            All {{ total }} airlines
          </template>
          <template v-else>
            {{ filtered.length }} of {{ total }} airlines
          </template>
          <template v-if="selectedLetter">
            under {{ wordOf(selectedLetter) }}
          </template>
        </span>
        <UButton
          v-if="hasFilters"
          label="Clear filters"
          variant="link"
          size="sm"
          class="p-0"
          :ui="{ label: 'block' }"
          @click="resetFilters"
        />
      </div>

      <!-- What the next release brings, on the changelog's ticket -->
      <NextReleaseLink v-if="nextAirlines.length" :airlines="nextAirlines" />
    </div>

    <!-- Four passes a row from xl, over the grid's three -->
    <UPageGrid
      v-if="filtered.length"
      as="ul"
      class="mt-4 gap-y-6 xl:grid-cols-4"
    >
      <AirlineGridCard
        v-for="airline in filtered"
        :key="airline.slug"
        :airline="airline"
        @open="open"
      />
    </UPageGrid>

    <div
      v-else-if="!nextMatches.length"
      class="mt-10 max-w-md rounded-xl bg-surface p-8"
    >
      <h2 class="text-lg font-bold text-highlighted">No airlines match</h2>
      <p class="mt-2 text-toned">
        Try a shorter name or a two-letter IATA code, or clear the filters to
        see the whole collection.
      </p>
      <UButton
        label="Clear filters"
        variant="outline"
        class="mt-4"
        :ui="{ label: 'block' }"
        @click="resetFilters"
      />
    </div>

    <!-- Searched for but not released yet: apart from the collection, with
         no files or links until then -->
    <section v-if="nextMatches.length" class="mt-10">
      <h2 class="text-lg font-bold text-highlighted">
        Available in the next release
      </h2>
      <p class="mt-1 mb-4 text-sm text-muted">
        In the collection, but not in a release of the package yet.
      </p>
      <NextAirlineList :airlines="nextMatches" class="max-w-3xl" />
    </section>

    <USlideover
      v-model:open="detailOpen"
      :title="active?.name ?? 'Airline'"
      :ui="{
        content: 'max-w-lg divide-none',
        // The close button floats on the cover's corner instead of taking
        // a row of its own above it
        header: 'absolute inset-x-0 top-0 z-10 min-h-0 p-0',
        title: 'sr-only',
        close:
          'top-6 end-6 rounded-full bg-default/80 ring ring-default backdrop-blur sm:top-8 sm:end-8',
      }"
    >
      <template #body>
        <AirlineSpotlight v-if="active" :airline="active" />
      </template>

      <!-- The airline's page lists every file to download -->
      <template v-if="active" #footer>
        <UButton
          :to="`/airlines/${active.slug}`"
          label="Files &amp; details"
          trailing-icon="solar:arrow-right-linear"
          size="lg"
          block
          color="primary"
          variant="solid"
          :ui="{ label: 'block' }"
        />
      </template>
    </USlideover>
  </div>
</template>

<script setup>
import flagIcons from 'flag-icons/country.json'

const meta = {
  title: 'Airlines',
  description:
    'Search the collection by name or code, filter by alliance, country or type, and open any airline for its logo, colors and details.',
}

useSeoMeta({
  title: meta.title,
  description: meta.description,
  ogTitle: meta.title,
  ogDescription: meta.description,
})

defineOgImage('Site', { title: meta.title, description: meta.description })

const { airlines, stats } = useAirlines()
const total = stats.total

const route = useRoute()
const router = useRouter()

// The prerendered page has no query string, so read ?q once it is live
// rather than during setup, keeping the server and client lists the same
const search = ref('')
const selectedAlliances = ref([])
const selectedCountries = ref([])
const selectedType = ref('all')
const flagCarrierOnly = ref(false)
const withTailOnly = ref(false)
const selectedLetter = ref(null)
// The letters to pick from, after the digits an airline's name starts with
const used = new Set(airlines.map((a) => initialOf(a.name)))
const initials = [
  ...NATO_DIGITS.map((word, digit) => ({ letter: String(digit), word })).filter(
    ({ letter }) => used.has(letter),
  ),
  ...NATO_ALPHABET.map((word) => ({ letter: word.charAt(0), word })),
]
const wordOf = (letter) => initials.find((i) => i.letter === letter)?.word

// The filters in the URL: ?q=, ?alliance= (alliance slugs, `none` for no
// alliance), ?country= (ISO codes), ?cargo=true|false and ?business_model= as
// in the API, ?flag=true, ?tail=true, ?letter= (one letter A–Z, or a digit); lists comma-separated. A value it doesn't know is
// dropped.
const NO_ALLIANCE = '__none__'
const isBusinessModel = (value) =>
  BUSINESS_MODELS.some((item) => item.value === value)
const queryList = (value) =>
  typeof value === 'string' ? value.split(',').filter(Boolean) : []

onMounted(() => {
  const query = route.query
  if (typeof query.q === 'string') search.value = query.q

  selectedAlliances.value = queryList(query.alliance)
    .map((slug) =>
      slug === 'none'
        ? NO_ALLIANCE
        : alliances.find((a) => a.slug === slug)?.name,
    )
    .filter(Boolean)
  selectedCountries.value = queryList(query.country)
    .map((code) => code.toUpperCase())
    .filter((code) => countryOptions.some((c) => c.value === code))
  if (query.cargo === 'true') selectedType.value = 'cargo'
  if (query.cargo === 'false') selectedType.value = 'passenger'
  if (isBusinessModel(query.business_model)) {
    selectedType.value = query.business_model
  }
  flagCarrierOnly.value = query.flag === 'true'
  withTailOnly.value = query.tail === 'true'
  const letter = typeof query.letter === 'string' && query.letter.toUpperCase()
  if (wordOf(letter)) selectedLetter.value = letter
})

// Keep the filters in the URL so a result list can be shared and the back
// button returns to it. The whole query is built from the filters at once,
// since two replaces in a row would each start from the route before the
// other. force, since hydrating a prerendered page leaves the route holding the
// query while the address bar has dropped it, and the router would skip the
// replace as a duplicate.
const joined = (list) => (list.length ? list.join(',') : undefined)

const urlQuery = computed(() => ({
  q: search.value.trim() || undefined,
  alliance: joined(
    selectedAlliances.value.map((name) =>
      name === NO_ALLIANCE ? 'none' : allianceByName(name)?.slug,
    ),
  ),
  country: joined(selectedCountries.value),
  cargo: ['passenger', 'cargo'].includes(selectedType.value)
    ? String(selectedType.value === 'cargo')
    : undefined,
  business_model: isBusinessModel(selectedType.value)
    ? selectedType.value
    : undefined,
  flag: flagCarrierOnly.value ? 'true' : undefined,
  tail: withTailOnly.value ? 'true' : undefined,
  letter: selectedLetter.value?.toLowerCase(),
  // The list has no pages any more; drop ?page from links made before
  page: undefined,
}))

watch(urlQuery, (query) => {
  router.replace({ query: { ...route.query, ...query }, force: true })
})

// Every alliance in the catalog, active ones first. An active alliance
// finds its members (those that ceased while in it included); a disbanded
// one, every airline that flew in it, since none is a member any more.
const { alliances } = useAlliances()
const toOption = (a) => ({ value: a.name, label: a.name })
const allianceOptions = [
  alliances.filter((a) => !a.defunct).map(toOption),
  [
    { type: 'label', label: 'Disbanded' },
    ...alliances.filter((a) => a.defunct).map(toOption),
  ],
  [{ value: NO_ALLIANCE, label: 'No alliance' }],
]

function inAlliances(airline, names) {
  if (names.includes(airline.alliance ?? NO_ALLIANCE)) return true

  return (airline.alliance_history ?? []).some(
    (item) =>
      names.includes(item.alliance) && allianceByName(item.alliance)?.defunct,
  )
}

// Every country flag-icons has a flag for, whether or not the collection
// has an airline from it yet, by English name. The menu's search matches the
// name or the ISO code, an exact code first (US before Australia)
const collator = new Intl.Collator('en')
const countryOptions = flagIcons
  .filter((country) => country.iso)
  .map((country) => {
    const value = country.code.toUpperCase()

    return { value, label: countryName(value) }
  })
  .sort((a, b) => collator.compare(a.label, b.label))

// Passenger airlines, or those that fly only freight and the cargo brands
// of passenger airlines (`cargo`), or the passenger airlines of one
// business model (those without one yet are only under Passenger)
const typeOptions = [
  [
    { value: 'all', label: 'Any type' },
    { value: 'passenger', label: 'Passenger' },
    { value: 'cargo', label: 'Cargo' },
  ],
  [{ type: 'label', label: 'Business model' }, ...BUSINESS_MODELS],
]

const hasFilters = computed(
  () =>
    !!search.value.trim() ||
    selectedAlliances.value.length > 0 ||
    selectedCountries.value.length > 0 ||
    selectedType.value !== 'all' ||
    flagCarrierOnly.value ||
    withTailOnly.value ||
    !!selectedLetter.value,
)

// Every filter but the letter, which decides which letters can be picked
function applyFilters(list) {
  if (search.value.trim()) list = searchAirlines(list, search.value)

  if (isBusinessModel(selectedType.value)) {
    list = list.filter((a) => a.business_model === selectedType.value)
  } else if (selectedType.value !== 'all') {
    const cargo = selectedType.value === 'cargo'
    list = list.filter((a) => !!a.cargo === cargo)
  }

  if (flagCarrierOnly.value) {
    list = list.filter((a) => a.flag_carrier)
  }

  // An airline flying another's marks shows that airline's tail too
  if (withTailOnly.value) {
    list = list.filter((a) => hasAsset(a, 'tail'))
  }

  if (selectedAlliances.value.length) {
    list = list.filter((a) => inAlliances(a, selectedAlliances.value))
  }

  if (selectedCountries.value.length) {
    // A subdivision such as GB-SCT counts as its country
    list = list.filter((a) =>
      selectedCountries.value.includes(a.country.slice(0, 2)),
    )
  }

  return list
}

const beforeLetter = computed(() => applyFilters(airlines))

const availableLetters = computed(
  () => new Set(beforeLetter.value.map((a) => initialOf(a.name))),
)

const underLetter = (list) =>
  selectedLetter.value
    ? list.filter((a) => initialOf(a.name) === selectedLetter.value)
    : list

const filtered = computed(() => underLetter(beforeLetter.value))

// The airlines waiting for the next release, and those a search finds
const nextAirlines = useNextRelease()
const nextMatches = computed(() =>
  search.value.trim() ? underLetter(applyFilters(nextAirlines.value)) : [],
)

function toggleLetter(letter) {
  selectedLetter.value = selectedLetter.value === letter ? null : letter
}

const active = ref(null)
const detailOpen = ref(false)

function open(airline) {
  active.value = airline
  detailOpen.value = true
}

function resetFilters() {
  search.value = ''
  selectedAlliances.value = []
  selectedCountries.value = []
  selectedType.value = 'all'
  flagCarrierOnly.value = false
  withTailOnly.value = false
  selectedLetter.value = null
}
</script>
