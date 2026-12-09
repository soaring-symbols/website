<template>
  <span :title="label" class="gate-date inline-flex">
    <span class="sr-only">{{ label }}</span>
    <!-- In the sign's yellow lettering on black, not on the yellow panel a
         gate's number takes: a column of yellow panels down the timeline
         drew the eye from the changes beside it. Smaller on the ticket on
         phones, full size on the timeline from lg -->
    <GateSign class="text-xs lg:text-base">
      <span class="cap-center">{{ code }}</span>
      <!-- An arrival's plane, in a panel of its own past a rule, as a
           sign sets its pictogram apart. Solar has no arriving plane -->
      <span
        v-if="arrival"
        class="-my-[0.25em] -me-[0.5em] flex items-center self-stretch border-s border-white/20 px-[0.35em]"
      >
        <UIcon name="hugeicons:airplane-landing-01" class="size-[1.1em]" />
      </span>
    </GateSign>
  </span>
</template>

<script setup>
// A changelog date on a gate sign, as a ticket prints it: 29 NOV in
// yellow on black. A date not set yet reads TBA, as a gate not assigned yet
// does on a departure board. The sign is hidden from screen readers, so the
// date is said in full beside it; the changelog entry already sets it in a
// <time> element, so this is a plain span

const props = defineProps({
  // 2026-11-29, or a timestamp starting with it, or empty for a date not
  // set yet
  date: { type: String, default: '' },
  // An app's launch, which lands a plane beside the date
  arrival: { type: Boolean, default: false },
})

const MONTHS = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')

// 29 NOV
const code = computed(() =>
  props.date
    ? `${props.date.slice(8, 10)} ${MONTHS[Number(props.date.slice(5, 7)) - 1]}`
    : 'TBA',
)

const FORMAT = new Intl.DateTimeFormat('en', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

// 29 November 2026
const label = computed(() => {
  const date = props.date
    ? FORMAT.format(new Date(props.date))
    : 'Date not set yet'
  return props.arrival ? `Arrival, ${date}` : date
})
</script>

<style scoped>
/* On the timeline beside the tickets, from lg, every date but the one of the
   entry being read (data-reading, set by FlightPathIndicator) is dimmed, so
   the column follows the plane rather than drawing the eye down it. On
   phones the date is on the ticket itself and stays as it is */
@media (min-width: 64rem) {
  .gate-date {
    opacity: 0.45;
    transition: opacity 200ms ease;
  }

  :global(article[data-reading] .gate-date) {
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .gate-date {
    transition: none;
  }
}
</style>
