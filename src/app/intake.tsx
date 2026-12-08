import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { ErrorNote } from '../components/ui';
import { FormActionPair, FormAlert, FormBadge, FormButton, FormChoice, FormField, FormHeading, FormScreen, FormSectionTitle, FormState, FormText, useFormTokens } from '../components/formEditorial';
import { BRAND, FEATURES } from '../config';
import { getService } from '../db/planRepo';
import { getLinkedAccount } from '../lib/accountState';
import { ApiError, plansIntake } from '../lib/api';
import { chatDeps } from '../lib/chatDeps';
import { clearIntakeDraft, loadIntakeDraft, saveIntakeDraft, type IntakeDraftStore } from '../lib/intakeDraft';
import { intakeDraftStore } from '../lib/intakeDraftSecure';
import { answerText, cleanAnswer, type Answer, type Question } from '../lib/intakeForm';
import { allProvisionalQuestions, intakeConfirmation, provisionalQuestions } from '../lib/intakeQuestions';
import { sendIntake } from '../lib/intakeSend';
import { coachKeyNotice } from '../lib/coachKeyPin';
import { syncPlans } from '../lib/planSyncRunner';
import { kvSet } from '../db/repo';
import { currentLocale } from '../i18n';
import { formatDateLongInline } from '../lib/format';
import { planDeliveryDate, planDueKey } from '../lib/planDelivery';
import { offerPlanPush, planPushTexts, type PlanPushResult } from '../lib/planPush';
import { NotAvailable } from '../components/NotAvailable';

/*
 * The health form of a personalized plan (docs/FASE_C_PLAN_PERSONALIZADO.md): one question per screen, a review of
 * the answers, the confirmation that Marcos is not a doctor or a nutritionist, and «Enviar». The answers are sealed
 * on this phone (src/lib/intakeSend.ts); the server only stores the box. Behind FEATURES.plansStore or plansPreview.
 *
 * TODO(Fase C): the questions (src/lib/intakeQuestions.ts, texts in the translations) are provisional. When Marcos approves
 * the reviewed questionnaire (formulario-salud.json and cuestionario-plan.json, package D of docs/INSTRUCTIVO_CHATGPT_2026-11-24.md),
 * load them from there with parseQuestions().
 */

/** The draft stays on this phone, in the secure storage (src/lib/intakeDraftSecure.ts), never in a backup. */
const draftStore: IntakeDraftStore = intakeDraftStore;
/** The states in which the form can still be sent (server: a plan in form_pending or in_review). */
const FORM_STATES: readonly string[] = ['form_pending', 'in_review'];

type Problem = 'coachKey' | 'keyRequired' | 'chatOff' | 'wrongState' | 'notFound' | 'rateLimited' | 'offline' | 'error' | 'missing' | 'invalid';
type Loaded = 'loading' | 'failed' | 'missing' | 'closed' | 'ok';

