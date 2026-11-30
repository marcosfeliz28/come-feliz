import { router, useFocusEffect } from 'expo-router';
import type { TFunction } from 'i18next';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { TANDA3_OBJECTS, TROPHY_REPO21 } from '../components/approvedObjects';
import { BlockTitle, ListRow, PreviewLine, ServiceHeading, ServicePage } from '../components/coachServicesEditorial';
import { Text } from '../components/typography';
import { ErrorNote } from '../components/ui';
import { BRAND, FEATURES } from '../config';
import { getExampleService, type PlanService } from '../db/planRepo';
import { todayKey } from '../lib/dates';
import { libraryAvailable, libraryExercises } from '../lib/exerciseLibrary';
import { loadKeepingData } from '../lib/loadGuard';
import { dayForDate, GUIDE_DAYS } from '../lib/guideExample';
import { edType, useColors } from '../theme';

/**
 * «Retos y planes» (proposal v2; the style approved on 4 October 2026): who the coach is, the example
 * guide when there is one, and the three products. The glute plan has no content or price yet, so it
 * is shown as coming soon and does not open.
 */
export default function PlansScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const coach = BRAND.coachName.split(' ')[0];
  const [example, setExample] = useState<PlanService | null>(null);

  /** Reading the example guide failed: its row is not silently dropped; the note offers to try again. */
  const [loadError, setLoadError] = useState(false);
  const focused = useRef(false);
  const load = useCallback(() => {
    void loadKeepingData(getExampleService, setExample, setLoadError, () => focused.current);
  }, []);
  useFocusEffect(
    useCallback(() => {
      focused.current = true;
      load();
      return () => {
        focused.current = false;
      };
    }, [load]),
  );

  if (!FEATURES.plansPreview) return null;

  const planOpen = (FEATURES.plansStore && FEATURES.chat) || FEATURES.plansPreview;
  return (
    <ServicePage>
      <ServiceHeading eyebrow={t('plans.hub.eyebrow')} title={t('plans.sectionTitle')} subtitle={t('plans.hub.subtitle', { coach })} />
      <PreviewLine />
      {/* Shown to everyone since 29 November 2026 (plansPreview is on in every build): say it is an example. */}
      <Text style={[{ color: c.edMuted }, edType('body')]}>{t('plans.hub.exampleNote')}</Text>

      <View>
        <ListRow
          icon="retos"
          photo={TROPHY_REPO21}
          photoTile
          title={t('plans.guideTitle')}
          text={t('coachS2.guideRow')}
          end="arrow"
          onPress={() => router.push({ pathname: '/plan-product', params: { kind: 'guide' } })}
        />
        {/* Personalized plans (Fase C): 4 to 16 weeks, chosen on the plan's own screen. */}
        <ListRow
          first={false}
          icon="planes"
          photo={require('../../assets/plans/fila-plan.webp')}
          title={t('plans.planTitle')}
          text={t('coachS2.planRow', { coach })}
          end={planOpen ? 'arrow' : t('plans.hub.unavailable')}
          onPress={planOpen ? () => router.push({ pathname: '/plan-product', params: { kind: 'plan', weeks: '8' } }) : null}
        />
        <ListRow first={false} icon="planes" photo={require('../../assets/plans/fila-gluteos.webp')} title={t('plans.hub.glutesTitle')} text={t('coachS2.glutesRow')} end={t('plans.hub.unavailable')} />
      </View>

      <Text style={[{ color: c.edMuted }, edType('body')]}>{t('coachS2.roleNote')}</Text>

      {(example || loadError || libraryAvailable()) && (
      <View style={{ gap: 6 }}>
        <BlockTitle>{t('coachS2.resources')}</BlockTitle>
        {loadError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />}
        <View>
          {example && <ListRow icon="retos" title={t('plans.guide.coachRow')} text={exampleStatus(example, t)} end="arrow" onPress={() => router.push('/guide')} />}
          {libraryAvailable() && (
            <ListRow
              first={!example}
              icon="planes"
              photo={TANDA3_OBJECTS.inv28.row}
              title={t('plans.library.title')}
              text={t('plans.library.card', { count: libraryExercises().length })}
              onPress={() => router.push('/exercises')}
            />
          )}
        </View>
      </View>
      )}
    </ServicePage>
  );
}

/** Where the example guide is: waiting for day 1, the day it is on, or finished. */
function exampleStatus(service: PlanService, t: TFunction): string {
  if (!service.startDate) return t('plans.guide.coachStart');
  const day = dayForDate(service.startDate, todayKey());
  if (day > GUIDE_DAYS) return t('plans.guide.coachDone');
  return t('plans.guide.coachDay', { day: Math.max(day, 1), total: GUIDE_DAYS });
}
