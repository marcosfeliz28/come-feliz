import { create } from 'zustand';

import { kvDelete, kvGet, kvSet, type RecipeItem } from '../db/repo';
import { RECIPE_DRAFT_KV_PREFIX, sanitizeRecipeDraft, type SavedRecipeDraft } from '../lib/validate';

/** Recipe being edited. Lives outside the screen so ingredients can be picked on other screens. */
type RecipeDraftState = {
  id?: number;
  name: string;
  servings: number;
  /** What the user typed in the servings field (may be invalid while typing). */
  servingsText: string;
  /** Final cooked weight, as typed ('' = not weighed). */
  cookedGramsText: string;
  items: RecipeItem[];
  dirty: boolean;
  start: (draft?: { id?: number; name: string; servings: number; cookedGrams: number | null; items: RecipeItem[] }) => void;
  /** Continues a draft kept from before the app was closed. */
  resume: (saved: SavedRecipeDraft) => void;
  update: (patch: Partial<Pick<RecipeDraftState, 'name' | 'servings' | 'servingsText' | 'cookedGramsText'>>) => void;
  addItem: (item: RecipeItem) => void;
  removeItem: (index: number) => void;
};

export const useRecipeDraft = create<RecipeDraftState>((set) => ({
  name: '',
  servings: 1,
  servingsText: '1',
  cookedGramsText: '',
  items: [],
  dirty: false,
  start: (draft) => {
    cancelPendingSave();
    set({
      id: draft?.id,
      name: draft?.name ?? '',
      servings: draft?.servings ?? 1,
      servingsText: String(draft?.servings ?? 1),
      cookedGramsText: draft?.cookedGrams ? String(draft.cookedGrams) : '',
      items: draft?.items ?? [],
      dirty: false,
    });
  },
  resume: (saved) =>
    set({
      id: saved.id ?? undefined,
      name: saved.name,
      servings: saved.servings,
      servingsText: saved.servingsText,
      cookedGramsText: saved.cookedGramsText,
      items: saved.items,
      dirty: true,
    }),
  update: (patch) => set({ ...patch, dirty: true }),
  addItem: (item) => set((s) => ({ items: [...s.items, item], dirty: true })),
  removeItem: (index) => set((s) => ({ items: s.items.filter((_, i) => i !== index), dirty: true })),
}));

/*
 * Unsaved changes are also kept on the device (kv), one slot per recipe, so they survive the app
 * being closed. Written ~0.5 s after the last change; cleared on save, discard or delete.
 */
const SAVE_DELAY_MS = 500;
let saveTimer: ReturnType<typeof setTimeout> | null = null;

export const recipeDraftKey = (id?: number | null) => `${RECIPE_DRAFT_KV_PREFIX}${id ?? 'new'}`;

function cancelPendingSave() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = null;
}

useRecipeDraft.subscribe((state) => {
  if (!state.dirty) return;
  cancelPendingSave();
  saveTimer = setTimeout(() => {
    saveTimer = null;
    const s = useRecipeDraft.getState();
    if (!s.dirty) return;
    const saved: SavedRecipeDraft = {
      id: s.id ?? null,
      name: s.name,
      servings: s.servings,
      servingsText: s.servingsText,
      cookedGramsText: s.cookedGramsText,
      items: s.items,
      updatedAt: Date.now(),
    };
    kvSet(recipeDraftKey(s.id), saved).catch((error) => console.warn('Recipe draft not kept', error));
  }, SAVE_DELAY_MS);
});

/** The unsaved draft kept for this recipe (or for a new one), if any and still valid. */
export async function loadSavedRecipeDraft(id?: number): Promise<SavedRecipeDraft | null> {
  const saved = sanitizeRecipeDraft(await kvGet<unknown>(recipeDraftKey(id)));
  return saved && (saved.id ?? undefined) === id ? saved : null;
}

/** Forgets the kept draft of this recipe (after saving, discarding or deleting it). */
export function discardSavedRecipeDraft(id?: number): Promise<void> {
  cancelPendingSave();
  return kvDelete(recipeDraftKey(id));
}
