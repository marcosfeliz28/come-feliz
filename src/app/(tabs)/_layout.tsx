import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router/js-tabs';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LogTabButton } from '../../components/LogTabButton';
import { FONT_FAMILY, useColors } from '../../theme';

export default function TabsLayout() {
  const { t } = useTranslation();
  const c = useColors();
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.textMuted,
        // 56 points above the safe area (49 by default): the brand font is taller than the system one
        // and its descenders were cut. The bar adds the safe area as padding, so it is part of the height.
        tabBarStyle: { backgroundColor: c.surface, borderTopColor: c.border, height: 56 + insets.bottom },
        tabBarLabelStyle: { fontFamily: FONT_FAMILY, fontWeight: '600', fontSize: 11 },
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
          tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'home' : 'home-outline'} size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: t('tabs.progress'),
          headerShown: false,
          tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'stats-chart' : 'stats-chart-outline'} size={size} color={color} />,
        }}
      />
      <Tabs.Screen name="log" options={{ title: t('tabs.log'), tabBarButton: () => <LogTabButton /> }} />
      <Tabs.Screen
        name="coach"
        options={{
          title: t('tabs.coach'),
          headerShown: false,
          tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'chatbubbles' : 'chatbubbles-outline'} size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t('tabs.settings'),
          headerShown: false,
          tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'settings' : 'settings-outline'} size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
