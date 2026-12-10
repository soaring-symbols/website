<template>
  <!-- A bar under the ecosystem panel for AI coding tools: llms.txt, and the
       MCP server, API and CDN in one block to paste into Grok Build, Claude Code
       or Lovable, so they can use the marks without opening each page -->
  <div
    class="flex flex-col gap-4 rounded-lg bg-surface p-4 ring ring-default sm:flex-row sm:items-center sm:justify-between sm:p-5"
  >
    <div class="flex items-start gap-3">
      <EcosystemPictogram icon="solar:magic-stick-3-linear" />
      <div>
        <h3 class="font-bold text-highlighted">For AI tools</h3>
        <p class="mt-1 text-sm text-muted text-pretty">
          Give Grok Build, Claude Code or Lovable the MCP server, the API and
          the CDN in one paste, or point them at llms.txt.
        </p>
      </div>
    </div>

    <div class="flex shrink-0 flex-wrap gap-2">
      <UButton
        to="/llms.txt"
        target="_blank"
        external
        label="llms.txt"
        icon="solar:document-text-linear"
        variant="outline"
        color="neutral"
        :ui="{ label: 'block' }"
      />
      <UButton
        :label="copied ? 'Copied' : 'Copy for AI'"
        :icon="copied ? 'solar:check-circle-linear' : 'solar:copy-linear'"
        :ui="{ label: 'block' }"
        @click="copy(AI_BRIEF)"
      />
    </div>
  </div>
</template>

<script setup>
import { RELEASE_LINE } from '~/data/ecosystem'

const SITE = 'https://soaringsymbols.org'

// What an AI tool needs to use the marks, in a few lines it can act on
const AI_BRIEF = `Soaring Symbols: airline logos, icons and tails as SVG, with airline data (codes, country, alliance, brand color). No key needed.

- MCP server (Streamable HTTP, read-only): ${SITE}/mcp
- Overview for AI assistants: ${SITE}/llms.txt
- Every airline and alliance, with codes, country, alliance, brand color and marks: ${SITE}/llms-full.txt
- JSON API, an airline by IATA or ICAO code, slug or name: ${SITE}/api/airlines/VN
- Image API, a mark as PNG: ${SITE}/api/airlines/VN/logo.png?fit=300x80
- SVGs on jsDelivr: https://cdn.jsdelivr.net/npm/soaring-symbols@${RELEASE_LINE}/dist/airlines/<slug>/logo.svg (also icon.svg, tail.svg, and -mono or -dark versions)
- npm: soaring-symbols, with AirlineLogo and AllianceLogo components in @soaring-symbols/react, vue and svelte
- Docs: ${SITE}/docs
`

const { copy, copied } = useCopy()
</script>