export default function IntakeScreen() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'en' ? 'en' : 'es';
  const QUESTIONS = useMemo(() => provisionalQuestions(locale), [locale]);
  const params = useLocalSearchParams<{ serviceId?: string }>();
  const serviceId = typeof params.serviceId === 'string' ? params.serviceId : '';
  const coach = BRAND.coachName.split(' ')[0];
  const [loaded, setLoaded] = useState<Loaded>('loading');
  /** Bumped by «Reintentar» to read the plan and the saved draft again. */
  const [attempt, setAttempt] = useState(0);
  const [linked, setLinked] = useState<boolean | null>(null);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [confirmed, setConfirmed] = useState(false);
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  // The coach's key did not match (src/lib/coachKeyPin.ts): which warning, and the safety code that arrived.
  const [keyNotice, setKeyNotice] = useState<ReturnType<typeof coachKeyNotice>>(null);
  const [sent, setSent] = useState(false);
  /** The last day the plan arrives (2 business days from the form, Dominican time), and the notification answer. */
  const [dueBy, setDueBy] = useState<string | null>(null);
  const [push, setPush] = useState<PlanPushResult | null>(null);
  const [returnToReview, setReturnToReview] = useState(false);
  const [askClear, setAskClear] = useState(false);
  // True only once the storage confirmed the write of the LATEST answers: every edit clears it, and only the save that
  // belongs to the current answers can set it again. «Saved on this phone» is never said without it.
  const [draftOk, setDraftOk] = useState(false);
  // The validation notice waits for the person to touch the answer or to try to continue.
  const [tried, setTried] = useState(false);
  const k = useFormTokens();
  // The draft is only written after the saved one has been read back, and never once the form is sent.
  const draftReady = useRef(false);

  useEffect(() => {
    let live = true;
    // `loadIntakeDraft` answers «no draft» when the storage cannot be read: tell that apart, so a failed read never
    // lets the next edit write over the draft that is still saved.
    let draftUnreadable = false;
    const readableStore: IntakeDraftStore = {
      ...draftStore,
      get: async (key) => {
        try {
          return await draftStore.get(key);
        } catch (error) {
          draftUnreadable = true;
          throw error;
        }
      },
    };
    Promise.all([getLinkedAccount(), serviceId ? getService(serviceId) : Promise.resolve(null), serviceId ? loadIntakeDraft(readableStore, serviceId, QUESTIONS, allProvisionalQuestions()) : Promise.resolve(null)])
      .then(([account, service, draft]) => {
        if (!live) return;
        if (draftUnreadable) throw new Error('draft unreadable');
        if (draft) {
          setAnswers(draft.answers);
          setStep(draft.step);
        }
        draftReady.current = true;
        setLinked(!!account);
        setLoaded(!service ? 'missing' : FORM_STATES.includes(service.state) ? 'ok' : 'closed');
      })
      .catch(() => {
        // A read that failed is not «this plan does not exist»: say so and offer to read it again. The draft is untouched.
        if (live) setLoaded('failed');
      });
    return () => {
      live = false;
    };
  }, [serviceId, QUESTIONS, attempt]);

  useEffect(() => {
    if (!draftReady.current || sent || !serviceId) return;
    let live = true;
    // A new version of the answers is being saved: an earlier confirmation says nothing about it.
    setDraftOk(false);
    void saveIntakeDraft(draftStore, serviceId, QUESTIONS, answers, step).then((ok) => {
      if (live) setDraftOk(ok);
    });
    return () => {
      live = false;
    };
  }, [answers, step, sent, serviceId, QUESTIONS]);

  if (!(FEATURES.plansStore || FEATURES.plansPreview)) return <NotAvailable />;

  const total = QUESTIONS.length;
  const summary = step === total;
  const current = QUESTIONS[step];

  /** The answer as the server will read it, or null when it is empty, or `false` when it does not fit. */
  const check = (q: Question): { ok: true; value: Answer | null } | { ok: false } => {
    try {
      return { ok: true, value: cleanAnswer(q, answers[q.id]) };
    } catch {
      return { ok: false };
    }
  };
  /** Can go on: a valid answer, or an empty optional question. */
  const passes = (q: Question) => {
    const c = check(q);
    return c.ok && (c.value !== null || !q.obligatoria);
  };
  const allPass = QUESTIONS.every(passes);

  const setAnswer = (id: string, value: unknown) => {
    setAnswers((a) => ({ ...a, [id]: value }));
    setDraftOk(false);
    setProblem(null);
    setTried(true);
  };

  const toggleMulti = (id: string, option: string) => {
    const list = Array.isArray(answers[id]) ? (answers[id] as string[]) : [];
    setAnswer(id, list.includes(option) ? list.filter((o) => o !== option) : [...list, option]);
  };

  const send = async () => {
    if (sending || !allPass || !confirmed || !linked) return;
    setSending(true);
    setProblem(null);
    try {
      const res = await sendIntake({ chat: chatDeps, plansIntake }, serviceId, QUESTIONS, answers, Date.now());
      draftReady.current = false;
      await clearIntakeDraft(draftStore);
      // The date comes only from the server's clock (L2-07): a phone with a wrong clock or time zone must not promise a day.
      // An older server that leaves `intakeAt` out gets no date here; Mi plan confirms it later.
      if (typeof res?.intakeAt === 'number' && Number.isFinite(res.intakeAt)) {
        const due = planDeliveryDate(res.intakeAt);
        setDueBy(due);
        // Coach shows the same date while the plan is being prepared (a corrected form keeps the first date).
        void kvSet(planDueKey(serviceId), due).catch(() => undefined);
      }
      setSent(true);
      // «Tu plan está listo» must reach the phone (audit point 57): ask now, without holding the screen.
      void offerPlanPush(planPushTexts(t), currentLocale()).then(setPush);
      // The service is «in_review» on the server now: the phone's copy follows, so Coach shows it right away.
      void syncPlans();
    } catch (e) {
      setKeyNotice(coachKeyNotice(e));
      setProblem(problemOf(e));
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <FormScreen>
        <FormHeading title={t('intake.doneTitle')} />
        <FormState icon="checkmark-circle-outline" title={t('intake.done')} text={t('intake.doneNext')}>
          <FormText>{dueBy ? t('intake.dueBy', { date: formatDateLongInline(dueBy, currentLocale()) }) : t('intake.dueLater')}</FormText>
          {push === 'denied' && <FormText muted>{t('intake.pushDenied')}</FormText>}
          <FormButton title={t('intake.toCoach')} onPress={() => router.replace('/coach')} />
        </FormState>
      </FormScreen>
    );
  }

  const lastStep = step === total - 1;
  const goNext = () => {
    if (!passes(current)) {
      setTried(true);
      return;
    }
    setTried(false);
    if (returnToReview || lastStep) {
      setReturnToReview(false);
      setStep(total);
    } else setStep((s) => s + 1);
  };
  const editAnswer = (i: number) => {
    setProblem(null);
    setTried(false);
    setReturnToReview(true);
    setStep(i);
  };
  const clearAll = async () => {
    draftReady.current = false;
    await clearIntakeDraft(draftStore);
    setAnswers({});
    setStep(0);
    setConfirmed(false);
    setProblem(null);
    setAskClear(false);
    setReturnToReview(false);
    draftReady.current = true;
  };

  return (
    <FormScreen>
      {summary && loaded === 'ok' && linked ? (
        <FormHeading title={t('intake.summaryTitle')} subtitle={t('intake.reviewSubtitle')} />
      ) : (
        <FormHeading title={t('intake.formTitle')} subtitle={t('intake.subtitle', { coach })} />
      )}

      {loaded === 'loading' && <FormText muted>{t('intake.loading')}</FormText>}
      {loaded === 'failed' && (
        <ErrorNote
          text={t('common.loadError')}
          retryLabel={t('common.retry')}
          onRetry={() => {
            setLoaded('loading');
            setAttempt((n) => n + 1);
          }}
        />
      )}
      {loaded === 'missing' && <FormAlert text={t('intake.notFound')} />}
      {loaded === 'closed' && <FormAlert text={t('intake.wrongState')} />}

      {loaded === 'ok' && linked === false && (
        <FormState icon="lock-closed-outline" title={t('intake.title')} text={t('intake.notLinked')}>
          <FormButton variant="secondary" title={t('intake.goToSettings')} onPress={() => router.push('/settings')} />
        </FormState>
      )}

      {loaded === 'ok' && linked && <FormBadge label={t('intake.sampleBadge')} />}

      {loaded === 'ok' && linked && !summary && current && (
        <>
          <View
            accessibilityRole="progressbar"
            accessibilityLabel={t('intake.progressLabel')}
            accessibilityValue={{ min: 0, max: total, now: step + 1 }}
            style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: 12, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: k.line }}
          >
            <FormText muted>{t('intake.questionOf', { current: step + 1, total })}</FormText>
            <FormText muted>{t(current.obligatoria ? 'intake.required' : 'intake.optional')}</FormText>
          </View>

          <View style={{ gap: 16 }}>
            <FormSectionTitle size={26}>{current.pregunta}</FormSectionTitle>
            {current.ayuda ? <FormText muted>{current.ayuda}</FormText> : null}
            <QuestionInput
              q={current}
              value={answers[current.id]}
              onChange={(v) => setAnswer(current.id, v)}
              onToggle={(option) => toggleMulti(current.id, option)}
              yes={t('intake.yes')}
              no={t('intake.no')}
              yourAnswer={t('intake.yourAnswer')}
              optionalBlank={t('intake.optionalBlank')}
              numberPlaceholder={t('intake.numberPlaceholder')}
              severalHint={t('intake.severalHint')}
            />
          </View>

          {tried && !passes(current) && <FormAlert text={check(current).ok ? t('intake.missing') : t('intake.invalid')} />}

          <FormActionPair>
            <FormButton variant="secondary" title={t('intake.previous')} disabled={step === 0} onPress={() => {
                setTried(false);
                setStep((s) => Math.max(0, s - 1));
              }} style={{ flexGrow: 1, flexBasis: 120 }} />
            <FormButton
              title={returnToReview ? t('intake.saveChange') : lastStep ? t('intake.reviewAnswers') : t('intake.next')}
              onPress={goNext}
              style={{ flexGrow: 1, flexBasis: 120 }}
            />
          </FormActionPair>
          <FormText muted>{t('intake.goBackHint')}</FormText>
        </>
      )}

      {loaded === 'ok' && linked && summary && (
        <>
          <FormSectionTitle>{t('intake.yourSummary')}</FormSectionTitle>

          <View>
            {QUESTIONS.map((q, i) => {
              const c = check(q);
              const shown = !c.ok ? t('intake.invalid') : c.value === null ? t(q.obligatoria ? 'intake.noAnswer' : 'intake.noAnswerOptional') : typeof c.value === 'boolean' ? t(c.value ? 'intake.yes' : 'intake.no') : answerText(c.value);
              return (
                <View key={q.id} style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: 12, rowGap: 4, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: k.line }}>
                  <View style={{ flex: 1, flexBasis: 160, gap: 5 }}>
                    <FormText muted>{q.pregunta}</FormText>
                    <FormText style={{ fontWeight: '500' }}>{shown}</FormText>
                  </View>
                  <FormButton variant="quiet" title={t('intake.edit')} accessibilityLabel={`${t('intake.editAnswer')}: ${q.pregunta}`} onPress={() => editAnswer(i)} />
                </View>
              );
            })}
          </View>

          <View style={{ gap: 16 }}>
            <FormSectionTitle>{t('intake.beforeSending')}</FormSectionTitle>
            <FormChoice multi label={intakeConfirmation(locale)} selected={confirmed} onPress={() => setConfirmed(!confirmed)} />
            {problem === 'coachKey' && keyNotice ? (
              <FormAlert
                title={t('coachKey.title')}
                text={[t(keyNotice.text), keyNotice.code ? t('coachKey.code', { code: keyNotice.code }) : '', draftOk ? t('intake.draftSaved') : ''].filter(Boolean).join(' ')}
              />
            ) : problem && problem !== 'coachKey' ? (
              <FormAlert title={t('intake.sendFailed')} text={draftOk ? `${t(`intake.${problem}`)} ${t('intake.draftSaved')}` : t(`intake.${problem}`)} />
            ) : null}
            {!allPass && <FormAlert title={t('intake.reviewMissingTitle')} text={t('intake.missing')} />}
            <FormButton
              title={sending ? t('intake.sending') : problem ? t('intake.retry') : t('intake.send', { coach })}
              disabled={!allPass || !confirmed}
              busy={sending}
              onPress={send}
            />
            {!confirmed && <FormText muted>{t('intake.confirmNeeded')}</FormText>}
          </View>

          <View style={{ gap: 12 }}>
            <FormButton variant="quiet" title={t('intake.backToQuestions')} onPress={() => setStep(0)} />
            <FormButton variant="quiet" title={t('intake.clearAnswers')} onPress={() => setAskClear(!askClear)} />
            {askClear && (
              <>
                <FormAlert role="none" title={t('intake.clearAsk')} text={t('intake.clearAskText')} />
                <FormButton variant="secondary" title={t('intake.clearYes')} onPress={() => void clearAll()} />
              </>
            )}
          </View>
        </>
      )}
    </FormScreen>
  );
}

