import { router, Stack, useLocalSearchParams, useNavigation, useRoute } from 'expo-router';
import { useEffect, useRef, useState } from 'react';

import { Button, PageHeader, Screen } from '../components/ui';
import { currentLocale } from '../i18n';
import { getAccountTransitionVersion, getActiveAppUserId, isAccountTransitioning, subscribeAccountTransition } from '../lib/accountState';
import { verifyTrainingBridge } from '../lib/trainingRunBridge';

export default function TrainingInProgressScreen() {
  const es = currentLocale() === 'es';
  const navigation = useNavigation();
  const key = useRoute().key;
  const ticketValue = useLocalSearchParams<{ ticket?: string }>().ticket;
  const ticket = typeof ticketValue === 'string' ? ticketValue : '';
  const [ready, setReady] = useState(false);
  const changingRoute = useRef(false);

  useEffect(() => {
    if (!navigation || !key || !ticket) return;
    let mounted = true;
    let check = 0;
    const refresh = async () => {
      const request = ++check;
      setReady(false);
      if (isAccountTransitioning()) return;
      const epoch = getAccountTransitionVersion();
      const owner = await getActiveAppUserId().catch(() => null);
      if (!mounted || request !== check || !owner || isAccountTransitioning() || epoch !== getAccountTransitionVersion()) return;
      const state = navigation.getState();
      setReady(!!state && verifyTrainingBridge(state, key, ticket, owner, epoch, true));
    };
    void refresh();
    const onFocus = navigation.addListener('focus', () => { changingRoute.current = false; void refresh(); });
    const onBlur = navigation.addListener('blur', () => { check++; setReady(false); });
    const account = subscribeAccountTransition(() => { void refresh(); });
    return () => { mounted = false; onFocus(); onBlur(); account(); };
  }, [navigation, key, ticket]);

  const fallback = () => router.dismissTo('/(tabs)/training');
  const changeRoute = async (action: 'continue' | 'log') => {
    if (!navigation || !key || changingRoute.current) return;
    changingRoute.current = true;
    const epoch = getAccountTransitionVersion();
    const owner = await getActiveAppUserId().catch(() => null);
    const state = navigation.getState();
    // Ignore stale presses after another route has already covered this bridge.
    if (!state || state.routes[state.index]?.key !== key) { changingRoute.current = false; return; }
    if (!owner || isAccountTransitioning() || epoch !== getAccountTransitionVersion() ||
      !verifyTrainingBridge(state, key, ticket, owner, epoch)) return fallback();
    if (action === 'continue') navigation.goBack();
    else router.push({ pathname: '/workout-library', params: { intent: 'log' } });
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <PageHeader title={es ? 'Entrenar' : 'Train'} />
      {ready ? (
        <Button title={es ? 'Continuar rutina' : 'Continue routine'} icon="play-outline" onPress={() => { void changeRoute('continue'); }} />
      ) : (
        <Button title={es ? 'Ir a Entrenar' : 'Go to Train'} onPress={fallback} />
      )}
      {ready && (
        <Button variant="secondary" title={es ? 'Registrar aparte' : 'Log separately'} icon="create-outline"
          onPress={() => { void changeRoute('log'); }} />
      )}
    </Screen>
  );
}
