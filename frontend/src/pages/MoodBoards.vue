<template>
  <section class="space-y-7">
    <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <p class="text-sm font-semibold uppercase tracking-[0.25em] text-clay">Moodboards</p>
        <h1 class="page-title mt-3">把收藏重排成方案线索</h1>
      </div>
      <button class="bg-ink px-5 py-3 font-semibold text-paper" @click="create">新建灵感板</button>
    </div>
    <div class="grid gap-5 lg:grid-cols-3">
      <MoodBoardCard v-for="board in boards.boards" :key="board.id" :board="board" />
    </div>
    <div class="bg-paper p-6 ring-1 ring-ink/10">
      <h2 class="font-display text-3xl text-ink">拖拽排列</h2>
      <p class="mt-2 text-sm text-ink/60">鼠标悬浮可查看备注，点击图片查看详情</p>
      <DraggableGrid class="mt-5" :images="selectedImages" @reorder="selectedImages = $event" @view-detail="openDetail" />
    </div>
    <ImageDetailModal
      :visible="showDetail"
      :image="selectedImage"
      @close="showDetail = false"
      @collect="handleCollect"
      @update-note="handleUpdateNote"
    />
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import DraggableGrid from '../components/common/DraggableGrid.vue';
import ImageDetailModal from '../components/common/ImageDetailModal.vue';
import MoodBoardCard from '../components/common/MoodBoardCard.vue';
import { useInspirationStore } from '../stores/inspirationStore';
import { useMoodboardStore } from '../stores/moodboardStore';
import { InspirationImage } from '../types';

const boards = useMoodboardStore();
const inspirations = useInspirationStore();
const selectedImages = ref<InspirationImage[]>([]);
const showDetail = ref(false);
const selectedImage = ref<InspirationImage | null>(null);

const imageMap = computed(() => new Map(inspirations.images.map((image) => [image.id, image])));

async function create() {
  await boards.createBoard('材质实验 ' + (boards.boards.length + 1), '手动整理的风格方向', []);
}

function openDetail(image: InspirationImage) {
  selectedImage.value = image;
  showDetail.value = true;
}

async function handleCollect(image: InspirationImage, note?: string) {
  await inspirations.collect(image, note);
  await boards.load();
  selectedImage.value = inspirations.images.find((img) => img.id === image.id) || null;
}

async function handleUpdateNote(imageId: string, note: string) {
  await inspirations.updateNote(imageId, note);
  if (selectedImage.value && selectedImage.value.id === imageId) {
    selectedImage.value = inspirations.images.find((img) => img.id === imageId) || null;
  }
  const idx = selectedImages.value.findIndex((img) => img.id === imageId);
  if (idx !== -1) {
    const updated = inspirations.images.find((img) => img.id === imageId);
    if (updated) {
      selectedImages.value[idx] = updated;
    }
  }
}

onMounted(async () => {
  await inspirations.seed();
  await boards.load();
  const first = boards.boards[0];
  selectedImages.value = first ? first.imageIds.map((id) => imageMap.value.get(id)).filter(Boolean) as InspirationImage[] : inspirations.images.slice(0, 4);
});
</script>
