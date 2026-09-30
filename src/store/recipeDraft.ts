import { create } from 'zustand';

import type { RecipeItem } from '../db/repo';

/** Recipe being edited. Lives outside the screen so ingredients can be picked on other screens. */
type RecipeDraftState = {
  id?: number;
  name: string;
  servings: number;
  items: RecipeItem[];
  dirty: boolean;
  start: (draft?: { id?: number; name: string; servings: number; items: RecipeItem[] }) => void;
  update: (patch: Partial<Pick<RecipeDraftState, 'name' | 'servings'>>) => void;
  addItem: (item: RecipeItem) => void;
  removeItem: (index: number) => void;
};

export const useRecipeDraft = create<RecipeDraftState>((set) => ({
  name: '',
  servings: 1,
  items: [],
  dirty: false,
  start: (draft) =>
    set({ id: draft?.id, name: draft?.name ?? '', servings: draft?.servings ?? 1, items: draft?.items ?? [], dirty: false }),
  update: (patch) => set({ ...patch, dirty: true }),
  addItem: (item) => set((s) => ({ items: [...s.items, item], dirty: true })),
  removeItem: (index) => set((s) => ({ items: s.items.filter((_, i) => i !== index), dirty: true })),
}));
