import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, useWindowDimensions, View, type ImageSourcePropType } from 'react-native';

import { cardTextColumn, shouldStackCard } from '../lib/coachLayout';

import { CONTENT_MAX_WIDTH, font, spacing } from '../theme';
import { galaxy, galaxyRadius } from '../theme/galaxy';
import { Text } from './typography';
import { ScreenImage } from './ScreenImage';

const ART = require('../../assets/plans/reto-21.webp') as ImageSourcePropType;

/** The way into «Retos y planes» from the coach tab: a dark card in the area's own style. */
export function PlansBanner() {
  const { t } = useTranslation();
  const title = t('plans.sectionTitle');
  const text = t('plans.hub.banner');
  const badge = t('plans.previewBadge');
  // Badge in capitals: when its longest word does not fit beside the 96 dp image, the image and the arrow go above the text
  // (full width) instead of squeezing it into a narrow column («CONTENID/O DE EJEMPLO»).
  const { width, fontScale } = useWindowDimensions();
  const stacked = shouldStackCard(
    cardTextColumn(Math.min(width, CONTENT_MAX_WIDTH), 20, spacing.lg, 96, spacing.md, spacing.md + 20 + 2),
    [{ text: badge, size: font.meta, tracking: 1.6 }],
    fontScale,
  );
  const art = <ScreenImage resizeMethod="resize" source={ART} accessible={false} style={{ width: 96, height: 48, borderRadius: 8 }} resizeMode="contain" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />;
  const chevron = <Ionicons name="chevron-forward" size={20} color={galaxy.textMuted} />;
  return (
    <Pressable
      onPress={() => router.push('/plans')}
      accessibilityRole="button"
      // The preview state comes first, so it is heard before the title and the description (audit E09).
      accessibilityLabel={`${t('plans.previewA11y')}. ${title}. ${text}`}
      style={({ pressed }) => ({
        flexDirection: stacked ? 'column' : 'row',
        alignItems: stacked ? 'stretch' : 'center',
        gap: spacing.md,
        padding: spacing.lg,
        borderRadius: galaxyRadius.card,
        borderWidth: 1,
        borderColor: galaxy.border,
        backgroundColor: galaxy.card,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      {stacked && (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          {art}
          {chevron}
        </View>
      )}
      <View style={stacked ? { gap: spacing.xs } : { flex: 1, gap: spacing.xs }}>
        <Text style={{ color: galaxy.food, fontSize: font.meta, fontWeight: '700', letterSpacing: 1.6, textTransform: 'uppercase' }}>{badge}</Text>
        <Text style={{ color: galaxy.text, fontSize: font.title, fontWeight: '700' }}>{title}</Text>
        <Text style={{ color: galaxy.textMuted, fontSize: font.small, lineHeight: Math.round(font.small * 1.4) }}>{text}</Text>
      </View>
      {!stacked && art}
      {!stacked && chevron}
    </Pressable>
  );
}
