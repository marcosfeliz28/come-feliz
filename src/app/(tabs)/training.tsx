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
import { useAdvanced } from '../../store/app';
import { font, useColors } from '../../theme';

type Tile = { key: string; href: Href; icon: keyof typeof Ionicons.glyphMap; advanced?: boolean };

const tileKey = 'areas.training.explore.tiles.';
const stepKey = 'areas.training.explore.steps.';
const logDestination = { key: 'log', href: { pathname: '/workout-library', params: { intent: 'log' } }, icon: 'create-outline' } as const satisfies Tile;

const destinations: readonly Tile[] = [
  { key: 'routines', href: '/routines', icon: 'list-outline' },
  { key: 'exercises', href: '/workout-library', icon: 'barbell-outline' },
  { key: 'map', href: '/workout-map', icon: 'body-outline' },
  { key: 'create', href: '/routine-edit', icon: 'add-outline' },
  logDestination,
  { key: 'records', href: '/records', icon: 'trophy-outline' },
  { key: 'agenda', href: '/workout-agenda', icon: 'calendar-outline', advanced: true },
  { key: 'progress', href: '/progress', icon: 'analytics-outline', advanced: true },
  { key: 'tools', href: '/workout-tools', icon: 'construct-outline', advanced: true },
];

export default function TrainingScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const advanced = useAdvanced();
  const { width, fontScale } = useWindowDimensions();
  const largeType = fontScale > 1.4 || font.body >= 22;
  const columns = width >= 320 && !largeType ? 2 : 1;
  const coach = BRAND.coachName.split(' ')[0];
  const steps = [
    { key: 'routines', href: '/routines' } as const,
    { key: 'agenda', href: '/workout-agenda' } as const,
    logDestination,
    { key: 'records', href: '/records' } as const,
  ];

  return (
    <EdScreen contentStyle={{ paddingBottom: ED.group }}>
      <EdBrand look="split" />
      <View style={{ paddingHorizontal: ED.margin, paddingTop: 12, gap: 22 }}>
        <ServiceHeading eyebrow={t('areas.training.eyebrow')} title={t('areas.training.explore.title')} subtitle={t('areas.training.explore.subtitle')} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {destinations.filter((tile) => advanced || !tile.advanced).map((tile) => {
            const logging = tile.key === 'log';
            const title = t(tileKey + tile.key);
            const loggingHint = t(stepKey + 'log');
            return (
              <Pressable
                key={tile.key}
                accessibilityRole="button"
                accessibilityLabel={title}
                accessibilityHint={logging ? loggingHint : undefined}
                onPress={() => router.push(tile.href)}
                style={({ pressed }) => ({
                  width: columns === 2 ? '47%' : '100%',
                  flexGrow: 1, minHeight: 76, borderWidth: 1, borderRadius: ED.cardRadius,
                  borderColor: c.border, backgroundColor: c.edCard, padding: 12, gap: 6,
                  justifyContent: 'center', opacity: pressed ? 0.7 : 1,
                })}
              >
                <Ionicons name={tile.icon} size={20} color={c.primary} accessible={false} />
                <Text style={{ color: c.text, fontSize: font.body, fontWeight: '700' }}>{title}</Text>
                {logging && <Text style={{ color: c.text, fontSize: font.body }}>{loggingHint}</Text>}
              </Pressable>
            );
          })}
        </View>
        {advanced && <View style={{ gap: 6 }}>
          <DisplayText accessibilityRole="header" style={{ color: c.text, fontSize: font.title }}>{t('areas.training.explore.guide')}</DisplayText>
          {steps.map((tile, index) => (
            <ListRow key={tile.key} first={index === 0} icon="planes"
              title={String(index + 1) + '. ' + t(tileKey + tile.key)}
              text={t(stepKey + tile.key)}
              end="arrow" onPress={() => router.push(tile.href)} />
          ))}
        </View>}
        <View>
          <ListRow
            icon="mensajes" photo={HIGGSFIELD_OBJECTS.workout} title={t('areas.training.coachTitle', { coach })}
            text={t(FEATURES.chat ? 'areas.training.coachText' : 'areas.training.coachSoon', { coach })}
            end="arrow" onPress={() => (FEATURES.chat ? router.push('/my-plan') : router.navigate('/plans'))}
          />
          {advanced && FEATURES.plansPreview && libraryAvailable() && (
            <ListRow first={false} icon="planes" photo={TANDA3_OBJECTS.inv28.row} title={t('plans.library.title')}
              text={t('plans.library.card', { count: libraryExercises().length })} end="arrow" onPress={() => router.push('/exercises')} />
          )}
        </View>
      </View>
    </EdScreen>
  );
}
