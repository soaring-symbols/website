<template>
  <!-- Every mark made from a CC BY file, from the package's `attribution`;
       nothing while there are none -->
  <section v-if="credits.length" id="credits" class="mt-12 max-w-5xl">
    <h2 class="text-2xl font-bold text-highlighted">Credits</h2>
    <p class="mt-2 mb-5 text-muted">
      The marks made from a file whose license asks for credit, with its source,
      author and license. Showing or sharing one owes the same credit.
    </p>
    <UTable
      :data="credits"
      :columns="columns"
      class="rounded-lg border border-default"
    >
      <template #name-cell="{ row }">
        <ULink :to="row.original.to" :class="linkClass">
          {{ row.original.name }}
        </ULink>
      </template>
      <template #source-cell="{ row }">
        <ULink :to="row.original.source" target="_blank" :class="linkClass">
          {{ sourceLabel(row.original.source) }}
        </ULink>
      </template>
      <template #license-cell="{ row }">
        <ULink
          :to="licenseUrl(row.original.license)"
          target="_blank"
          :class="linkClass"
        >
          {{ row.original.license }}
        </ULink>
      </template>
      <template #changes-cell="{ row }">
        <span class="whitespace-normal">{{ row.original.changes ?? '—' }}</span>
      </template>
    </UTable>
  </section>
</template>

<script setup>
const { airlines } = useAirlines()
const { alliances } = useAlliances()

// One row per item, airlines first, each in catalog (name) order
const credits = [
  ...airlines.map((entry) => ({ entry, to: `/airlines/${entry.slug}` })),
  ...alliances.map((entry) => ({ entry, to: `/alliances/${entry.slug}` })),
].flatMap(({ entry, to }) => [
  ...(entry.attribution ?? []).map((item) => ({
    name: entry.name,
    to,
    ...item,
  })),
  // An older mark's, named with its year
  ...(entry.history ?? []).flatMap((mark) =>
    (mark.attribution ?? []).map((item) => ({
      name: `${entry.name} (${mark.since})`,
      to: `${to}#marks`,
      ...item,
    })),
  ),
])

const columns = [
  { accessorKey: 'name', header: 'Mark' },
  { accessorKey: 'source', header: 'Source' },
  { accessorKey: 'author', header: 'Author' },
  { accessorKey: 'license', header: 'License' },
  { accessorKey: 'changes', header: 'Changes' },
]

const linkClass = 'font-semibold text-highlighted link-underline'
</script>
