<template>
  <VueDraggable v-model="localImages" class="grid grid-cols-2 gap-3 md:grid-cols-4">
    <div v-for="image in localImages" :key="image.id" class="group relative cursor-pointer overflow-hidden" @click="$emit('view-detail', image)">
      <img :src="image.imageUrl" :alt="image.sourceDescription" class="aspect-square w-full object-cover transition duration-300 group-hover:scale-105" />
      <div v-if="image.note" class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent p-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        <p class="line-clamp-2 text-xs text-paper">{{ image.note }}</p>
      </div>
    </div>
  </VueDraggable>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { VueDraggable } from 'vue-draggable-plus';
import { InspirationImage } from '../../types';

const props = defineProps<{ images: InspirationImage[] }>();
const emit = defineEmits<{ reorder: [images: InspirationImage[]]; 'view-detail': [image: InspirationImage] }>();
const localImages = computed({
  get: () => props.images,
  set: (value) => emit('reorder', value)
});
</script>
