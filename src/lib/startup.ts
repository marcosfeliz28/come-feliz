import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { useApp, useTier } from '../store/app';
import { initAds } from './ads';
import { ApiError, codeStatus } from './api';
import { applyReminders } from './notifications';
import { initPurchases } from './purchases';
import { hasFeature } from './tiers';

/** Background work once local data is loaded: purchases, coach code refresh, ads, reminders. */
export function useStartup(ready: boolean) {
  const { t, i18n } = useTranslation();
  const tier = useTier();

  // Purchases + coach code.
  useEffect(() => {
    if (!ready) return;
    const { setPurchasedTier } = useApp.getState();
    initPurchases((purchased) => {
      setPurchasedTier(purchased);
    });

    const coach = useApp.getState().coach;
    if (coach?.token) {
      codeStatus(coach.token)
        .then((status) => {
          const { setCoach } = useApp.getState();
          if (status.valid) {
            setCoach({ ...coach, token: status.token, expiresAt: status.expiresAt });
          } else {
            setCoach(null);
          }
        })
        .catch((error) => {
          // Offline or server trouble: keep the stored access until it expires.
          if (!(error instanceof ApiError)) console.warn(error);
        });
    }
  }, [ready]);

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
    }).catch((e) => console.warn('Reminders', e));
  }, [ready, i18n.language, t]);
}
