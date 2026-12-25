# Ecosystem changelog

What changed around the package, for the Ecosystem tab of `/changelog`: the website and its API, the CDNs and the apps. The package's own releases come from its release notes (`releases/` in soaring-symbols/soaring-symbols); these happen on each app's schedule, so each is dated by when users could have it rather than by a package version.

## One file per app

Each app has one Markdown file named after its ecosystem entry's id (`app/data/ecosystem.ts`), such as `json-api.md` or `image-api.md` for the website's APIs, `react.md`, `vue.md` and `svelte.md` for the framework packages, or `website.md` for the site's pages. Apps that change together also share a file (below). A file whose name is neither an app's id nor a group's fails the build. Each change is a section, newest first:

```markdown
## 2026-12-07

One sentence on what changed.

- What it brings, as a few short items (optional).

## 2026-11-29

The app's launch: what it does.
```

- `## <date>`: when users could have it (deployed, published on its store, or ready to install by hand from a release file or a manifest URL while its store reviews it), never when only developers could build it. A private app, which each user builds and adds to their own workspace while no store lists it, counts from when that worked.
- The section's first paragraph is the change's text and its list, if any, its items. Text in backticks shows as code; no other formatting shows. An HTML comment (`<!-- -->`) keeps a note for editors that the page never shows.
- A change that reaches apps of one group is written once, in the group's file (below); one that reaches other apps gets a section in each file.
- Small changes to one feature a few days apart share a section, dated by the last of them, with an item each, so the tab isn't a run of one-line entries. Never date one earlier than its last part reached users.

## Apps that change together

A group's file holds what its apps have in common, so a change that reaches all of them, such as a new release line, is written once. The groups and their apps are `groups` in `app/data/ecosystem-changelog.ts`:

| File | Apps |
| :--- | :--- |
| `packages.md` | The React, Vue and Svelte packages |
| `cdn.md` | jsDelivr and unpkg |
| `plugins.md` | The Figma, Framer, Webflow, Miro, Penpot and Sketch plugins |

- Each section in it is one ticket under the group's name. When it reaches only some of the apps, its text names them.
- What differs between the apps goes in their own files, dated the same day, and shows on that ticket, a row per app ("For React 18 or later"). Leave it out when there is nothing to add.
- A change to one app alone, or one it gets on another day, goes in its own file only, and is a ticket of its own.

## What goes in

Only what users notice: a new app, or a feature in one, never small fixes or polish.

- An app's first change is its launch. It says in one short sentence what the app does, and lists in a few items what it did then, as its store listing or README puts it, without what came later; how to install it is on the ecosystem page, which the app's name links to.
- A launch carries where the app stands, as an arrivals board does: Landed, or its ecosystem status (In review, Beta, Private app) while that entry has one, and its text says how to get it until then. An app not out yet shows first as Expected, with no file here.
- The Raycast extension keeps its own `CHANGELOG.md`, in the Raycast Store's format, and the page reads its releases from there (`useRaycastChangelog`): `raycast.md` holds only its launch, and an update goes in that changelog, not here.
