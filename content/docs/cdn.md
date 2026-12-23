---
title: CDN
description: Link any mark straight from the npm package on jsDelivr or unpkg, with nothing to install and no key.
links:
  - label: jsDelivr
    icon: simple-icons:jsdelivr
    to: https://www.jsdelivr.com/package/npm/soaring-symbols
---

Both CDNs serve every file in the published `soaring-symbols` package, so a mark is one URL away. The files are the package's `dist/` folder, at the same paths on either CDN.

## Airline marks

```txt [An airline's logo, by its slug]
https://cdn.jsdelivr.net/npm/soaring-symbols@1.0/dist/airlines/vietnam-airlines/logo.svg
```

| Path | What it is |
| :--- | :--- |
| `dist/airlines/<slug>/<file>.svg` | An airline's mark. `<file>` is `icon`, `logo`, `logo-stacked` or `tail`, with `-mono` or `-dark` before `.svg`. |
| `dist/airlines/<slug>/history/<year>/<file>.svg` | An older mark, by the year it came in. The airline's `history` lists the years. |
| `dist/airlines/<slug>/tails/<tail slug>/<file>.svg` | One of the other tails an airline flies beside its usual one: `tail`, `tail-mono` or `tail-dark`. The airline's `tails` lists them. |
| `dist/airlines/<old slug>/` | A renamed airline's old slug, and the slug of another name it goes by, serve its current marks, so links made before a rename keep working. |
| `dist/alliances/<slug>/<file>.svg` | An alliance's `icon` or `logo`, the same way. |

The slug is the airline's name in lowercase with hyphens. If you only have a code, look the slug up in the data below, or use the [image API](/docs/api#images), which takes codes.

## Data

| Path | What it is |
| :--- | :--- |
| `dist/airlines.json` | Every airline, with its codes, brand color, `assets` (which files exist), `history` and its other `tails`. |
| `dist/alliances.json` | Every alliance and its marks. |
| `dist/airports.json` | Latitude and longitude of every hub, by IATA code. |
| `dist/index.js` | The [JavaScript API](/docs/package) as an ES module, for a page without a bundler. |

```html [The JavaScript API in a page, with no build step]
<script type="module">
  import { getAirline, getAssetUrl } from 'https://cdn.jsdelivr.net/npm/soaring-symbols@1.0/dist/index.js'

  const img = document.createElement('img')
  img.src = getAssetUrl('VN', 'logo')
  img.alt = getAirline('VN').name
  document.body.append(img)
</script>
```

## Versions

| Version in the URL | What you get |
| :--- | :--- |
| `soaring-symbols@1.0` | The newest patch release of 1.0: new airlines and fixed marks as they are released, with nothing removed. |
| `soaring-symbols@1` | The newest 1.x release, minor releases included. They can remove an airline or a mark, so be ready for a missing file. |
| `soaring-symbols@1.0.0` | That release, unchanged forever. |
| `soaring-symbols` | The newest release of all, which may move or rename files. Pin a version instead. |

Pin `@1.0` for links in pages and apps. It stops getting new airlines once 1.1 is out, so change the number then; the release notes name anything 1.1 removed. The one exception is a mark its trademark owner asks to have taken down, which is removed in the next release, even a patch.

## Caching

- An exact release never changes, so the CDNs keep it cached for good.
- A release line follows new releases. jsDelivr caches a line URL for up to 12 hours, but each release purges the files it changed there, so the new file is served soon after the release. unpkg follows its own cache.
- Browsers and apps may keep a line URL in their own cache for up to 7 days. Where a stale mark matters, resolve the line to its exact release first (`https://data.jsdelivr.com/v1/packages/npm/soaring-symbols/resolved?specifier=1.0`) and link that.

## unpkg

unpkg serves the same paths, and stands in for jsDelivr if one is blocked or down:

```txt [The same logo on unpkg]
https://unpkg.com/soaring-symbols@1.0/dist/airlines/vietnam-airlines/logo.svg
```
