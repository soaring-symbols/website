<template>
  <!-- The changelog's Ecosystem tab: every change around the package on
       its own, newest first, on the same timeline as the package's
       releases, each printed as a ticket. An app's launch is its arrival,
       which says where it stands (landed, in review, in beta) on its
       printed line; its later updates follow on their own dates. Apps
       released together, such as the React, Vue and Svelte packages, share
       one ticket on a day more than one changes: their icon, names and
       what they have in common on top, and each one's changes on the stub.
       Apps not out yet come first, with blank flaps -->
  <UChangelogVersions>
    <template #indicator>
      <FlightPathIndicator />
    </template>

    <UChangelogVersion
      v-for="{ id, date, state, change, head, text, stub, line } in entries"
      :id="id"
      :key="id"
      :date="date ?? state?.label"
    >
      <!-- An arrival lands a plane beside its date -->
      <template #date>
        <GateDate :date="date" :arrival="line.arrival" />
      </template>

      <!-- The ticket's printed line: the terminal it comes in at (its
           ecosystem group) and, on an arrival, where it stands -->
      <template v-if="line.parts.length" #badge>
        <TicketLine :parts="line.parts" />
      </template>

      <template v-if="head" #title>
        <ULink
          :to="head.to"
          class="inline-flex items-center gap-2 text-highlighted hover:text-primary"
        >
          <UIcon :name="head.icon" class="size-5 shrink-0" />
          <span class="cap-center">{{ head.name }}</span>
        </ULink>
      </template>

      <template v-if="text" #description>
        <CodeText :text="text" />
      </template>

      <!-- The stub: bullet lists, under a heading when there are several
           (each app's of a shared ticket) or the release has a name -->
      <template v-if="stub.length || change?.source" #body>
        <div class="flex flex-col gap-5">
          <section v-for="(section, i) in stub" :key="i">
            <div
              v-if="section.title"
              class="mb-1.5 flex flex-wrap items-center gap-x-3 gap-y-1"
            >
              <span class="cap-center font-semibold text-highlighted">
                {{ section.title }}
              </span>
              <UBadge
                v-if="section.state"
                :label="section.state.label"
                :color="section.state.tone || 'neutral'"
                variant="subtle"
                size="sm"
              />
            </div>
            <ul
              class="flex list-disc flex-col gap-1.5 pl-5 text-muted marker:text-dimmed"
            >
              <li v-for="(item, j) in section.items" :key="j">
                <CodeText :text="item" />
              </li>
            </ul>
          </section>
          <ULink
            v-if="change?.source"
            :to="change.source"
            target="_blank"
            class="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-highlighted"
          >
            <UIcon name="simple-icons:github" class="size-4" />
            <span class="cap-center">The full changelog on GitHub</span>
          </ULink>
        </div>
      </template>
    </UChangelogVersion>
  </UChangelogVersions>
</template>

<script setup>
const props = defineProps({
  // ecosystemChanges (app/data/ecosystem-changelog.ts), from the files in
  // content/changelog, with the Raycast extension's releases read in
  changes: { type: Array, required: true },
})

// A launch's status is lit on its ticket as boards light theirs: green for
// landed, amber for held up, indigo for a private app, out but built and
// added by each user rather than installed from a store, and unlit for one
// expected. An update carries none: the app has arrived
const TONES = {
  Landed: { tone: 'success', text: 'text-success' },
  Beta: { tone: 'warning', text: 'text-warning' },
  'In review': { tone: 'warning', text: 'text-warning' },
  'Private app': { tone: 'secondary', text: 'text-secondary' },
  Expected: { tone: '', text: '' },
}

function stateOf(change) {
  return change.status
    ? { label: change.status, ...TONES[change.status] }
    : undefined
}

// The terminal it comes in at (its ecosystem group, which the line sets in
// capitals) and, on an arrival, its status. Whether it is an arrival goes
// on its date (GateDate); an update isn't marked: it is what most entries
// are, and its title says what changed
function printedLine({ change, state }) {
  const { terminal } = change.app
  return {
    arrival: change.launch,
    parts: [
      terminal && { label: `Terminal ${terminal}` },
      state && { label: state.label, class: state.text },
    ].filter(Boolean),
  }
}

// The stub's bullet lists. A change's items, under the name of the release
// that has one (the Raycast extension's). On a group's ticket, its own items
// first, then each app's, or its text as one: a list of their own under the
// app's name when any app has more than one or a status of its own,
// otherwise one list together, each app's line naming it
function stubOf(change, members) {
  const items = change.items ?? []
  const own = items.length ? [{ title: change.title, items }] : []
  const rows = members.map(({ change, state }) => ({
    title: change.title,
    state,
    items: change.items?.length ? change.items : [change.text],
  }))
  if (!rows.length) return own
  return rows.every((row) => row.items.length <= 1 && !row.state)
    ? [...own, { items: rows.flatMap((row) => row.items) }]
    : [...own, ...rows]
}

// One entry per change. A group's status, on the ticket's printed line, is
// its apps' when they all have the same, and each app keeps its own
// otherwise
const entries = computed(() =>
  props.changes.map((change) => {
    let members = (change.members ?? []).map((member) => ({
      change: member,
      state: stateOf(member),
    }))
    let state = stateOf(change)
    if (members.length) {
      const labels = new Set(members.map((member) => member.state?.label))
      state = labels.size === 1 ? members[0].state : undefined
      if (labels.size === 1) {
        members = members.map(({ change }) => ({ change }))
      }
    }
    return {
      id: change.id,
      date: change.date,
      state,
      change,
      head: change.app,
      text: change.text,
      line: printedLine({ change, state }),
      stub: stubOf(change, members),
    }
  }),
)
</script>
