import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Platform, Pressable, View, useWindowDimensions, type ImageSourcePropType } from 'react-native';

import { BRAND } from '../config';
import type { StartTab } from '../lib/plans';
import { edType, font, spacing, typeSize, useIsLight } from '../theme';
import { galaxy, galaxyRadius } from '../theme/galaxy';
import { GBody, GButton, GalaxyScreen, GTitle, HeartbeatLine, Medallion } from './Galaxy';
import { LogoCEntrance } from './LogoCEntrance';
import { D1_CAMINATA, D1_COMPACT_BELOW, D1_RATIO } from './paqueteUnico';
import { Text } from './typography';
import { ScreenImage } from './ScreenImage';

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
      {/* D1 (P-PAQUETE-UNICO): the logo C and the name on top, then the photo. The logo enters once (C2); with «Reducir movimiento» it is still. */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <LogoCEntrance size={64} />
        <Text style={[edType('brand'), { color: galaxy.text, flexShrink: 1 }]}>
          {BRAND.appName}
        </Text>
      </View>
      <WelcomePhoto />
      <GTitle size={typeSize('title')}>{t('onboarding.welcomeTitle')}</GTitle>
      <GBody muted>{t('onboarding.welcomeBodyPlans')}</GBody>
      <Text style={{ color: galaxy.textMuted, fontSize: font.meta }}>{t('onboarding.byCoach', { coach: BRAND.coachName })}</Text>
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

/**
 * D1: the whole walking photo, framed by the file itself (no crop: `contain` inside a box with the file's own ratio, so legs and feet
 * always show). The 292 × 200 file on narrow windows, the 704 × 568 one otherwise; light or dark with the theme. Decorative: the texts are the app's.
 */
function WelcomePhoto() {
  const light = useIsLight();
  const { width } = useWindowDimensions();
  const size = width < D1_COMPACT_BELOW ? 'compact' : 'large';
  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={{ width: '100%', maxWidth: 440, alignSelf: 'center', aspectRatio: D1_RATIO[size] }}>
      <ScreenImage resizeMethod="resize"
        testID="welcome-d1-photo"
        source={D1_CAMINATA[light ? 'light' : 'dark'][size]}
        accessible={false}
        accessibilityIgnoresInvertColors
        resizeMode="contain"
        style={{ width: '100%', height: '100%' }}
      />
    </View>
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
        <Text style={{ color: galaxy.text, fontSize: font.body, fontWeight: '600' }}>{title}</Text>
        <Text style={{ color: galaxy.textMuted, fontSize: font.meta, lineHeight: Math.round(font.meta * 1.4) }}>{subtitle}</Text>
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
