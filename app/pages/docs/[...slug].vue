<template>
  <div v-if="page" class="pt-4 pb-16 sm:pt-6">
    <!-- The pages by group on the left from lg up (the header's menu lists
         them on smaller screens), the Markdown in the middle, its headings
         on the right from xl up -->
    <UPage :ui="{ left: 'lg:col-span-2', center: 'lg:col-span-6' }">
      <template #left>
        <UPageAside>
          <UContentNavigation :navigation="docsNavigation" highlight />
        </UPageAside>
      </template>

      <UPageHeader
        :title="page.title"
        :description="page.description"
        :headline="group?.title"
        :links="
          page.links?.map((link) => ({
            ...link,
            target: link.to.startsWith('http') ? '_blank' : undefined,
            color: 'neutral',
            variant: 'outline',
            ui: { label: 'block' },
          }))
        "
      />

      <UPageBody>
        <ContentRenderer :value="page" />
      </UPageBody>

      <template v-if="page.body?.toc?.links?.length" #right>
        <UContentToc :links="page.body.toc.links" highlight />
      </template>
    </UPage>
  </div>
</template>

<script setup>
import { docsGroups } from '~/data/docs'

// A page of the docs (~/data/docs), from content/docs or from a package
const route = useRoute()
const path = computed(() => route.path.replace(/\/$/, '') || '/docs')
const { data: page } = await useAsyncData(path.value, () =>
  queryCollection('docs').path(path.value).first(),
)
if (!page.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Page not found',
    fatal: true,
  })
}

const docsNavigation = useDocsNavigation()
const group = computed(() =>
  docsGroups.find((item) => item.pages.some((doc) => doc.path === path.value)),
)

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
