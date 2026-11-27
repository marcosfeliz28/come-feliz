import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, TextInput, View } from 'react-native';

import { GBody, GButton, GCard, GEyebrow, GPill, GTitle, GalaxyScreen } from '../components/Galaxy';
import { GCheckLine } from '../components/GalaxyParts';
import { Text } from '../components/typography';
import { BRAND, FEATURES } from '../config';
import { getService } from '../db/planRepo';
import { kvDelete, kvGet, kvSet } from '../db/repo';
import { getLinkedAccount } from '../lib/accountState';
import { ApiError, plansIntake } from '../lib/api';
import { chatDeps } from '../lib/chatDeps';
import { clearIntakeDraft, loadIntakeDraft, saveIntakeDraft, type IntakeDraftStore } from '../lib/intakeDraft';
import { answerText, cleanAnswer, INTAKE_CONFIRMATION, PROVISIONAL_QUESTIONS, type Answer, type Question } from '../lib/intakeForm';
import { sendIntake } from '../lib/intakeSend';
import { syncPlans } from '../lib/planSyncRunner';
import { font, spacing } from '../theme';
import { galaxy, galaxyRadius } from '../theme/galaxy';

/*
 * The health form of a personalized plan (docs/FASE_C_PLAN_PERSONALIZADO.md): one question per screen, a review of
 * the answers, the confirmation that Marcos is not a doctor or a nutritionist, and «Enviar». The answers are sealed
 * on this phone (src/lib/intakeSend.ts); the server only stores the box. Behind FEATURES.plansStore or plansPreview.
 *
 * TODO(Fase C): PROVISIONAL_QUESTIONS are placeholders. When Marcos approves the reviewed questionnaire
 * (formulario-salud.json and cuestionario-plan.json, package D of docs/INSTRUCTIVO_CHATGPT_2026-11-24.md), load
 * them from there with parseQuestions(). Their texts are Spanish for now, like INTAKE_CONFIRMATION.
 */

const QUESTIONS: Question[] = PROVISIONAL_QUESTIONS;
/** The draft stays in the local kv table, device-only (src/lib/backup.ts). */
const draftStore: IntakeDraftStore = { get: kvGet, set: kvSet, remove: kvDelete };
/** The states in which the form can still be sent (server: a plan in form_pending or in_review). */
const FORM_STATES: readonly string[] = ['form_pending', 'in_review'];

type Problem = 'keyRequired' | 'chatOff' | 'wrongState' | 'notFound' | 'rateLimited' | 'offline' | 'error' | 'missing' | 'invalid';
type Loaded = 'loading' | 'missing' | 'closed' | 'ok';

