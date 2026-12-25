// The Soaring Symbols mark, as the brand repo draws it. The SVGs in
// public/brand/ are copies of its marks/, under the same names: change them
// there, then copy them here
export const BRAND_REPO_URL = 'https://github.com/soaring-symbols/brand'

export type BrandFileKind = 'color' | 'mono' | 'dark'

export interface BrandRow {
  id: string
  label: string
  description: string
  files: Record<BrandFileKind, string>
}

export const brandRows: BrandRow[] = [
  {
    id: 'logo',
    label: 'Logo',
    description: 'The name beside the mark. The first choice wherever it fits.',
    files: {
      color: 'logo.svg',
      mono: 'logo-mono.svg',
      dark: 'logo-dark.svg',
    },
  },
  {
    id: 'logo-stacked',
    label: 'Stacked logo',
    description: 'The name under the mark, for square and narrow spaces.',
    files: {
      color: 'logo-stacked.svg',
      mono: 'logo-stacked-mono.svg',
      dark: 'logo-stacked-dark.svg',
    },
  },
  {
    id: 'icon',
    label: 'Icon',
    description:
      'The mark alone, beside text or in a page of its own colors. The monochrome one drops the hinge, so it holds at 16 pixels.',
    files: {
      color: 'icon.svg',
      mono: 'icon-mono.svg',
      dark: 'icon-dark.svg',
    },
  },
]

export const BRAND_KIND_LABELS: Record<BrandFileKind, string> = {
  color: 'Color',
  mono: 'Monochrome',
  dark: 'Dark background',
}

// One flap with a single S, where the mark stands alone among others' icons.
// Every file fills its frame, for the place that shows it to round or crop
export interface BrandAppIcon {
  file: string
  label: string
  description: string
  shape: 'square' | 'circle'
}

export const brandAppIcons: BrandAppIcon[] = [
  {
    file: 'square-signal.svg',
    label: 'Square, signal',
    description: 'The first choice, for app icons and square avatars.',
    shape: 'square',
  },
  {
    file: 'circle-signal.svg',
    label: 'Circle, signal',
    description: 'For avatars cropped to a circle.',
    shape: 'circle',
  },
  {
    file: 'square-board.svg',
    label: 'Square, board',
    description:
      'Where a yellow background is too loud, on light backgrounds only.',
    shape: 'square',
  },
  {
    file: 'circle-board.svg',
    label: 'Circle, board',
    description: 'The same, for avatars cropped to a circle.',
    shape: 'circle',
  },
]

export interface BrandColor {
  name: string
  hex: string
  use: string
  // A light swatch needs a border to stand out from the page
  light?: boolean
}

export const brandColors: BrandColor[] = [
  {
    name: 'Signal',
    hex: '#ffc20e',
    use: "The one accent: the app icon's flap, or its letter on dark",
  },
  {
    name: 'Signal flap bottom',
    hex: '#f0b60d',
    use: "Lower half of the app icon's yellow flap",
  },
  {
    name: 'Signal hinge',
    hex: '#c7970b',
    use: "The line across the app icon's yellow flap",
  },
  { name: 'Board', hex: '#1f242b', use: 'The name, and dark backgrounds' },
  { name: 'Flap top', hex: '#2b3139', use: 'Upper half of a tile' },
  { name: 'Flap bottom', hex: '#262b32', use: 'Lower half of a tile' },
  {
    name: 'Dark flap top',
    hex: '#38404b',
    use: 'Upper half of a tile on dark',
  },
  {
    name: 'Dark flap bottom',
    hex: '#313842',
    use: 'Lower half of a tile on dark',
  },
  { name: 'Hinge', hex: '#13161a', use: 'The line across a tile' },
  {
    name: 'Paper',
    hex: '#ecebe4',
    use: 'Letters, and the name on dark',
    light: true,
  },
]
