import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { OwnExerciseMedia } from '../components/OwnExerciseMedia';
import { SetLog } from '../components/SetLog';
import { Text } from '../components/typography';
import { Button, Card, EmptyState, PageHeader, Screen, SectionTitle, Small } from '../components/ui';
import { type WorkoutSource } from '../db/repo';
import { currentLocale } from '../i18n';
import { ownExercise, ownTexts } from '../lib/ownExercises';
import { font, spacing, useColors } from '../theme';

const SOURCES: WorkoutSource[] = ['free', 'guide', 'plan'];

/**
 * One exercise of «Entrenar» (or opened from the plan or the guide, with its source): how to do it, then the set log
 * (last session, today's sets and the form to log another). The set log is in components/SetLog, shared with the routines.
 */
export default function WorkoutExerciseScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const params = useLocalSearchParams<{ id?: string; source?: string }>();
  const id = typeof params.id === 'string' ? params.id : '';
  const source: WorkoutSource = SOURCES.find((s) => s === params.source) ?? 'free';
  const exercise = ownExercise(id);

  const texts = exercise ? ownTexts(exercise, locale) : null;

  if (!exercise || !texts) {
    return (
      <Screen>
        <Stack.Screen options={{ title: '' }} />
        <EmptyState icon="barbell-outline" text={t('workout.notFound')} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <PageHeader eyebrow={t(`workout.zone.${exercise.zone}`)} title={exercise.name[locale]} />

      <OwnExerciseMedia id={exercise.id} label={exercise.name[locale]} />

      <Card style={{ borderTopWidth: 4, borderTopColor: c.brand, gap: spacing.sm }}>
        <SectionTitle>{t('workout.steps')}</SectionTitle>
        {texts.steps.map((step, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: spacing.sm }}>
            <View style={{ minWidth: 34, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: 8, backgroundColor: c.primarySoft, alignItems: 'center' }}>
              <Text style={{ color: c.primary, fontWeight: '700', fontSize: font.body }}>{i + 1}</Text>
            </View>
            <Text style={{ color: c.text, fontSize: font.body, lineHeight: font.body * 1.5, flex: 1 }}>{step}</Text>
          </View>
        ))}
      </Card>

      {texts.mistakes.length > 0 && (
        <Card style={{ backgroundColor: c.primarySoft, gap: spacing.sm }}>
          <SectionTitle>{t('workout.mistakes')}</SectionTitle>
          {texts.mistakes.map((m, i) => (
            <Text key={i} style={{ color: c.text, fontSize: font.body }}>{`• ${m}`}</Text>
          ))}
        </Card>
      )}

      {(texts.easier || texts.harder) && (
        <Card style={{ gap: spacing.md }}>
          {texts.easier && (
            <View style={{ gap: spacing.xs }}>
              <Text style={{ color: c.text, fontWeight: '700', fontSize: font.small }}>{t('workout.easierTitle')}</Text>
              <Text style={{ color: c.text, fontSize: font.body }}>{texts.easier}</Text>
            </View>
          )}
          {texts.harder && (
            <View style={{ gap: spacing.xs }}>
              <Text style={{ color: c.text, fontWeight: '700', fontSize: font.small }}>{t('workout.harderTitle')}</Text>
              <Text style={{ color: c.text, fontSize: font.body }}>{texts.harder}</Text>
            </View>
          )}
        </Card>
      )}

      <SetLog exercise={exercise} source={source} />

      <Button
        title={t('workout.addToRoutine')}
        variant="secondary"
        icon="list-outline"
        onPress={() => router.push({ pathname: '/routines', params: { add: exercise.id } })}
      />
      <Small>{t('workout.privacy')}</Small>
    </Screen>
  );
}
