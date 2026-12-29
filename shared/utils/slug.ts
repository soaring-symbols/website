import slugify from 'slugify'

// The folder name an airline's files go in, made as the package's toSlug()
// makes it: "T'way Air" gives 'tway-air', "Jet2.com" 'jet2com'. The
// catalog's own slug wins for an airline it has.
export function airlineSlug(name: string): string {
  return slugify(name, { lower: true, strict: true })
}
