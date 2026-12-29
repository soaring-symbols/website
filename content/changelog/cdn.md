## 2026-12-29

Links to `soaring-symbols@1.0` get new airlines and fixed marks, with nothing removed.

- Links to `soaring-symbols@0.6` keep working but get no new airlines, so move them to `@1.0`
- `soaring-symbols@1` follows every 1.x release, minor ones included, which can remove a mark
- In `airlines.json`, an airline IATA gave no code has no `iata`, while every one has an `icao`

## 2026-11-04

<!-- Both CDNs serve every package on npm on their own, so they count from
0.2.0, the package's first release out of alpha. -->

Link any mark or the library straight from the npm package, with nothing to install.

- The same files at the same paths on both, so either can stand in for the other
