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

// The React, Vue and Svelte tabs: one component from the framework
// packages for the mark the other tabs show. `key` is what finds it (a code
// or slug), `type` its first mark; `dark` adds the theme-switch line when
// there's a file for dark backgrounds, `older` a line for its oldest mark.
// The packages aren't on npm yet, which the install line says until they are.
export function usageComponentTabs(
  component: 'AirlineLogo' | 'AllianceLogo',
  key: string,
  type: string,
  options: { dark?: boolean; older?: { type: string; since: number } } = {},
) {
  const prop = component === 'AirlineLogo' ? 'airline' : 'alliance'
  const frameworks = [
    { id: 'react', label: 'React', number: (n: number) => `{${n}}` },
    { id: 'vue', label: 'Vue', number: (n: number) => `"${n}"`, bind: ':' },
    { id: 'svelte', label: 'Svelte', number: (n: number) => `{${n}}` },
  ]

  return frameworks.map(({ id, label, number, bind = '' }) => {
    const pkg = `@soaring-symbols/${id}`
    const tag = (attrs: string[]) =>
      `<${component} ${[`${prop}="${key}"`, ...attrs].join(' ')} />`
    const typeAttr = type === 'icon' ? [] : [`type="${type}"`]
    const imports = `import { ${component} } from '${pkg}'`
    const use = tag([...typeAttr, `${bind}size=${number(48)}`])

    return {
      id,
      label,
      items: [
        {
          label: 'Install',
          code: `npm install ${pkg}`,
          result: '// In development: not on npm yet',
        },
        {
          label: 'Use',
          code:
            id === 'vue'
              ? `<script setup>\n${imports}\n</script>\n\n<template>\n  ${use}\n</template>`
              : id === 'svelte'
                ? `<script>\n  ${imports}\n</script>\n\n${use}`
                : `${imports}\n\n${use}`,
        },
        options.dark && {
          label: 'On a site with its own theme switch',
          code: tag([...typeAttr, 'theme="class"']),
        },
        options.older && {
          label: `An older ${options.older.type}`,
          code: tag([
            ...(options.older.type === 'icon'
              ? []
              : [`type="${options.older.type}"`]),
            `${bind}since=${number(options.older.since)}`,
          ]),
        },
      ].filter((item) => !!item),
    }
  })
}
