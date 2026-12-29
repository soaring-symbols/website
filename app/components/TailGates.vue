<template>
  <!-- Tails parked at a fixed number of gates. Now and then one taxis off
       and the one that has waited longest takes its gate, so every tail
       comes by -->
  <ul ref="apron" class="tail-gates">
    <li v-for="(airline, i) in line.slice(0, GATES)" :key="i">
      <Transition name="taxi" mode="out-in">
        <!-- Transition needs an element, which UTooltip does not render -->
        <div :key="airline.slug">
          <UTooltip :text="airline.name" :delay-duration="0">
            <NuxtLink
              :to="`/airlines/${airline.slug}`"
              class="group flex flex-col items-center px-1 pt-1 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
            >
              <!-- A tail taxiing in has to be there already -->
              <ThemedMark
                :airline="airline"
                type="tail"
                :alt="airline.name"
                :loading="moving ? 'eager' : 'lazy'"
                class="w-full max-w-22 transition-transform group-hover:-translate-y-1"
              />
              <span class="code">{{ airline.iata ?? '--' }}</span>
            </NuxtLink>
          </UTooltip>
        </div>
      </Transition>
    </li>
  </ul>
</template>

<script setup>
const props = defineProps({
  airlines: { type: Array, required: true },
})

// Three rows of ten on a wide page; narrower ones hide the last gates
// (see .tail-gates)
const GATES = 30
const EVERY = 2200

// The tails at the gates, then those waiting, longest first. The gates a
// narrow page hides count as waiting, so their tails come by too
const line = ref([...props.airlines])
const moving = ref(false)
const apron = useTemplateRef('apron')
let timer
let last = -1

function taxi() {
  const el = apron.value
  const { top, bottom } = el.getBoundingClientRect()
  if (document.hidden || bottom < 0 || top > window.innerHeight) return
  // Nothing moves away from under the pointer or the keyboard's focus
  if (el.matches(':hover, :focus-within')) return

  // The gates this page is wide enough to show, always the first ones
  const shown = [...el.children].filter((gate) => gate.offsetWidth).length
  if (line.value.length <= shown) return

  // Any of them, but not the same one twice
  const gates = [...Array(shown).keys()].filter((i) => i !== last)
  last = gates[Math.floor(Math.random() * gates.length)]
  moving.value = true
  const [next] = line.value.splice(shown, 1)
  line.value.push(line.value[last])
  line.value[last] = next
}

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  timer = setInterval(taxi, EVERY)
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<style scoped>
/* Three rows at every width: four gates to a row on phones, then six,
   then ten */
.tail-gates {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem 0.5rem;
  padding: 1.5rem 1rem;
}

.tail-gates > li {
  overflow: hidden;
}

@media (width < 40rem) {
  .tail-gates > li:nth-child(n + 13) {
    display: none;
  }
}

@media (width >= 40rem) {
  .tail-gates {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }
}

@media (40rem <= width < 64rem) {
  .tail-gates > li:nth-child(n + 19) {
    display: none;
  }
}

@media (width >= 64rem) {
  .tail-gates {
    grid-template-columns: repeat(10, minmax(0, 1fr));
  }
}

.code {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1.25rem;
  color: color-mix(in srgb, var(--code-ink) 60%, transparent);
}

.taxi-enter-active,
.taxi-leave-active {
  transition:
    transform 900ms ease-in,
    opacity 900ms;
}

.taxi-enter-active {
  transition-timing-function: ease-out;
}

.taxi-leave-to {
  transform: translateX(-100%);
  opacity: 0;
}

.taxi-enter-from {
  transform: translateX(100%);
  opacity: 0;
}
</style>
