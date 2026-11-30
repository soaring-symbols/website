<template>
  <div class="pt-8 pb-16 sm:pt-12">
    <UPageHeader
      :title="meta.title"
      :description="meta.description"
      :links="[
        {
          label: 'Releases on GitHub',
          icon: 'simple-icons:github',
          to: RELEASES_URL,
          target: '_blank',
          color: 'neutral',
          variant: 'outline',
          ui: { label: 'block' },
        },
        {
          icon: 'solar:rss-linear',
          to: RELEASES_FEED_URL,
          target: '_blank',
          color: 'neutral',
          variant: 'outline',
          square: true,
          'aria-label': 'RSS feed',
          title: 'RSS feed',
        },
      ]"
    />

    <!-- The package's releases, or what changed around it: the two have
         their own schedules, so neither is filed under the other -->
    <UTabs
      v-model="tab"
      :items="tabs"
      :content="false"
      variant="link"
      class="mt-8 w-full"
    />

    <UChangelogVersions
      v-if="tab === 'ecosystem' || releases?.length"
      class="py-12 sm:py-16"
      :ui="{ indicator: 'overflow-visible z-10' }"
    >
      <template #indicator>
        <FlightPathIndicator />
      </template>

      <!-- Each app once, by launch: most change rarely after it, and their
           later releases mostly follow the package's. An app not out yet
           has no date, so its flaps stay blank -->
      <template v-if="tab === 'ecosystem'">
        <UChangelogVersion
          v-for="log in logs"
          :id="log.id"
          :key="log.id"
          :date="log.launch?.date ?? log.status"
          :badge="
            log.status
              ? {
                  label: log.status,
                  color: log.status === 'Beta' ? 'primary' : 'neutral',
                  variant: 'subtle',
                }
              : undefined
          "
          :ui="{ container: 'max-w-2xl' }"
        >
          <template #date>
            <FlapText
              :text="log.launch ? ticketDate(log.launch.date) : ''"
              :length="5"
              class="date-flaps"
              :class="{ 'opacity-60': !log.launch }"
            />
          </template>

          <template #title>
            <ULink
              :to="log.to"
              class="inline-flex items-center gap-2 text-highlighted hover:text-primary"
            >
              <UIcon :name="log.icon" class="size-5 shrink-0" />
              <span class="cap-center">{{ log.name }}</span>
            </ULink>
          </template>

          <template v-if="log.launch" #description>
            <CodeText :text="log.launch.text" />
          </template>

          <template v-if="log.updates.length" #body>
            <UCollapsible
              v-if="log.updates.length"
              v-model:open="opened[log.id]"
              class="mt-4"
            >
              <UButton
                :label="updatesLabel(log)"
                trailing-icon="solar:alt-arrow-down-linear"
                color="neutral"
                variant="link"
                class="group -mx-2.5 font-semibold"
                :ui="{
                  label: 'block',
                  trailingIcon:
                    'size-4 transition-transform group-data-[state=open]:rotate-180',
                }"
              />

              <template #content>
                <!-- The website's and its APIs' updates, a line each -->
                <ol
                  v-if="!log.source"
                  class="mt-2 flex flex-col gap-2 border-l-2 border-default pl-5"
                >
                  <li
                    v-for="update in log.updates"
                    :key="update.date + update.text"
                    class="grid grid-cols-[3.75rem_1fr] gap-x-3"
                  >
                    <time
                      :datetime="update.date"
                      :title="longDate(update.date)"
                      class="text-sm leading-6 text-dimmed tabular-nums"
                    >
                      {{ shortDate(update.date) }}
                    </time>
                    <p class="text-muted">
                      <CodeText :text="update.text" />
                    </p>
                  </li>
                </ol>

                <!-- Releases from an app's own changelog, by name -->
                <ol
                  v-else
                  class="mt-3 flex flex-col gap-5 border-l-2 border-default pl-5"
                >
                  <li
                    v-for="update in log.updates"
                    :key="update.date + update.text"
                  >
                    <p class="flex flex-wrap items-baseline gap-x-2">
                      <span
                        v-if="update.title"
                        class="font-semibold text-highlighted"
                      >
                        {{ update.title }}
                      </span>
                      <time
                        :datetime="update.date"
                        class="text-sm text-dimmed tabular-nums"
                      >
                        {{ longDate(update.date) }}
                      </time>
                    </p>
                    <ul
                      class="mt-1.5 flex list-disc flex-col gap-1.5 pl-5 text-muted marker:text-dimmed"
                    >
                      <li v-for="(item, i) in update.items" :key="i">
                        <CodeText :text="item" />
                      </li>
                    </ul>
                  </li>
                </ol>
                <ULink
                  v-if="log.source"
                  :to="log.source"
                  target="_blank"
                  class="mt-4 ml-5 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-highlighted"
                >
                  <UIcon name="simple-icons:github" class="size-4" />
                  <span class="cap-center">The full changelog on GitHub</span>
                </ULink>
              </template>
            </UCollapsible>
          </template>
        </UChangelogVersion>
      </template>

      <template v-else>
        <UChangelogVersion
          v-for="(release, index) in releases"
          :id="release.tag"
          :key="release.tag"
          :title="release.tag"
          :date="release.date"
          :description="release.summary || undefined"
          :authors="authors"
          :badge="
            index === 0
              ? {
                  label: 'Latest',
                  color: 'primary',
                  variant: 'subtle',
                }
              : undefined
          "
          :ui="{
            container: 'max-w-2xl',
            title: 'font-mono',
          }"
        >
          <!-- The release date as a ticket prints it, 29NOV, on the flaps -->
          <template #date>
            <FlapText
              :text="ticketDate(release.date)"
              :length="5"
              class="date-flaps"
            />
          </template>

          <template #body>
            <!-- GitHub renders and sanitizes the notes -->
            <!-- eslint-disable-next-line vue/no-v-html -->
            <div class="release-notes mt-4" v-html="release.html" />
          </template>
        </UChangelogVersion>
      </template>
    </UChangelogVersions>

    <UEmpty
      v-else
      class="my-16"
      icon="solar:document-text-linear"
      title="The releases couldn't be loaded"
      description="GitHub didn't answer just now. Every release and its notes are on GitHub."
      :actions="[
        {
          label: 'Open the releases',
          icon: 'simple-icons:github',
          to: RELEASES_URL,
          target: '_blank',
        },
      ]"
    />
  </div>
