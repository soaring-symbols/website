<template>
  <!-- The changelog's Ecosystem tab: every change around the package on
       its own, newest first, on the same timeline as the package's
       releases, each printed as a ticket. An app's launch is its arrival,
       which says where it stands (landed, in review, in beta) on its
       printed line; its later updates follow on their own dates. Apps
       released together, such as the React, Vue and Svelte packages, share
       one ticket on a day they all change, each in a row of its own set as
       an entry's title. Apps not out yet come first, with blank flaps -->
  <UChangelogVersions>
    <template #indicator>
      <FlightPathIndicator />
    </template>

    <UChangelogVersion
      v-for="{ id, date, state, change, members, line } in entries"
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

      <template v-if="change" #title>
        <ULink
          :to="change.app.to"
          class="inline-flex items-center gap-2 text-highlighted hover:text-primary"
        >
          <UIcon :name="change.app.icon" class="size-5 shrink-0" />
          <span class="cap-center">{{ change.app.name }}</span>
        </ULink>
      </template>

      <template v-if="change && (change.text || change.title)" #description>
        <CodeText v-if="change.text" :text="change.text" />
        <span v-else class="font-semibold text-highlighted">
          {{ change.title }}
        </span>
      </template>

      <template v-if="members || change?.items?.length" #body>
        <div>
          <!-- Apps released together: a row each, set as an entry's title and
             description, its status only where it differs from the
             others' -->
          <ul v-if="members" class="flex flex-col gap-6">
            <li v-for="member in members" :key="member.change.id">
              <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
                <ULink
                  :to="member.change.app.to"
                  class="inline-flex items-center gap-2 text-xl font-semibold text-highlighted hover:text-primary"
                >
                  <UIcon
                    :name="member.change.app.icon"
                    class="size-5 shrink-0"
                  />
                  <span class="cap-center">{{ member.change.app.name }}</span>
                </ULink>
                <UBadge
                  v-if="member.state"
                  :label="member.state.label"
                  :color="member.state.tone || 'neutral'"
                  variant="subtle"
                  size="sm"
                />
              </div>
              <p v-if="member.change.text" class="mt-1 text-pretty text-muted">
                <CodeText :text="member.change.text" />
              </p>
            </li>
          </ul>

          <!-- What an app did at launch, or a release from its own
             changelog: its changes, and the way to the rest -->
          <template v-else>
            <ul
              class="flex list-disc flex-col gap-1.5 pl-5 text-muted marker:text-dimmed"
            >
              <li v-for="(item, i) in change.items" :key="i">
                <CodeText :text="item" />
              </li>
            </ul>
            <ULink
              v-if="change.source"
              :to="change.source"
              target="_blank"
              class="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-highlighted"
            >
              <UIcon name="simple-icons:github" class="size-4" />
              <span class="cap-center">The full changelog on GitHub</span>
            </ULink>
          </template>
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

  for (const entry of entries) {
    if (entry.members) {
      const labels = new Set(entry.members.map((m) => m.state?.label))
      if (labels.size === 1) {
        entry.state = entry.members[0].state
        for (const member of entry.members) member.state = undefined
      }
    }
    entry.line = printedLine(entry)
  }
  return entries
})
</script>