/** The reason a send failed, in words the client can act on (no code, no internal detail). */
function problemOf(e: unknown): Problem {
  if (coachKeyNotice(e)) return 'coachKey';
  if (e instanceof Error && e.message.startsWith('missing:')) return 'missing';
  if (e instanceof ApiError) {
    if (e.code === 'key_required') return 'keyRequired';
    if (e.code === 'not_enabled' || e.code === 'not_configured') return 'chatOff';
    if (e.code === 'wrong_state') return 'wrongState';
    if (e.code === 'network' || e.status === 0) return 'offline';
    if (e.status === 404) return 'notFound';
    if (e.status === 429) return 'rateLimited';
  }
  return 'error';
}

/** One question's input. Choices for one or several answers; Sí/No for yes-or-no; a field for text and numbers. */
function QuestionInput({
  q,
  value,
  onChange,
  onToggle,
  yes,
  no,
  yourAnswer,
  optionalBlank,
  numberPlaceholder,
  severalHint,
}: {
  q: Question;
  value: unknown;
  onChange: (v: unknown) => void;
  onToggle: (option: string) => void;
  yes: string;
  no: string;
  yourAnswer: string;
  optionalBlank: string;
  numberPlaceholder: string;
  severalHint: string;
}) {
  if (q.tipo === 'una' || q.tipo === 'varias') {
    const multi = q.tipo === 'varias';
    const picked = multi ? (Array.isArray(value) ? (value as string[]) : []) : [];
    return (
      <View accessibilityRole={multi ? undefined : 'radiogroup'} accessibilityLabel={q.pregunta} style={{ gap: 9 }}>
        {multi ? <FormText muted>{severalHint}</FormText> : null}
        {q.opciones!.map((o) => {
          const selected = multi ? picked.includes(o) : value === o;
          return <FormChoice key={o} label={o} selected={selected} multi={multi} onPress={() => (multi ? onToggle(o) : onChange(o))} />;
        })}
      </View>
    );
  }
  if (q.tipo === 'si_no') {
    return (
      <View accessibilityRole="radiogroup" accessibilityLabel={q.pregunta} style={{ gap: 9 }}>
        <FormChoice label={yes} selected={value === true} onPress={() => onChange(true)} />
        <FormChoice label={no} selected={value === false} onPress={() => onChange(false)} />
      </View>
    );
  }
  const numeric = q.tipo === 'numero';
  return (
    <View style={{ gap: 7 }}>
      <FormField
        label={yourAnswer}
        accessibilityLabel={q.pregunta}
        value={typeof value === 'string' ? value : value === undefined || value === null ? '' : String(value)}
        onChangeText={onChange}
        placeholder={numeric ? numberPlaceholder : undefined}
        keyboardType={numeric ? 'decimal-pad' : 'default'}
        multiline={!numeric}
        maxLength={numeric ? 12 : 1000}
      />
      {q.obligatoria ? null : <FormText muted>{optionalBlank}</FormText>}
    </View>
  );
}
