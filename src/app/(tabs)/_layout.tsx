import { Tabs } from 'expo-router/js-tabs';
import { useTranslation } from 'react-i18next';

import { EdTabBar } from '../../components/EdTabBar';
import { FONT_FAMILY, useColors } from '../../theme';

export default function TabsLayout() {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <Tabs
      // Back from Progreso or Ajustes returns to the area they were opened from.
      backBehavior="history"
      tabBar={(props) => <EdTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        headerStyle: { backgroundColor: c.background },
        headerTitleStyle: { color: c.text, fontFamily: FONT_FAMILY, fontWeight: '700' },
        headerShadowVisible: false,
        sceneStyle: { backgroundColor: c.edBackground },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('tabs.macros') }} />
      <Tabs.Screen name="training" options={{ title: t('tabs.exercises') }} />
      <Tabs.Screen name="log" options={{ title: t('tabs.log') }} />
      <Tabs.Screen name="plans" options={{ title: t('tabs.plans') }} />
      <Tabs.Screen name="coach" options={{ title: t('tabs.coach') }} />
      <Tabs.Screen name="progress" options={{ title: t('tabs.progress') }} />
      <Tabs.Screen name="settings" options={{ title: t('tabs.settings') }} />
    </Tabs>
  );
}
