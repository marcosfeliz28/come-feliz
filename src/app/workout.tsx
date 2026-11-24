import { router, Stack } from 'expo-router';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { BodyMap, type BodySide, ZONES_BY_SIDE } from '../components/BodyMap';
import { Button, Card, Chip, EmptyState, Field, ListRow, PageHeader, Screen, SectionTitle, Segmented, Small } from '../components/ui';
import { currentLocale } from '../i18n';
import { OWN_GEAR, type OwnGear, type OwnZone, searchOwn } from '../lib/ownExercises';
import { spacing } from '../theme';

/**
 * «Entrenar» (free exercise log): choose a body area or search, then open an exercise to log its sets.
 * Free for everyone: the exercise library and the set log are not part of the plans.
 */
export default function WorkoutScreen() {
  const { t } = useTranslation();
  const locale = currentLocale();
  const [side, setSide] = useState<BodySide>('front');
  const [zone, setZone] = useState<OwnZone | null>(null);
  const [gear, setGear] = useState<OwnGear | null>(null);
  const [query, setQuery] = useState('');

  const results = useMemo(() => searchOwn(query, { zone, gear, locale }), [query, zone, gear, locale]);

  // A muscle group picked on one side can't stay selected after switching to the other side's list.
  const changeSide = (next: BodySide) => {
    setSide(next);
    if (zone && !ZONES_BY_SIDE[next].includes(zone)) setZone(null);
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <PageHeader eyebrow={t('workout.eyebrow')} title={t('workout.title')} subtitle={t('workout.intro')} />

      <Card style={{ gap: spacing.md }}>
        <Segmented<BodySide>
          value={side}
          onChange={changeSide}
          options={[
            { value: 'front', label: t('workout.side.front') },
            { value: 'back', label: t('workout.side.back') },
          ]}
        />
        <BodyMap side={side} selected={zone} onSelect={setZone} />
      </Card>

      <Field
        value={query}
        onChangeText={setQuery}
        placeholder={t('workout.searchPlaceholder')}
        accessibilityLabel={t('workout.searchLabel')}
        icon="search-outline"
        autoCapitalize="none"
        autoCorrect={false}
      />

      <Card style={{ gap: spacing.md }}>
        <SectionTitle>{t('workout.equipment')}</SectionTitle>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          <Chip label={t('workout.allGear')} selected={gear === null} onPress={() => setGear(null)} />
          {OWN_GEAR.map((g) => (
            <Chip key={g} label={t(`workout.gear.${g}`)} selected={gear === g} onPress={() => setGear(g)} />
          ))}
        </View>
      </Card>

      {results.length === 0 ? (
        <EmptyState icon="search-outline" text={t('workout.noResults')} />
      ) : (
        <Card style={{ paddingVertical: spacing.xs }}>
          {results.map((e) => (
            <ListRow
              key={e.id}
              icon="barbell-outline"
              title={e.name[locale]}
              subtitle={t('workout.rowMeta', { zone: t(`workout.zone.${e.zone}`), gear: t(`workout.gear.${e.gear}`) })}
              chevron
              onPress={() => router.push({ pathname: '/workout-exercise', params: { id: e.id } })}
            />
          ))}
        </Card>
      )}

      <Button title={t('workout.myRecords')} variant="secondary" icon="trophy-outline" onPress={() => router.push('/records')} />
      <Small>{t('workout.soon')}</Small>
    </Screen>
  );
}
