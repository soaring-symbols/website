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
import { changelogGroups } from '~/data/ecosystem-changelog'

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
function printedLine(entry) {
  const changes = entry.members?.map((m) => m.change) ?? [entry.change]
  const launch = changes.every((change) => change.launch)
  const terminal = changes[0].app.terminal
  return {
    arrival: launch,
    parts: [
      terminal && { label: `Terminal ${terminal}` },
      entry.state && { label: entry.state.label, class: entry.state.text },
    ].filter(Boolean),
  }
}

// The stub's bullet lists. A change's items, under the name of the release
// that has one (the Raycast extension's). On a shared ticket, each app's
// items, or its text as one: a list of their own under the app's package
// name when any app has more than one or a status of its own, otherwise
// one list together, each app's line naming it
function stubOf(entry) {
  if (!entry.members) {
    const items = entry.change?.items ?? []
    return items.length ? [{ title: entry.change.title, items }] : []
  }
  const group = changelogGroups[entry.group]
  const rows = entry.members.map(({ change, state }) => ({
    title: group?.scope ? `${group.scope}${change.app.id}` : change.app.name,
    state,
    items: change.items?.length ? change.items : [change.text].filter(Boolean),
  }))
  return rows.every((row) => row.items.length <= 1 && !row.state)
    ? [{ items: rows.flatMap((row) => row.items) }]
    : rows
}

// One entry per change, but changes of one group on the same day, which
// come one after another, share one: its status, on the ticket's printed
// line, is its apps' when they all have the same, and each app keeps its
// own otherwise
const entries = computed(() => {
  const entries = []
  for (const change of props.changes) {
    const last = entries.at(-1)
    if (
      change.group &&
      last?.members &&
      last.group === change.group &&
      last.date === change.date
    ) {
      last.members.push({ change, state: stateOf(change) })
      continue
    }
    entries.push(
      change.group
        ? {
            id: `${change.group}-${change.date}`,
            date: change.date,
            group: change.group,
            members: [{ change, state: stateOf(change) }],
          }
        : {
            id: change.id,
            date: change.date,
            state: stateOf(change),
            change,
          },
    )
  }

  for (const [index, entry] of entries.entries()) {
    // A group's change alone that day is a ticket of its own
    if (entry.members?.length === 1) {
      const [{ change, state }] = entry.members
      entries[index] = { id: change.id, date: entry.date, state, change }
    }
  }

  for (const entry of entries) {
    const group = entry.members && changelogGroups[entry.group]
    entry.head = group
      ? group
      : entry.change && {
          name: entry.change.app.name,
          icon: entry.change.app.icon,
          to: entry.change.app.to,
        }
    // A group's own sentence, from its file in content/changelog
    entry.text = entry.members
      ? entry.members[0].change.groupText
      : entry.change?.text
    if (entry.members) {
      const labels = new Set(entry.members.map((m) => m.state?.label))
      if (labels.size === 1) {
        entry.state = entry.members[0].state
        for (const member of entry.members) member.state = undefined
      }
    }
    entry.line = printedLine(entry)
    entry.stub = stubOf(entry)
  }
  return entries
})
</script>
