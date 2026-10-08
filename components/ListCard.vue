<template>
  <div class="flex flex-row flex-wrap justify-center gap-10">
    <Card :datas="datas" />
  </div>
</template>

<script lang="ts" setup>
defineProps({
  datas: {
    type: Array,
    default: () => [],
  },
})
</script>
