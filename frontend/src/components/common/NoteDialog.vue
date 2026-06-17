<template>
  <Teleport to="body">
    <div v-if="visible" class="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4" @click.self="handleCancel">
      <div class="w-full max-w-md bg-paper p-6 shadow-xl ring-1 ring-ink/10">
        <h3 class="font-display text-2xl text-ink">{{ title }}</h3>
        <p class="mt-2 text-sm text-ink/60">{{ subtitle }}</p>
        <textarea
          v-model="noteText"
          :placeholder="placeholder"
          class="mt-4 h-32 w-full resize-none bg-ink/5 p-3 text-sm text-ink outline-none ring-1 ring-ink/10 focus:ring-clay"
        />
        <div class="mt-5 flex justify-end gap-3">
          <button class="px-4 py-2 text-sm font-semibold text-ink/70 transition hover:text-ink" @click="handleCancel">取消</button>
          <button class="bg-ink px-5 py-2 text-sm font-semibold text-paper transition hover:bg-clay" @click="handleConfirm">确认</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps<{
  visible: boolean;
  initialNote?: string;
  title?: string;
  subtitle?: string;
  placeholder?: string;
}>();

const emit = defineEmits<{
  confirm: [note: string];
  cancel: [];
}>();

const noteText = ref(props.initialNote || '');

watch(
  () => props.visible,
  (val) => {
    if (val) {
      noteText.value = props.initialNote || '';
    }
  }
);

watch(
  () => props.initialNote,
  (val) => {
    if (props.visible) {
      noteText.value = val || '';
    }
  }
);

function handleCancel() {
  emit('cancel');
}

function handleConfirm() {
  emit('confirm', noteText.value.trim());
}
</script>
