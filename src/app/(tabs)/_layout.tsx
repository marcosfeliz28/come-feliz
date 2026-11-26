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
  // One fifth of the bar (five tabs, side padding aside), at most 90: the label may use the button's own padding too.
  const labelWidth = Math.min(90, Math.floor((width - side * 2) / 5));
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.textMuted,
        // 64 points above the safe area (49 by default; the labels are 16): the brand font is taller than the system one
        // and its descenders were cut. The bar adds the safe area as padding, so it is part of the height.
        tabBarStyle: { backgroundColor: c.surface, borderTopColor: c.border, height: 64 + insets.bottom, paddingHorizontal: side },
        // The button keeps 5 points of padding at each side that the bar does not let us change: the label takes them back so «Progreso» fits at 16.
        tabBarLabelStyle: { fontFamily: FONT_FAMILY, fontWeight: '500', fontSize: 16, width: labelWidth, maxWidth: labelWidth, marginHorizontal: -5, textAlign: 'center' },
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
