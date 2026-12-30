<template>
  <!-- The npm package, which everything in the ecosystem panel below is built
       on: what it is, then the command that installs it -->
  <div
    class="grid gap-5 rounded-lg bg-surface p-4 ring ring-default sm:p-5 lg:grid-cols-2 lg:items-center lg:gap-10"
  >
    <div class="flex items-start gap-3">
      <EcosystemPictogram
        :entry="{ icon: 'simple-icons:npm', color: '#cb3837' }"
      />
      <div>
        <h3 class="text-lg font-bold text-highlighted">
          Start with the npm package
        </h3>
        <p class="mt-1 text-sm text-muted text-pretty">
          Every SVG with its airline’s data, and functions to look them up.
          Everything below is built on it.
        </p>
        <div class="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <ULink
            v-for="link in LINKS"
            :key="link.label"
            :to="link.to"
            :target="link.target"
            class="font-semibold text-highlighted link-underline"
            >{{ link.label }}</ULink
          >
        </div>
      </div>
    </div>

    <div class="rounded-lg bg-code text-code-ink">
      <UTabs
        v-model="manager"
        :items="tabs"
        variant="link"
        aria-label="Package manager"
        :ui="tabsUi"
      >
        <template #content>
          <div class="flex items-center justify-between gap-3 py-2 ps-4 pe-2">
            <code class="truncate font-mono text-sm">{{ command }}</code>
            <UButton
              :icon="copied ? 'solar:check-linear' : 'solar:copy-linear'"
              :aria-label="copied ? 'Copied' : 'Copy install command'"
              variant="ghost"
              class="text-code-ink hover:bg-code-ink/10"
              @click="copy(command)"
            />
          </div>
        </template>
      </UTabs>
    </div>
  </div>
</template>

<script setup>
const LINKS = [
  { label: 'Read the docs', to: '/docs/package' },
  {
    label: 'View on npm',
    to: 'https://www.npmjs.com/package/soaring-symbols',
    target: '_blank',
  },
]

const COMMANDS = {
  npm: 'npm install soaring-symbols',
  yarn: 'yarn add soaring-symbols',
  pnpm: 'pnpm add soaring-symbols',
  bun: 'bun add soaring-symbols',
}

const tabs = Object.keys(COMMANDS).map((name) => ({
  label: name,
  value: name,
  icon: `simple-icons:${name}`,
}))

// Phones have no room for the icons beside the names
const tabsUi = {
  ...BOARD_TABS_UI,
  leadingIcon: `${BOARD_TABS_UI.leadingIcon} max-sm:hidden`,
}

const manager = ref('npm')
const command = computed(() => COMMANDS[manager.value])

const { copy, copied } = useCopy()
</script>
