import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Platform, Pressable, View, type ImageSourcePropType } from 'react-native';

import { BRAND } from '../config';
import type { StartTab } from '../lib/plans';
import { font, spacing } from '../theme';
import { galaxy, galaxyRadius } from '../theme/galaxy';
import { FloatingArt, GBody, GButton, GalaxyScreen, GTitle, HeartbeatLine, Medallion } from './Galaxy';
import { Text } from './typography';

const HERO = require('../../assets/plans/hero-orbita.webp') as ImageSourcePropType;
const MEDAL_PLAN = require('../../assets/plans/medalla-plan.webp') as ImageSourcePropType;
const MEDAL_COUNTER = require('../../assets/plans/medalla-contador.webp') as ImageSourcePropType;

/**
 * The first screen with the plans preview on (proposal v2, section 1, in the style approved on
 * 4 October 2026): the orbit of food, exercise and progress around the brand's smile, and the two
 * paths. No tab bar here: it does not exist before the profile is saved.
 */
export function PlansWelcome({
  path,
  onPick,
  showError,
  onStart,
}: {
  path: StartTab | null;
  onPick: (path: StartTab) => void;
  showError: boolean;
  onStart: () => void;
}) {
  const { t } = useTranslation();
  const coach = BRAND.coachName.split(' ')[0];
  return (
    <GalaxyScreen header={false} contentStyle={{ gap: spacing.md }}>
      <FloatingArt source={HERO} aspectRatio={1050 / 534} maxHeight={260} framed />
      <GTitle size={font.page - 2}>{t('onboarding.welcomeTitle')}</GTitle>
      <GBody muted>{t('onboarding.welcomeBodyPlans')}</GBody>
      <Text style={{ color: galaxy.textMuted, fontSize: font.small }}>{t('onboarding.byCoach', { coach: BRAND.coachName })}</Text>
      <HeartbeatLine />
      <GTitle size={font.title}>{t('onboarding.pathTitle')}</GTitle>
      <View accessibilityRole="radiogroup" style={{ gap: spacing.md }}>
        <PathOption
          image={MEDAL_PLAN}
          title={t('onboarding.pathPlans', { coach })}
          subtitle={t('onboarding.pathPlansHint')}
          selected={path === 'plans'}
          onPress={() => onPick('plans')}
        />
        <PathOption
          image={MEDAL_COUNTER}
          title={t('onboarding.pathCounter')}
          subtitle={t('onboarding.pathCounterHint')}
          selected={path === 'today'}
          onPress={() => onPick('today')}
        />
      </View>
      <Text style={{ color: showError ? galaxy.food : galaxy.textMuted, fontSize: font.small }} accessibilityLiveRegion="polite">
        {t(showError ? 'onboarding.pathRequired' : 'onboarding.pathChange')}
      </Text>
      <GButton title={t('onboarding.start')} onPress={onStart} style={{ marginTop: spacing.md }} />
    </GalaxyScreen>
  );
}

/** One of the two paths: the whole card is the radio button; the choice has a border and a check. */
function PathOption({ image, title, subtitle, selected, onPress }: { image: ImageSourcePropType; title: string; subtitle: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`${title}. ${subtitle}`}
      {...(Platform.OS === 'web' ? ({ 'aria-checked': selected } as object) : null)}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        padding: spacing.lg,
        borderRadius: galaxyRadius.card,
        borderWidth: selected ? 2 : 1,
        borderColor: selected ? galaxy.food : galaxy.border,
        backgroundColor: galaxy.card,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <Medallion source={image} size={60} />
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={{ color: galaxy.text, fontSize: font.body, fontWeight: '700' }}>{title}</Text>
        <Text style={{ color: galaxy.textMuted, fontSize: font.small, lineHeight: Math.round(font.small * 1.4) }}>{subtitle}</Text>
      </View>
      <View
        style={{
          width: 28,
          height: 28,
          borderRadius: 14,
          borderWidth: 2,
          borderColor: selected ? galaxy.food : galaxy.textMuted,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {selected && <Ionicons name="checkmark" size={18} color={galaxy.food} />}
      </View>
    </Pressable>
  );
}
