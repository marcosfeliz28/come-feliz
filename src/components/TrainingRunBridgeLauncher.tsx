import { router, useNavigation, useRoute } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from './ui';
import { getAccountTransitionVersion, getActiveAppUserId, isAccountTransitioning, subscribeAccountTransition } from '../lib/accountState';
import { markTrainingRun, offerTrainingBridge } from '../lib/trainingRunBridge';

export function TrainingRunBridgeLauncher() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const key = useRoute().key;
  const [identity, setIdentity] = useState<{ owner: string; epoch: number } | null>(null);

  useEffect(() => {
    if (!key || !navigation || isAccountTransitioning()) return;
    const epoch = getAccountTransitionVersion();
    let mounted = true;
    let unmark: (() => void) | undefined;
    void getActiveAppUserId().then((owner) => {
      if (!mounted || !owner || isAccountTransitioning() || epoch !== getAccountTransitionVersion()) return;
      unmark = markTrainingRun(key, owner, epoch);
      setIdentity({ owner, epoch });
    }).catch(() => undefined);
    const unsubscribe = subscribeAccountTransition(() => { unmark?.(); setIdentity(null); });
    return () => { mounted = false; unmark?.(); unsubscribe(); };
  }, [key, navigation]);

  if (!navigation || !key || !identity) return null;
  return (
    <Button
      variant="secondary"
      title={t('trainingBridge.title')}
      onPress={() => {
        const state = navigation.getState();
        const nonce = state && identity && !isAccountTransitioning() && identity.epoch === getAccountTransitionVersion()
          ? offerTrainingBridge(state, key, identity.owner, identity.epoch)
          : undefined;
        if (nonce) router.push({ pathname: '/training-in-progress', params: { ticket: nonce } });
      }}
    />
  );
}
