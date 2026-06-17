import Dexie, { Table } from 'dexie';
import { ComparisonPlan, InspirationImage, MoodBoard, StyleProfile } from '../types';

export class DecorDatabase extends Dexie {
  profiles!: Table<StyleProfile, string>;
  images!: Table<InspirationImage, string>;
  moodboards!: Table<MoodBoard, string>;
  comparisons!: Table<ComparisonPlan, string>;

  constructor() {
    super('decor-style-lab');
    this.version(2).stores({
      profiles: 'userId, primaryStyle, testedAt',
      images: 'id, style, roomType, collectedAt',
      moodboards: 'id, createdAt',
      comparisons: 'id, moodBoardId, createdAt'
    });
  }
}

export const db = new DecorDatabase();
