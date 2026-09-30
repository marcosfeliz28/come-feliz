import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { useApp, useTier } from '../store/app';
import { initAds } from './ads';
import { refreshCoachAccess } from './coach';
import { useForeground } from './foreground';
import { applyReminders } from './notifications';
import { initPurchases } from './purchases';
import { hasFeature } from './tiers';

/** Background work once local data is loaded: purchases, coach code refresh, ads, reminders. */
export function useStartup(ready: boolean) {
  const { t, i18n } = useTranslation();
  const tier = useTier();

  const coach = useApp((st) => st.coach);

  // Purchases + coach code.
  useEffect(() => {
    if (!ready) return;
    const { setPurchasedTier } = useApp.getState();
    initPurchases((purchased) => {
      setPurchasedTier(purchased);
    });
    refreshCoachAccess(true);
  }, [ready]);

  // Coming back to the app: re-check the date-dependent plan and the coach code.
  useForeground(() => {
    if (!ready) return;
    useApp.getState().tick();
    refreshCoachAccess();
  });

  // Re-render exactly when the coach code expires while the app is open.
  useEffect(() => {
    if (!coach) return;
    const ms = Date.parse(coach.expiresAt) - Date.now();
    if (!Number.isFinite(ms) || ms <= 0) return;
    const id = setTimeout(() => useApp.getState().tick(), Math.min(ms + 1000, 24 * 3600 * 1000));
    return () => clearTimeout(id);
  }, [coach]);

  // Ads only for the free plan.
  useEffect(() => {
    if (ready && !hasFeature(tier, 'noAds')) initAds();
  }, [ready, tier]);

  // Reminder texts follow the app language.
  useEffect(() => {
    if (!ready) return;
    const { reminders } = useApp.getState();
    const anyEnabled = reminders.breakfast.enabled || reminders.lunch.enabled || reminders.dinner.enabled || reminders.water.enabled;
    if (!anyEnabled) return;
    applyReminders(reminders, {
      breakfast: t('reminders.notif.breakfast'),
      lunch: t('reminders.notif.lunch'),
      dinner: t('reminders.notif.dinner'),
      water: t('reminders.notif.water'),
      body: t('reminders.notif.body'),
      channel: t('reminders.title'),
    }).catch((e) => console.warn('Reminders', e));
  }, [ready, i18n.language, t]);
}
