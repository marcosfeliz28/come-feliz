import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, View, useWindowDimensions } from 'react-native';

import { HIGGSFIELD_OBJECTS, TANDA3_OBJECTS } from '../../components/approvedObjects';
import { ListRow, ServiceHeading } from '../../components/coachServicesEditorial';
import { DisplayText, ED, EdBrand, EdScreen } from '../../components/editorial';
import { Text } from '../../components/typography';
import { BRAND, FEATURES } from '../../config';
import { libraryAvailable, libraryExercises } from '../../lib/exerciseLibrary';
import { canSellAnyLine } from '../../lib/plansSelling';
import { useAdvanced } from '../../store/app';
import { DENSITY, font, isWide, useColors } from '../../theme';

type Tile = { key: string; href: Href; icon: keyof typeof Ionicons.glyphMap };

const tileKey = 'areas.training.explore.tiles.';
const stepKey = 'areas.training.explore.steps.';
const logDestination = { key: 'log', href: { pathname: '/workout-library', params: { intent: 'log' } }, icon: 'create-outline' } as const satisfies Tile;

const routineDestination = { key: 'routines', href: '/routines', icon: 'list-outline' } as const satisfies Tile;
const exerciseDestination = { key: 'exercises', href: '/workout-library', icon: 'barbell-outline' } as const satisfies Tile;
const mapDestination = { key: 'map', href: '/workout-map', icon: 'body-outline' } as const satisfies Tile;
const recordsDestination = { key: 'records', href: '/records', icon: 'trophy-outline' } as const satisfies Tile;

const destinations: readonly Tile[] = [
  routineDestination,
  exerciseDestination,
  mapDestination,
  { key: 'create', href: '/routine-edit', icon: 'add-outline' },
  logDestination,
  recordsDestination,
  { key: 'agenda', href: '/workout-agenda', icon: 'calendar-outline' },
  { key: 'progress', href: '/progress', icon: 'analytics-outline' },
  { key: 'tools', href: '/workout-tools', icon: 'construct-outline' },
];

export default function TrainingScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const advanced = useAdvanced();
  const { width, fontScale } = useWindowDimensions();
  // With the icon beside the title, a narrow phone (under 360) with text above Normal takes one column so «ejercicios» never breaks.
  const largeType = fontScale > 1.4 || font.body >= 22 || (width < 360 && font.body * Math.max(1, fontScale) > 16);
  const columns = width >= 320 && !largeType ? 2 : 1;
  // Laptop, tablet, web (768 dp and wider): the advanced grid takes three columns, the simple one puts its cards in pairs.
  const wide = isWide(width);
  const coach = BRAND.coachName.split(' ')[0];
  // Audit of 8 Dec 2026 (A5): «Rutinas de Marcos» only where it leads somewhere: the coach chat (my plan) or a Planes that
  // really sells. With neither (store builds, and the QA preview, which shows examples but sells nothing) it was a dead end.
  const showCoach = FEATURES.chat || canSellAnyLine();
  const showLibrary = advanced && FEATURES.plansPreview && libraryAvailable();
  const steps = [
    { key: 'routines', href: '/routines' } as const,
    { key: 'agenda', href: '/workout-agenda' } as const,
    logDestination,
    { key: 'records', href: '/records' } as const,
  ];

  const renderTile = (tile: Tile, priority = false, fullWidth = false) => {
    const logging = tile.key === 'log';
    const title = !advanced && tile.key === 'routines'
      ? t('areas.training.simpleRoutines')
      : !advanced && tile.key === 'exercises'
        ? t('areas.training.simpleExercises')
        : t(tileKey + tile.key);
    // Audit of 8 Dec 2026 (§4.2): no help text on the cards (it made one row taller and stretched «Mis récords» empty
    // beside it); the hint stays for screen readers only.
    const hint = logging ? t(stepKey + 'log') : undefined;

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
          paddingHorizontal: 12, paddingVertical: 8, gap: 10, flexDirection: 'row', alignItems: 'center', opacity: pressed ? 0.7 : 1,
        })}
      >
        <Ionicons name={tile.icon} size={20} color={c.primary} accessible={false} importantForAccessibility="no" />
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
              <DisplayText accessibilityRole="header" style={{ color: c.text, fontSize: font.body }}>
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
        {advanced && <View style={{ gap: 6 }}>
          <DisplayText accessibilityRole="header" style={{ color: c.text, fontSize: font.title }}>{t('areas.training.explore.guide')}</DisplayText>
          {steps.map((tile, index) => (
            <ListRow key={tile.key} first={index === 0} icon="planes"
              title={String(index + 1) + '. ' + t(tileKey + tile.key)}
              text={t(stepKey + tile.key)}
              end="arrow" onPress={() => router.push(tile.href)} />
          ))}
        </View>}
        {(showCoach || showLibrary) && <View>
          {showCoach && <ListRow
            icon="mensajes" photo={HIGGSFIELD_OBJECTS.workout} title={t('areas.training.coachTitle', { coach })}
            text={t(FEATURES.chat ? 'areas.training.coachText' : 'areas.training.coachSoon', { coach })}
            end="arrow" onPress={() => (FEATURES.chat ? router.push('/my-plan') : router.navigate('/plans'))}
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
