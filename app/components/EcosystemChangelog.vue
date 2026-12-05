<template>
  <!-- The changelog's Ecosystem tab, on the same timeline as the package's
       releases: every change around the package on its own, newest first,
       as an arrivals board lists flights. An app's launch says where it
       stands (landed, in review, in beta) in the color of its date's
       flaps; its later updates follow on their own dates. Apps released
       together, such as the React, Vue and Svelte packages, share one entry
       on a day they all change, each in a row of its own set as an entry's
       title. Apps not out yet come first, with blank flaps -->
  <UChangelogVersions :ui="{ indicator: 'overflow-visible z-10' }">
    <template #indicator>
      <FlightPathIndicator />
    </template>

    <UChangelogVersion
      v-for="{ id, date, head, state, change, members } in entries"
      :id="id"
      :key="id"
      :date="date ?? state?.label"
      :ui="{ root: 'scroll-mt-24', container: 'max-w-2xl' }"
    >
      <template #date>
        <FlapDate :date="date" :status="state?.label" :tone="state?.tone" />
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

      <template v-if="change && (change.text || change.title)" #description>
        <CodeText v-if="change.text" :text="change.text" />
        <span v-else class="font-semibold text-highlighted">
          {{ change.title }}
        </span>
      </template>

      <template v-if="members || change?.items?.length" #body>
        <!-- Apps released together: a row each, set as an entry's title and
             description, its status only where it differs from the
             others' -->
        <template v-if="members">
          <ul class="flex flex-col gap-6">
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
        </template>

        <!-- What an app did at launch, or a release from its own
             changelog: its changes, and the way to the rest -->
        <template v-else>
          <ul
            class="mt-3 flex list-disc flex-col gap-1.5 pl-5 text-muted marker:text-dimmed"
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
      </template>
    </UChangelogVersion>
  </UChangelogVersions>
</template>

<script setup>
const props = defineProps({
  // ecosystemChanges (app/data/ecosystem-changelog.ts), with the Raycast
  // extension's releases read in
  changes: { type: Array, required: true },
})

// Where an app stands, on its launch, in an arrivals board's words: landed
// once out, held up while its store reviews it or while in beta, and
// expected while still being built. Colored as boards color them: green for
// landed, amber for held up, indigo for a private app, out but built and
// added by each user rather than installed from a store, and the flaps' own
// lettering for one expected. An update carries none: the app has arrived
const TONES = {
  Landed: 'success',
  Beta: 'warning',
  'In review': 'warning',
  'Private app': 'secondary',
  Expected: '',
}

function stateOf(change) {
  if (!change.launch) return undefined
  const label =
    change.status && change.status !== 'In development'
      ? change.status
      : change.date
        ? 'Landed'
        : 'Expected'
  return { label, tone: TONES[label] }
}

// One entry per change, but changes of one group on the same day, which
// come one after another, share one: its status, on the date's flaps, is
// its apps' when they all have the same, and each app keeps its own
// otherwise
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
            head: change.app,
            state: stateOf(change),
            change,
          },
    )
  }

  for (const entry of entries) {
    if (!entry.members) continue
    const labels = new Set(entry.members.map((m) => m.state?.label))
    if (labels.size !== 1) continue
    entry.state = entry.members[0].state
    for (const member of entry.members) member.state = undefined
  }
  return entries
})
</script>
