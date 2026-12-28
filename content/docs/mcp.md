---
title: MCP server
description: Let an AI assistant such as Claude, Grok Build or VS Code look airlines up and fetch their marks, as SVG source for your code or as images it can see. No key, nothing to install.
---

A remote [Model Context Protocol](https://modelcontextprotocol.io) server over Streamable HTTP, with read-only tools. It answers from the same data as the [JSON and image API](/docs/api), and the official [MCP Registry](https://registry.modelcontextprotocol.io/?q=org.soaringsymbols%2Fmcp) lists it as `org.soaringsymbols/mcp`.

```txt [The server's URL]
https://soaringsymbols.org/mcp
```

## Set it up

::code-group

```sh [Claude Code]
claude mcp add --transport http soaring-symbols https://soaringsymbols.org/mcp
```

```sh [Codex]
codex mcp add soaring-symbols --url https://soaringsymbols.org/mcp
```

```json [VS Code]
{
  "servers": {
    "soaring-symbols": {
      "type": "http",
      "url": "https://soaringsymbols.org/mcp"
    }
  }
}
```

```json [Grok Build]
{
  "mcpServers": {
    "soaring-symbols": {
      "url": "https://soaringsymbols.org/mcp"
    }
  }
}
```

```json [Antigravity]
{
  "mcpServers": {
    "soaring-symbols": {
      "serverUrl": "https://soaringsymbols.org/mcp"
    }
  }
}
```

::

| Client | Where it goes |
| :--- | :--- |
| Claude apps | Settings, Connectors: add a custom connector with the URL. |
| Claude Code | Run the command in a terminal. |
| Codex | Run the command, or add `[mcp_servers.soaring-symbols]` with `url = "https://soaringsymbols.org/mcp"` to `~/.codex/config.toml`. |
| VS Code | `.vscode/mcp.json` in your project. |
| Grok Build (formerly Cursor) | `.cursor/mcp.json` in your project. |
| Antigravity | `mcp_config.json`, from the agent panel's MCP servers: Manage MCP Servers, then View raw config. |

## Tools

Every tool only reads. The ones that answer with data return it as JSON text and as structured content, for clients that read it without parsing the text.

### search_airlines

Finds airlines by name, another name they go by, a former name, IATA or ICAO code or callsign, best matches first, and returns a short summary of each. An airline holding the code comes before one that held it before, and for a code two airlines share, the one IATA gave it first. An airline IATA gave no code has no `iata`, but always an `icao`. Call `get_airline` for the full entry.

| Parameter | What it does |
| :--- | :--- |
| `query` | Text to match: a code (`VN`, `HVN`), a name or part of one (`vietnam`), another name (`SWISS`) or a former name. |
| `country` | ISO 3166-1 alpha-2 code, such as `VN`. |
| `alliance` | An alliance's name or slug, such as `SkyTeam` or `star-alliance`. |
| `former_alliance_members` | With `alliance`, `true` to include the airlines that left it, and every member of a defunct alliance. |
| `flag_carrier` | `true` for flag carriers only, `false` for the others. |
| `parent` | A group or parent airline by code, slug or name, for the airlines it owns or that fly its brand, such as `airasia`. |
| `hub` | IATA code of a hub airport, such as `SGN`. |
| `cargo` | `true` for cargo airlines only, `false` for the others. |
| `business_model` | `full-service`, `hybrid`, `low-cost`, `ultra-low-cost`, `leisure` or `charter`. Airlines without one yet never match. |
| `defunct` | `true` for airlines that ceased only, `false` for active ones only. |
| `limit` | At most this many results. |

### get_airline

One airline's full entry, as [`/api/airlines/<code>`](/docs/api#airlines) returns it: codes, callsign, country, hubs, alliance, business model, brand color, which marks exist, its older marks, its other tails, and links to its page and every SVG, plus the latitude and longitude of its hubs (`hub_locations`) and the airlines it owns or that fly its brand (`subsidiaries`).

| Parameter | What it does |
| :--- | :--- |
| `airline` | IATA code, ICAO code, slug or name, such as `VN` or `swiss`. |

### get_mark

One logo, icon or tail of an airline or an alliance, as SVG source to put in code or a design, or as a PNG the assistant can look at, with a link to the same file. A mark made from a file under a Creative Commons Attribution license comes with the credit that license asks for, to keep wherever the mark is used.

| Parameter | What it does |
| :--- | :--- |
| `airline` | IATA code, ICAO code, slug or name. Give this or `alliance`. |
| `alliance` | An alliance's name or slug, instead of `airline`. |
| `type` | `icon`, `logo` (the default), `logo-stacked` or `tail`. Alliances have `icon` and `logo`. |
| `variant` | `color` (the default), `mono` or `dark`. |
| `color` | A hex color for a `mono` mark, such as `fff`. |
| `since` | The year an older mark came in, from the entry's `history`. |
| `tail` | With `type` `tail`, one of the airline's other tails, by a slug from its `tails`. |
| `format` | `svg` (the default) for the source, `png` for an image. |
| `size` | The PNG's width in pixels, from 16 to 1024. |
| `crop` | `true` to crop the square canvas to the drawing, so a wide logo fills a wide box. |

### list_alliances and get_alliance

`list_alliances` lists every alliance with how many of the catalog's airlines belong to it, how many left it, and which marks it has. `get_alliance` takes an `alliance` by name or slug and returns its website, founding year, brand color, marks with links, its member airlines (`members`) and the ones that left it, with the years they flew in it (`former_members`), which for a defunct alliance are all of them.

## Try it

Ask your assistant things like:

- "Which airlines have a hub at SGN?"
- "Show me Lufthansa's logo for a dark background."
- "Give me the SVG of Vietnam Airlines' icon in white, for my React app."

The marks are trademarks of their airlines: the server tells the assistant to use them only to identify the airline, never to suggest an endorsement.
