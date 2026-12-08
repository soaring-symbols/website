<template>
  <div v-if="page" class="pt-8 pb-16 sm:pt-12">
    <UPageHeader
      :title="page.title"
      :description="page.description"
      :links="
        page.links?.map((link) => ({
          ...link,
          target: '_blank',
          color: 'neutral',
          variant: 'outline',
          ui: { label: 'block' },
        }))
      "
    />

    <div class="mt-10 max-w-3xl">
      <ContentRenderer :value="page" />
    </div>
  </div>
</template>

<script setup>
// The package's DISCLAIMER.md, beside the terms and the privacy policy; it
// is read with the docs pages (disclaimerPage in ~/data/docs)
const { data: page } = await useAsyncData('disclaimer', () =>
  queryCollection('docs').path('/disclaimer').first(),
)
if (!page.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Page not found',
    fatal: true,
  })
}

const { title, description } = page.value

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
})

defineOgImage('Site', { title, description })
</script>
