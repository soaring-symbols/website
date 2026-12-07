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

    <EcosystemChangelog
      v-if="tab === 'ecosystem'"
      :changes="changes"
      class="py-12 sm:py-16"
    />

    <UChangelogVersions v-else-if="releases?.length" class="py-12 sm:py-16">
      <template #indicator>
        <FlightPathIndicator />
      </template>

      <!-- Each release printed as a ticket, its notes and who made it on
           the stub -->
      <UChangelogVersion
        v-for="(release, index) in releases"
        :id="release.tag"
        :key="release.tag"
        :title="release.tag"
        :date="release.date"
        :description="release.summary || undefined"
      >
        <!-- The release date as a ticket prints it, 29 NOV, on the flaps -->
        <template #date>
          <FlapDate :date="release.date" />
        </template>

        <!-- The ticket's printed line: a release, and the latest one -->
        <template #badge>
          <TicketLine
            icon="solar:box-linear"
            :parts="[
              { label: 'Release' },
              ...(index === 0
                ? [{ label: 'Latest', class: 'text-success' }]
                : []),
            ]"
          />
        </template>

        <template #body>
          <div>
            <!-- GitHub renders and sanitizes the notes -->
            <!-- eslint-disable-next-line vue/no-v-html -->
            <div class="release-notes" v-html="release.html" />

            <div class="mt-6 flex flex-wrap gap-x-4 gap-y-1.5">
              <UUser
                v-for="author in authors"
                :key="author.name"
                v-bind="author"
              />
            </div>
          </div>
        </template>
      </UChangelogVersion>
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
import {
  changelogEntries,
  ecosystemChanges,
  withAppReleases,
} from '~/data/ecosystem-changelog'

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

// The changes written in content/changelog, one file per app, read while
// prerendering
const { data: written } = await useAsyncData('ecosystem-changelog', () =>
  queryCollection('changelog').all(),
)
const ecosystem = computed(() =>
  ecosystemChanges((written.value ?? []).flatMap(changelogEntries)),
)

// The Raycast extension's updates come from its own changelog
const changes = computed(() =>
  withAppReleases(
    ecosystem.value,
    'raycast',
    raycastReleases.value,
    RAYCAST_CHANGELOG_URL,
  ),
)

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
</style>
