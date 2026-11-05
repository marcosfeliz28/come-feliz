import { create } from 'zustand';

import { addToPlate, type PlateDraftItem } from '../lib/plateDraft';
import type { MealType } from '../lib/types';

/** The plate being put together (src/lib/plateDraft.ts). Outside the screen so foods can be picked on others. */
type PlateDraftState = {
  meal: MealType;
  date: string;
  items: PlateDraftItem[];
  start: (meal: MealType, date: string) => void;
  add: (item: PlateDraftItem) => void;
  remove: (index: number) => void;
  clear: () => void;
};

export const usePlateDraft = create<PlateDraftState>((set) => ({
  meal: 'lunch',
  date: '',
  items: [],
  start: (meal, date) => set({ meal, date, items: [] }),
  add: (item) => set((s) => ({ items: addToPlate(s.items, item) })),
  remove: (index) => set((s) => ({ items: s.items.filter((_, i) => i !== index) })),
  clear: () => set({ items: [] }),
}));