export default function IntakeScreen() {
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ serviceId?: string }>();
  const serviceId = typeof params.serviceId === 'string' ? params.serviceId : '';
  const coach = BRAND.coachName.split(' ')[0];
  const [loaded, setLoaded] = useState<Loaded>('loading');
  const [linked, setLinked] = useState<boolean | null>(null);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [confirmed, setConfirmed] = useState(false);
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [sent, setSent] = useState(false);
  // The draft is only written after the saved one has been read back, and never once the form is sent.
  const draftReady = useRef(false);

  useEffect(() => {
    let live = true;
    Promise.all([getLinkedAccount(), serviceId ? getService(serviceId) : Promise.resolve(null), serviceId ? loadIntakeDraft(draftStore, serviceId, QUESTIONS) : Promise.resolve(null)])
      .then(([account, service, draft]) => {
        if (!live) return;
        if (draft) {
          setAnswers(draft.answers);
          setStep(draft.step);
        }
        draftReady.current = true;
        setLinked(!!account);
        setLoaded(!service ? 'missing' : FORM_STATES.includes(service.state) ? 'ok' : 'closed');
      })
      .catch(() => {
        if (live) setLoaded('missing');
      });
    return () => {
      live = false;
    };
  }, [serviceId]);

  useEffect(() => {
    if (!draftReady.current || sent || !serviceId) return;
    void saveIntakeDraft(draftStore, serviceId, QUESTIONS, answers, step);
  }, [answers, step, sent, serviceId]);

  if (!(FEATURES.plansStore || FEATURES.plansPreview)) return null;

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
    setProblem(null);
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
      await sendIntake({ chat: chatDeps, plansIntake }, serviceId, QUESTIONS, answers, Date.now());
      draftReady.current = false;
      await clearIntakeDraft(draftStore);
      setSent(true);
      // The service is «in_review» on the server now: the phone's copy follows, so Coach shows it right away.
      void syncPlans();
    } catch (e) {
      setProblem(problemOf(e));
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <GalaxyScreen>
        <GEyebrow>{t('intake.title')}</GEyebrow>
        <GTitle>{t('intake.doneTitle')}</GTitle>
        <GCard accent="health">
          <GBody>{t('intake.done')}</GBody>
          <GBody muted size={font.small}>
            {t('intake.doneNext')}
          </GBody>
          <GButton title={t('intake.toCoach')} icon="chatbubbles-outline" onPress={() => router.replace('/coach')} />
        </GCard>
      </GalaxyScreen>
    );
  }

  return (
    <GalaxyScreen>
      <View style={{ gap: spacing.sm }}>
        <GEyebrow>{t('intake.title')}</GEyebrow>
        <GBody muted>{t('intake.subtitle', { coach })}</GBody>
      </View>

      {loaded === 'loading' && <GBody muted>{t('intake.loading')}</GBody>}
      {loaded === 'missing' && <Notice text={t('intake.notFound')} />}
      {loaded === 'closed' && <Notice text={t('intake.wrongState')} />}

      {loaded === 'ok' && linked === false && (
        <GCard accent="gold">
          <GBody>{t('intake.notLinked')}</GBody>
          <GButton variant="secondary" title={t('intake.goToSettings')} icon="settings-outline" onPress={() => router.push('/settings')} />
        </GCard>
      )}

      {loaded === 'ok' && linked && !summary && current && (
        <>
          <Progress now={step + 1} total={total} label={t('intake.progress', { current: step + 1, total })} a11y={t('intake.progressLabel')} />

          <GCard accent="health" style={{ gap: spacing.lg, paddingVertical: spacing.xl }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm }}>
              <GPill accent={current.obligatoria ? 'food' : 'health'} label={t(current.obligatoria ? 'intake.required' : 'intake.optional')} />
            </View>
            <Text accessibilityRole="header" style={{ color: galaxy.text, fontSize: font.title, fontWeight: '700', lineHeight: Math.round(font.title * 1.3) }}>
              {current.pregunta}
            </Text>
            {current.ayuda ? <GBody muted size={font.body}>{current.ayuda}</GBody> : null}

            <QuestionInput
              q={current}
              value={answers[current.id]}
              onChange={(v) => setAnswer(current.id, v)}
              onToggle={(option) => toggleMulti(current.id, option)}
              yes={t('intake.yes')}
              no={t('intake.no')}
              textPlaceholder={t('intake.textPlaceholder')}
              numberPlaceholder={t('intake.numberPlaceholder')}
              oneHint={t('intake.oneHint')}
              severalHint={t('intake.severalHint')}
            />
          </GCard>

          {!passes(current) && <Notice text={check(current).ok ? t('intake.missing') : t('intake.invalid')} />}

          <View style={{ flexDirection: 'row', gap: spacing.md }}>
            <View style={{ flex: 1 }}>
              <GButton variant="secondary" title={t('intake.back')} icon="chevron-back" disabled={step === 0} onPress={() => setStep((s) => Math.max(0, s - 1))} />
            </View>
            <View style={{ flex: 1 }}>
              <GButton title={t('intake.next')} icon="chevron-forward" disabled={!passes(current)} onPress={() => setStep((s) => s + 1)} />
            </View>
          </View>
        </>
      )}

      {loaded === 'ok' && linked && summary && (
        <>
          <Progress now={total} total={total} label={t('intake.progress', { current: total, total })} a11y={t('intake.progressLabel')} />
          <GTitle size={font.large}>{t('intake.summaryTitle')}</GTitle>
          <GBody muted size={font.small}>
            {t('intake.summaryText', { coach })}
          </GBody>

          {QUESTIONS.map((q, i) => {
            const c = check(q);
            const shown = !c.ok ? t('intake.invalid') : c.value === null ? t('intake.noAnswer') : answerText(c.value);
            return (
              <GCard key={q.id}>
                <Text style={{ color: galaxy.textMuted, fontSize: font.small }}>{q.pregunta}</Text>
                <Text style={{ color: galaxy.text, fontSize: font.body, fontWeight: '700' }}>{shown}</Text>
                <GButton
                  small
                  variant="secondary"
                  title={t('intake.change')}
                  icon="create-outline"
                  accessibilityLabel={`${t('intake.change')}: ${q.pregunta}`}
                  onPress={() => setStep(i)}
                />
              </GCard>
            );
          })}

          <GCard accent="gold">
            <GCheckLine label={INTAKE_CONFIRMATION} checked={confirmed} onChange={setConfirmed} />
            <GPill accent="gold" icon="information-circle-outline" label={t('intake.notMedical')} />
          </GCard>

          {!allPass && <Notice text={t('intake.missing')} />}
          {allPass && !confirmed && <GBody muted size={font.small}>{t('intake.confirmHint')}</GBody>}
          {problem && <Notice text={t(`intake.${problem}`)} />}

          <View style={{ flexDirection: 'row', gap: spacing.md }}>
            <View style={{ flex: 1 }}>
              <GButton variant="secondary" title={t('intake.back')} icon="chevron-back" onPress={() => setStep(total - 1)} />
            </View>
            <View style={{ flex: 1 }}>
              <GButton
                title={sending ? t('intake.sending') : t('intake.send', { coach })}
                icon="paper-plane-outline"
                disabled={!allPass || !confirmed}
                loading={sending}
                onPress={send}
              />
            </View>
          </View>
        </>
      )}
    </GalaxyScreen>
  );
}

