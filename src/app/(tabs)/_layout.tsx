import { Tabs } from 'expo-router/js-tabs';
import { useTranslation } from 'react-i18next';

import { EdTabBar } from '../../components/EdTabBar';
import { FONT_FAMILY, useColors } from '../../theme';

export default function TabsLayout() {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <Tabs
      tabBar={(props) => <EdTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        headerStyle: { backgroundColor: c.background },
        headerTitleStyle: { color: c.text, fontFamily: FONT_FAMILY, fontWeight: '700' },
        headerShadowVisible: false,
        sceneStyle: { backgroundColor: c.edBackground },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('tabs.today') }} />
      <Tabs.Screen name="progress" options={{ title: t('tabs.progress') }} />
      <Tabs.Screen name="log" options={{ title: t('tabs.log') }} />
      <Tabs.Screen name="coach" options={{ title: t('tabs.coach') }} />
      <Tabs.Screen name="settings" options={{ title: t('tabs.settings') }} />
    </Tabs>
  );
}
