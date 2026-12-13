import { router, useFocusEffect } from 'expo-router';
import type { TFunction } from 'i18next';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, View } from 'react-native';

import { REALISTAS } from '../../components/approvedObjects';
import { BlockTitle, ListRow, PreviewLine, ServiceHeading } from '../../components/coachServicesEditorial';
import { ED, EdBrand, EdButton, EdScreen } from '../../components/editorial';
import { Text } from '../../components/typography';
import { ErrorNote } from '../../components/ui';
import { BRAND, FEATURES, PREVIEW_CONTENT } from '../../config';
import { getBoughtGuide, getExampleService, getFinishedGuide, type PlanService } from '../../db/planRepo';
import { getLinkedAccount } from '../../lib/accountState';
import { todayKey } from '../../lib/dates';
import { loadKeepingData } from '../../lib/loadGuard';
import { canSellLine } from '../../lib/plansSelling';
import { dayForDate, GUIDE_DAYS } from '../../lib/guideExample';
import { useRestorePurchases } from '../../lib/useRestorePurchases';
import { edType, useColors } from '../../theme';

/**
 * The «Planes» area (owner, 30 Nov 2026; style of «Retos y planes», approved 4 October 2026): the products, what the
 * coach delivered and the example guide. Every published plan line of the one catalogue opens its product sheet: Plan
 * completo and Glúteos (1, 2 or 3 months), Solo rutina and Solo dieta (1 month). No plan asks to count macros.
 */
