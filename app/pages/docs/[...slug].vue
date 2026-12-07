<template>
  <div v-if="page" class="pt-8 pb-16 sm:pt-12">
    <UPageHeader
      :title="page.title"
      :description="page.description"
      :links="page.links?.map((link) => ({ ...link, ui: { label: 'block' } }))"
    />

    <!-- The Markdown in one column, its headings listed beside it on wide
         screens and in a menu above it on narrow ones -->
    <UPage>
      <template v-if="page.body?.toc?.links?.length" #right>
        <UContentToc :links="page.body.toc.links" highlight />
      </template>

      <UPageBody>
        <ContentRenderer :value="page" class="max-w-3xl" />
      </UPageBody>
    </UPage>
  </div>
</template>

<script setup>
// A page of content/docs, such as content/docs/api.md at /docs/api
const route = useRoute()
const { data: page } = await useAsyncData(route.path, () =>
  queryCollection('docs').path(route.path).first(),
)
if (!page.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Page not found',
    fatal: true,
  })
}

const title = page.value.seo?.title || page.value.title
const description = page.value.seo?.description || page.value.description

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
})

defineOgImage('Site', { title, description })
</script>
