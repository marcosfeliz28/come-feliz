import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '../components/typography';
import { areaEntry, type AreaId } from '../lib/navigation';
import { useApp } from '../store/app';
import { CONTENT_MAX_WIDTH, font, radius, useColors } from '../theme';

type AreaCopy = {
  id: AreaId;
  icon: keyof typeof Ionicons.glyphMap;
  es: { title: string; body: string };
  en: { title: string; body: string };
};

const AREAS: AreaCopy[] = [
  { id: 'macros', icon: 'restaurant-outline', es: { title: 'Comidas', body: 'Tu día, macros y registro.' }, en: { title: 'Food', body: 'Your day, macros and log.' } },
  { id: 'movement', icon: 'barbell-outline', es: { title: 'Ejercicio', body: 'Biblioteca y rutinas.' }, en: { title: 'Exercise', body: 'Library and routines.' } },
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
  const gap = compact ? 10 : 12;
  const cardWidth = Math.min(330, (Math.min(width, CONTENT_MAX_WIDTH + horizontal * 2) - horizontal * 2 - gap) / 2);

  const open = (area: AreaId) => router.push(areaEntry(area, hasProfile) as Href);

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
            {hasProfile
              ? spanish
                ? 'Tus datos siguen dentro de cada área.'
                : 'Your data stays inside each area.'
              : spanish
                ? 'Explora el Inicio sin formularios. Solo pediremos datos al entrar a una acción personal.'
                : 'Explore Home without forms. We only ask for data when you enter a personal action.'}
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

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>
          {AREAS.map((area) => {
            const copy = spanish ? area.es : area.en;
            return (
              <Pressable
                key={area.id}
                onPress={() => open(area.id)}
                accessibilityRole="button"
                accessibilityLabel={copy.title}
                accessibilityHint={copy.body}
                style={({ pressed }) => ({
                  width: cardWidth,
                  minHeight: compact ? 96 : 104,
                  padding: compact ? 12 : 14,
                  gap: compact ? 6 : 8,
                  borderRadius: radius.lg,
                  borderWidth: 1,
                  borderColor: c.border,
                  backgroundColor: pressed ? c.surfaceAlt : c.surface,
                  opacity: pressed ? 0.76 : 1,
                })}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: compact ? 36 : 40 }}>
                  <View
                    style={{
                      width: compact ? 36 : 40,
                      height: compact ? 36 : 40,
                      borderRadius: 20,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: c.primarySoft,
                    }}
                  >
                    <Ionicons name={area.icon} size={compact ? 19 : 21} color={c.primary} />
                  </View>
                  <Text style={{ flex: 1, color: c.text, fontSize: font.large, lineHeight: font.large + 5, fontWeight: '700' }}>
                    {copy.title}
                  </Text>
                </View>
                <Text style={{ color: c.textMuted, fontSize: font.small, lineHeight: font.small + 5 }}>{copy.body}</Text>
              </Pressable>
            );
          })}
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
