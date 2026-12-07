import { create } from 'zustand';

import { kvDelete, kvGet, kvSet } from '../db/repo';
import { addToPlate, PLATE_DRAFT_KV_KEY, sanitizePlateDraft, savedPlateDraft, type PlateDraftItem } from '../lib/plateDraft';
import type { MealType } from '../lib/types';

/**
 * The plate being put together (src/lib/plateDraft.ts). Outside the screen so foods can be picked on others.
 * It is also kept on the device (see below), so it survives the app being closed before saving.
 */
type PlateDraftState = {
  meal: MealType;
  date: string;
  items: PlateDraftItem[];
  /** The foods came back from the device after the app was closed and have not been opened yet. */
  restored: boolean;
  /** Starts a new plate, or goes on with the restored one (then its own meal and day are kept). */
  start: (meal: MealType, date: string) => void;
  add: (item: PlateDraftItem) => void;
  /** «Tu plato de ▾ Almuerzo»: the plate goes to another meal of the same day (point 77). */
  setMeal: (meal: MealType) => void;
  remove: (index: number) => void;
  clear: () => void;
};

export const usePlateDraft = create<PlateDraftState>((set, get) => ({
  meal: 'lunch',
  date: '',
  items: [],
  restored: false,
  start: (meal, date) => {
    touched = true;
    if (get().restored && get().items.length > 0) set({ restored: false });
    else set({ meal, date, items: [], restored: false });
  },
  add: (item) => {
    touched = true;
    set((s) => ({ items: addToPlate(s.items, item) }));
  },
  setMeal: (meal) => {
    touched = true;
    set({ meal });
  },
  remove: (index) => {
    touched = true;
    set((s) => ({ items: s.items.filter((_, i) => i !== index) }));
  },
  clear: () => {
    touched = true;
    set({ items: [], restored: false });
  },
}));

/*
 * The plate is kept on the device (kv) ~0.3 s after the last change, and forgotten as soon as it is empty:
 * saved to the diary, discarded, or every food removed. Data that is damaged or of another format is ignored.
 */
const SAVE_DELAY_MS = 300;
let saveTimer: ReturnType<typeof setTimeout> | null = null;
/** Set by any change made in this run, so a slow restore never overwrites what the user already did. */
let touched = false;

function cancelPendingSave() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = null;
}

usePlateDraft.subscribe((state, prev) => {
  if (state.items === prev.items && state.meal === prev.meal && state.date === prev.date) return;
  cancelPendingSave();
  if (state.items.length === 0) {
    kvDelete(PLATE_DRAFT_KV_KEY).catch((error) => console.warn('Plate draft not cleared', error));
    return;
  }
  saveTimer = setTimeout(() => {
    saveTimer = null;
    const s = usePlateDraft.getState();
    if (s.items.length === 0) return;
    kvSet(PLATE_DRAFT_KV_KEY, savedPlateDraft(s.meal, s.date, s.items, Date.now())).catch((error) => console.warn('Plate draft not kept', error));
  }, SAVE_DELAY_MS);
});

/**
 * At launch: brings back the plate kept from before the app was closed. A damaged or old-format one is
 * removed; nothing is restored over a plate the user already started in this run.
 */
export async function restorePlateDraft(): Promise<boolean> {
  try {
    const raw = await kvGet<unknown>(PLATE_DRAFT_KV_KEY);
    if (raw === null) return false;
    const saved = sanitizePlateDraft(raw);
    if (!saved) {
      if (!touched) await kvDelete(PLATE_DRAFT_KV_KEY);
      return false;
    }
    if (touched) return false;
    usePlateDraft.setState({ meal: saved.meal, date: saved.date, items: saved.items, restored: true });
    return true;
  } catch (error) {
    console.warn('Plate draft not restored', error);
    return false;
  }
}
