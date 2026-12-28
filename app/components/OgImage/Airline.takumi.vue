<script setup lang="ts">
import { ogBoard } from '~/utils/og-board'

// Social card for an airline page, on the departure-board dark of the
// site's own card: its logo on a square white tile washed with its color,
// beside its name, codes and country. Rendered once per airline at build
// time.
const {
  name = 'Vietnam Airlines',
  codes = ['VN', 'HVN'],
  country = 'Vietnam',
  logo = '/airlines/vietnam-airlines/logo.svg',
  color = '#d99e09',
} = defineProps<{
  name?: string
  codes?: string[]
  country?: string
  logo?: string
  color?: string
}>()

// The name stays on one line: the room beside the tile (1200 - 80 - 320
// - 64 - 80 = 656 px) shared by its characters, about 0.5em wide each in
// Overpass ExtraBold, at most the site card's 72 px
const TEXT_WIDTH = 656
const nameSize = Math.min(72, Math.floor(TEXT_WIDTH / (name.length * 0.5)))
</script>

<template>
  <div
    class="flex h-full w-full font-sans flex-row items-center p-20"
    :style="ogBoard"
  >
    <div
      class="flex h-[320px] w-[320px] rounded-3xl"
      :style="{ backgroundColor: '#ffffff' }"
    >
      <div
        class="flex h-full w-full items-center justify-center rounded-3xl p-10"
        :style="{ backgroundColor: `${color}1f` }"
      >
        <img :src="logo" width="240" height="240" class="h-[240px] w-[240px]" />
      </div>
    </div>

    <div class="ml-16 flex h-[320px] flex-1 flex-col justify-between">
      <!-- The mark as the header shows it in dark mode, about 1.4 times the
           text's size. Overpass sits its capitals 0.1em high, so the mark
           rises to meet them: a 0.2em bottom margin lifts it by 0.1em -->
      <div class="flex flex-row items-center text-3xl">
        <img
          src="/brand/icon-dark.svg"
          width="62"
          height="42"
          class="mb-[0.2em] h-[42px] w-[62px]"
        />
        <span class="ml-4 font-bold">Soaring Symbols</span>
      </div>

      <div class="flex flex-col">
        <span
          class="leading-tight font-extrabold whitespace-nowrap"
          :style="{ fontSize: `${nameSize}px` }"
        >
          {{ name }}
        </span>
        <div
          class="mt-6 flex flex-row items-center text-4xl"
          :style="{ color: '#ecebe4b3' }"
        >
          <template v-for="(code, i) in codes" :key="code">
            <div
              v-if="i > 0"
              class="mx-5 mb-[0.2em] h-2 w-2 rounded-full"
              :style="{ backgroundColor: '#ecebe4b3' }"
            />
            <span>{{ code }}</span>
          </template>
        </div>
        <span class="mt-2 text-4xl" :style="{ color: '#ecebe4b3' }">
          {{ country }}
        </span>
      </div>

      <div class="flex flex-row">
        <div
          class="h-3 w-40 rounded-full"
          :style="{ backgroundColor: color }"
        />
      </div>
    </div>
  </div>
</template>
