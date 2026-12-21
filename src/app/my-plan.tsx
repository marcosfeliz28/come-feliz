import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Platform, Pressable, View } from 'react-native';
import { EdPanel, EdSubScreen } from '../components/edSubScreen';
import { Text } from '../components/typography';

import { PlanRunCard } from '../components/PlanRunCard';
import { Button, ErrorNote, InfoNote, SectionTitle } from '../components/ui';
import { BRAND, FEATURES, QA_DEMO_PLAN } from '../config';
import { kvDelete, kvSet } from '../db/repo';
import { activePlanMacros, MACRO_PLAN_KV, type StoredMacroPlan } from '../lib/personalizedMacros';
import { useApp } from '../store/app';
import { listBoughtServices, type PlanService } from '../db/planRepo';
import { isReviewDemo, reviewDemoPlan } from '../data/reviewDemoPlan';
import { ExerciseThumb } from '../components/ExerciseThumb';
import { zoneRoleLabel } from '../lib/zoneRoleLabels';
import { currentLocale } from '../i18n';
import { getLinkedAccount } from '../lib/accountState';
import { ApiError, chatFile, chatInfo, chatList, chatPlanFile, chatPlanResend, chatPlans, chatPlanVersion, chatPlanVersions, chatRead, chatRegisterKey, chatSend, plansActivate, plansPause, plansResume } from '../lib/api';
import { todayKey } from '../lib/dates';
import { personalRoutineOwnerSource } from '../lib/personalRoutineUi';
import { importPlanRoutines, planVersionImported, type PlanImportOutcome } from '../lib/planRoutineImport';
import { planRunView, startDateFor } from '../lib/planRun';
import { productKind, productLine, type ProductId } from '../lib/plans';
import { canSellProduct } from '../lib/plansSelling';
import { renewalOffers } from '../lib/planRenewal';
import { storeServiceAnswer, syncPlans } from '../lib/planSyncRunner';
import { ROUTINE_LIMITS } from '../lib/routines';
import { chatKeys, chatRandom, coachKeyPin } from '../lib/chatKeys';
import { coachKeyNotice } from '../lib/coachKeyPin';
import { fetchPlanPdf, openCoachPlans, openPlanVersion, planChanges, planSession, requestPlanResend, type ChatDeps, type ChatSession, type CoachPlan } from '../lib/chatClient';
import { saveChatPdf } from '../lib/chatFiles';
import { COACHES, type CoachId } from '../lib/coaches';
import type { PlanContent, PlanPdfRef } from '../lib/planContent';
import { spacing, type, useColors } from '../theme';

/*
 * «Mi plan» (docs/CENTRAL_COACH.md, batch C6): the diets and routines Marcos sent to this client from his program,
 * end-to-end encrypted and checked (src/lib/planContent.ts). Plain text only. Off with FEATURES.chat.
 */

const deps: ChatDeps = { random: chatRandom, keys: chatKeys, info: chatInfo, registerKey: chatRegisterKey, send: chatSend, list: chatList, read: chatRead, file: chatFile, coachKeyPin };

/** The plan delivered for a purchase has the id `svcplan_<serviceId>` (coach-app/src/main.ts, services:deliver). */
const planIdOf = (serviceId: string) => `svcplan_${serviceId}`;

/**
 * The plans bought in the store that have something to start, run or show as finished (audit point 47), and every bought
 * service (the renewal button checks them for a second open plan, L2-21).
 */
async function boughtServices(): Promise<{ runnable: PlanService[]; all: PlanService[] }> {
  if (!FEATURES.plansStore) return { runnable: [], all: [] };
  const account = await getLinkedAccount();
  if (!account) return { runnable: [], all: [] };
  const all = await listBoughtServices(account.appUserId);
  return { runnable: all.filter((s) => productKind(s.product) === 'plan' && planRunView(s, todayKey()) !== null), all };
}

