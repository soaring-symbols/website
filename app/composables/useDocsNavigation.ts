import { docsGroups } from '~/data/docs'

// The docs pages as UContentNavigation's tree: each group open, with its
// pages beneath it, for the docs sidebar and the header's phone menu
export function useDocsNavigation() {
  return docsGroups.map((group) => ({
    title: group.title,
    path: group.pages[0]!.path,
    defaultOpen: true,
    children: group.pages.map((page) => ({
      title: page.label,
      path: page.path,
      icon: page.icon,
      // Every page is the one catch-all route, so the router would count
      // /docs as active on all of them: light the exact path only
      exact: true,
    })),
  }))
}
