## 2026-12-07

PNGs sized for Apple Wallet and Google Wallet, and a page with the full API docs.

- `?preset=apple-wallet` (and `@2x`, `@3x`) fits a logo into a pass’s 160 × 50 box; `?preset=google-wallet` makes a 660 px square that survives Google’s circle.
- `?fit=160x50` makes the largest PNG inside a box, `?padding=` adds a margin and `?background=` fills the canvas.

## 2026-11-14

Alliance marks by name, like `/api/alliances/skyteam/icon.png`.

## 2026-11-07

Any mark as SVG or PNG by code, like `/api/airlines/VN/logo.svg`.

- Logos, icons and tails, with `-mono` for the monochrome mark, ending in `.svg` or `.png`.
- `?size=` sets the PNG width, from 16 to 1024 px.
- `?color=` paints a monochrome mark, and `?dark=` gives the color an SVG switches to in dark mode.
