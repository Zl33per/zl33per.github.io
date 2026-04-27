<script setup>
import { cn } from "@inspira-ui/plugins";

const props = defineProps({
  class: { type: String, required: false },
});
</script>

<template>
  <div
    style="transform-style: preserve-3d"
    :class="cn(`h-96 w-96`, props.class)"
  >
    <slot />
  </div>
</template>
