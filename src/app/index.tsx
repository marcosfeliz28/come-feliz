import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '../components/typography';
import { areaEntry, type AreaId } from '../lib/navigation';
import { useApp } from '../store/app';
import { CONTENT_MAX_WIDTH, font, radius, useColors } from '../theme';

type HomeAction = {
  id: AreaId | 'log';
  icon: keyof typeof Ionicons.glyphMap;
  es: { title: string; body: string };
  en: { title: string; body: string };
};

const PRIMARY: HomeAction[] = [
  { id: 'log', icon: 'restaurant-outline', es: { title: 'Registrar comida', body: 'Añade alimentos a tu diario.' }, en: { title: 'Log food', body: 'Add foods to your diary.' } },
  { id: 'movement', icon: 'barbell-outline', es: { title: 'Entrenar', body: 'Ejercicios y rutinas.' }, en: { title: 'Train', body: 'Exercises and routines.' } },
  { id: 'macros', icon: 'calculator-outline', es: { title: 'Macros', body: 'Calcula tus metas de nutrición.' }, en: { title: 'Macros', body: 'Calculate your nutrition targets.' } },
];
const SECONDARY: HomeAction[] = [
  { id: 'plans', icon: 'map-outline', es: { title: 'Planes', body: 'Explora y abre tus planes.' }, en: { title: 'Plans', body: 'Explore and open your plans.' } },
  { id: 'coach', icon: 'chatbubbles-outline', es: { title: 'Coach', body: 'Mensajes y revisiones.' }, en: { title: 'Coach', body: 'Messages and reviews.' } },
  { id: 'progress', icon: 'trending-up-outline', es: { title: 'Progreso', body: 'Evolución y medidas.' }, en: { title: 'Progress', body: 'Trends and measurements.' } },
  { id: 'settings', icon: 'settings-outline', es: { title: 'Ajustes', body: 'Perfil y preferencias.' }, en: { title: 'Settings', body: 'Profile and preferences.' } },
];

export default function HomeScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { i18n } = useTranslation();
  const hasProfile = useApp((state) => state.profile !== null);
  const spanish = !(i18n.resolvedLanguage ?? i18n.language ?? 'es').toLowerCase().startsWith('en');
  const horizontal = width < 600 ? 16 : 20;
  const compact = width < 600;

  const open = (area: HomeAction['id']) => {
    if (area === 'log') {
      router.push(hasProfile ? '/log' : { pathname: '/onboarding', params: { returnTo: '/log' } });
      return;
    }
    router.push(areaEntry(area, hasProfile) as Href);
  };

  const actionRow = (action: HomeAction, secondary: boolean) => {
    const copy = spanish ? action.es : action.en;
    return (
      <Pressable
        key={action.id}
        onPress={() => open(action.id)}
        accessibilityRole="button"
        accessibilityLabel={copy.title}
        accessibilityHint={copy.body}
        style={({ pressed }) => ({
          minHeight: secondary ? 48 : 58,
          paddingHorizontal: 12,
          paddingVertical: secondary ? 8 : 9,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: c.border,
          backgroundColor: pressed ? c.primarySoft : secondary ? c.background : c.surface,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
        })}
      >
        <Ionicons name={action.icon} size={secondary ? 19 : 21} color={c.primary} accessible={false} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={{ color: c.text, fontSize: font.body, lineHeight: font.body + 5, fontWeight: '700' }}>{copy.title}</Text>
          {!secondary && <Text style={{ color: c.textMuted, fontSize: font.small, lineHeight: font.small + 5 }}>{copy.body}</Text>}
        </View>
        <Ionicons name="chevron-forward" size={18} color={c.primary} accessible={false} />
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.background }} edges={['top', 'bottom']}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          width: '100%',
          maxWidth: CONTENT_MAX_WIDTH + horizontal * 2,
          alignSelf: 'center',
          paddingHorizontal: horizontal,
          paddingTop: Math.max(8, insets.top ? 4 : 12),
          paddingBottom: Math.max(24, insets.bottom + 16),
          gap: compact ? 10 : 14,
        }}
      >
        <View style={{ gap: compact ? 2 : 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: compact ? 40 : 44 }}>
            <Ionicons name="leaf-outline" size={compact ? 20 : 22} color={c.primary} />
            <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.large, fontWeight: '700' }}>
              Come Feliz
            </Text>
          </View>
          <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.title, lineHeight: font.title + 7, fontWeight: '700' }}>
            {spanish ? '¿Qué quieres hacer?' : 'What would you like to do?'}
          </Text>
          <Text style={{ color: c.textMuted, fontSize: font.body, lineHeight: font.body + 6 }}>
            {spanish ? 'Todo lo que necesitas para tu día.' : 'Everything you need for your day.'}
          </Text>
        </View>

        {hasProfile ? (
          <Pressable
            onPress={() => router.push('/today')}
            accessibilityRole="button"
            accessibilityLabel={spanish ? 'Tu día' : 'Your day'}
            accessibilityHint={spanish ? 'Abre tus comidas y registros del día.' : "Opens today's meals and log."}
            style={({ pressed }) => ({
              minHeight: 56,
              paddingHorizontal: compact ? 12 : 14,
              paddingVertical: 10,
              borderRadius: radius.lg,
              borderWidth: 1,
              borderColor: c.primary,
              backgroundColor: pressed ? c.primarySoft : c.surface,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              opacity: pressed ? 0.76 : 1,
            })}
          >
            <Ionicons name="today-outline" size={22} color={c.primary} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ color: c.text, fontSize: font.large, lineHeight: font.large + 5, fontWeight: '700' }}>
                {spanish ? 'Tu día' : 'Your day'}
              </Text>
              <Text style={{ color: c.textMuted, fontSize: font.small, lineHeight: font.small + 5 }}>
                {spanish ? 'Tus comidas, agua y registro diario.' : 'Your meals, water and daily log.'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={c.primary} />
          </Pressable>
        ) : null}

        <View style={{ gap: 8 }}>
          {PRIMARY.map((action) => actionRow(action, false))}
        </View>

        <View style={{ gap: 6 }}>
          <Text accessibilityRole="header" style={{ color: c.text, fontWeight: '700', fontSize: font.body }}>
            {spanish ? 'Más opciones' : 'More options'}
          </Text>
          {SECONDARY.map((action) => actionRow(action, true))}
        </View>

        {!hasProfile ? (
          <Text style={{ color: c.textMuted, fontSize: font.small, lineHeight: font.small + 5 }}>
            {spanish
              ? 'No se muestran registros, medidas, mensajes ni planes privados en modo invitado.'
              : 'Guest mode does not show private logs, measurements, messages, or plans.'}
          </Text>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