/** The reason a send failed, in words the client can act on (no code, no internal detail). */
function problemOf(e: unknown): Problem {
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

/** One question's input. Big options for one or several answers; Sí/No for yes-or-no; a field for text and numbers. */
function QuestionInput({
  q,
  value,
  onChange,
  onToggle,
  yes,
  no,
  textPlaceholder,
  numberPlaceholder,
  oneHint,
  severalHint,
}: {
  q: Question;
  value: unknown;
  onChange: (v: unknown) => void;
  onToggle: (option: string) => void;
  yes: string;
  no: string;
  textPlaceholder: string;
  numberPlaceholder: string;
  oneHint: string;
  severalHint: string;
}) {
  if (q.tipo === 'una' || q.tipo === 'varias') {
    const multi = q.tipo === 'varias';
    const picked = multi ? (Array.isArray(value) ? (value as string[]) : []) : [];
    return (
      <View accessibilityRole={multi ? undefined : 'radiogroup'} accessibilityLabel={q.pregunta} style={{ gap: spacing.sm }}>
        <Text style={{ color: galaxy.textMuted, fontSize: font.small }}>{multi ? severalHint : oneHint}</Text>
        {q.opciones!.map((o) => {
          const selected = multi ? picked.includes(o) : value === o;
          return <Option key={o} label={o} selected={selected} multi={multi} onPress={() => (multi ? onToggle(o) : onChange(o))} />;
        })}
      </View>
    );
  }
  if (q.tipo === 'si_no') {
    return (
      <View accessibilityRole="radiogroup" accessibilityLabel={q.pregunta} style={{ gap: spacing.sm }}>
        <Option label={yes} selected={value === true} multi={false} onPress={() => onChange(true)} />
        <Option label={no} selected={value === false} multi={false} onPress={() => onChange(false)} />
      </View>
    );
  }
  const numeric = q.tipo === 'numero';
  return (
    <TextInput
      value={typeof value === 'string' ? value : value === undefined || value === null ? '' : String(value)}
      onChangeText={onChange}
      accessibilityLabel={q.pregunta}
      placeholder={numeric ? numberPlaceholder : textPlaceholder}
      placeholderTextColor={galaxy.textMuted}
      keyboardType={numeric ? 'decimal-pad' : 'default'}
      multiline={!numeric}
      maxLength={numeric ? 12 : 1000}
      style={{
        minHeight: 56,
        borderRadius: galaxyRadius.control,
        borderWidth: 2,
        borderColor: galaxy.border,
        backgroundColor: galaxy.raised,
        color: galaxy.text,
        fontSize: font.body,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        textAlignVertical: numeric ? 'center' : 'top',
      }}
    />
  );
}

/** A big choice: the chosen one has a filled box and a check mark, not only a color (accessibility). */
function Option({ label, selected, multi, onPress }: { label: string; selected: boolean; multi: boolean; onPress: () => void }) {
  const icon = multi ? (selected ? 'checkbox' : 'square-outline') : selected ? 'radio-button-on' : 'radio-button-off';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={multi ? 'checkbox' : 'radio'}
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
      style={({ pressed }) => ({
        minHeight: 56,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        borderRadius: galaxyRadius.control,
        borderWidth: 2,
        borderColor: selected ? galaxy.food : galaxy.border,
        backgroundColor: selected ? galaxy.chosen : galaxy.raised,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <Ionicons name={icon} size={24} color={selected ? galaxy.onButton : galaxy.textMuted} accessibilityElementsHidden importantForAccessibility="no" />
      <Text style={{ flex: 1, color: selected ? galaxy.onButton : galaxy.text, fontSize: font.body, fontWeight: selected ? '700' : '600' }}>{label}</Text>
    </Pressable>
  );
}

/** «3 de 8» with a bar; the bar is read out as a progress value, the words say it too. */
function Progress({ now, total, label, a11y }: { now: number; total: number; label: string; a11y: string }) {
  return (
    <View style={{ gap: spacing.xs }}>
      <Text style={{ color: galaxy.textMuted, fontSize: font.body, fontWeight: '700' }}>{label}</Text>
      <View
        accessibilityRole="progressbar"
        accessibilityLabel={a11y}
        accessibilityValue={{ min: 0, max: total, now }}
        style={{ height: 12, borderRadius: 6, backgroundColor: galaxy.raised, borderWidth: 1, borderColor: galaxy.border, overflow: 'hidden' }}
      >
        <View style={{ width: `${Math.round((now / total) * 100)}%`, height: '100%', backgroundColor: galaxy.food }} />
      </View>
    </View>
  );
}

/** A result or an error that must be read: coral line and icon, announced when it appears. */
function Notice({ text }: { text: string }) {
  return (
    <GCard accent="food">
      <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' }}>
        <Ionicons name="alert-circle-outline" size={22} color={galaxy.food} accessibilityElementsHidden importantForAccessibility="no" />
        <GBody>{text}</GBody>
      </View>
    </GCard>
  );
}
