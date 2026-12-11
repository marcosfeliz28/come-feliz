import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, useWindowDimensions, View, type ImageSourcePropType } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { REALISTAS } from '../components/approvedObjects';
import { CoverPhoto, ED, EdBrand, EdScreen, EdTitle, Fade } from '../components/editorial';
import { ED_PHOTOS } from '../components/editorialPhotos';
import { ScreenImage } from '../components/ScreenImage';
import { Text } from '../components/typography';
import { Columns, SectionTitle } from '../components/ui';
import { areaEntry, type AreaId } from '../lib/navigation';
import { useApp } from '../store/app';
import { DENSITY, ED_RADIUS, edType, isWide, palettes, typeSize, useColors } from '../theme';

/** The words of each action are in the translations (`homeCompact.actions.<id>`, L3-38). */
type HomeAction = {
  id: AreaId | 'log';
  /** A realistic object (QA 11 Dec 2026, group 1) in place of the line icon. */
  icon: ImageSourcePropType;
};

const PRIMARY: HomeAction[] = [
  { id: 'log', icon: REALISTAS.plato },
  { id: 'movement', icon: REALISTAS.mancuerna },
  { id: 'macros', icon: REALISTAS.calculadora },
];
const SECONDARY: HomeAction[] = [
  { id: 'plans', icon: REALISTAS.portapapeles },
  { id: 'coach', icon: REALISTAS.silbato },
  { id: 'progress', icon: REALISTAS.cinta },
  { id: 'settings', icon: REALISTAS.engranaje },
];

/** The words over the photo of «Tu día»: white on the dark veil, the same in light and dark. */
const ON_PHOTO = '#FFFFFF';
const VEIL = palettes.dark.edBackground;

/**
 * Inicio «¿Qué quieres hacer?» in the editorial design of the tabs (Hoy, Ajustes, Suplementos; audit of 8 Dec 2026, §4.6): the
 * brand and the serif title, «Tu día» as the photo card, the three main actions as cards with their icon on a tile, and «Más
 * opciones» under a bold heading as a grid of compact tiles. One design in light and dark: only the colors change. The destinations and
 * their words are the ones Inicio already had.
 */
