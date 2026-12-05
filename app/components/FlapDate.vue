<template>
  <!-- A changelog date on split flaps, as a ticket prints it: the day and
       the month in two runs with a gap between, like the columns of a
       departure board. A status, where there is one, colors the lettering
       as boards color theirs, and is read out and shown on hover with the
       date. A date not set yet leaves its flaps blank. The changelog entry
       already sets the date in a <time> element, so this is a plain span -->
  <span
    :title="label"
    class="flap-date inline-flex gap-1.5"
    :class="[tone && `tone-${tone}`, { 'opacity-60': !date }]"
  >
    <span class="sr-only">{{ label }}</span>
    <FlapText
      :text="date ? date.slice(8, 10) : ''"
      :length="2"
      aria-hidden="true"
    />
    <FlapText :text="month" :length="3" aria-hidden="true" />
  </span>
</template>

<script setup>
const props = defineProps({
  // 2026-11-29, or a timestamp starting with it, or empty for a date not
  // set yet
  date: { type: String, default: '' },
  // Where the entry stands, such as Landed or Beta, if anywhere
  status: { type: String, default: '' },
  // Its color: success (green), warning (amber) or secondary (indigo)
  tone: { type: String, default: '' },
})

const MONTHS = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')

const month = computed(() =>
  props.date ? MONTHS[Number(props.date.slice(5, 7)) - 1] : '',
)

const FORMAT = new Intl.DateTimeFormat('en', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

// 29 November 2026, after the status where there is one
const label = computed(() => {
  const date = props.date
    ? FORMAT.format(new Date(props.date))
    : 'Date not set yet'
  return props.status ? `${props.status}, ${date}` : date
})
</script>

<style scoped>
/* Dates sit on smaller flaps than the homepage board */
.flap-date {
  --flap: 1.05rem;
  --flap-gap: 1.5px;
}

/* In the colors the homepage board gives its statuses */
.tone-success {
  --color-flap-ink: var(--ui-success);
}

.tone-warning {
  --color-flap-ink: var(--ui-warning);
}

/* Teal would pass for the green beside it: indigo reads apart from both */
.tone-secondary {
  --color-flap-ink: var(--ui-color-secondary-400);
}
</style>
