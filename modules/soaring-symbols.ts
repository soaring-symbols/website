import { addComponent, defineNuxtModule } from 'nuxt/kit'

// AirlineLogo and AllianceLogo from @soaring-symbols/vue, auto-imported like
// the site's own components
export default defineNuxtModule({
  meta: { name: 'soaring-symbols' },
  setup() {
    for (const name of ['AirlineLogo', 'AllianceLogo']) {
      addComponent({ name, export: name, filePath: '@soaring-symbols/vue' })
    }
  },
})
