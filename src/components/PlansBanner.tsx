import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Image, Pressable, View, type ImageSourcePropType } from 'react-native';

import { font, spacing } from '../theme';
import { galaxy, galaxyRadius } from '../theme/galaxy';
import { Text } from './typography';

const ART = require('../../assets/plans/reto-21.webp') as ImageSourcePropType;

/** The way into «Retos y planes» from the coach tab: a dark card in the area's own style. */
export function PlansBanner() {
  const { t } = useTranslation();
  const title = t('plans.sectionTitle');
  const text = t('plans.hub.banner');
  return (
    <Pressable
      onPress={() => router.push('/plans')}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${text}`}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        padding: spacing.lg,
        borderRadius: galaxyRadius.card,
        borderWidth: 1,
        borderColor: galaxy.border,
        backgroundColor: galaxy.card,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <View style={{ flex: 1, gap: spacing.xs }}>
        <Text style={{ color: galaxy.food, fontSize: font.meta, fontWeight: '700', letterSpacing: 1.6, textTransform: 'uppercase' }}>{t('plans.previewBadge')}</Text>
        <Text style={{ color: galaxy.text, fontSize: font.title, fontWeight: '700' }}>{title}</Text>
        <Text style={{ color: galaxy.textMuted, fontSize: font.small, lineHeight: Math.round(font.small * 1.4) }}>{text}</Text>
      </View>
      <Image source={ART} accessible={false} style={{ width: 96, height: 48 }} resizeMode="contain" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
      <Ionicons name="chevron-forward" size={20} color={galaxy.textMuted} />
    </Pressable>
  );
}
