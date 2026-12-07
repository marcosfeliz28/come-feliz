import type { TFunction } from 'i18next';
import { Alert } from 'react-native';

import { BRAND } from '../config';
import { kvGet, kvSet } from '../db/repo';
import { registerChatPush, type ChatPushResult } from './chatPush';
import type { Locale } from './types';

/*
 * «Tu plan está listo» has to reach the person (audit point 57). Until now the phone registered its push token only
 * when the person turned on the chat switch (off by default), so the server's «plan» notice usually went nowhere.
 * Right after a successful purchase of a plan and right after sending the health form, the phone asks for permission
 * (the screen explains why) and registers the same token the chat switch uses. On success the chat switch is saved
 * as on too: the token and the switch must agree, or turning off the coach messages would remove the token
 * (pushPrefs.ts). A «no» changes nothing and is never asked again here: the person can still turn it on in the chat.
 */

export type PlanPushResult = ChatPushResult | 'already' | 'declined';

export type PlanPushDeps = {
  register: (locale: Locale) => Promise<ChatPushResult>;
  isOn: () => Promise<boolean>;
  markOn: () => Promise<void>;
};

const defaults: PlanPushDeps = {
  register: registerChatPush,
  isOn: async () => (await kvGet<unknown>('chatPush')) === true,
  markOn: () => kvSet('chatPush', true),
};

/** Asks for notifications for the plan's notices. Never throws: a failure only means no notice. */
export async function askPlanPush(locale: Locale, deps: PlanPushDeps = defaults): Promise<PlanPushResult> {
  try {
    if (await deps.isOn()) return 'already';
    const result = await deps.register(locale);
    if (result === 'on') await deps.markOn();
    return result;
  } catch {
    return 'failed';
  }
}

export type PlanPushTexts = { title: string; text: string; yes: string; no: string };

export const planPushTexts = (t: TFunction): PlanPushTexts => ({
  title: t('planPush.title'),
  text: t('planPush.text', { coach: BRAND.coachName }),
  yes: t('planPush.yes'),
  no: t('planPush.no'),
});

/** The explanation before the system's question: resolves true for «Activar avisos». */
export function confirmWithAlert(texts: PlanPushTexts): Promise<boolean> {
  return new Promise((resolve) => {
    Alert.alert(texts.title, texts.text, [
      { text: texts.no, style: 'cancel', onPress: () => resolve(false) },
      { text: texts.yes, onPress: () => resolve(true) },
    ], { cancelable: true, onDismiss: () => resolve(false) });
  });
}

/**
 * After paying for a plan or sending its form: says why (the notice «tu plan está listo», without content) and, on
 * «yes», asks the system. Nothing is asked when the notices are already on. Never throws.
 */
export async function offerPlanPush(
  texts: PlanPushTexts,
  locale: Locale,
  deps: PlanPushDeps & { confirm: (texts: PlanPushTexts) => Promise<boolean> } = { ...defaults, confirm: confirmWithAlert },
): Promise<PlanPushResult> {
  try {
    if (await deps.isOn()) return 'already';
    if (!(await deps.confirm(texts))) return 'declined';
  } catch {
    return 'failed';
  }
  return askPlanPush(locale, deps);
}
