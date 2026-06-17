<template>
  <article class="group mb-5 break-inside-avoid overflow-hidden bg-paper shadow-sm ring-1 ring-ink/10 transition hover:-translate-y-1 hover:shadow-xl">
    <div class="relative cursor-pointer" @click="$emit('view-detail', image)">
      <img :src="image.imageUrl" :alt="image.sourceDescription" class="aspect-[4/5] w-full object-cover" @error="failed = true" v-if="!failed" />
      <div v-else class="flex aspect-[4/5] items-center justify-center bg-ink/10 text-sm text-ink/60">图片加载失败</div>
      <div v-if="image.collectedAt" class="absolute left-3 top-3 flex items-center gap-1 bg-ink/70 px-2 py-1 text-xs text-paper">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
        </svg>
        已收藏
      </div>
    </div>
    <div class="space-y-3 p-4">
      <div class="flex items-center justify-between">
        <StyleTag :style-name="image.style" />
        <span class="text-xs uppercase tracking-widest text-ink/50">{{ image.roomType }}</span>
      </div>
      <p class="cursor-pointer font-display text-xl text-ink" @click="$emit('view-detail', image)">{{ image.sourceDescription }}</p>
      <div v-if="image.note" class="rounded bg-ink/5 p-2 text-xs text-ink/70 line-clamp-2" @click="$emit('view-detail', image)">
        备注: {{ image.note }}
      </div>
      <div class="flex flex-wrap gap-2">
        <span v-for="tag in image.tags" :key="tag" class="bg-ink/5 px-2 py-1 text-xs text-ink/70">{{ tag }}</span>
      </div>
      <button
        v-if="!image.collectedAt"
        class="w-full bg-ink px-4 py-2 text-sm font-semibold text-paper transition hover:bg-clay"
        @click.stop="$emit('collect', image)"
      >
        收藏到灵感板
      </button>
      <button
        v-else
        class="w-full bg-ink/10 px-4 py-2 text-sm font-semibold text-ink/70 transition hover:bg-ink/20"
        @click.stop="$emit('view-detail', image)"
      >
        查看详情
      </button>
    </div>
  </article>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { InspirationImage } from '../../types';
import StyleTag from './StyleTag.vue';

defineProps<{ image: InspirationImage }>();
defineEmits<{ collect: [image: InspirationImage]; 'view-detail': [image: InspirationImage] }>();
const failed = ref(false);
</script>
