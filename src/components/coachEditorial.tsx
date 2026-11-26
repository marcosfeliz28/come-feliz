import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { ED_RADIUS, edType, useColors } from '../theme';
import { CardTitle, DisplayText, ED, EdCard, EdPhotoHero } from './editorial';
import { ED_PHOTOS } from './editorialPhotos';
import { Text } from './typography';

/**
 * The top of «Coach» (v2, designs 27/28): brand, title, «Acompañamiento a tu ritmo.» and ChatGPT's approved illustrative
 * consultation photo (24) with «Escena ilustrativa». The people are fictitious, never Marcos.
 */
export function CoachHero({ title, subtitle }: { title: string; subtitle: string }) {
  return <EdPhotoHero title={title} subtitle={subtitle} photo={ED_PHOTOS.coachHero} height={204} focusY={0.45} />;
}

/** The slot for the coach's photo: a circle with the initial. Marcos's portrait is pending, so nothing is invented here. */
export function CoachPhotoSlot({ size }: { size: number }) {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <View accessible accessibilityLabel={t('editorial.coachPhotoPending')} style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: c.edChart, alignItems: 'center', justifyContent: 'center' }}>
      <DisplayText style={[{ color: c.text }, edType('screenTitle'), { fontSize: Math.round(size * 0.48), lineHeight: Math.round(size * 0.56), letterSpacing: 0 }]}>M</DisplayText>
    </View>
  );
}

/** «Tu coach»: the initial circle, the title and «Foto de Marcos pendiente. Acompañamiento profesional…» (v2). */
export function CoachIntroCard() {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <EdCard style={{ flexDirection: 'row', alignItems: 'center', gap: 13, paddingVertical: 12, paddingHorizontal: ED.padCompact }}>
      <CoachPhotoSlot size={68} />
      <View style={{ flex: 1, gap: 3 }}>
        <CardTitle style={{ fontSize: 25, lineHeight: 28 }}>{t('editorial.coachCardTitle')}</CardTitle>
        <Text style={[{ color: c.edMuted }, edType('body'), { lineHeight: 20 }]}>{`${t('editorial.coachPhotoPending')}. ${t('editorial.coachCardText')}`}</Text>
      </View>
    </EdCard>
  );
}

/** The three service icons of the v2 design, drawn in code (outline, 1.8 stroke, action color). */
const SERVICE_ICON = {
  planes: 'M5 5h17v24H5zM10 5V3h7v2M9 12h8M9 18h9M9 24h6',
  retos: 'M6 5h22v7c0 7-5 11-11 11S6 19 6 12V5ZM6 8H2c0 5 2 8 6 8M28 8h4c0 5-2 8-6 8M17 23v6m-7 2h14',
  mensajes: 'M4 5h28v19H17L9 30v-6H4V5ZM10 14h2m4 0h2m4 0h2',
} as const;
export type CoachRowIcon = keyof typeof SERVICE_ICON;

type Row = { icon: CoachRowIcon; title: string; text: string; onPress: (() => void) | null };

/** «Planes» (opens the plan), «Retos» and «Mensajes» («Pronto», not buttons) as in the v2 design. */
export function CoachRows({ rows }: { rows: Row[] }) {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <View style={{ gap: 7 }}>
      {rows.map((r) => {
        const body = (
          <EdCard style={{ flexDirection: 'row', alignItems: 'center', gap: 11, minHeight: 64, paddingVertical: 9, paddingHorizontal: 13 }}>
            <Svg width={35} height={35} viewBox="0 0 34 34" accessible={false}>
              <Path d={SERVICE_ICON[r.icon]} stroke={c.edPeach} strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </Svg>
            <View style={{ flex: 1, gap: 2 }}>
              <CardTitle style={{ fontSize: 20, lineHeight: 22 }}>{r.title}</CardTitle>
              <Text style={[{ color: c.edMuted }, edType('body'), { lineHeight: 20 }]}>{r.text}</Text>
            </View>
            {r.onPress ? (
              <MaterialCommunityIcons name="chevron-right" size={28} color={c.edPeach} />
            ) : (
              <Text style={[{ color: c.edPeach }, edType('button')]}>{t('editorial.coachSoonShort')}</Text>
            )}
          </EdCard>
        );
        return r.onPress ? (
          <Pressable key={r.title} onPress={r.onPress} accessibilityRole="button" accessibilityLabel={`${r.title}. ${r.text}`} accessibilityHint={t('editorial.opensScreen')} style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
            {body}
          </Pressable>
        ) : (
          <View key={r.title} accessible accessibilityLabel={`${r.title}. ${t('editorial.comingSoon')}`}>
            {body}
          </View>
        );
      })}
    </View>
  );
}

/** «Ver servicios →»: the wide button at the end of «Coach» (ink in light, cream in dark, as in designs 27/28). */
export function ServicesButton({ onPress }: { onPress: () => void }) {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t('editorial.coachServices')}
      style={({ pressed }) => ({ minHeight: 52, borderRadius: ED_RADIUS.button, backgroundColor: c.text, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 16, opacity: pressed ? 0.85 : 1 })}
    >
      <Text style={[{ color: c.edBackground }, edType('button')]}>{`${t('editorial.coachServices')} →`}</Text>
    </Pressable>
  );
}
