---
title: Introduction
# Shared links and search results show it without the docs around it
seo:
  title: Documentation
description: Airline and alliance logos, icons and tails as SVG, with each airline's codes, country, hubs and brand color. Pick the way in that fits where you show them.
---

Soaring Symbols is a curated collection of airline marks. Every mark is an optimized SVG on a square canvas, in color, often in one color (`-mono`) and for dark backgrounds (`-dark`). Every airline comes with its ICAO code, its IATA code if it has one, callsign, country, hubs, alliance, founding year and brand color, and with the logos it used before.

## Choose a way in

| You are building | Use | Read |
| :--- | :--- | :--- |
| A JavaScript or TypeScript app that looks airlines up | The `soaring-symbols` npm package | [JavaScript API](/docs/package) |
| A React, Vue or Svelte app that shows marks | `AirlineLogo` and `AllianceLogo` | [React](/docs/react), [Vue](/docs/vue), [Svelte](/docs/svelte) |
| A page or an email that links marks, with nothing to install | jsDelivr or unpkg | [CDN](/docs/cdn) |
| A backend in any language, or something that needs PNGs | The JSON and image API | [JSON and image API](/docs/api) |
| A boarding pass in Apple Wallet or Google Wallet | The image API's presets | [Digital wallets](/docs/api#digital-wallets) |
| An AI assistant that finds airlines and their marks | The MCP server | [MCP server](/docs/mcp) |

Designing rather than coding? The plugins for Figma, Sketch, Penpot, draw.io and other tools are on the [ecosystem page](/ecosystem#design), with how to install each.

## Find an airline

Every way in finds an airline the same way: by IATA code (`VN`), ICAO code (`HVN`), slug (`vietnam-airlines`) or name, in any case, then by another name it goes by (`SWISS`) and by a name or code it had before.

The slug is the airline's name in lowercase with hyphens. It names the airline's folder of marks, and stays valid when the airline is renamed: the old slug keeps serving its current marks.

## The marks

| File | What it is |
| :--- | :--- |
| `icon.svg` | The airline's symbol on its own, on a 24 × 24 canvas. |
| `logo.svg` | The horizontal lockup, symbol and name, on a 64 × 64 canvas. |
| `logo-stacked.svg` | The vertical lockup, for airlines that have one. |
| `tail.svg` | The design on the aircraft's fin, on a 24 × 24 canvas. |
| `-mono` | The mark in one color, painted with `currentColor` so it takes any color you give it. |
| `-dark` | The mark for dark backgrounds, as the airline shows it there. |

Not every airline has every mark: the data says which files exist (`assets`), so check before you link one.

## Versions

A patch release (`1.0.0` → `1.0.1`) adds airlines and fixes marks. A minor release (`1.0` → `1.1`) can remove data, such as an airline or a mark, and names it in its release notes. Only a major release (`1.x` → `2.0`) changes the fields, the file layout or the functions. Link `soaring-symbols@1.0` to get new airlines and fixes with nothing removed, `soaring-symbols@1` to follow minor releases too, or an exact release to keep every file as it is ([CDN versions](/docs/cdn#versions)). The [changelog](/changelog) lists each release.

## Using the marks

The marks are trademarks of their airlines. Use them to show which airline is which, never to suggest an airline endorses you, and follow each airline's brand guidelines where you can. The [disclaimer](/disclaimer) says more.
