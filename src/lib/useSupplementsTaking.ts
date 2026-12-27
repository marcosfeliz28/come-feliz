import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useApp } from '../store/app';
import { applyReminders, reminderTexts } from './notifications';
import {
  readSupplementsTaking,
  setSupplementReminder,
  setSupplementTaking,
  SupplementsListFullError,
  type SupplementReminder,
  type SupplementsTaking,
} from './supplementsTaking';

/** `null` while it loads, `'unavailable'` with no profile owner on this phone (nothing can be saved), else the person's list. */
export type TakingState = SupplementsTaking | 'unavailable' | null;

/**
 * «Mis suplementos» for a screen (point 44): the active profile's list and reminder, with the changes that save it and plan the
 * daily reminder again (the plan changes when the list becomes empty or the reminder is edited). A failed read is «unavailable».
 */
export function useSupplementsTaking() {
  const { t } = useTranslation();
  const [state, setState] = useState<TakingState>(null);
  const [listFull, setListFull] = useState(false);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const reload = useCallback(async () => {
    const value = await readSupplementsTaking().catch(() => null);
    if (alive.current) setState(value ?? 'unavailable');
  }, []);
  useEffect(() => {
    void reload();
  }, [reload]);

  const replan = useCallback(() => {
    applyReminders(useApp.getState().reminders, reminderTexts(t)).catch((e) => console.warn('Reminders', e));
  }, [t]);

  const setTaking = useCallback(
    async (id: string, taking: boolean) => {
      try {
        const next = await setSupplementTaking(id, taking);
        if (alive.current) {
          setState(next);
          setListFull(false);
        }
        replan();
      } catch (e) {
        if (e instanceof SupplementsListFullError) {
          if (alive.current) setListFull(true);
          return;
        }
        console.warn('Supplements list', e);
        await reload();
      }
    },
    [reload, replan],
  );

  const setReminder = useCallback(
    async (reminder: SupplementReminder) => {
      try {
        const next = await setSupplementReminder(reminder);
        if (alive.current) setState(next);
        replan();
      } catch (e) {
        console.warn('Supplements reminder', e);
        await reload();
      }
    },
    [reload, replan],
  );

  return { state, listFull, reload, setTaking, setReminder };
}
