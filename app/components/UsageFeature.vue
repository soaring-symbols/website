<template>
  <!-- One way to use the marks, as UPageSection lists its features; one
       standing for several tools shows each one's icon in its tile -->
  <UPageFeature as="li" v-bind="feature">
    <template v-if="feature.icons" #leading="{ ui }">
      <span
        class="grid grid-cols-2 place-items-center gap-0.5"
        aria-hidden="true"
      >
        <UIcon
          v-for="(icon, index) in feature.icons"
          :key="icon"
          :name="icon"
          :class="
            ui.leadingIcon({
              class: ['size-3.5', index === 2 && 'col-span-2'],
            })
          "
        />
      </span>
    </template>
  </UPageFeature>
</template>

<script setup>
defineProps({
  // A feature of UPageSection's, with `icons` in place of `icon`
  feature: { type: Object, required: true },
})
</script>