export default function HomeScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const { t } = useTranslation();
  const hasProfile = useApp((state) => state.profile !== null);
  const wide = isWide(width);
  // A tile keeps its word whole: one per row on the narrowest phones (320) and with enlarged text («Grande», the phone's size).
  const oneColumn = width < 360 || fontScale > 1.15 || typeSize('label') > 14;

  const open = (area: HomeAction['id']) => {
    if (area === 'log') {
      router.push(hasProfile ? '/log' : { pathname: '/onboarding', params: { returnTo: '/log' } });
      return;
    }
    router.push(areaEntry(area, hasProfile) as Href);
  };
  const copyOf = (id: HomeAction['id']) => ({ title: t(`homeCompact.actions.${id}.title`), body: t(`homeCompact.actions.${id}.body`) });

  /** The round tile that holds an action's icon (decorative: the card's title names it). */
  const iconTile = (icon: HomeAction['icon'], size: number) => (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: c.objectChip, alignItems: 'center', justifyContent: 'center' }}
    >
      <ScreenImage resizeMethod="resize" source={icon} accessible={false} resizeMode="contain" style={{ width: Math.round(size * 0.8), height: Math.round(size * 0.8) }} />
    </View>
  );

  const primaryCard = (action: HomeAction) => {
    const copy = copyOf(action.id);
    return (
      <Pressable
        key={action.id}
        onPress={() => open(action.id)}
        accessibilityRole="button"
        accessibilityLabel={copy.title}
        accessibilityHint={copy.body}
        style={({ pressed }) => ({
          // Density (owner, Dec 2026): compact rows, 64 at most, 12 inside (src/__tests__/screens/homeCompact.test.tsx).
          minHeight: 60,
          paddingHorizontal: 12,
          paddingVertical: 8,
          borderRadius: ED_RADIUS.card,
          borderWidth: 1,
          borderColor: c.edBorder,
          backgroundColor: pressed ? c.edTile : c.edCard,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
        })}
      >
        {iconTile(action.icon, 40)}
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <Text style={[{ color: c.text }, edType('label'), { fontWeight: '600' }]}>{copy.title}</Text>
          <Text style={[{ color: c.edMuted }, edType('note')]}>{copy.body}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={c.text} accessible={false} importantForAccessibility="no" />
      </Pressable>
    );
  };

  const secondaryTile = (action: HomeAction) => {
    const copy = copyOf(action.id);
    return (
      <Pressable
        key={action.id}
        onPress={() => open(action.id)}
        accessibilityRole="button"
        accessibilityLabel={copy.title}
        accessibilityHint={copy.body}
        style={({ pressed }) => ({
          flexGrow: 1,
          flexBasis: oneColumn ? '100%' : wide ? '22%' : '45%',
          minHeight: 56,
          paddingHorizontal: 12,
          paddingVertical: 8,
          borderRadius: ED_RADIUS.card,
          borderWidth: 1,
          borderColor: c.edBorder,
          backgroundColor: pressed ? c.edTile : c.edCard,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
        })}
      >
        {iconTile(action.icon, 36)}
        <Text style={[{ flex: 1, minWidth: 0, color: c.text }, edType('label'), { fontWeight: '600' }]}>{copy.title}</Text>
      </Pressable>
    );
  };

  return (
    <EdScreen wide contentStyle={{ paddingBottom: Math.max(ED.group, insets.bottom + DENSITY.section) }}>
      <EdBrand leafFirst linkHome={false} />
      <EdTitle title={t('homeCompact.question')} />

      <View style={{ paddingHorizontal: ED.margin, gap: ED.gap }}>
        {hasProfile ? (
          <Pressable
            onPress={() => router.push('/today')}
            accessibilityRole="button"
            accessibilityLabel={t('homeCompact.yourDay')}
            accessibilityHint={t('homeCompact.yourDayHint')}
            style={({ pressed }) => ({
              minHeight: 176,
              borderRadius: ED.photoRadius,
              overflow: 'hidden',
              borderWidth: 1,
              borderColor: c.edBorder,
              justifyContent: 'flex-end',
              opacity: pressed ? 0.9 : 1,
            })}
          >
            <CoverPhoto source={ED_PHOTOS.plate.large} ratio={ED_PHOTOS.plate.ratio} focusX={0.5} focusY={0.45} />
            <Fade color={VEIL} from={0.05} to={0.9} style={{ top: '25%' }} />
            <View style={{ padding: ED.padCompact, flexDirection: 'row', alignItems: 'flex-end', gap: 12 }}>
              <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
                <Text style={[{ color: ON_PHOTO }, edType('cardTitle')]}>{t('homeCompact.yourDay')}</Text>
                <Text style={[{ color: ON_PHOTO }, edType('body')]}>{t('homeCompact.yourDayBody')}</Text>
              </View>
              <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: c.edMint, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="arrow-forward" size={24} color={c.edOnMint} accessible={false} importantForAccessibility="no" />
              </View>
            </View>
          </Pressable>
        ) : null}

        {/* Two columns from 768 dp (laptop, tablet, web); one on phones. */}
        <Columns gap={ED.gap}>{PRIMARY.map(primaryCard)}</Columns>
      </View>

      <View style={{ paddingHorizontal: ED.margin, paddingTop: DENSITY.section - ED.gap, gap: ED.gap }}>
        <SectionTitle>{t('homeCompact.moreOptions')}</SectionTitle>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: ED.gap }}>{SECONDARY.map(secondaryTile)}</View>
        {!hasProfile ? <Text style={[{ color: c.edMuted }, edType('note')]}>{t('homeCompact.guestNote')}</Text> : null}
      </View>
    </EdScreen>
  );
}
