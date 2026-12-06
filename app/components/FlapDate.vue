<template>
  <!-- A changelog date on split flaps, as a ticket prints it: the day, a
       blank flap and the month in one run, like a row of a departure
       board, in the board's own lettering. A date not set yet leaves its
       flaps blank. The changelog entry already sets the date in a <time>
       element, so this is a plain span -->
  <span
    :title="label"
    class="flap-date inline-flex"
    :class="{ 'opacity-60': !date }"
  >
    <span class="sr-only">{{ label }}</span>
    <FlapText :text="flaps" :length="6" aria-hidden="true" />
  </span>
</template>

<script setup>
const props = defineProps({
  // 2026-11-29, or a timestamp starting with it, or empty for a date not
  // set yet
  date: { type: String, default: '' },
})

const MONTHS = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')

// 29 NOV, the space a blank flap
const flaps = computed(() =>
  props.date
    ? `${props.date.slice(8, 10)} ${MONTHS[Number(props.date.slice(5, 7)) - 1]}`
    : '',
)

const FORMAT = new Intl.DateTimeFormat('en', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

// 29 November 2026
const label = computed(() =>
  props.date ? FORMAT.format(new Date(props.date)) : 'Date not set yet',
)
</script>

<style scoped>
/* Dates sit on smaller flaps than the homepage board: as large as the
   timeline's date column holds (a container, changelogVersion's indicator
   in app.config.ts) beside its dot (1rem) and the gap to it (0.75rem), up
   to 1.15rem. Over an entry on a phone, where no column holds it, it takes
   the most */
.flap-date {
  --flap-gap: 1.5px;
  --flap: min(1.15rem, calc((100cqi - 1.75rem - 5 * var(--flap-gap)) / 6));
}
</style>
