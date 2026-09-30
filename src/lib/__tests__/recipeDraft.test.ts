/// <reference types="jest" />
const mockKv = new Map<string, unknown>();
const mockKvSet = jest.fn(async (key: string, value: unknown) => {
  mockKv.set(key, JSON.parse(JSON.stringify(value)));
});
jest.mock('../../db/repo', () => ({
  kvGet: async (key: string) => mockKv.get(key) ?? null,
  kvSet: (key: string, value: unknown) => mockKvSet(key, value),
  kvDelete: async (key: string) => {
    mockKv.delete(key);
  },
}));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { discardSavedRecipeDraft, loadSavedRecipeDraft, recipeDraftKey, useRecipeDraft } from '../../store/recipeDraft';
import { sanitizeRecipeDraft } from '../validate';

const arroz = { foodKey: 'local:b-arroz', name: 'Arroz', grams: 600, kcal: 780, protein: 16, carbs: 170, fat: 2 };

beforeEach(() => {
  jest.useFakeTimers();
  mockKv.clear();
  mockKvSet.mockClear();
});
afterEach(() => jest.useRealTimers());

describe('recipe drafts kept on the device', () => {
  it('keeps unsaved changes shortly after the last one, in one write', async () => {
    const draft = useRecipeDraft.getState();
    draft.start();
    jest.advanceTimersByTime(1000);
    expect(mockKvSet).not.toHaveBeenCalled(); // opening the editor is not a change

    useRecipeDraft.getState().update({ name: 'Moro' });
    useRecipeDraft.getState().addItem(arroz);
    useRecipeDraft.getState().update({ servingsText: '4', servings: 4 });
    useRecipeDraft.getState().update({ cookedGramsText: '1450' });
    jest.advanceTimersByTime(499);
    expect(mockKvSet).not.toHaveBeenCalled();
    jest.advanceTimersByTime(1);
    expect(mockKvSet).toHaveBeenCalledTimes(1);
    expect(mockKvSet.mock.calls[0]![0]).toBe('recipeDraft:new');

    const saved = await loadSavedRecipeDraft(undefined);
    expect(saved).toMatchObject({ id: null, name: 'Moro', servings: 4, servingsText: '4', cookedGramsText: '1450', items: [arroz] });
  });

  it('uses one slot per recipe', () => {
    useRecipeDraft.getState().start({ id: 4, name: 'Sancocho', servings: 6, cookedGrams: null, items: [arroz] });
    useRecipeDraft.getState().update({ name: 'Sancocho de 7 carnes' });
    jest.advanceTimersByTime(500);
    expect(mockKvSet.mock.calls[0]![0]).toBe(recipeDraftKey(4));
    expect(recipeDraftKey(4)).toBe('recipeDraft:4');
  });

  it('forgets the draft on save or discard, including a write still pending', async () => {
    useRecipeDraft.getState().start();
    useRecipeDraft.getState().update({ name: 'Moro' });
    await discardSavedRecipeDraft(undefined);
    jest.advanceTimersByTime(1000);
    expect(mockKvSet).not.toHaveBeenCalled();
    expect(await loadSavedRecipeDraft(undefined)).toBeNull();
  });

  it('resumes a kept draft as unsaved changes', async () => {
    mockKv.set('recipeDraft:4', { id: 4, name: 'Sancocho', servings: 6, servingsText: '6', items: [arroz], updatedAt: 1 });
    const saved = await loadSavedRecipeDraft(4);
    useRecipeDraft.getState().start({ id: 4, name: 'Old', servings: 2, cookedGrams: null, items: [] });
    useRecipeDraft.getState().resume(saved!);
    expect(useRecipeDraft.getState()).toMatchObject({ id: 4, name: 'Sancocho', servingsText: '6', dirty: true });
    expect(useRecipeDraft.getState().items).toEqual([arroz]);
  });

  it('ignores a damaged draft or one kept for another recipe', async () => {
    mockKv.set('recipeDraft:4', { id: 9, name: 'x', servings: 1, servingsText: '1', items: [], updatedAt: 1 });
    expect(await loadSavedRecipeDraft(4)).toBeNull();
    mockKv.set('recipeDraft:new', { name: 'x', items: 'nope' });
    expect(await loadSavedRecipeDraft(undefined)).toBeNull();
  });
});

describe('sanitizeRecipeDraft', () => {
  const valid = { id: null, name: 'Moro', servings: 4, servingsText: '4', cookedGramsText: '', items: [arroz], updatedAt: 1 };

  it('keeps drafts saved before the cooked weight existed', () => {
    const { cookedGramsText: _omit, ...old } = valid;
    expect(sanitizeRecipeDraft(old)).toEqual(valid);
  });

  it('accepts a valid draft and drops unknown fields', () => {
    expect(sanitizeRecipeDraft({ ...valid, items: [{ ...arroz, extra: 1 }] })).toEqual(valid);
  });

  it('rejects damaged drafts', () => {
    expect(sanitizeRecipeDraft(null)).toBeNull();
    expect(sanitizeRecipeDraft({ ...valid, id: -1 })).toBeNull();
    expect(sanitizeRecipeDraft({ ...valid, name: 'x'.repeat(201) })).toBeNull();
    expect(sanitizeRecipeDraft({ ...valid, servings: 0 })).toBeNull();
    expect(sanitizeRecipeDraft({ ...valid, items: [{ ...arroz, grams: -5 }] })).toBeNull();
    expect(sanitizeRecipeDraft({ ...valid, items: [{ ...arroz, kcal: 'mucho' }] })).toBeNull();
  });
});
