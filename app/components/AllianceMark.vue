<template>
  <!-- An alliance's icon (its logo when it has no icon), or, while the
       collection has neither, a neutral group icon in its place. Decorative,
       as it sits beside the alliance's name; pass an alt where it doesn't -->
  <ThemedMark
    v-if="variant"
    :alliance="alliance"
    :type="variant"
    class="object-contain"
  />
  <UIcon
    v-else
    name="solar:users-group-rounded-bold-duotone"
    class="scale-60 text-muted"
    aria-hidden="true"
  />
</template>

<script setup>
const props = defineProps({
  alliance: { type: Object, required: true },
})

const variant = computed(() => allianceMark(props.alliance))
</script>
