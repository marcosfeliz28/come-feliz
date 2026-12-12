import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, useWindowDimensions, View, type ImageSourcePropType, type LayoutChangeEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { COACHES, teamNames } from '../lib/coaches';
import { ED_RADIUS, edType, isWide, type, useColors } from '../theme';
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
  const { width } = useWindowDimensions();
  const title1 = edType('screenTitle', { wide: isWide(width) });
  const photo = ED_PHOTOS.coachPortrait;
  return (
    <View style={{ gap: 12 }}>
      <View style={{ height: insets.top + 5 }} />
      <View style={{ gap: 5 }}>
        <EdBrand look="split" right={right} />
        <View style={{ paddingHorizontal: ED.inset, gap: 2 }}>
          <DisplayText accessibilityRole="header" numberOfLines={2} style={[{ color: c.text }, title1, { lineHeight: Math.round(Number(title1.fontSize) * 1.02) }]}>
            {title}
          </DisplayText>
          <Text style={[{ color: c.edMuted }, edType('body'), { lineHeight: Math.round(Number(edType('body').fontSize) * 1.25) }]}>{subtitle}</Text>
        </View>
      </View>
      <View>
        <View accessible accessibilityRole="image" accessibilityLabel={t('editorial.coachPhotoAlt')} testID="coach-hero-photo" style={{ height: Math.round(column / photo.ratio), marginHorizontal: ED.margin, borderRadius: ED.photoRadius, overflow: 'hidden', backgroundColor: c.edTile }}>
          <CoverPhoto source={photo.large} ratio={photo.ratio} />
        </View>
      </View>
    </View>
  );
}

/** Marcos Feliz: the circle with his initials (his photo comes later), the name and the role (never «médico» or «nutricionista»). */
export function CoachIdentity() {
  const { t, i18n } = useTranslation();
  const c = useColors();
  // Audit point 65: Marcos and Génesis attend the plans together (their photo is the hero above).
  const names = teamNames(i18n.language ?? 'es');
  // The initials grow with the phone's text size (capped at 1.5, like the text): the circle grows with them, and from 1.3 up the two circles no longer overlap.
  const { fontScale } = useWindowDimensions();
  // The app's own «Muy grande» enlarges the initials as well (type.title follows it, 18 at «Normal»): the circle grows with both and
  // the two never overlap once the letters are bigger than at «Normal» (QA 70/71: GV still covered the F of MF).
  const appGrow = Number(type.title.fontSize) / 18;
  const grow = Math.min(Math.max(fontScale, 1), 1.5) * Math.max(appGrow, 1);
  const size = Math.round(52 * grow);
  const overlap = grow > 1.1 ? 6 : -12;
  return (
    <View accessible accessibilityLabel={`${names}. ${t('coach.roleTeam')}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
      <View style={{ flexDirection: 'row' }}>
        {[COACHES.marcos, COACHES.genesis].map((who, i) => (
          <View
            key={who.initials}
            testID="coach-avatar"
            style={{ width: size, height: size, borderRadius: size / 2, marginLeft: i === 0 ? 0 : overlap, backgroundColor: c.edChart, borderWidth: 1, borderColor: c.edBorder, alignItems: 'center', justifyContent: 'center' }}
          >
            <DisplayText numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={[{ color: c.text }, type.title, { letterSpacing: 0 }]}>{who.initials}</DisplayText>
          </View>
        ))}
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <DisplayText style={[{ color: c.text }, type.title]}>{names}</DisplayText>
        <Text style={[{ color: c.edMuted }, edType('body')]}>{t('coach.roleTeam')}</Text>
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
