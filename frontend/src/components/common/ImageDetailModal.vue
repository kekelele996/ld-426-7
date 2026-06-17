<template>
  <Teleport to="body">
    <div v-if="visible && image" class="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4" @click.self="$emit('close')">
      <div class="flex w-full max-w-5xl flex-col overflow-hidden bg-paper shadow-2xl md:flex-row">
        <div class="relative aspect-[4/5] w-full bg-ink/5 md:w-3/5">
          <img :src="image.imageUrl" :alt="image.sourceDescription" class="h-full w-full object-cover" />
          <button class="absolute right-3 top-3 flex h-10 w-10 items-center justify-center bg-ink/50 text-paper transition hover:bg-ink/80" @click="$emit('close')">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        <div class="flex w-full flex-col overflow-y-auto p-6 md:w-2/5">
          <div class="flex items-center justify-between">
            <StyleTag :style-name="image.style" />
            <span class="text-xs uppercase tracking-widest text-ink/50">{{ image.roomType }}</span>
          </div>
          <h2 class="mt-4 font-display text-3xl text-ink">{{ image.sourceDescription }}</h2>
          <div class="mt-3 flex flex-wrap gap-2">
            <span v-for="tag in image.tags" :key="tag" class="bg-ink/5 px-2 py-1 text-xs text-ink/70">{{ tag }}</span>
          </div>
          <div class="mt-6">
            <div class="flex items-center justify-between">
              <p class="text-sm font-semibold text-ink/70">我的备注</p>
              <button v-if="image.collectedAt" class="text-xs font-semibold text-clay transition hover:text-ink" @click="showEditNote = true">
                {{ image.note ? '编辑备注' : '添加备注' }}
              </button>
            </div>
            <div v-if="image.note" class="mt-2 rounded bg-ink/5 p-4 text-sm text-ink/80">
              {{ image.note }}
            </div>
            <p v-else-if="image.collectedAt" class="mt-2 text-sm text-ink/50">还没有添加备注</p>
            <p v-else class="mt-2 text-sm text-ink/50">收藏后可添加备注</p>
          </div>
          <div v-if="image.collectedAt" class="mt-4 text-xs text-ink/50">
            收藏于 {{ formatDate(image.collectedAt) }}
          </div>
          <div class="mt-auto pt-6">
            <button
              v-if="!image.collectedAt"
              class="w-full bg-ink px-4 py-3 text-sm font-semibold text-paper transition hover:bg-clay"
              @click="handleCollect"
            >
              收藏到灵感板
            </button>
            <button
              v-else
              class="w-full bg-ink/10 px-4 py-3 text-sm font-semibold text-ink/70 transition hover:bg-ink/20"
              disabled
            >
              已收藏
            </button>
          </div>
        </div>
      </div>
    </div>
    <NoteDialog
      v-model:visible="showNoteDialog"
      :initial-note="image?.note"
      title="收藏备注"
      subtitle="给这张图片添加一些备注，方便以后搜索和回忆"
      placeholder="比如：客厅墙面配色参考、餐厅吊灯款式..."
      @confirm="handleNoteConfirm"
      @cancel="showNoteDialog = false"
    />
    <NoteDialog
      v-model:visible="showEditNote"
      :initial-note="image?.note"
      title="编辑备注"
      subtitle="修改这张图片的备注信息"
      placeholder="比如：客厅墙面配色参考、餐厅吊灯款式..."
      @confirm="handleEditNoteConfirm"
      @cancel="showEditNote = false"
    />
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { InspirationImage } from '../../types';
import StyleTag from './StyleTag.vue';
import NoteDialog from './NoteDialog.vue';

const props = defineProps<{
  visible: boolean;
  image: InspirationImage | null;
}>();

const emit = defineEmits<{
  close: [];
  collect: [image: InspirationImage, note?: string];
  updateNote: [imageId: string, note: string];
}>();

const showNoteDialog = ref(false);
const showEditNote = ref(false);

const noteText = ref('');

function formatDate(dateStr: string) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });
}

function handleCollect() {
  showNoteDialog.value = true;
}

function handleNoteConfirm(note: string) {
  if (props.image) {
    emit('collect', props.image, note);
  }
  showNoteDialog.value = false;
}

function handleEditNoteConfirm(note: string) {
  if (props.image) {
    emit('updateNote', props.image.id, note);
  }
  showEditNote.value = false;
}
</script>
