// Runs before `bun run dev`, to start from what is released and on main.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

// `bun run dev:local` leaves a local build of soaring-symbols in node_modules
// (with CDN_URL emptied), which would show airlines waiting for a release as
// released ones. A plain `bun install` keeps it, since the version matches.
const entry = resolve(root, 'node_modules/soaring-symbols/dist/index.js')
if (
  existsSync(entry) &&
  /^const CDN_URL = ''$/m.test(readFileSync(entry, 'utf8'))
) {
  console.log('soaring-symbols is a local build; installing the release...')
  try {
    execFileSync('bun', ['install', '--force', '--frozen-lockfile'], {
      cwd: root,
      stdio: 'inherit',
      shell: process.platform === 'win32',
    })
  } catch {
    console.error('Could not install the release of soaring-symbols.')
    process.exit(1)
  }
  // Vite would otherwise keep serving the local build it bundled before
  rmSync(resolve(root, 'node_modules/.cache/vite'), {
    recursive: true,
    force: true,
  })
}

// Nuxt Content clones other repositories (the package's release notes and
// docs) over the old folder, which leaves its files as they were yet records
// them as up to date: the changelog would stay at the release first cloned.
// So a clone goes once its branch has moved on; without a network, it stays.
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
