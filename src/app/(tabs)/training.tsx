import { router, type Href } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, View, useWindowDimensions, type ImageSourcePropType } from 'react-native';

import { HIGGSFIELD_OBJECTS, REALISTAS, TANDA3_OBJECTS } from '../../components/approvedObjects';
import { ListRow, ServiceHeading } from '../../components/coachServicesEditorial';
import { DisplayText, ED, EdBrand, EdScreen } from '../../components/editorial';
import { ScreenImage } from '../../components/ScreenImage';
import { Text } from '../../components/typography';
import { BRAND, FEATURES } from '../../config';
import { libraryAvailable, libraryExercises } from '../../lib/exerciseLibrary';
import { canSellAnyLine } from '../../lib/plansSelling';
import { useAdvanced } from '../../store/app';
import { DENSITY, font, isWide, useColors, useScheme } from '../../theme';

/** `icon`: a realistic object (QA 11 Dec 2026, group 11) in place of the line icon. */
type Tile = { key: string; href: Href; icon: ImageSourcePropType };

const tileKey = 'areas.training.explore.tiles.';
const logDestination = { key: 'log', href: { pathname: '/workout-library', params: { intent: 'log' } }, icon: REALISTAS.cuadernoLapiz } as const satisfies Tile;

const routineDestination = { key: 'routines', href: '/routines', icon: TANDA3_OBJECTS.inv15.row } as const satisfies Tile;
const exerciseDestination = { key: 'exercises', href: '/workout-library', icon: REALISTAS.mancuerna } as const satisfies Tile;
const mapDestination = { key: 'map', href: '/workout-map', icon: REALISTAS.mapaAnatomico } as const satisfies Tile;
const recordsDestination = { key: 'records', href: '/records', icon: REALISTAS.trofeo } as const satisfies Tile;

const destinations: readonly Tile[] = [
  routineDestination,
  exerciseDestination,
  mapDestination,
  { key: 'create', href: '/routine-edit', icon: TANDA3_OBJECTS.inv52.row },
  logDestination,
  recordsDestination,
  { key: 'agenda', href: '/workout-agenda', icon: REALISTAS.calendario },
  { key: 'progress', href: '/progress', icon: REALISTAS.cinta },
  { key: 'tools', href: '/workout-tools', icon: REALISTAS.cajaHerramientas },
];

export default function TrainingScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const dark = useScheme() === 'dark';
  const advanced = useAdvanced();
  const { width, fontScale } = useWindowDimensions();
  // With the icon beside the title, text above about 14.5 (phone or app size, phone capped at 1.3) takes one column so «entrenamiento» never breaks.
  const largeType = font.body * Math.min(Math.max(1, fontScale), 1.3) >= 14.5 || (width < 360 && font.body * Math.max(1, fontScale) > 14);
  const columns = width >= 320 && !largeType ? 2 : 1;
  // Laptop, tablet, web (768 dp and wider): the advanced grid takes three columns, the simple one puts its cards in pairs.
  const wide = isWide(width);
  const coach = BRAND.coachName.split(' ')[0];
  // Audit of 8 Dec 2026 (A5): «Rutinas de Marcos» only where it leads somewhere: the coach chat (my plan) or a Planes that
  // really sells. With neither (store builds, and the QA preview, which shows examples but sells nothing) it was a dead end.
  const showCoach = FEATURES.chat || FEATURES.qaDemoPlan || canSellAnyLine();
  const showLibrary = advanced && FEATURES.plansPreview && libraryAvailable();

  const renderTile = (tile: Tile, priority = false, fullWidth = false) => {
    const logging = tile.key === 'log';
    const title = !advanced && tile.key === 'routines'
      ? t('areas.training.simpleRoutines')
      : !advanced && tile.key === 'exercises'
        ? t('areas.training.simpleExercises')
        : t(tileKey + tile.key);
    // Audit of 8 Dec 2026 (§4.2): no help text on the cards (it made one row taller and stretched «Mis récords» empty
    // beside it); the hint stays for screen readers only.
    const hint = logging ? t('areas.training.explore.logHint') : undefined;

    return (
      <Pressable
        key={tile.key}
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityHint={hint}
        onPress={() => router.push(tile.href)}
        style={({ pressed }) => ({
          width: wide ? (advanced ? '31%' : '48%') : fullWidth || priority || columns === 1 ? '100%' : '47%',
          // Density (owner, Dec 2026): the icon sits beside the title, so a card is 60 instead of 76. Every card the same height.
          flexGrow: 1, minHeight: DENSITY.card,
          borderWidth: 1, borderRadius: ED.cardRadius,
          borderColor: priority ? c.primary : c.border, backgroundColor: c.edCard,
          paddingHorizontal: 10, paddingVertical: 8, gap: 8, flexDirection: 'row', alignItems: 'center', opacity: pressed ? 0.7 : 1,
        })}
      >
        {/* In dark the forest-green objects sit on a sand chip, or they vanish on the green card. */}
        <View style={dark ? { width: 30, height: 30, borderRadius: 15, backgroundColor: c.objectChip, alignItems: 'center', justifyContent: 'center' } : null}>
          <ScreenImage resizeMethod="resize" source={tile.icon} accessible={false} resizeMode="contain" style={{ width: 26, height: 26 }} />
        </View>
        <Text style={{ flex: 1, minWidth: 0, color: c.text, fontSize: font.body, fontWeight: '600' }}>{title}</Text>
      </Pressable>
    );
  };

  return (
    <EdScreen dense wide>
      <EdBrand look="split" />
      <View style={{ paddingHorizontal: ED.margin, paddingTop: DENSITY.item, gap: DENSITY.section }}>
        <ServiceHeading eyebrow={t('areas.training.eyebrow')} title={t('areas.training.explore.title')} subtitle={t('areas.training.explore.subtitle')} />
        {advanced ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: DENSITY.item }}>
            {destinations.map((tile) => renderTile(tile))}
          </View>
        ) : wide ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: DENSITY.item }}>
            {renderTile(routineDestination, true)}
            {renderTile(mapDestination)}
            {renderTile(exerciseDestination)}
            {renderTile(logDestination)}
            {renderTile(recordsDestination)}
          </View>
        ) : (
          <View style={{ gap: DENSITY.item + 2 }}>
            {renderTile(routineDestination, true)}
            <View style={{ gap: 6 }}>
              <DisplayText accessibilityRole="header" style={{ color: c.heading ?? c.text, fontSize: font.body, fontWeight: '700' }}>
                {t('areas.training.exploreHeading')}
              </DisplayText>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: DENSITY.item }}>
                {renderTile(mapDestination)}
                {renderTile(exerciseDestination)}
              </View>
            </View>
            {renderTile(logDestination, false, true)}
            {renderTile(recordsDestination, false, true)}
          </View>
        )}
        {(showCoach || showLibrary) && <View>
          {showCoach && <ListRow
            icon="mensajes" photo={HIGGSFIELD_OBJECTS.workout} title={t('areas.training.coachTitle', { coach })}
            text={t(FEATURES.chat ? 'areas.training.coachText' : 'areas.training.coachSoon', { coach })}
            end="arrow" onPress={() => (FEATURES.chat || FEATURES.qaDemoPlan ? router.push('/my-plan') : router.navigate('/plans'))}
          />}
          {showLibrary && (
            <ListRow first={!showCoach} icon="planes" photo={TANDA3_OBJECTS.inv28.row} title={t('plans.library.title')}
              text={t('plans.library.card', { count: libraryExercises().length })} end="arrow" onPress={() => router.push('/exercises')} />
          )}
        </View>}
      </View>
    </EdScreen>
  );
}