export default function MyPlanScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const [state, setState] = useState<'loading' | 'no_account' | 'off' | 'ready' | 'error' | 'key_changed'>('loading');
  const [keyNotice, setKeyNotice] = useState<ReturnType<typeof coachKeyNotice>>(null);
  const [plans, setPlans] = useState<CoachPlan[]>([]);
  /** The linked account `plans` was loaded for: the account can change while the server answers. */
  const plansOwner = useRef<string | null>(null);
  const [services, setServices] = useState<PlanService[]>([]);
  /** L2-21: the cards that offer «Renovar 1 mes» (service id → the 1-month product of its line). */
  const [renewals, setRenewals] = useState<Map<string, ProductId>>(new Map());
  const [tomorrow, setTomorrow] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [runError, setRunError] = useState<string | null>(null);
  /** Plans (by id and version) already added to «Mis rutinas», and the last answer of «Agregar a Mis rutinas». */
  const [imported, setImported] = useState<Record<string, boolean>>({});
  const [importNote, setImportNote] = useState<{ planId: string; outcome: PlanImportOutcome | 'error' } | null>(null);
  /** The keys that opened the plans (their PDF and earlier versions are opened with the same ones) and who attends this client (point 65). */
  const session = useRef<ChatSession | null>(null);
  const [coachId, setCoachId] = useState<CoachId | null>(null);
  /** «Descargar PDF» (audit point 53): which plan's PDF is on its way, and what the last try said. */
  const [pdfBusy, setPdfBusy] = useState<string | null>(null);
  const [pdfNote, setPdfNote] = useState<{ planId: string; text: string } | null>(null);
  /** Point 48: the earlier versions of a plan (read only), listed on demand, and the one open now. */
  const [history, setHistory] = useState<Record<string, { status: 'loading' | 'ready' | 'error'; versions: { version: number; createdAt: number }[] }>>({});
  const [older, setOlder] = useState<CoachPlan | null>(null);
  /**
   * L1-17: a plan sealed for this client's earlier key (new phone, reinstall, restore). 'asking' while the request goes out,
   * 'requested' once the server recorded it (only then «Tu plan se está volviendo a enviar…»), 'failed' when it could not.
   */
  const [resend, setResend] = useState<'idle' | 'asking' | 'requested' | 'failed'>('idle');

  const [servicesLoaded, setServicesLoaded] = useState(false);
  const loadServices = useCallback(async () => {
    try {
      const { runnable, all } = await boughtServices();
      setServices(runnable);
      setServicesLoaded(true);
      setRenewals(renewalOffers(all, todayKey(), canSellProduct));
    } catch {
      // The plan itself still shows; its controls come back on the next visit.
    }
  }, []);

  const loadImported = useCallback(async (list: CoachPlan[]) => {
    const owner = await personalRoutineOwnerSource.current().catch(() => null);
    if (!owner) return;
    const entries = await Promise.all(list.map(async (p) => [p.id, await planVersionImported(owner, p.id, p.updatedAt).catch(() => false)] as const));
    setImported(Object.fromEntries(entries));
  }, []);

  /** L1-17: asks once per load for the plans this phone's key can't open to be sent again; the server checks and records it. */
  const askResend = useCallback(async (keys: ChatSession) => {
    setResend('asking');
    try {
      setResend((await requestPlanResend(chatPlanResend, keys)) === 'requested' ? 'requested' : 'idle');
    } catch {
      setResend('failed');
    }
  }, []);

  const load = useCallback(async () => {
    try {
      const owner = (await getLinkedAccount())?.appUserId;
      if (!owner) {
        plansOwner.current = null;
        setPlans([]);
        return setState('no_account');
      }
      // Plans of another account are never shown while this one's load is on its way.
      if (plansOwner.current !== owner) {
        plansOwner.current = null;
        setPlans([]);
        setState('loading');
      }
      // The diets already delivered don't need the chat: only the keys. A lapsed plan (403 plan_required) still reads them.
      const planKeys = await planSession(deps);
      const opened = openCoachPlans((await chatPlans()).plans, planKeys);
      // Another account was linked (or this one unlinked) meanwhile: these plans are not theirs to see.
      const now = (await getLinkedAccount())?.appUserId;
      if (now !== owner) {
        if (plansOwner.current && plansOwner.current === now) return; // the new account has already loaded its own
        plansOwner.current = null;
        setPlans([]);
        setState(now ? 'loading' : 'no_account');
        return; // the screen is focused again after the account changes, and that loads the new account's plans
      }
      session.current = planKeys;
      setCoachId(planKeys.coach ?? null);
      plansOwner.current = owner;
      setPlans(opened);
      setState('ready');
      void loadImported(opened);
      if (opened.some((p) => p.oldKey)) void askResend(planKeys);
    } catch (e) {
      // A coach key this phone does not trust: no plan is opened with it.
      const notice = coachKeyNotice(e);
      if (notice) {
        setKeyNotice(notice);
        return setState('key_changed');
      }
      setState(e instanceof ApiError && (e.code === 'not_enabled' || e.code === 'not_configured') ? 'off' : 'error');
    }
  }, [loadImported, askResend]);

  useFocusEffect(
    useCallback(() => {
      // Chat off: nothing is asked of the server (no keys, no plans, no services); the screen only says why it is empty.
      if (!FEATURES.chat) return;
      void load();
      void loadServices();
      // What the server has now (Marcos delivered, a pause ended by itself, the plan finished…).
      if (FEATURES.plansStore) void syncPlans().then(loadServices);
    }, [load, loadServices]),
  );

  // 19-dic: a running personalized plan whose delivered content carries macros fixes the person's goal while it lasts
  // (src/lib/personalizedMacros.ts). Only with the plans store on; otherwise nobody has a real plan and nothing changes.
  // It decides only when BOTH the plans and the services have really loaded: with either one still empty (or failed) the
  // answer would be «no plan» and would take a real overlay away. The decision is also kept on this phone (kv macroPlan) so
  // the next start applies it without opening this screen (src/lib/startup.ts).
  useEffect(() => {
    if (!FEATURES.plansStore || state !== 'ready' || !servicesLoaded) return;
    const next = activePlanMacros(services, plans);
    void (async () => {
      const owner = (await getLinkedAccount())?.appUserId;
      if (!owner || owner !== plansOwner.current) return;
      const now = useApp.getState().macroOverlay?.plan ?? null;
      if (JSON.stringify(next) !== JSON.stringify(now)) useApp.getState().setPreviewPlan(next);
      if (next) await kvSet(MACRO_PLAN_KV, { owner, plan: next } satisfies StoredMacroPlan);
      else await kvDelete(MACRO_PLAN_KV);
    })().catch(() => undefined);
  }, [services, plans, state, servicesLoaded]);

  /** One change of a service on the server; its signed answer is stored, then the card is drawn again. */
  const change = async (serviceId: string, task: () => Promise<{ service: unknown }>) => {
    if (busy) return;
    setBusy(serviceId);
    setRunError(null);
    try {
      const answer = await task();
      if (!(await storeServiceAnswer(answer.service))) throw new Error('bad_signature');
    } catch {
      setRunError(serviceId);
      void syncPlans().then(loadServices);
    } finally {
      setBusy(null);
      await loadServices();
    }
  };

  const confirmPause = (serviceId: string) =>
    Alert.alert(t('myPlan.run.pauseConfirmTitle'), t('myPlan.run.pauseConfirmText'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('myPlan.run.pauseConfirm'), onPress: () => void change(serviceId, () => plansPause(serviceId)) },
    ]);

  const addRoutines = async (p: CoachPlan) => {
    if (!p.plan || busy) return;
    setBusy(p.id);
    try {
      const outcome = await importPlanRoutines(personalRoutineOwnerSource, p.id, p.updatedAt, p.plan);
      setImportNote({ planId: p.id, outcome });
      if (outcome.status === 'added' || outcome.status === 'already') setImported((m) => ({ ...m, [p.id]: true }));
    } catch {
      setImportNote({ planId: p.id, outcome: 'error' });
    } finally {
      setBusy(null);
    }
  };

  /** Fetches the plan's PDF part by part, checks it against the header sealed in the plan, and hands it to the phone. */
  const downloadPdf = async (planId: string, ref: PlanPdfRef) => {
    if (!session.current || pdfBusy) return;
    setPdfBusy(planId);
    setPdfNote(null);
    try {
      const bytes = await fetchPlanPdf(chatPlanFile, session.current, ref);
      const done = await saveChatPdf(ref.name, bytes, t('myPlan.pdf.title'));
      if (done === 'unavailable') setPdfNote({ planId, text: t('myPlan.pdf.unavailable') });
      else if (done === 'ok' && Platform.OS === 'android') setPdfNote({ planId, text: t('myPlan.pdf.saved') });
    } catch (e) {
      setPdfNote({ planId, text: e instanceof ApiError && e.status === 404 ? t('myPlan.pdf.gone') : t('myPlan.pdf.error') });
    } finally {
      setPdfBusy(null);
    }
  };

  /** «Ver versiones anteriores»: their numbers and dates first; a version is fetched and opened when tapped. */
  const toggleHistory = async (p: CoachPlan) => {
    if (history[p.id]) {
      setHistory(({ [p.id]: _, ...rest }) => rest);
      if (older?.id === p.id) setOlder(null);
      return;
    }
    setHistory((h) => ({ ...h, [p.id]: { status: 'loading', versions: [] } }));
    try {
      const { versions } = await chatPlanVersions(p.id);
      setHistory((h) => ({ ...h, [p.id]: { status: 'ready', versions: versions.filter((v) => v.version < p.version) } }));
    } catch {
      setHistory((h) => ({ ...h, [p.id]: { status: 'error', versions: [] } }));
    }
  };

  const openOlder = async (p: CoachPlan, version: number) => {
    if (busy || !session.current) return;
    setBusy(`${p.id}:v${version}`);
    try {
      setOlder(openPlanVersion(p.id, await chatPlanVersion(p.id, version), session.current));
    } catch {
      setHistory((h) => ({ ...h, [p.id]: { status: 'error', versions: h[p.id]?.versions ?? [] } }));
    } finally {
      setBusy(null);
    }
  };

  const importText = (o: PlanImportOutcome | 'error'): string => {
    if (o === 'error') return t('myPlan.routines.error');
    if (o.status === 'already') return t('myPlan.routines.already');
    if (o.status === 'none') return t('myPlan.routines.none');
    const parts =
      o.status === 'full'
        ? [t('myPlan.routines.full', { max: ROUTINE_LIMITS.routines })]
        : [t('myPlan.routines.added', { count: o.added }), o.noRoom > 0 ? t('myPlan.routines.noRoom', { count: o.noRoom, max: ROUTINE_LIMITS.routines }) : ''];
    if (o.skipped > 0) parts.push(t('myPlan.routines.skipped', { count: o.skipped }));
    return parts.filter(Boolean).join(' ');
  };

  /** «Renovar 1 mes» (L2-21): opens the 1-month product of the same line; the purchase goes through the requirements. */
  const renewButton = (svc: PlanService) => {
    const product = renewals.get(svc.id);
    if (!product) return null;
    return (
      <EdPanel key={`renew-${svc.id}`} style={{ gap: spacing.sm }}>
        <Button
          title={t('myPlan.renew.button')}
          icon="refresh-outline"
          onPress={() => router.push({ pathname: '/plan-product', params: { line: productLine(product), weeks: '4' } })}
        />
        <Text style={{ color: c.edMuted, ...type.caption }}>{t('myPlan.renew.hint')}</Text>
      </EdPanel>
    );
  };

  /**
   * L2-27: a sandbox purchase the server delivered at once as the store-review demo (template «review_demo», only with
   * REVIEW_DEMO_ENABLED). The sample plan, always labelled «Demostración»; read only, nothing to log from it.
   */
  const demoCard = (svc: PlanService) => {
    if (!isReviewDemo(svc.template) || (svc.state !== 'delivered' && svc.state !== 'active' && svc.state !== 'paused')) return null;
    const plan = reviewDemoPlan(currentLocale());
    return (
      <EdPanel key={`demo-${svc.id}`} style={{ borderTopWidth: 4, borderTopColor: c.heading, gap: spacing.md }}>
        <Text style={{ color: c.heading, ...type.label }}>{t('myPlan.demo.badge').toUpperCase()}</Text>
        <SectionTitle>{t('myPlan.demo.title')}</SectionTitle>
        <Text style={{ color: c.text, ...type.body }}>{t('myPlan.demo.note')}</Text>
        {plan.notes ? <Text style={{ color: c.edMuted, ...type.body }}>{plan.notes}</Text> : null}
        {planDays(plan, false)}
      </EdPanel>
    );
  };

  const runCard = (svc: PlanService) => {
    const view = planRunView(svc, todayKey());
    if (!view) return null;
    return [
      <PlanRunCard
        key={`run-${svc.id}`}
        view={view}
        tomorrow={tomorrow}
        busy={busy === svc.id}
        error={runError === svc.id}
        onPickTomorrow={setTomorrow}
        onStart={() => void change(svc.id, () => plansActivate(svc.id, startDateFor(todayKey(), tomorrow)))}
        onPause={() => confirmPause(svc.id)}
        onResume={() => void change(svc.id, () => plansResume(svc.id))}
      />,
      renewButton(svc),
      demoCard(svc),
    ];
  };

  // QA encargo 45 (P3): with the chat off (the coach service is not active in this build) the screen was blank. It says so
  // instead, without any plan data.
  if (!FEATURES.chat && !QA_DEMO_PLAN) {
    return (
      <EdSubScreen fallback="/coach" title={t('myPlan.title')}>
        <EdPanel style={{ gap: spacing.sm }}>
          <SectionTitle>{t('myPlan.offTitle')}</SectionTitle>
          <Text style={{ color: c.edMuted, ...type.body }}>{t('myPlan.offText')}</Text>
        </EdPanel>
      </EdSubScreen>
    );
  }
  const coachName = coachId ? COACHES[coachId].name : BRAND.coachName;
  const strong = { color: c.text, ...type.bodyStrong };
  const body = { color: c.text, ...type.body };
  const muted = { color: c.edMuted, ...type.caption };

  /** The days of a plan. `live`: the latest version, with «Anotar peso y repeticiones»; an earlier version is read only. */
  const planDays = (plan: PlanContent, live: boolean) =>
    plan.days.map((d, i) => (
      <View key={i} style={{ gap: spacing.md, padding: spacing.md, borderRadius: 12, backgroundColor: c.surfaceAlt }}>
        <Text style={strong}>{d.label}</Text>
        {d.meals?.map((m, j) => (
          <View key={j} style={{ gap: 2 }}>
            <Text style={{ ...body, fontWeight: '600' }}>{m.name}</Text>
            {m.items.map((it, k) => (
              <Text key={k} style={body}>{`• ${it.food}${it.amount ? ` — ${it.amount}` : ''}`}</Text>
            ))}
            {m.note ? <Text style={muted}>{m.note}</Text> : null}
          </View>
        ))}
        {d.exercises?.map((e, j) => (
          <View key={j} style={{ gap: 2 }}>
            {FEATURES.plansPreview && e.exercise && <ExerciseThumb id={e.exercise} size={48} />}
            <Text style={body}>{`• ${e.name}: ${e.sets} × ${e.reps}${e.rest ? ` · ${t('myPlan.rest', { rest: e.rest })}` : ''}`}</Text>
            {FEATURES.plansPreview && e.exercise && <Text style={muted}>{zoneRoleLabel(e.exercise, currentLocale())}</Text>}
            {/* An exercise of the app's library: its sets go to the workout log, marked as from the plan. */}
            {live && e.exercise ? (
              <Pressable
                onPress={() => router.push({ pathname: '/workout-exercise', params: { id: e.exercise!, source: 'plan' } })}
                accessibilityRole="button"
                accessibilityLabel={t('myPlan.logSetsA11y', { name: e.name })}
                style={{ minHeight: 48, justifyContent: 'center' }}
              >
                <Text style={{ color: c.primary, ...type.bodyStrong }}>{t('myPlan.logSets')}</Text>
              </Pressable>
            ) : null}
          </View>
        ))}
        {d.note ? <Text style={muted}>{d.note}</Text> : null}
      </View>
    ));

  // «qa-compras» QA profile: no chat, no server. The local demo plan (src/lib/qaDemoPlan.ts), clearly marked DEMO, read only.
  if (!FEATURES.chat && QA_DEMO_PLAN) {
    return (
      <EdSubScreen fallback="/coach" title={t('myPlan.title')}>
        <InfoNote text={QA_DEMO_PLAN.qaDemoNotice(currentLocale())} />
        {demoCard(QA_DEMO_PLAN.qaDemoService())}
      </EdSubScreen>
    );
  }

  /** Point 48: «Ver versiones anteriores» and the list of earlier versions of this plan. */
  const historyBlock = (p: CoachPlan) => {
    const h = history[p.id];
    return (
      <View style={{ gap: spacing.sm }}>
        <Button variant="secondary" title={h ? t('myPlan.history.hide') : t('myPlan.history.open')} icon="time-outline" disabled={busy !== null} onPress={() => void toggleHistory(p)} />
        {h?.status === 'loading' && <Text style={muted}>{t('myPlan.history.loading')}</Text>}
        {h?.status === 'error' && (
          <Text style={body} accessibilityRole="alert">
            {t('myPlan.history.error')}
          </Text>
        )}
        {h?.status === 'ready' && h.versions.length === 0 && <Text style={muted}>{t('myPlan.history.none')}</Text>}
        {h?.status === 'ready' &&
          h.versions.map((v) => {
            const date = new Date(v.createdAt).toLocaleDateString();
            return (
              <Pressable
                key={v.version}
                onPress={() => void openOlder(p, v.version)}
                disabled={busy !== null}
                accessibilityRole="button"
                accessibilityLabel={t('myPlan.history.itemA11y', { n: v.version, date })}
                style={{ minHeight: 48, justifyContent: 'center' }}
              >
                <Text style={{ color: c.primary, ...type.bodyStrong }}>{t('myPlan.history.item', { n: v.version, date })}</Text>
              </Pressable>
            );
          })}
      </View>
    );
  };

  /** An earlier version, as it was sent: no buttons that log or add anything. */
  const olderCard = (p: CoachPlan, plan: PlanContent) => (
    <EdPanel style={{ gap: spacing.md }}>
      <Text style={strong} accessibilityRole="header">
        {`${t('myPlan.version', { n: p.version })}: ${plan.title}`}
      </Text>
      <Text style={muted}>{t('myPlan.history.readOnly', { n: p.version, date: new Date(p.updatedAt).toLocaleDateString() })}</Text>
      {planChanges(p) ? <Text style={body}>{`${t('myPlan.changesTitle')}: ${planChanges(p)}`}</Text> : null}
      {plan.notes ? <Text style={body}>{plan.notes}</Text> : null}
      {planDays(plan, false)}
      <Button variant="secondary" title={t('myPlan.history.close')} icon="close-outline" onPress={() => setOlder(null)} />
    </EdPanel>
  );

  return (
    <EdSubScreen fallback="/coach" title={t('myPlan.title')} subtitle={t('myPlan.subtitle', { coach: coachName })}>
      {state === 'no_account' && <InfoNote text={t('chat.needAccount')} />}
      {state === 'off' && <InfoNote text={t('chat.off')} />}
      {state === 'error' && <ErrorNote text={t('chat.error')} onRetry={() => void load()} retryLabel={t('common.retry')} />}
      {state === 'key_changed' && keyNotice && (
        <ErrorNote
          text={[t('coachKey.title'), t(keyNotice.text), keyNotice.code ? t('coachKey.code', { code: keyNotice.code }) : ''].filter(Boolean).join('\n')}
          onRetry={() => void load()}
          retryLabel={t('common.retry')}
        />
      )}
      {/* L3-32: compare the codes with the coach, guided. */}
      {state === 'key_changed' && keyNotice && (
        <Button variant="secondary" title={t('keyCheck.open')} icon="shield-checkmark-outline" onPress={() => router.push({ pathname: '/key-check', params: keyNotice.code ? { coach: keyNotice.code } : {} })} />
      )}
      {/* Point 47: a purchase whose plan is not shown below (not readable yet) still gets its controls, at the top. */}
      {services.filter((svc) => !(state === 'ready' && plans.some((p) => p.id === planIdOf(svc.id)))).map(runCard)}
      {/* L2-27: the store-review demo plan already shows a plan, so no «empty» note under it. */}
      {state === 'ready' && plans.length === 0 && !services.some((svc) => isReviewDemo(svc.template)) && <InfoNote text={t('myPlan.empty', { coach: coachName })} />}
      {state === 'ready' &&
        plans.map((p) =>
          !p.ok || !p.plan ? (
            p.oldKey && resend !== 'idle' ? (
              <View key={p.id} style={{ gap: spacing.sm }}>
                {resend === 'failed' ? (
                  <ErrorNote text={t('myPlan.resend.failed')} onRetry={() => session.current && void askResend(session.current)} retryLabel={t('common.retry')} />
                ) : (
                  <InfoNote icon="sync-outline" text={resend === 'requested' ? t('myPlan.resend.pending') : t('myPlan.resend.asking')} />
                )}
                {resend === 'requested' && <Button variant="secondary" title={t('keyCheck.open')} icon="shield-checkmark-outline" onPress={() => router.push('/key-check')} />}
              </View>
            ) : (
              <InfoNote key={p.id} text={t('myPlan.unreadable')} />
            )
          ) : (
            <View key={p.id} style={{ gap: spacing.md }}>
              {services.filter((svc) => planIdOf(svc.id) === p.id).map(runCard)}
              <EdPanel style={{ borderTopWidth: 4, borderTopColor: c.heading, gap: spacing.md }}>
                <Text style={{ ...strong, ...type.title }} accessibilityRole="header">
                  {`${p.plan.kind === 'diet' ? t('myPlan.diet') : p.plan.kind === 'routine' ? t('myPlan.routine') : t('myPlan.full')}: ${p.plan.title}`}
                </Text>
                {coachId ? <Text style={muted}>{t('myPlan.coachLine', { name: coachName })}</Text> : null}
                {p.version > 1 && <Text style={muted}>{t('myPlan.version', { n: p.version })}</Text>}
                {planChanges(p) ? (
                  <View style={{ gap: 2, padding: spacing.md, borderRadius: 12, borderLeftWidth: 4, borderLeftColor: c.heading, backgroundColor: c.edTile }}>
                    <Text style={strong}>{t('myPlan.changesTitle')}</Text>
                    <Text style={body}>{planChanges(p)}</Text>
                  </View>
                ) : null}
                {p.plan.notes ? <Text style={body}>{p.plan.notes}</Text> : null}
                {/* Point 53: the PDF the Central made when it delivered this plan, sealed like the chat's PDFs. */}
                {p.plan.v === 2 && p.plan.pdf ? (
                  <View style={{ gap: spacing.sm }}>
                    <Button
                      variant="secondary"
                      title={t('myPlan.pdf.download')}
                      icon="document-text-outline"
                      loading={pdfBusy === p.id}
                      disabled={pdfBusy !== null}
                      onPress={() => {
                        const ref = p.plan?.v === 2 ? p.plan.pdf : undefined;
                        if (ref) void downloadPdf(p.id, ref);
                      }}
                    />
                    <Text style={muted}>{t('myPlan.pdf.hint')}</Text>
                    {pdfNote?.planId === p.id && (
                      <Text style={body} accessibilityRole="alert">
                        {pdfNote.text}
                      </Text>
                    )}
                  </View>
                ) : null}
                {planDays(p.plan, true)}
                <Text style={muted}>{t('myPlan.updated', { date: new Date(p.updatedAt).toLocaleDateString() })}</Text>
                {/* Point 52: the plan's routine as editable copies in «Mis rutinas»; the plan here stays as Marcos sent it. */}
                {p.plan.days.some((d) => d.exercises?.some((e) => e.exercise)) && (
                  <View style={{ gap: spacing.sm }}>
                    {imported[p.id] ? (
                      <Button variant="secondary" title={t('myPlan.routines.open')} icon="barbell-outline" onPress={() => router.push('/routines')} />
                    ) : (
                      <Button variant="secondary" title={t('myPlan.routines.add')} icon="add-circle-outline" loading={busy === p.id} disabled={busy !== null} onPress={() => void addRoutines(p)} />
                    )}
                    <Text style={muted}>{t('myPlan.routines.hint')}</Text>
                    {importNote?.planId === p.id && (
                      <Text style={body} accessibilityRole="alert">
                        {importText(importNote.outcome)}
                      </Text>
                    )}
                  </View>
                )}
                {p.version > 1 && historyBlock(p)}
              </EdPanel>
              {older?.id === p.id ? (older.ok && older.plan ? olderCard(older, older.plan) : <InfoNote text={t('myPlan.unreadable')} />) : null}
            </View>
          ),
        )}
    </EdSubScreen>
  );
}
