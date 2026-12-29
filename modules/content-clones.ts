import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineNuxtModule } from '@nuxt/kit'

const git = (cwd: string, ...args: string[]) =>
  execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
    timeout: 5_000,
  }).trim()

// Nuxt Content clones other repositories (the package's release notes and
// docs) over the old folder, which leaves its files as they were yet records
// them as up to date: the changelog would stay at the release first cloned.
// So remove a clone once its branch has moved on, before Nuxt Content looks
// for it (once every module is set up); without a network, it stays
export default defineNuxtModule({
  meta: { name: 'content-clones' },
  setup(_options, nuxt) {
    // `nuxt prepare` clones nothing, nor does `bun run dev:local`
    if (nuxt.options._prepare || process.env.SOARING_SYMBOLS_PATH) return

    const clonesDir = resolve(nuxt.options.rootDir, '.data/content')
    if (!existsSync(clonesDir)) return

    for (const name of readdirSync(clonesDir)) {
      const dir = resolve(clonesDir, name)
      // Its own .git, or git would answer for the website's repository
      if (!existsSync(resolve(dir, '.git'))) continue
      try {
        const [latest] = git(dir, 'ls-remote', 'origin', 'HEAD').split(/\s/)
        if (!latest || latest === git(dir, 'rev-parse', 'HEAD')) continue
      } catch {
        continue
      }
      rmSync(dir, { recursive: true, force: true })
      console.log(`Removed the outdated clone ${dir}`)
    }
  },
})
