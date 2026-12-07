<template>
  <!-- Lines of code in tabs, each with a copy button: the shell of an
       airline's or an alliance's ways to use its marks and data -->
  <div class="overflow-hidden rounded-xl bg-code text-code-ink">
    <!-- Only the bar: every tab's lines are laid out below, on top of one
         another, so the tallest sets the height and switching tabs moves
         nothing around them. The hidden ones keep their place, invisible. -->
    <UTabs
      v-if="tabs.length > 1"
      v-model="current"
      :items="items"
      :content="false"
      variant="link"
      aria-label="How to use it"
      :ui="tabsUi"
    />
    <div class="grid">
      <div
        v-for="tab in tabs"
        :key="tab.id"
        :role="tab.id === current ? 'tabpanel' : undefined"
        :aria-label="tabs.length > 1 ? tab.label : undefined"
        class="col-start-1 row-start-1 flex flex-col divide-y divide-code-ink/10"
        :class="{ invisible: tab.id !== current }"
      >
        <div
          v-for="item in tab.items"
          :key="item.label"
          class="flex flex-col gap-1.5 py-4 ps-5 pe-3"
        >
          <p class="text-xs font-semibold text-code-ink/55">
            {{ item.label }}
          </p>
          <div class="flex items-start gap-3">
            <pre
              class="min-w-0 flex-1 font-mono text-[0.8125rem] leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]"
            ><code>{{ item.code }}<template v-if="item.result">
<span class="text-code-ink/50">{{ item.result }}</span></template></code></pre>
            <UButton
              :icon="
                copied === item.code
                  ? 'solar:check-linear'
                  : 'solar:copy-linear'
              "
              :aria-label="
                copied === item.code
                  ? 'Copied'
                  : `Copy ${item.label.toLowerCase()}`
              "
              variant="ghost"
              size="sm"
              class="-mt-1 shrink-0 text-code-ink hover:bg-code-ink/10"
              @click="copy(item.code)"
            />
          </div>
        </div>
        <!-- Where the rest is: a docs page, or a page on another site, which
             opens in a new tab under the arrow pointing out -->
        <div v-if="tab.link" class="mt-auto py-3 ps-5 pe-3">
          <ULink
            :to="tab.link.to"
            :target="tab.link.to.startsWith('http') ? '_blank' : undefined"
            class="inline-flex items-center gap-1 text-xs font-semibold text-code-ink/70 underline decoration-code-ink/25 underline-offset-4 hover:text-code-ink hover:decoration-current"
          >
            {{ tab.link.label }}
            <UIcon
              :name="
                tab.link.to.startsWith('http')
                  ? 'solar:arrow-right-up-linear'
                  : 'solar:arrow-right-linear'
              "
              class="size-3.5"
            />
          </ULink>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  // [{ id, label, items: [{ label, code, result? }], link?: { label, to } }]
  tabs: { type: Array, required: true },
})

// With the framework tabs there are more than a phone fits: the list
// scrolls sideways rather than cutting each label short
const tabsUi = {
  ...BOARD_TABS_UI,
  list: `${BOARD_TABS_UI.list} overflow-x-auto [scrollbar-width:none]`,
  trigger: `${BOARD_TABS_UI.trigger} shrink-0`,
}

const current = ref(props.tabs[0]?.id)
const items = computed(() =>
  props.tabs.map((tab) => ({ ...tab, value: tab.id })),
)

// The code last copied shows a check for a moment
const { copy, copied } = useCopy()
</script>
