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

    <UChangelogVersions v-else-if="releases.length" class="py-12 sm:py-16">
      <template #indicator>
        <FlightPathIndicator />
      </template>

      <!-- What the next one brings so far, when it has new airlines -->
      <NextRelease v-if="nextAirlines.length" :airlines="nextAirlines" />

      <!-- Each release printed as a ticket, its notes and who made it on
           the stub -->
      <UChangelogVersion
        v-for="(release, index) in releases"
        :id="release.tag"
        :key="release.tag"
        :title="release.name ?? release.tag"
        :date="release.date"
        :description="release.summary"
      >
        <!-- The release date as a ticket prints it, 29 NOV, on a gate sign -->
        <template #date>
          <GateDate :date="release.date" />
        </template>

        <!-- The ticket's printed line, on the latest release only -->
        <template v-if="index === 0" #badge>
          <TicketLine :parts="[{ label: 'Latest', class: 'text-success' }]" />
        </template>

        <!-- The tag, and past a rule the name of a release that has one -->
        <template #title>
          <span class="flex flex-wrap items-center gap-x-[0.5em]">
            <span>{{ release.tag }}</span>
            <template v-if="release.name">
              <!-- A rule between them, as the date's sign splits its panels -->
              <span
                class="h-[0.9em] w-px self-center bg-(--ui-border-accented)"
                aria-hidden="true"
              />
              <span class="sr-only">, </span>
              <span class="text-muted">{{ release.name }}</span>
            </template>
          </span>
        </template>

        <template #body>
          <div>
            <ContentRenderer
              :value="release.notes"
              :prose="false"
              class="release-notes"
            />

            <div
              v-if="release.authors.length"
              class="mt-6 flex flex-wrap gap-x-4 gap-y-1.5"
            >
              <UUser
                v-for="author in release.authors"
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
      description="This build couldn't read them. Every release and its notes are on GitHub."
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

// The package's releases, from the notes files in its repository, read at
// build time (the releases collection in content.config.ts), newest first
const { data: releaseFiles } = await useAsyncData('releases', () =>
  queryCollection('releases')
    .select('stem', 'name', 'date', 'summary', 'authors', 'body')
    .all(),
)
const releases = computed(() =>
  (releaseFiles.value ?? [])
    .map((file) => ({
      tag: file.stem.split('/').pop(),
      name: file.name,
      date: new Date(file.date).toISOString().slice(0, 10),
      summary: file.summary,
      notes: file,
      authors: (file.authors ?? []).map(toAuthor),
    }))
    // Numeric, so v0.10.0 comes before v0.9.0
    .sort((a, b) => b.tag.localeCompare(a.tag, 'en', { numeric: true })),
)

// The airlines waiting for the next release
const nextAirlines = useNextRelease()

// A release's author: a GitHub username, or a name with an icon (in its
// color) or an avatar, for one without, as keebdex credits its releases
function toAuthor(author) {
  if (typeof author === 'string') {
    return {
      name: author,
      avatar: {
        src: `https://github.com/${author}.png?size=64`,
        loading: 'lazy',
      },
      to: `https://github.com/${author}`,
      target: '_blank',
      ui: { wrapper: 'cap-center' },
    }
  }
  return {
    name: author.name,
    avatar: author.avatar
      ? { src: author.avatar, loading: 'lazy' }
      : {
          icon: author.icon,
          style: author.color && { color: author.color },
          // Larger than the avatar's default half, to weigh like a photo
          ui: { icon: author.color ? 'size-5 text-current' : 'size-5' },
        },
    to: author.to,
    target: author.to ? '_blank' : undefined,
    ui: { wrapper: 'cap-center' },
  }
}

// The Raycast extension's releases come from its own changelog, read once
// the Ecosystem tab shows; until then, or if GitHub doesn't answer, only its
// launch shows
const raycastReleases = useRaycastChangelog(() => tab.value === 'ecosystem')

// The changes written in content/changelog, one file per app, read while
// prerendering; only their entries go into the page's payload
const { data: written } = await useAsyncData('ecosystem-changelog', async () =>
  (await queryCollection('changelog').select('stem', 'body').all()).flatMap(
    changelogEntries,
  ),
)
const changes = computed(() =>
  withAppReleases(
    ecosystemChanges(written.value ?? []),
    'raycast',
    raycastReleases.value,
    RAYCAST_CHANGELOG_URL,
  ),
)
</script>

<style scoped>
/* The notes are rendered Markdown, so they are styled here rather than with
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

.release-notes :deep(code) {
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
