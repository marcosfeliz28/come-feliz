import { create } from 'zustand';

import type { MealType } from '../lib/types';

/**
 * The food just saved from the search, for the confirmation shown back on `/add`. `portion` is what was logged («1 taza»,
 * «2 × 1 unidad»), so the confirmation and its «Deshacer» say exactly which entry they are about (L2-02).
 */
export type AddedFood = { id: number; name: string; meal: MealType; date: string; portion: string };

type AddSessionState = {
  /** Every entry saved from this search visit, oldest first (what «Listo» offers to undo on Hoy). */
  added: AddedFood[];
  /** Grows on every save, so `/add` knows to show the confirmation and put the cursor back in the search. */
  nonce: number;
  /** The food screen saved an entry opened from `/add`. */
  record: (food: AddedFood) => void;
  /** «Deshacer» on the confirmation removed one of them. */
  forget: (id: number) => void;
  /** A new visit to `/add`, or «Listo». */
  reset: () => void;
};

/**
 * Logging several foods in a row (audit E1/X1, point 70): after «Agregar» the person stays in the search of the same meal,
 * with a confirmation, instead of being sent to Hoy after every food. Kept in memory only: the entries themselves are
 * already in the diary.
 */
export const useAddSession = create<AddSessionState>((set) => ({
  added: [],
  nonce: 0,
  record: (food) => set((s) => ({ added: [...s.added, food], nonce: s.nonce + 1 })),
  forget: (id) => set((s) => ({ added: s.added.filter((f) => f.id !== id) })),
  reset: () => set({ added: [] }),
}));
