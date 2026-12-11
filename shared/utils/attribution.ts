import type { Attribution } from 'soaring-symbols'

// The credit an `attribution` item gives, shared by the disclaimer's
// Credits table, the line under a credited mark and the MCP server's get_mark

// "CC BY 4.0" → its deed on creativecommons.org
export function licenseUrl(license: Attribution['license']) {
  const version = license.split(' ').at(-1)

  return `https://creativecommons.org/licenses/by/${version}/`
}

// The source page's file name, else its host: "Example_Air_logo.svg"
export function sourceLabel(url: string) {
  const { hostname, pathname } = new URL(url)
  const file = decodeURIComponent(pathname).match(/File:(.+)$/)?.[1]

  return file ?? hostname.replace(/^www\./, '')
}

// One line of credit, as a CC BY license asks: what the mark was made from,
// by whom, under which license, and what was changed
export function creditLine(item: Attribution) {
  return [
    `Made from ${sourceLabel(item.source)} (${item.source}) by ${item.author}, ${item.license} (${licenseUrl(item.license)})`,
    item.changes && `changes: ${item.changes}`,
  ]
    .filter(Boolean)
    .join('; ')
}
