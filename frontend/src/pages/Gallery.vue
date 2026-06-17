<template>
  <section class="space-y-7">
    <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <p class="text-sm font-semibold uppercase tracking-[0.25em] text-clay">Gallery</p>
        <h1 class="page-title mt-3">按风格和空间筛选灵感</h1>
      </div>
      <div class="space-y-3">
        <FilterTabs v-model="styleValue" :items="styleItems" />
        <FilterTabs v-model="roomValue" :items="roomItems" />
      </div>
    </div>
    <div v-if="store.filteredImages.length" class="columns-1 gap-5 md:columns-2 xl:columns-3">
      <ImageCard v-for="image in store.filteredImages" :key="image.id" :image="image" @collect="handleCollect" @view-detail="openDetail" />
    </div>
    <EmptyState v-else text="当前筛选下没有灵感图片" />
    <ImageDetailModal
      :visible="showDetail"
      :image="selectedImage"
      @close="showDetail = false"
      @collect="handleCollectFromDetail"
      @update-note="handleUpdateNote"
    />
    <NoteDialog
      v-model:visible="showNoteDialog"
      title="收藏备注"
      subtitle="给这张图片添加一些备注，方便以后搜索和回忆"
      placeholder="比如：客厅墙面配色参考、餐厅吊灯款式..."
      @confirm="handleNoteConfirm"
      @cancel="showNoteDialog = false"
    />
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import EmptyState from '../components/common/EmptyState.vue';
import FilterTabs from '../components/common/FilterTabs.vue';
import ImageCard from '../components/common/ImageCard.vue';
import ImageDetailModal from '../components/common/ImageDetailModal.vue';
import NoteDialog from '../components/common/NoteDialog.vue';
import { useInspirationStore } from '../stores/inspirationStore';
import { useMoodboardStore } from '../stores/moodboardStore';
import { DecorStyle, InspirationImage, RoomType } from '../types';

const store = useInspirationStore();
const boards = useMoodboardStore();
const styleItems = Object.values(DecorStyle);
const roomItems = Object.values(RoomType);
const styleValue = computed({ get: () => store.styleFilter, set: (value) => (store.styleFilter = value as DecorStyle | undefined) });
const roomValue = computed({ get: () => store.roomFilter, set: (value) => (store.roomFilter = value as RoomType | undefined) });

const showDetail = ref(false);
const selectedImage = ref<InspirationImage | null>(null);
const showNoteDialog = ref(false);
const pendingCollectImage = ref<InspirationImage | null>(null);

function openDetail(image: InspirationImage) {
  selectedImage.value = image;
  showDetail.value = true;
}

function handleCollect(image: InspirationImage) {
  pendingCollectImage.value = image;
  showNoteDialog.value = true;
}

async function handleCollectFromDetail(image: InspirationImage, note?: string) {
  await store.collect(image, note);
  await boards.load();
  if (boards.boards.length > 0) {
    await boards.addImage(boards.boards[0].id, image.id);
  }
  selectedImage.value = store.images.find((img) => img.id === image.id) || null;
}

async function handleNoteConfirm(note: string) {
  if (pendingCollectImage.value) {
    await store.collect(pendingCollectImage.value, note);
    await boards.load();
    if (boards.boards.length > 0) {
      await boards.addImage(boards.boards[0].id, pendingCollectImage.value.id);
    }
  }
  showNoteDialog.value = false;
  pendingCollectImage.value = null;
}

async function handleUpdateNote(imageId: string, note: string) {
  await store.updateNote(imageId, note);
  if (selectedImage.value && selectedImage.value.id === imageId) {
    selectedImage.value = store.images.find((img) => img.id === imageId) || null;
  }
}

onMounted(async () => {
  await store.seed();
  await boards.load();
});
</script>