export default function PlansScreen() {
  const { t, i18n } = useTranslation();
  const c = useColors();
  const coach = BRAND.coachName.split(' ')[0];
  const [example, setExample] = useState<PlanService | null>(null);
  // L3-25: whoever bought a reto or plan looks for it here, so «Restaurar compras» is here too (the same doRestore).
  const { restoring, doRestore } = useRestorePurchases();

  /** Reading the example guide failed: its row is not silently dropped; the note offers to try again. */
  const [loadError, setLoadError] = useState(false);
  const focused = useRef(false);
  /** L3-23: the bought reto (running, or the last one the server finished), so its summary and next step stay reachable. */
  const [myReto, setMyReto] = useState<PlanService | null>(null);
  const load = useCallback(() => {
    void loadKeepingData(getExampleService, setExample, setLoadError, () => focused.current);
    if (FEATURES.plansStore) {
      void (async () => {
        const account = (await getLinkedAccount())?.appUserId ?? null;
        return account ? ((await getBoughtGuide(account)) ?? (await getFinishedGuide(account))) : null;
      })()
        .then((s) => focused.current && setMyReto(s))
        .catch(() => undefined);
    }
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

  const en = i18n.language.startsWith('en');
  const planFeatureOff = en ? 'This section is not active yet.' : 'Esta sección aún no está activa.';
  const preview = FEATURES.plansPreview;
  // Store builds (preview off, audit of 7 Dec 2026): no example content, no «Aún no se ofrece», no row that only says it is
  // not active; only what can be used. A line shows in the preview (example content, nothing to buy) or where it can really
  // be bought: plansStore on and its store products present, and the chat for the plan lines (src/lib/plansSelling.ts;
  // decision of 8 Dec 2026, L1-04 and L1-05). Every line opens its own product sheet (src/app/plan-product.tsx).
  const showGuide = preview || canSellLine('reto');
  const planOpen = preview || canSellLine('plan');
  const glutesOpen = preview || canSellLine('gluteos');
  const soloRutinaOpen = preview || canSellLine('solo-rutina');
  const soloDietaOpen = preview || canSellLine('solo-dieta');
  const showMine = preview || FEATURES.chat;
  const anyRow = showGuide || planOpen || glutesOpen || soloRutinaOpen || soloDietaOpen || showMine;
  return (
    <EdScreen contentStyle={{ gap: 0 }}>
      <EdBrand look="split" />
      <View style={{ paddingHorizontal: ED.margin, paddingTop: 12, gap: 22 }}>
      <ServiceHeading eyebrow={t('plans.hub.eyebrow')} title={t('plans.sectionTitle')} subtitle={t('plans.hub.subtitle', { coach })} />
      {preview && <PreviewLine />}
      {/* Preview builds only: say it is an example. */}
      {preview && PREVIEW_CONTENT && <Text style={[{ color: c.edMuted }, edType('body')]}>{PREVIEW_CONTENT.exampleNote('hub', en)}</Text>}
      {!anyRow && <Text style={[{ color: c.edMuted }, edType('body')]}>{t('plans.hub.storeEmpty')}</Text>}

      {anyRow && (
      <View>
        {showGuide && (
        <ListRow
          icon="retos"
          photo={REALISTAS.trofeo}
          photoTile
          title={t('plans.guideTitle')}
          text={t('coachS2.guideRow')}
          end="arrow"
          onPress={() => router.push({ pathname: '/plan-product', params: { kind: 'guide' } })}
        />
        )}
        {/* Personalized plans (Fase C): 1, 2 or 3 months, chosen on the plan's own screen. */}
        {planOpen && (
        <ListRow
          first={!showGuide}
          icon="planes"
          photo={REALISTAS.portapapeles}
          photoTile
          title={t('plans.planTitle')}
          text={t('coachS2.planRow', { coach })}
          end="arrow"
          onPress={() => router.push({ pathname: '/plan-product', params: { kind: 'plan', weeks: '8' } })}
        />
        )}
        {/* The other plan lines (owner, 7 Dec 2026; audit §7.12-13): Glúteos 1, 2 or 3 months; Solo rutina and Solo dieta, 1 month. */}
        {glutesOpen && <ListRow first={!showGuide && !planOpen} icon="planes" photo={REALISTAS.shorts} photoTile title={t('plans.product.lines.gluteos.title')} text={t('coachS2.glutesPlanRow', { coach })} end="arrow" onPress={() => router.push({ pathname: '/plan-product', params: { line: 'gluteos', weeks: '8' } })} />}
        {soloRutinaOpen && <ListRow first={!showGuide && !planOpen && !glutesOpen} icon="planes" photo={REALISTAS.libretaMancuerna} photoTile title={t('plans.product.lines.soloRutina.title')} text={t('coachS2.soloRutinaRow')} end="arrow" onPress={() => router.push({ pathname: '/plan-product', params: { line: 'solo-rutina' } })} />}
        {soloDietaOpen && <ListRow first={!showGuide && !planOpen && !glutesOpen && !soloRutinaOpen} icon="planes" photo={REALISTAS.platoLibreta} photoTile title={t('plans.product.lines.soloDieta.title')} text={t('coachS2.soloDietaRow')} end="arrow" onPress={() => router.push({ pathname: '/plan-product', params: { line: 'solo-dieta' } })} />}
        {showMine && (
        <ListRow
          first={!showGuide && !planOpen && !glutesOpen && !soloRutinaOpen && !soloDietaOpen}
          icon="mensajes"
          title={t('myPlan.title')}
          text={(FEATURES.chat || FEATURES.qaDemoPlan) ? t('areas.plans.mineText', { coach }) : planFeatureOff}
          end={(FEATURES.chat || FEATURES.qaDemoPlan) ? 'arrow' : t('plans.hub.unavailable')}
          onPress={(FEATURES.chat || FEATURES.qaDemoPlan) ? () => router.push('/my-plan') : null}
        />
        )}
      </View>
      )}
      {anyRow && <Text style={[{ color: c.edMuted }, edType('body')]}>{t('areas.plans.noMacros')}</Text>}

      <Text style={[{ color: c.edMuted }, edType('body')]}>{t('coachS2.roleNote')}</Text>

      {Platform.OS !== 'web' && (
        <View style={{ gap: 6 }}>
          <EdButton tone="outline" icon="refresh" title={t('premium.restore')} disabled={restoring} onPress={() => void doRestore()} />
          <Text style={[{ color: c.edMuted }, edType('body')]}>{t('premium.restorePlansNote')}</Text>
        </View>
      )}

      {((preview && (example || loadError)) || myReto) && (
      <View style={{ gap: 6 }}>
        <BlockTitle>{t('coachS2.resources')}</BlockTitle>
        {preview && loadError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />}
        <View>
          {/* The bought reto opens before the example: the challenge screen shows the bought one first (src/app/guide.tsx). */}
          {myReto ? (
            <ListRow icon="retos" title={t('plans.guide.myRetoRow')} text={exampleStatus(myReto, t)} end="arrow" onPress={() => router.push('/guide')} />
          ) : (
            preview && example && <ListRow icon="retos" title={t('plans.guide.coachRow')} text={exampleStatus(example, t)} end="arrow" onPress={() => router.push('/guide')} />
          )}
        </View>
      </View>
      )}
      </View>
    </EdScreen>
  );
}

/** Where the example guide is: waiting for day 1, the day it is on, or finished. */
function exampleStatus(service: PlanService, t: TFunction): string {
  if (!service.startDate) return t('plans.guide.coachStart');
  const day = dayForDate(service.startDate, todayKey());
  if (day > GUIDE_DAYS) return t('plans.guide.coachDone');
  return t('plans.guide.coachDay', { day: Math.max(day, 1), total: GUIDE_DAYS });
}
