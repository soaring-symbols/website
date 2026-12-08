<template>
  <UApp>
    <NuxtLayout>
      <UError
        :error="error"
        :ui="{
          statusCode: 'mb-8',
          statusMessage: 'mt-0',
          message: 'mt-4 max-w-xl',
          links: 'mt-10 flex-wrap gap-3',
        }"
      >
        <!-- A missing page is a closed gate: the code on the sign, and
             what the sign says in the heading below for screen readers -->
        <template v-if="closed" #statusCode>
          <GateSign
            :code="String(error.statusCode)"
            class="text-2xl sm:text-3xl"
          >
            <UIcon name="solar:forbidden-circle-linear" class="size-[1em]" />
            <span class="cap-center">Gate closed</span>
          </GateSign>
        </template>

        <template #statusMessage>{{ heading }}</template>

        <template #message>{{ message }}</template>

        <!-- Where to go instead: the list the missing page belongs to,
             and for an airline, asking for it to be added -->
        <template #links>
          <UButton
            :label="primary.label"
            :icon="primary.icon"
            size="lg"
            color="primary"
            variant="solid"
            :ui="{ label: 'block' }"
            @click="clearError({ redirect: primary.to })"
          />
          <UButton
            v-if="kind === 'airline'"
            label="Request this airline"
            icon="simple-icons:github"
            :to="AIRLINE_REQUEST_URL"
            target="_blank"
            size="lg"
            color="neutral"
            variant="outline"
            :ui="{ label: 'block' }"
          />
          <UButton
            v-else
            label="Go to the homepage"
            icon="solar:home-2-linear"
            size="lg"
            color="neutral"
            variant="outline"
            :ui="{ label: 'block' }"
            @click="clearError({ redirect: '/' })"
          />
        </template>
      </UError>
    </NuxtLayout>
  </UApp>
</template>

<script setup>
// Rendered in place of app.vue for unknown pages and airlines, inside the
// site's own layout. Without it Nuxt's built-in page renders only in the
// browser, so the server sends an empty shell and hydration fails.
const props = defineProps({
  error: { type: Object, required: true },
})

const { name } = useRuntimeConfig().public.site
const route = useRoute()

const closed = computed(() => props.error.statusCode === 404)

// What was missing, from where it was looked for
const kind = computed(() => {
  if (!closed.value) return 'error'
  if (route.path.startsWith('/airlines/')) return 'airline'
  if (route.path.startsWith('/alliances/')) return 'alliance'
  return 'page'
})

// Nuxt's own message for an unknown route ends in its path
// ("Page not found: /nope/"), which the address bar already shows
const heading = computed(
  () => (props.error.statusMessage || 'Something went wrong').split(':')[0],
)

const MESSAGES = {
  airline:
    'This airline isn’t in the collection yet. Browse the ones that are, or ask for it to be added.',
  alliance: 'This alliance isn’t in the collection. Browse the ones that are.',
  page: 'This page has moved or never existed. Try the airlines, or start again from the homepage.',
  error: 'Something went wrong on our side. Try again in a moment.',
}
const message = computed(() => MESSAGES[kind.value])

const primary = computed(() =>
  kind.value === 'alliance'
    ? {
        label: 'Browse all alliances',
        icon: 'solar:users-group-rounded-linear',
        to: '/alliances',
      }
    : {
        label: 'Browse all airlines',
        icon: 'solar:airplane-linear',
        to: '/airlines',
      },
)

useSeoMeta({
  title: () => `${heading.value} - ${name}`,
  robots: 'noindex',
})
</script>
