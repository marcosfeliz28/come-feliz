import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { FEATURES } from '../config';
import { edType } from '../theme';
import { FormBadge, FormButton, FormHeading, FormSectionTitle, FormText, useFormTokens } from './formEditorial';
import { Text } from './typography';

/*
 * «Seguimiento» of a personalized plan, as approved on 27 Nov 2026 (aprobados/sesion-2-62-pantallas-27, numbers 33, 34 and 60):
 * the stage of the plan with its three-step line (Formulario, Preparación, Entrega), the one button that stage may have, and the
 * note that Marcos is a coach. In the app this is what the plan card of the Coach tab shows (planStatus.* and PLAN_VIEW in
 * src/app/(tabs)/coach.tsx); it is a component, not a route, so Coach can show it in place of its plan card.
 */

/** The views of a plan, as Coach maps the server's states to them. */
export type PlanProgressView = 'formPending' | 'inReview' | 'delivered' | 'finished' | 'notViable' | 'refunded';

/** Stage reached on the line: 0 form, 1 preparation, 2 delivery. A plan Marcos could not take on, or a refunded one, has no line. */
const STEP: Record<PlanProgressView, number | null> = { formPending: 0, inReview: 1, delivered: 2, finished: null, notViable: null, refunded: null };

/**
 * What each view says comes only from `view`, which Coach takes from the state the server reports: «Tu formulario ya está con
 * Marcos» is the text of `inReview` alone (the form was received), never of `formPending`. `heading` adds the page title and
 * subtitle (localized); `example` marks a demonstration with the design's «Ejemplo de seguimiento» badge.
 */
export function PlanProgress({
  view,
  onFillForm,
  onOpenPlan,
  heading = false,
  example = false,
  dueText,
  coachText,
  noteText,
}: {
  view: PlanProgressView;
  onFillForm: () => void;
  onOpenPlan: () => void;
  heading?: boolean;
  example?: boolean;
  /** While Marcos prepares it: «Llega a más tardar el …» (2 business days from the form). */
  dueText?: string;
  /** «Tu coach: Génesis Vargas» (audit point 65), once the server said who attends the plan. */
  coachText?: string;
  /** A line under the state's text: a renewal whose earlier form was deleted says the form is asked again. */
  noteText?: string;
}) {
  const { t } = useTranslation();
  const step = STEP[view];
  return (
    <View style={{ gap: 16 }}>
      {heading && <FormHeading title={t('planStatus.progressTitle')} subtitle={t('planStatus.progressSubtitle')} />}
      {example && <FormBadge label={t('planStatus.exampleBadge')} />}
      <FormSectionTitle>{t(`planStatus.${view}.title`)}</FormSectionTitle>
      <FormText>{t(`planStatus.${view}.text`)}</FormText>
      {noteText ? <FormText>{noteText}</FormText> : null}
      {coachText ? <FormText>{coachText}</FormText> : null}
      {view === 'inReview' && dueText ? <FormText>{dueText}</FormText> : null}
      {step !== null && <PlanTimeline step={step} />}
      {view === 'formPending' && <FormButton title={t('planStatus.formPending.action')} onPress={onFillForm} />}
      {view === 'inReview' && <FormButton variant="secondary" title={t('planStatus.inReview.action')} onPress={onFillForm} />}
      {(view === 'delivered' || view === 'finished') && FEATURES.chat && <FormButton title={t(`planStatus.${view}.action`)} onPress={onOpenPlan} />}
      <FormText muted>{t('intake.notMedical')}</FormText>
    </View>
  );
}

/** The three stages: a done stage has a check, the current one its number filled, the next one an empty ring. */
export function PlanTimeline({ step }: { step: number }) {
  const { t } = useTranslation();
  const k = useFormTokens();
  const labels = [t('planStatus.stages.form'), t('planStatus.stages.preparation'), t('planStatus.stages.delivery')];
  const size = 32;
  return (
    <View accessibilityRole="list" accessibilityLabel={t('planStatus.stagesLabel')}>
      {labels.map((label, index) => {
        const done = index < step || step === 2;
        const current = index === step;
        const filled = done || current;
        const last = index === labels.length - 1;
        return (
          <View
            key={label}
            accessible
            accessibilityRole="text"
            accessibilityLabel={`${label}${done ? ', ✓' : current ? ' (' + (index + 1) + '/3)' : ''}`}
            style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 13, paddingBottom: last ? 0 : 20 }}
          >
            {!last && <View style={{ position: 'absolute', left: size / 2 - 0.5, top: size + 2, bottom: 4, width: 1, backgroundColor: k.line }} />}
            <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 1, borderColor: filled ? k.ink : k.line, backgroundColor: filled ? k.ink : k.bg, alignItems: 'center', justifyContent: 'center' }}>
              {done ? <Ionicons name="checkmark" size={19} color={k.bg} /> : <Text style={[{ color: filled ? k.bg : k.ink }, edType('label'), { fontWeight: '600' }]}>{index + 1}</Text>}
            </View>
            <Text style={[{ color: k.ink, flex: 1, flexShrink: 1, paddingTop: 2 }, edType('body')]}>{label}</Text>
          </View>
        );
      })}
    </View>
  );
}
