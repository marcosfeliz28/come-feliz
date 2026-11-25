import { router, Stack } from 'expo-router';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { Atlas3D } from '../components/Atlas3D';
import { Text } from '../components/typography';
import { ATLAS_SELECTIONS, atlasMatches, type AtlasSelection } from '../lib/atlas3dSelection';
import { Button, Card, Chip, EmptyState, Field, ListRow, PageHeader, Screen, SectionTitle, Small } from '../components/ui';
import { currentLocale } from '../i18n';
import { OWN_GEAR, type OwnGear, searchOwn } from '../lib/ownExercises';
import { spacing, useColors } from '../theme';

/**
 * «Entrenar» (free exercise log): choose a body area or search, then open an exercise to log its sets.
 * Free for everyone: the exercise library and the set log are not part of the plans.
 */
export default function WorkoutScreen() {
  const { t } = useTranslation();
  const locale = currentLocale();
  const colors = useColors();
  const [muscle, setMuscle] = useState<AtlasSelection | null>(null);
  const zone = muscle === null ? null : ATLAS_SELECTIONS[muscle].zone;
  const [gear, setGear] = useState<OwnGear | null>(null);
  const [query, setQuery] = useState('');

  const results = useMemo(() => searchOwn(query, { zone, gear, locale }).filter((e) => atlasMatches(muscle, e.muscles)), [query, zone, gear, locale, muscle]);

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <PageHeader eyebrow={t('workout.eyebrow')} title={t('workout.title')} subtitle={t('workout.intro')} />

      <Card style={{ gap: spacing.md }}>
        <Atlas3D locale={locale} selected={muscle} onSelect={setMuscle} />
        <SectionTitle>{locale === 'es' ? 'Elegir músculo por nombre' : 'Choose a muscle by name'}</SectionTitle>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {([null, ...Object.keys(ATLAS_SELECTIONS)] as (AtlasSelection | null)[]).map((id) =>
            <Pressable key={id ?? 'all'} accessibilityRole="button" accessibilityState={{ selected: muscle === id }}
              onPress={() => setMuscle(id)} style={{ minHeight: 48, minWidth: 48, paddingHorizontal: 10,
                borderRadius: 10, justifyContent: 'center', borderWidth: 1, borderColor: muscle === id ? colors.primary : colors.controlBorder }}>
              <Text>{muscle === id ? '✓ ' : ''}{id === null ? (locale === 'es' ? 'Todos' : 'All') : ATLAS_SELECTIONS[id][locale]}</Text>
            </Pressable>)}
        </View>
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

      {muscle !== null && <SectionTitle>{ATLAS_SELECTIONS[muscle][locale]}</SectionTitle>}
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
