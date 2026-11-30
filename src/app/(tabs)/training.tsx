import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Alert, View } from 'react-native';

import { HIGGSFIELD_ICONS, HIGGSFIELD_OBJECTS, TANDA3_OBJECTS, TOOL_OBJECTS } from '../../components/approvedObjects';
import { SettingsGear } from '../../components/areaHeader';
import { ListRow, ServiceHeading } from '../../components/coachServicesEditorial';
import { ED, EdBrand, EdScreen } from '../../components/editorial';
import { BRAND, FEATURES } from '../../config';
import { libraryAvailable, libraryExercises } from '../../lib/exerciseLibrary';
import { ROUTINE_LIMITS } from '../../lib/routines';
import { readRoutines } from '../../lib/routineStore';

/**
 * The «Ejercicios» area (owner, 30 Nov 2026): see the exercises, the person's own routines and the coach's. Free to
 * use on its own or with a plan. The coach's routines arrive with a plan (/my-plan, with the chat); until then the row
 * goes to «Planes». The RepDB library shows only where its data ships (never in a store build).
 */
export default function TrainingScreen() {
  const { t } = useTranslation();
  const coach = BRAND.coachName.split(' ')[0];
  // The same limit as /routines, said before writing a routine that could not be saved.
  const createRoutine = async () => {
    // If the list can't be read, the editor opens anyway: saving checks the limit again.
    const routines = await readRoutines().catch(() => []);
    if (routines.length >= ROUTINE_LIMITS.routines) Alert.alert(t('routines.full', { max: ROUTINE_LIMITS.routines }));
    else router.push('/routine-edit');
  };
  return (
    <EdScreen contentStyle={{ gap: 0 }}>
      <EdBrand look="split" right={<SettingsGear />} />
      <View style={{ paddingHorizontal: ED.margin, paddingTop: 12, gap: 22 }}>
        <ServiceHeading eyebrow={t('areas.training.eyebrow')} title={t('tabs.exercises')} subtitle={t('areas.training.subtitle')} />
        <View>
          <ListRow icon="planes" photo={HIGGSFIELD_OBJECTS.workout} title={t('areas.training.browseTitle')} text={t('areas.training.browseText')} end="arrow" onPress={() => router.push('/workout')} />
          <ListRow first={false} icon="planes" photo={TOOL_OBJECTS.routines} title={t('routines.title')} text={t('areas.training.mineText')} end="arrow" onPress={() => router.push('/routines')} />
          <ListRow first={false} icon="planes" photo={TOOL_OBJECTS.routines} title={t('areas.training.createTitle')} text={t('areas.training.createText')} end="arrow" onPress={() => void createRoutine()} />
          <ListRow
            first={false}
            icon="mensajes"
            title={t('areas.training.coachTitle', { coach })}
            text={t(FEATURES.chat ? 'areas.training.coachText' : 'areas.training.coachSoon', { coach })}
            end="arrow"
            onPress={() => (FEATURES.chat ? router.push('/my-plan') : router.navigate('/plans'))}
          />
          <ListRow first={false} icon="retos" photo={HIGGSFIELD_ICONS.avisoCoach} title={t('workout.myRecords')} end="arrow" onPress={() => router.push('/records')} />
          {FEATURES.plansPreview && libraryAvailable() && (
            <ListRow first={false} icon="planes" photo={TANDA3_OBJECTS.inv28.row} title={t('plans.library.title')} text={t('plans.library.card', { count: libraryExercises().length })} end="arrow" onPress={() => router.push('/exercises')} />
          )}
        </View>
      </View>
    </EdScreen>
  );
}
