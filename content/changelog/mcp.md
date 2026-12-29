## 2026-12-29

An airline can have no `iata`: IATA gave some, such as Vietstar Airlines, no code.

- `search_airlines` and `get_airline` leave it out for them, and always give the `icao`.

## 2026-12-11

Alliances list the airlines that left them, and searches go further.

- `get_alliance` and `list_alliances` include an alliance's former members, so a defunct one is no longer empty.
- `search_airlines` filters by business model, flag carrier and parent group, and lists an airline holding a code before one that held it.
- `get_airline` adds its hubs' coordinates and the airlines it owns.
- `get_mark` adds the credit a mark made from a Creative Commons file needs, and data comes as structured content too.

## 2026-11-27

AI assistants such as Claude, Cursor and VS Code search airlines and fetch their marks.

- `search_airlines` finds airlines by name, code or callsign, filtered by country, alliance, hub, cargo or defunct.
- `get_mark` returns a logo, icon or tail as SVG source for your code, or as a PNG the assistant can see.
- A remote server over Streamable HTTP, with no key and nothing to install.
