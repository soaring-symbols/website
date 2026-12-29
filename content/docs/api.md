---
title: JSON and image API
description: Look up airlines and alliances as JSON, and load their marks as SVG or PNG, in any color and at the sizes Apple Wallet and Google Wallet ask for. No key needed.
---

## Overview

Every airline in the [npm package](/ecosystem#npm), and every alliance, as JSON, and each of their marks as SVG or PNG, looked up by code or name. Every request is a `GET`, with no key and no sign-up.

| Topic | Detail |
| :--- | :--- |
| Base URL | `https://soaringsymbols.org/api` |
| Access | Open to any site (`Access-Control-Allow-Origin: *`), with no key and no rate plan to sign up for. |
| Caching | An hour in browsers and a day at the edge. The data changes only with a package release, which redeploys the site. |
| Version | The lists carry the package `version` they come from, so you can tell when the data moved on. |

## Airlines

Each airline as the package ships it, with the fields described in [API.md](https://github.com/soaring-symbols/soaring-symbols/blob/main/API.md), plus `links`: its page on this site and each SVG it has, keyed like the file names, and those of its other tails by their path (`tails/<tail slug>/tail`).

| Path or parameter | What it does |
| :--- | :--- |
| `/api/airlines` | Every airline, sorted by name: `{ version, count, airlines }`. |
| `?code=<code>` | Every airline holding an IATA or ICAO code, the one `/api/airlines/<code>` returns first: `SL` gives Thai Lion Air, then SAS Connect. |
| `&former=true` | With `?code=`, the airlines that held the code before too. |
| `?cargo=true` | Only cargo airlines and the cargo brands of passenger airlines; `cargo=false` leaves them out. Works with `?code=` too. |
| `?business_model=<model>` | Only the airlines of one business model: `full-service`, `hybrid`, `low-cost`, `ultra-low-cost`, `leisure` or `charter`. Airlines without one yet are left out. Works with `?code=` too. |
| `/api/airlines/<code>` | One airline by IATA code, ICAO code, slug or name, in any case, then by another name it goes by (`SWISS`) and by a former name or code. `SL*` picks the holder of an IATA controlled duplicate. A 404 with a hint when nothing matches. |
| `iata` | Missing for an airline IATA gave no code, such as Vietstar Airlines. Every airline has an `icao`. |
| `former`, `history` | A renamed airline's former names and codes, and the years each of its older logos was used. |
| `tails` | Other tail designs the airline flies beside its usual one, each with its `name`, `slug` and `assets`; most airlines have none. |

```txt [Vietnam Airlines, by its IATA code]
https://soaringsymbols.org/api/airlines/VN
```

```txt [Every airline holding SL, current or former]
https://soaringsymbols.org/api/airlines?code=SL&former=true
```

## Alliances

| Path | What it does |
| :--- | :--- |
| `/api/alliances` | Every alliance, those without marks yet included: `{ version, count, alliances }`. |
| `/api/alliances/<name>` | One alliance by name or slug, such as `skyteam`, with its slogan, years, color and `links` to its marks. |

## Images

One mark of an airline or an alliance, found the same way as its JSON. The SVG is the package's file; a PNG is rendered from it, for apps and services that can't take SVG.

| Path | What it does |
| :--- | :--- |
| `/api/airlines/<code>/<file>` | An airline's mark, the airline found as above. |
| `/api/alliances/<name>/<file>` | An alliance's mark: `icon` and `logo` only. |
| `<file>` | `logo`, `logo-stacked`, `icon` or `tail`, then `-mono` for the one-color mark or `-dark` for dark backgrounds, ending in `.svg` or `.png`: `logo.svg`, `icon-mono.png`. A mark the airline doesn't have is a 404, and its JSON `links` list the ones it has. |
| `?tail=<slug>` | With a `tail` file, one of the airline's other tails, by a slug from its `tails`. |
| Older marks | The API serves current marks. Earlier logos are static SVGs at `/airlines/<slug>/history/<year>/<file>.svg`, listed in the airline's `history`. |

### Parameters

| Parameter | What it does |
| :--- | :--- |
| `color` | A hex color for a `-mono` mark, such as `fff` or `00ccff`. Without it, a monochrome SVG paints with `currentColor` and a PNG in black. |
| `dark` | SVG only: the color a monochrome mark switches to when the viewer is in dark mode. |
| `size` | PNG only: the width in pixels, from 16 to 1024. 256 by default. |
| `fit` | PNG only, instead of `size`: a box such as `160x50`, each side 16 to 1024. The PNG is the largest the mark's shape allows inside it, so one side matches the box and the other is shorter. |
| `viewbox=auto` | Crops the square canvas to the drawing, so a horizontal logo fills a wide box instead of a square with space above and below. |
| `padding` | A margin around the mark, as a whole percent of the image's shorter side, from 0 to 40. `size` and `fit` include it. |
| `background` | A hex color to fill the canvas with, padding included. Transparent by default. |
| `preset` | PNG only: a set of the parameters above for one use, listed below. |

### Presets

`?preset=` sets the parameters a digital wallet asks for, PNG only. Any parameter you add overrides the preset's, such as `&background=ffffff` for a solid ground.

| Preset | What it sets |
| :--- | :--- |
| `apple-wallet` | A pass's `logo.png`: `viewbox=auto&fit=160x50`. |
| `apple-wallet@2x` | `logo@2x.png`: `viewbox=auto&fit=320x100`. |
| `apple-wallet@3x` | `logo@3x.png`: `viewbox=auto&fit=480x150`. |
| `google-wallet` | A pass's 660 px logo, safe from the circle Google cuts it to: `size=660&padding=15`. Use it with an `icon`. |

### Examples

```txt [A monochrome icon in white, as a 128 px PNG]
https://soaringsymbols.org/api/airlines/VN/icon-mono.png?color=fff&size=128
```

```txt [A logo cropped to its drawing, for a wide header]
https://soaringsymbols.org/api/airlines/VN/logo.svg?viewbox=auto
```

```txt [A logo inside a 300 × 80 box, for an email or a PDF]
https://soaringsymbols.org/api/airlines/VN/logo.png?viewbox=auto&fit=300x80
```

```txt [An icon on a white square with a margin, as an avatar]
https://soaringsymbols.org/api/airlines/VN/icon.png?size=512&padding=12&background=ffffff
```

## Digital wallets

Neither wallet takes SVG. Fetch the PNGs once, when you build a pass, rather than rendering marks on your own server.

### Apple Wallet

A pass shows its `logo.png` in the top corner, at most 160 × 50 points, with `@2x` and `@3x` copies for sharper screens. The presets crop the logo to its drawing and fit it into each box, so a horizontal logo spans the width and a stacked one the height. On a pass in the airline's color, the monochrome logo in white reads best.

```txt [Lufthansa's three files for the pass bundle]
# logo.png
https://soaringsymbols.org/api/airlines/LH/logo-mono.png?color=ffffff&preset=apple-wallet

# logo@2x.png
https://soaringsymbols.org/api/airlines/LH/logo-mono.png?color=ffffff&preset=apple-wallet@2x

# logo@3x.png
https://soaringsymbols.org/api/airlines/LH/logo-mono.png?color=ffffff&preset=apple-wallet@3x
```

Take the background from the airline's `branding.primary_color`, which `pass.json` wants written as `rgb()`, and pick white or black text by which contrasts more with it. The API gives the brand's color only; the text colors are yours to choose.

```json [pass.json (in part, Lufthansa's #05164d as rgb)]
{
  "backgroundColor": "rgb(5, 22, 77)",
  "foregroundColor": "rgb(255, 255, 255)",
  "labelColor": "rgb(255, 255, 255)"
}
```

### Google Wallet

A pass takes its logo from a public URL, a 660 px square that Google cuts to a circle. The preset adds 15% padding, so a mark drawn to the corners of its square still fits inside the circle; link it straight from the pass object.

```txt [The pass's logo]
https://soaringsymbols.org/api/airlines/LH/icon.png?preset=google-wallet&background=ffffff
```

```json [The pass class, in part]
{
  "hexBackgroundColor": "#05164d",
  "logo": {
    "sourceUri": {
      "uri": "https://soaringsymbols.org/api/airlines/LH/icon.png?preset=google-wallet&background=ffffff"
    }
  }
}
```

## Errors

A request the API can't answer gets a JSON body with `statusCode`, `statusMessage` and a `message` saying what to try instead.

| Status | When |
| :--- | :--- |
| 400 | A parameter the API can't use: a color that isn't hex, a size out of range, `size` and `fit` together, `fit` or `preset` on an SVG, or `color` on a mark that isn't monochrome. |
| 404 | No airline or alliance matches, the file isn't a mark (`banner.svg`), or the airline has no such mark. |
