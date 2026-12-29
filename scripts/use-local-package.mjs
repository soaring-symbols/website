// Puts a local build of soaring-symbols into node_modules, so the dev server
// shows airlines and SVGs that aren't released yet. `bun run dev:local` runs
// it before `nuxt dev`; the next `bun run dev` brings back the release, kept
// beside the copy as dist.release, with --restore.
//
//   node scripts/use-local-package.mjs [--no-build] [--dev [nuxt dev options]]
//   node scripts/use-local-package.mjs --restore
//
// The package is read from ../soaring-symbols, or SOARING_SYMBOLS_PATH.
// Without --no-build it runs `npm run build` there first, which also runs the
// package's `generate` and may rewrite its airlines.json. With --dev it then
// starts `nuxt dev` with SOARING_SYMBOLS_PATH set to the same checkout,
// so the release notes and the package's docs come from it too: everything
// from the local checkout.
//
// The copy links its marks to the dev server instead of jsDelivr, so
// AirlineLogo and AllianceLogo show the local SVGs (served at /airlines and
// /alliances from this same copy) rather than those of the last release.
import { execFileSync, spawn } from 'node:child_process'
import {
  cpSync,
  existsSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const packageDir = resolve(
  root,
  process.env.SOARING_SYMBOLS_PATH ?? '../soaring-symbols',
)
const args = process.argv.slice(2)

const require = createRequire(import.meta.url)
const target = resolve(
  dirname(require.resolve('soaring-symbols/package.json')),
  'dist',
)
// The release's dist while a local build is in its place
const release = `${target}.release`

// Vite would otherwise keep serving the copy it bundled before
const clearViteCache = () =>
  rmSync(resolve(root, 'node_modules/.cache/vite'), {
    recursive: true,
    force: true,
  })

if (args.includes('--restore')) {
  if (existsSync(release)) {
    rmSync(target, { recursive: true, force: true })
    renameSync(release, target)
    clearViteCache()
    console.log('Put the release of soaring-symbols back.')
  }
  process.exit(0)
}

const build = !args.includes('--no-build')
const dev = args.includes('--dev')
// Anything else goes to `nuxt dev`, as `bun run dev:local -o` opens a tab
const nuxtArgs = args.filter((arg) => arg !== '--no-build' && arg !== '--dev')

if (!existsSync(resolve(packageDir, 'package.json'))) {
  console.error(`No soaring-symbols checkout at ${packageDir}`)
  console.error('Set SOARING_SYMBOLS_PATH to where it is.')
  process.exit(1)
}

if (build) {
  console.log(`Building soaring-symbols in ${packageDir}...`)
  execFileSync('npm', ['run', 'build'], {
    cwd: packageDir,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  })
}

const source = resolve(packageDir, 'dist')
if (!existsSync(source)) {
  console.error(`No build at ${source}; run it without --no-build.`)
  process.exit(1)
}

if (!existsSync(release)) renameSync(target, release)
rmSync(target, { recursive: true, force: true })
cpSync(source, target, { recursive: true })

// getAssetUrl() puts CDN_URL in front of each path; an empty one leaves
// '/airlines/<slug>/icon.svg', which the dev server serves from this copy
const CDN_URL = /^const CDN_URL = `https:\/\/cdn\.jsdelivr\.net\/[^`]*`$/m
for (const file of ['index.js', 'index.cjs']) {
  const path = resolve(target, file)
  const code = readFileSync(path, 'utf8')
  if (!CDN_URL.test(code)) {
    console.error(
      `No CDN_URL in ${path}; marks would still load from jsDelivr.`,
    )
    process.exit(1)
  }
  writeFileSync(path, code.replace(CDN_URL, "const CDN_URL = ''"))
}
clearViteCache()

console.log(`Copied ${source} to ${target}, marks linked to the dev server.`)
console.log('The next `bun run dev` goes back to the release.')

if (dev) {
  const env = { ...process.env, SOARING_SYMBOLS_PATH: packageDir }
  console.log(`Release notes and package docs from ${packageDir}`)
  const nuxt = spawn(
    resolve(root, 'node_modules/.bin/nuxt'),
    ['dev', ...nuxtArgs],
    {
      cwd: root,
      env,
      stdio: 'inherit',
      shell: process.platform === 'win32',
    },
  )
  nuxt.on('exit', (code) => process.exit(code ?? 0))
}
