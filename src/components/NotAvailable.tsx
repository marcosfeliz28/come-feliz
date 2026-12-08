import { router, Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, EmptyState, Screen } from './ui';

/**
 * A link to a screen that does not exist, or that this version of the app does not offer (UI audit of 8 Dec 2026, A22 and
 * A23): a kind «No disponible» with a way back, never expo-router's «Unmatched Route» or a blank page without Back. Draws its
 * own top inset because these screens have no header.
 */
export function NotAvailable() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const home = () => router.replace('/');
  const back = () => (router.canGoBack() ? router.back() : home());
  return (
    <Screen contentStyle={{ paddingTop: insets.top + 16 }}>
      <Stack.Screen options={{ headerShown: false }} />
      <EmptyState icon="compass-outline" title={t('notAvailable.title')} text={t('notAvailable.text')} />
      <View style={{ gap: 8 }}>
        <Button title={t('common.back')} icon="arrow-back" variant="secondary" onPress={back} />
        <Button title={t('notAvailable.home')} icon="home-outline" onPress={home} />
      </View>
    </Screen>
  );
}
