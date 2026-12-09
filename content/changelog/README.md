# Ecosystem changelog

What changed around the package, for the Ecosystem tab of `/changelog`: the website and its API, the CDNs and the apps. The package's own releases come from its release notes (`releases/` in soaring-symbols/soaring-symbols); these happen on each app's schedule, so each is dated by when users could have it rather than by a package version.

## One file per app

Each app has one Markdown file named after its ecosystem entry's id (`app/data/ecosystem.ts`), such as `json-api.md` or `image-api.md` for the website's APIs, `react.md`, `vue.md` and `svelte.md` for the framework packages, `website.md` for the site's pages, or `cdn.md` for jsDelivr and unpkg, which serve the same files and share one entry. A file whose name is neither an app's id nor a group's fails the build. Each change is a section, newest first:

```markdown
---
group: packages
---

## 2026-12-07

One sentence on what changed.

- What it brings, as a few short items (optional).

## 2026-11-29

The app's launch: what it does.
```

- `## <date>`: when users could have it (deployed, published on its store, or ready to install by hand from a release file or a manifest URL while its store reviews it), never when only developers could build it. A private app, which each user builds and adds to their own workspace while no store lists it, counts from when that worked.
- The section's first paragraph is the change's text and its list, if any, its items. Text in backticks shows as code; no other formatting shows. An HTML comment (`<!-- -->`) keeps a note for editors that the page never shows.
- `group` (optional): a name shared by apps released together, such as `packages` for the three framework packages. Their changes on the same day show as one ticket: on top, the group's name and icon (`changelogGroups` in `app/data/ecosystem-changelog.ts`) with the text of that day's section in the group's own file, such as `packages.md`, what they have in common; on the stub, each app's text, or its list in place of it, as bullets. When one app has several or a status of its own, each gets a list under its package's name; otherwise they share one list, so an app's text names it ("For React 18 or later"). One app's change alone that day is a ticket of its own.
- A change that reaches two apps gets a section in each file.
- Small changes to one feature a few days apart share a section, dated by the last of them, with an item each, so the tab isn't a run of one-line entries. Never date one earlier than its last part reached users.

## What goes in

Only what users notice: a new app, or a feature in one, never small fixes or polish.

- An app's first change is its launch. It says in one short sentence what the app does, and lists in a few items what it did then, as its store listing or README puts it, without what came later; how to install it is on the ecosystem page, which the app's name links to.
- A launch carries where the app stands, as an arrivals board does: Landed, or its ecosystem status (In review, Beta, Private app) while that entry has one, and its text says how to get it until then. An app not out yet shows first as Expected, with no file here.
- The Raycast extension keeps its own `CHANGELOG.md`, in the Raycast Store's format, and the page reads its releases from there (`useRaycastChangelog`): `raycast.md` holds only its launch, and an update goes in that changelog, not here.