</template>

<script setup>
import { ecosystemLogs } from '~/data/ecosystem-changelog'

const meta = {
  title: 'Changelog',
  description:
    'What each release of the soaring-symbols package brought, new airlines and marks, data and fixes, and what changed around it: the website, its API and the apps.',
}

useSeoMeta({
  title: meta.title,
  description: meta.description,
  ogTitle: meta.title,
  ogDescription: meta.description,
})

defineOgImage('Site', { title: meta.title, description: meta.description })

const route = useRoute()
const router = useRouter()

const tabs = [
  { label: 'Package', value: 'package', icon: 'simple-icons:npm' },
  { label: 'Ecosystem', value: 'ecosystem', icon: 'solar:widget-linear' },
]

// Kept in the URL (?tab=ecosystem), so a link can open either tab
const tab = computed({
  get: () => (route.query.tab === 'ecosystem' ? 'ecosystem' : 'package'),
  set: (value) =>
    router.replace({
      query: { ...route.query, tab: value === 'package' ? undefined : value },
    }),
})

// The releases, read again in the browser only once the Package tab shows
const releases = useReleases(() => tab.value === 'package')

// The Raycast extension's releases come from its own changelog, read once
// the Ecosystem tab shows; until then, or if GitHub doesn't answer, its
// hand-written entries stand in
const raycastReleases = useRaycastChangelog(() => tab.value === 'ecosystem')

const logs = computed(() =>
  ecosystemLogs.map((log) => {
    if (log.id !== 'raycast' || !raycastReleases.value?.length) return log
    return {
      ...log,
      source: RAYCAST_CHANGELOG_URL,
      updates: raycastReleases.value
        .filter((release) => release.date > log.launch.date)
        .map((release) => ({
          title: release.name,
          date: release.date,
          items: release.items,
        })),
    }
  }),
)

const updatesLabel = (log) => {
  const count = log.updates.length
  const noun = log.source ? 'release' : 'update'
  return `${count} ${noun}${count === 1 ? '' : 's'} since launch`
}

// A link to /changelog?tab=ecosystem#raycast opens that app's updates
// once mounted: the prerendered page has no hash
const opened = reactive({})
onMounted(() => {
  if (route.hash) opened[route.hash.slice(1)] = true
})

const MONTHS = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')

// 2026-11-29 as a ticket prints it: 29NOV
const ticketDate = (date) =>
  date.slice(8, 10) + MONTHS[Number(date.slice(5, 7)) - 1]

// 2026-11-21 as 21 Nov, for an update under its app's launch
const shortDate = (date) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  })

const longDate = (date) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })

// Who makes the releases: the maintainer, with Claude Code
const authors = [
  {
    name: 'Anh Thang',
    description: '@anhthang',
    avatar: { src: 'https://github.com/anhthang.png?size=64', loading: 'lazy' },
    to: 'https://github.com/anhthang',
    target: '_blank',
    ui: { wrapper: 'cap-center' },
  },
  {
    name: 'Claude',
    description: 'Claude Code',
    avatar: { icon: 'simple-icons:claude', ui: { icon: 'text-[#d97757]' } },
    to: 'https://claude.com/claude-code',
    target: '_blank',
    ui: { wrapper: 'cap-center' },
  },
]
</script>

<style scoped>
/* The notes are GitHub's HTML, so they are styled here rather than with
   utility classes */
.release-notes {
  color: var(--ui-text);
  line-height: 1.7;
}

.release-notes :deep(h2),
.release-notes :deep(h3) {
  margin: 1.5rem 0 0.5rem;
  font-size: 0.8125rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--ui-text-highlighted);
}

.release-notes :deep(> :first-child) {
  margin-top: 0;
}

.release-notes :deep(p) {
  margin: 0.75rem 0;
}

.release-notes :deep(ul) {
  margin: 0.5rem 0;
  padding-left: 1.25rem;
  list-style: disc;
}

.release-notes :deep(li) {
  margin: 0.25rem 0;
  padding-left: 0.25rem;
}

.release-notes :deep(li::marker) {
  color: var(--ui-text-dimmed);
}

.release-notes :deep(a) {
  font-weight: 600;
  color: var(--ui-text-highlighted);
  text-decoration: underline;
  text-decoration-color: var(--ui-primary);
  text-underline-offset: 3px;
}

.release-notes :deep(a:hover) {
  text-decoration-thickness: 2px;
}

.release-notes :deep(code),
.release-notes :deep(tt) {
  font-family: var(--font-mono);
  font-size: 0.875em;
}

.release-notes :deep(code) {
  padding: 0.125rem 0.375rem;
  border-radius: 0.25rem;
  border: 1px solid var(--ui-border-muted);
  background: var(--ui-bg-muted);
}

.release-notes :deep(strong) {
  font-weight: 700;
  color: var(--ui-text-highlighted);
}

/* Dates sit on smaller flaps than the homepage board */
.date-flaps {
  --flap: 1.05rem;
  --flap-gap: 1.5px;
}
</style>
