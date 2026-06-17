import { defineStore } from 'pinia';
import { mockInspiration } from '../api/mockInspiration';
import { DecorStyle, InspirationImage, RoomType } from '../types';
import { db } from '../utils/db';

export const useInspirationStore = defineStore('inspiration', {
  state: () => ({ images: [] as InspirationImage[], styleFilter: undefined as DecorStyle | undefined, roomFilter: undefined as RoomType | undefined }),
  getters: {
    filteredImages(state) {
      return state.images.filter((image) => (!state.styleFilter || image.style === state.styleFilter) && (!state.roomFilter || image.roomType === state.roomFilter));
    },
    collectedImages(state) {
      return state.images.filter((image) => image.collectedAt).sort((a, b) => new Date(b.collectedAt!).getTime() - new Date(a.collectedAt!).getTime());
    },
    searchCollectedByNote: (state) => (keyword: string) => {
      if (!keyword) return state.images.filter((image) => image.collectedAt).sort((a, b) => new Date(b.collectedAt!).getTime() - new Date(a.collectedAt!).getTime());
      const lowerKeyword = keyword.toLowerCase();
      return state.images
        .filter((image) => image.collectedAt && image.note && image.note.toLowerCase().includes(lowerKeyword))
        .sort((a, b) => new Date(b.collectedAt!).getTime() - new Date(a.collectedAt!).getTime());
    }
  },
  actions: {
    async seed() {
      if ((await db.images.count()) === 0) await db.images.bulkPut(mockInspiration);
      this.images = await db.images.toArray();
    },
    async collect(image: InspirationImage, note?: string) {
      await db.images.put({ ...image, collectedAt: new Date().toISOString(), note });
      this.images = await db.images.toArray();
    },
    async updateNote(imageId: string, note: string) {
      const image = this.images.find((img) => img.id === imageId);
      if (image) {
        await db.images.put({ ...image, note });
        this.images = await db.images.toArray();
      }
    }
  }
});
