import { Tabs } from 'expo-router/js-tabs';
import { useTranslation } from 'react-i18next';
import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LogTabButton } from '../../components/LogTabButton';
import { TabIcon } from '../../components/TabIcon';
import { tabBarSidePadding } from '../../lib/webLayout';
import { FONT_FAMILY, useColors } from '../../theme';

export default function TabsLayout() {
  const { t } = useTranslation();
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const side = tabBarSidePadding(width);
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.textMuted,
        // 64 points above the safe area (49 by default; the labels are 16): the brand font is taller than the system one
        // and its descenders were cut. The bar adds the safe area as padding, so it is part of the height.
        tabBarStyle: { backgroundColor: c.surface, borderTopColor: c.border, height: 64 + insets.bottom, paddingHorizontal: side },
        tabBarLabelStyle: { fontFamily: FONT_FAMILY, fontWeight: '600', fontSize: 16 },
        headerStyle: { backgroundColor: c.background },
        headerTitleStyle: { color: c.text, fontFamily: FONT_FAMILY, fontWeight: '700' },
        headerShadowVisible: false,
        sceneStyle: { backgroundColor: c.background },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('tabs.today'),
          headerShown: false,
          tabBarIcon: ({ color, size, focused }) => <TabIcon name="hoy" size={size} color={color} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: t('tabs.progress'),
          headerShown: false,
          tabBarIcon: ({ color, size, focused }) => <TabIcon name="progreso" size={size} color={color} focused={focused} />,
        }}
      />
      <Tabs.Screen name="log" options={{ title: t('tabs.log'), tabBarButton: () => <LogTabButton /> }} />
      <Tabs.Screen
        name="coach"
        options={{
          title: t('tabs.coach'),
          headerShown: false,
          tabBarIcon: ({ color, size, focused }) => <TabIcon name="coach" size={size} color={color} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t('tabs.settings'),
          headerShown: false,
          tabBarIcon: ({ color, size, focused }) => <TabIcon name="ajustes" size={size} color={color} focused={focused} />,
        }}
      />
    </Tabs>
  );
}
