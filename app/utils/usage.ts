// A value as a single-quoted JavaScript string, for sample code
export function usageQuote(value: unknown) {
  return `'${String(value).replace(/'/g, "\\'")}'`
}

// Turns a sample result into comment lines under the code that returns it
export function usageComment(text: string) {
  return text
    .split('\n')
    .map((line) => `// ${line}`)
    .join('\n')
}

// The CSS tab: a mark as a background, and a monochrome one as a mask over
// currentColor, the one way CSS can paint a file in the text color around
// it (an <img> or a background keeps the file's own black). Both set a size
// and inline-block, or an empty <span> shows nothing: the mark 48px like
// the HTML line, the monochrome one 1em, to sit in a line of text. The
// prefixed mask is for Chromium before 120.
export function usageCssTab(
  className: string,
  url: string,
  mono?: { className: string; url: string },
) {
  return {
    id: 'css',
    label: 'CSS',
    items: [
      {
        label: 'A mark as a background',
        code: [
          `.${className} {`,
          '  display: inline-block;',
          '  width: 48px;',
          '  height: 48px;',
          `  background: url(${url}) center / contain no-repeat;`,
          '}',
        ].join('\n'),
      },
      mono && {
        label: 'A monochrome mark in the text color',
        code: [
          `.${mono.className} {`,
          '  display: inline-block;',
          '  width: 1em;',
          '  height: 1em;',
          '  background: currentColor;',
          `  -webkit-mask: url(${mono.url}) center / contain no-repeat;`,
          `  mask: url(${mono.url}) center / contain no-repeat;`,
          '}',
        ].join('\n'),
      },
    ].filter((item) => !!item),
  }
}

// Where each usage tab's rest is, linked under its lines: its docs page
export const USAGE_LINKS = {
  npm: { label: 'More in the JavaScript API docs', to: '/docs/package' },
  cdn: { label: 'More in the CDN docs', to: '/docs/cdn' },
  api: { label: 'More in the API docs', to: '/docs/api' },
}

export function packageDocsLink(id: string, label: string) {
  return { label: `More in the ${label} docs`, to: `/docs/${id}` }
}

// The framework packages and how each writes a component in sample code:
// `attr` a number prop (Vue binds it), `file` the imports and markup as a
// component file
export const FRAMEWORKS = [
  {
    id: 'react',
    label: 'React',
    attr: (name: string, n: number) => `${name}={${n}}`,
    file: (imports: string, markup: string[]) =>
      `${imports}\n\n${markup.join('\n')}`,
  },
  {
    id: 'vue',
    label: 'Vue',
    attr: (name: string, n: number) => `:${name}="${n}"`,
    file: (imports: string, markup: string[]) =>
      `<script setup>\n${imports}\n</script>\n\n<template>\n${markup.map((line) => `  ${line}`).join('\n')}\n</template>`,
  },
  {
    id: 'svelte',
    label: 'Svelte',
    attr: (name: string, n: number) => `${name}={${n}}`,
    file: (imports: string, markup: string[]) =>
      `<script>\n  ${imports}\n</script>\n\n${markup.join('\n')}`,
  },
]

// The packages are in beta, on npm's beta dist-tag: their install lines
// name it, and the usage blocks and the ecosystem page say so. Set it to
// false once they're stable (the checklist in docs/RELEASING.md of
// soaring-symbols).
export const PACKAGES_BETA = true

export const PACKAGES_STATUS = PACKAGES_BETA
  ? 'In beta: props may still change'
  : ''

// What to install for a package: its beta while in beta
export const packageInstall = (pkg: string) =>
  `npm install ${pkg}${PACKAGES_BETA ? '@beta' : ''}`

// The framework packages' icon, wherever they are named together
export const PACKAGES_ICON = 'solar:widget-4-bold'

// The usage blocks' line on the framework packages, the same on airline and
// alliance pages but for what finds the entry
export function packagesFeature(findsBy: string) {
  return [
    `A component that ${findsBy} and shows the mark you pick, with the data in your bundle and none of the SVGs.`,
    PACKAGES_STATUS && `${PACKAGES_STATUS}.`,
  ]
    .filter(Boolean)
    .join(' ')
}

// The React, Vue and Svelte tabs: one component from the framework
// packages for the mark the other tabs show. `key` is what finds it (a code
// or slug), `type` its first mark; `dark` adds the dark-background line when
// there's a file for dark backgrounds, `older` a line for its oldest mark,
// `tail` one for an airline's first other tail.
export function usageComponentTabs(
  component: 'AirlineLogo' | 'AllianceLogo',
  key: string,
  type: string,
  options: {
    dark?: boolean
    older?: { type: string; since: number }
    tail?: { name: string; slug: string }
  } = {},
) {
  const prop = component === 'AirlineLogo' ? 'airline' : 'alliance'
  // The default type, icon, goes without saying
  const typeAttrs = (t: string) => (t === 'icon' ? [] : [`type="${t}"`])
  const tag = (attrs: string[]) =>
    `<${component} ${[`${prop}="${key}"`, ...attrs].join(' ')} />`

  return FRAMEWORKS.map(({ id, label, attr, file }) => {
    const pkg = `@soaring-symbols/${id}`

    return {
      id,
      label,
      items: [
        {
          label: 'Install',
          code: packageInstall(pkg),
          result: PACKAGES_STATUS ? `// ${PACKAGES_STATUS}` : undefined,
        },
        {
          label: 'Use',
          code: file(`import { ${component} } from '${pkg}'`, [
            tag([...typeAttrs(type), attr('size', 48)]),
          ]),
        },
        options.dark && {
          label: 'On a dark background',
          code: tag([...typeAttrs(type), 'variant="dark"']),
        },
        options.older && {
          label: `An older ${options.older.type}`,
          code: tag([
            ...typeAttrs(options.older.type),
            attr('since', options.older.since),
          ]),
        },
        options.tail && {
          label: `Its ${options.tail.name} tail`,
          code: tag(['type="tail"', `tail="${options.tail.slug}"`]),
        },
      ].filter((item) => !!item),
      link: packageDocsLink(id, label),
    }
  })
}
