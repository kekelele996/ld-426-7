<template>
  <section class="space-y-7">
    <div>
      <p class="text-sm font-semibold uppercase tracking-[0.25em] text-clay">Profile</p>
      <h1 class="page-title mt-3">个人风格档案</h1>
    </div>
    <div v-if="profile.profile" class="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <div class="bg-paper p-8 ring-1 ring-ink/10">
        <p class="text-sm text-ink/60">最近测试</p>
        <h2 class="font-display text-5xl text-ink">{{ profile.profile.primaryStyle }}</h2>
        <p class="mt-4 text-ink/70">{{ styleDescriptions[profile.profile.primaryStyle] }}</p>
      </div>
      <StyleRadarChart :scores="profile.profile.scores" />
    </div>
    <EmptyState v-else text="完成一次风格测试后，这里会出现你的长期偏好档案" />

    <div>
      <p class="text-sm font-semibold uppercase tracking-[0.25em] text-clay">我的收藏</p>
      <h2 class="font-display text-3xl text-ink mt-3">收藏的灵感图片</h2>
      <div class="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div class="relative flex-1 max-w-md">
          <svg xmlns="http://www.w3.org/2000/svg" class="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink/40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            v-model="searchKeyword"
            type="text"
            placeholder="按备注关键词搜索..."
            class="w-full bg-ink/5 py-2 pl-10 pr-4 text-sm text-ink outline-none ring-1 ring-ink/10 focus:ring-clay"
          />
        </div>
        <p class="text-sm text-ink/50">共 {{ filteredCollectedImages.length }} 张收藏图片</p>
      </div>
      <div v-if="filteredCollectedImages.length" class="mt-5 columns-1 gap-5 md:columns-2 xl:columns-3">
        <ImageCard v-for="image in filteredCollectedImages" :key="image.id" :image="image" @collect="handleCollect" @view-detail="openDetail" />
      </div>
      <EmptyState v-else :text="searchKeyword ? '没有找到匹配备注关键词的图片' : '还没有收藏任何图片'" class="mt-5" />
    </div>

    <div>
      <p class="text-sm font-semibold uppercase tracking-[0.25em] text-clay">Moodboards</p>
      <h2 class="font-display text-3xl text-ink mt-3">我的灵感板</h2>
      <div class="mt-4 grid gap-4 lg:grid-cols-3">
        <MoodBoardCard v-for="board in boards.boards" :key="board.id" :board="board" />
      </div>
    </div>

    <ImageDetailModal
      :visible="showDetail"
      :image="selectedImage"
      @close="showDetail = false"
      @collect="handleCollectFromDetail"
      @update-note="handleUpdateNote"
    />
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import EmptyState from '../components/common/EmptyState.vue';
import ImageCard from '../components/common/ImageCard.vue';
import ImageDetailModal from '../components/common/ImageDetailModal.vue';
import MoodBoardCard from '../components/common/MoodBoardCard.vue';
import StyleRadarChart from '../components/common/StyleRadarChart.vue';
import { styleDescriptions } from '../constants/styleDescriptions';
import { useInspirationStore } from '../stores/inspirationStore';
import { useMoodboardStore } from '../stores/moodboardStore';
import { useProfileStore } from '../stores/profileStore';
import { InspirationImage } from '../types';

const profile = useProfileStore();
const boards = useMoodboardStore();
const inspirations = useInspirationStore();

const searchKeyword = ref('');
const showDetail = ref(false);
const selectedImage = ref<InspirationImage | null>(null);

const filteredCollectedImages = computed(() => {
  return inspirations.searchCollectedByNote(searchKeyword.value);
});

function openDetail(image: InspirationImage) {
  selectedImage.value = image;
  showDetail.value = true;
}

async function handleCollect(image: InspirationImage) {
  await inspirations.collect(image);
  await boards.load();
  if (boards.boards.length > 0) {
    await boards.addImage(boards.boards[0].id, image.id);
  }
}

async function handleCollectFromDetail(image: InspirationImage, note?: string) {
  await inspirations.collect(image, note);
  await boards.load();
  if (boards.boards.length > 0) {
    await boards.addImage(boards.boards[0].id, image.id);
  }
  selectedImage.value = inspirations.images.find((img) => img.id === image.id) || null;
}

async function handleUpdateNote(imageId: string, note: string) {
  await inspirations.updateNote(imageId, note);
  if (selectedImage.value && selectedImage.value.id === imageId) {
    selectedImage.value = inspirations.images.find((img) => img.id === imageId) || null;
  }
}

onMounted(async () => {
  await profile.loadProfile();
  await boards.load();
  await inspirations.seed();
});
</script>
