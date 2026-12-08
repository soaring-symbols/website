// The contribution guide, linked wherever a file is missing
export const CONTRIBUTING_URL = '/docs/contributing'

// Who owns the marks, linked from the header and the footer
export const DISCLAIMER_URL = '/disclaimer'

// Where to ask for a project to be listed under Used by
export const DISCUSSIONS_URL =
  'https://github.com/soaring-symbols/soaring-symbols/discussions'

// The issue form for asking that an airline be added, linked from the page
// of an airline the collection doesn't have
export const AIRLINE_REQUEST_URL =
  'https://github.com/soaring-symbols/soaring-symbols/issues/new?template=new-airline.yml'

// A docs page's frontmatter links as header buttons, external ones in a
// new tab
export function pageHeaderLinks(
  links?: { label: string; to: string; icon?: string }[],
) {
  return links?.map((link) => ({
    ...link,
    target: link.to.startsWith('http') ? '_blank' : undefined,
    color: 'neutral' as const,
    variant: 'outline' as const,
    ui: { label: 'block' },
  }))
}
