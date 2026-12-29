// Removes Nuxt Content's clones of other repositories (.data/content, the
// package's release notes and docs) once their branch has moved on, so
// `nuxt dev` clones them again. Nuxt Content clones over the old folder
// instead, which leaves its files as they were yet records them as up to
// date: the changelog would stay at the release first cloned. Runs before
// `bun run dev`; without a network, the clones stay.
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, rmSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const clonesDir = resolve(root, '.data/content')

const git = (cwd, ...args) =>
  execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
    timeout: 10_000,
  }).trim()

const clones = existsSync(clonesDir)
  ? readdirSync(clonesDir)
      .map((name) => resolve(clonesDir, name))
      // Its own .git, or git would answer for the website's repository
      .filter((dir) => existsSync(resolve(dir, '.git')))
  : []

for (const dir of clones) {
  try {
    const [latest] = git(dir, 'ls-remote', 'origin', 'HEAD').split(/\s/)
    if (!latest || latest === git(dir, 'rev-parse', 'HEAD')) continue
  } catch {
    continue
  }
  rmSync(dir, { recursive: true, force: true })
  console.log(`Removed the outdated clone ${dir}`)
}
