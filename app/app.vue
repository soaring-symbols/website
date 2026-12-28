<template>
  <UApp>
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <!-- In the brand's signal yellow rather than Nuxt's own green
           gradient. Not --ui-primary: in light mode that is the text's ink -->
      <NuxtLoadingIndicator color="var(--color-signal-500)" />
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>

<script setup>
const config = useRuntimeConfig()

const { name, description, homepage } = config.public.site

const route = useRoute()

// The live address of this page, without its query string, so filtered
// lists and preview deployments point search engines at one URL
const canonical = computed(() => new URL(route.path, homepage).href)

useHead({
  htmlAttrs: {
    lang: 'en',
  },
  link: [
    // Browsers that read SVG take the sharp one; the rest fall back to .ico
    { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
    { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
    // From exports/web in soaring-symbols/brand, like the manifest's icons
    { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
    { rel: 'manifest', href: '/manifest.webmanifest' },
    // The marks load from jsDelivr
    { rel: 'preconnect', href: 'https://cdn.jsdelivr.net' },
    { rel: 'canonical', href: canonical },
  ],
})

useSeoMeta({
  titleTemplate: (chunk) => {
    return chunk ? `${chunk} - ${name}` : name
  },
  description,
  ogType: 'website',
  ogUrl: canonical,
  ogSiteName: name,
  ogTitle: name,
  ogDescription: description,
  // No twitter:title or twitter:description here: X falls back to each page's
  // og:title and og:description, which these would hide
  twitterCard: 'summary_large_image',
})
</script>
