// Lights the outline of the ticket cards near the pointer, as UPageCard's
// spotlight lights a card's border: the tickets (.printed-card in
// main.css) draw that glow round their notches themselves, which
// UPageCard's own, a rectangle behind the card, can't follow. Like its
// tracker, one listener for the page measures the cards near the pointer
// once a frame and gives each the pointer's place on it (--spotlight-x
// and --spotlight-y) and where its stub starts (--stub-top), straight on
// the element, with no render. A touch has no pointer to follow
const REACH = 300

export default defineNuxtPlugin(() => {
  let pointer: { x: number; y: number } | undefined
  let frame = 0
  let lit = new Set<HTMLElement>()

  function measure() {
    frame = 0
    const near = new Set<HTMLElement>()
    if (pointer) {
      for (const card of document.querySelectorAll<HTMLElement>(
        '.printed-card',
      )) {
        const rect = card.getBoundingClientRect()
        if (
          pointer.x < rect.left - REACH ||
          pointer.x > rect.right + REACH ||
          pointer.y < rect.top - REACH ||
          pointer.y > rect.bottom + REACH
        ) {
          continue
        }
        const stub = card.querySelector('[data-slot="footer"]')
        const stubTop = stub ? stub.getBoundingClientRect().top - rect.top : 0
        card.style.setProperty('--spotlight-x', `${pointer.x - rect.left}px`)
        card.style.setProperty('--spotlight-y', `${pointer.y - rect.top}px`)
        card.style.setProperty('--stub-top', `${stubTop}px`)
        near.add(card)
      }
    }
    for (const card of lit) {
      if (near.has(card)) continue
      card.style.removeProperty('--spotlight-x')
      card.style.removeProperty('--spotlight-y')
      card.style.removeProperty('--stub-top')
    }
    lit = near
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(measure)
  }

  const options = { passive: true, capture: true }
  for (const type of ['pointermove', 'pointerdown'] as const) {
    window.addEventListener(
      type,
      (event) => {
        pointer =
          event.pointerType === 'touch'
            ? undefined
            : { x: event.clientX, y: event.clientY }
        schedule()
      },
      options,
    )
  }
  document.documentElement.addEventListener('pointerleave', () => {
    pointer = undefined
    schedule()
  })
  window.addEventListener('scroll', schedule, options)
  window.addEventListener('resize', schedule, options)
})
