import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View, type ImageSourcePropType, type LayoutChangeEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BRAND } from '../config';
import { ED_RADIUS, edType, useColors } from '../theme';
import { CoverPhoto, DisplayText, ED, EdBrand, useColumnWidth } from './editorial';
import { ED_PHOTOS } from './editorialPhotos';
import { ListRow, type ListIcon } from './coachServicesEditorial';
import { Text } from './typography';

/**
 * «Coach» as approved on 27 Nov 2026 (Sesión 2, designs 21, 22 and 51): brand, title, «Acompañamiento a tu ritmo.», the
 * illustrative consultation scene with «Escena ilustrativa» under it (fictitious people, never Marcos), Marcos's identity,
 * the three rows and, pinned above the tab bar, «Ver servicios».
 */
export function CoachHero({ title, subtitle, right }: { title: string; subtitle: string; right?: ReactNode }) {
  const { t } = useTranslation();
  const c = useColors();
  const insets = useSafeAreaInsets();
  const column = useColumnWidth();
  const photo = ED_PHOTOS.coachHero;
  return (
    <View style={{ gap: 12 }}>
      <View style={{ height: insets.top + 5 }} />
      <View style={{ gap: 5 }}>
        <EdBrand look="split" right={right} />
        <View style={{ paddingHorizontal: ED.inset, gap: 2 }}>
          <DisplayText accessibilityRole="header" numberOfLines={2} style={[{ color: c.text }, edType('screenTitle'), { lineHeight: Math.round(Number(edType('screenTitle').fontSize) * 1.02) }]}>
            {title}
          </DisplayText>
          <Text style={[{ color: c.edMuted }, edType('body'), { lineHeight: Math.round(Number(edType('body').fontSize) * 1.25) }]}>{subtitle}</Text>
        </View>
      </View>
      <View style={{ gap: 8 }}>
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ height: Math.round(column / photo.ratio), marginHorizontal: ED.margin, borderRadius: ED.photoRadius, overflow: 'hidden', backgroundColor: c.edTile }}>
          <CoverPhoto source={photo.large} ratio={photo.ratio} />
        </View>
        <Text style={[{ color: c.edMuted, paddingHorizontal: ED.inset }, edType('body')]}>{t('editorial.coachScene')}</Text>
      </View>
    </View>
  );
}

/** Marcos Feliz: the circle with his initials (his photo comes later), the name and the role (never «médico» or «nutricionista»). */
export function CoachIdentity() {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <View accessible accessibilityLabel={`${BRAND.coachName}. ${t('coach.role')}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
      <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: c.edChart, borderWidth: 1, borderColor: c.edBorder, alignItems: 'center', justifyContent: 'center' }}>
        <DisplayText style={[{ color: c.text }, edType('cardTitle'), { fontSize: 26, lineHeight: 30, letterSpacing: 0 }]}>{BRAND.coachInitials}</DisplayText>
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <DisplayText style={[{ color: c.text }, edType('cardTitle'), { fontSize: 25, lineHeight: 29 }]}>{BRAND.coachName}</DisplayText>
        <Text style={[{ color: c.edMuted }, edType('body')]}>{t('coach.role')}</Text>
      </View>
    </View>
  );
}

export type CoachRowIcon = ListIcon;
type Row = { icon: CoachRowIcon; photo?: ImageSourcePropType; title: string; text: string; onPress: (() => void) | null };

/** «Planes» (opens the plan), «Retos» and «Mensajes» («Pronto», not buttons): rows between hairlines. */
export function CoachRows({ rows }: { rows: Row[] }) {
  const { t } = useTranslation();
  return (
    <View>
      {rows.map((r, i) => (
        <ListRow
          key={r.title}
          first={i === 0}
          icon={r.icon}
          photo={r.photo}
          title={r.title}
          text={r.text}
          end={r.onPress ? undefined : t('editorial.coachSoonShort')}
          onPress={r.onPress}
          hint={r.onPress ? t('editorial.opensScreen') : undefined}
          label={r.onPress ? undefined : `${r.title}. ${t('editorial.comingSoon')}`}
        />
      ))}
    </View>
  );
}

/** «Ver servicios»: the wide button pinned above the tab bar (ink in light, cream in dark), with a hairline over it. */
export function ServicesButton({ onPress, onLayout }: { onPress: () => void; onLayout?: (event: LayoutChangeEvent) => void }) {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <View testID="coach-services-bar" onLayout={onLayout} style={{ borderTopWidth: 1, borderTopColor: c.edBorder, backgroundColor: c.edBackground, paddingHorizontal: ED.margin, paddingVertical: 12 }}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={t('editorial.coachServices')}
        style={({ pressed }) => ({ minHeight: 54, borderRadius: ED_RADIUS.button, backgroundColor: c.text, borderBottomWidth: 3, borderBottomColor: c.edMint, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, opacity: pressed ? 0.85 : 1 })}
      >
        <Text style={[{ color: c.edBackground }, edType('button')]}>{t('editorial.coachServices')}</Text>
      </Pressable>
    </View>
  );
}
