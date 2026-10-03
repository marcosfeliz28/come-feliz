import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { CheckLine } from '../components/PlanParts';
import { Text } from '../components/typography';
import { Button, Card, Chip, InfoNote, PageHeader, Screen, StatusPill } from '../components/ui';
import { FEATURES } from '../config';
import { evaluateEligibility, isProductId, productKind, questionsFor, type Answers } from '../lib/plans';
import { useApp } from '../store/app';
import { font, spacing, useColors } from '../theme';

/**
 * The health requirements, answered BEFORE the purchase button (audit E01). The answers stay in memory
 * on this phone; only an «eligible» result shows the (still disabled) purchase. A «review» never opens
 * another way to buy (audit V09).
 */
export default function PlanEligibilityScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const params = useLocalSearchParams<{ product?: string }>();
  const product = isProductId(params.product) ? params.product : 'guide_cut';
  const kind = productKind(product);
  const profile = useApp((s) => s.profile);
  const [answers, setAnswers] = useState<Answers>({});
  const [consent, setConsent] = useState(false);
  const [shown, setShown] = useState(false);
  if (!FEATURES.plansPreview) return null;

  const questions = questionsFor(profile);
  const result = evaluateEligibility(questions, answers, consent);
  const answer = (id: string, value: boolean) => setAnswers((a) => ({ ...a, [id]: value }));

  return (
    <Screen>
      <PageHeader title={t('plans.eligibility.title')} subtitle={t('plans.eligibility.intro')} />
      <InfoNote tone="peach" icon="flask-outline" text={t('plans.eligibility.exampleNote')} />

      {questions.map((q) => {
        const text = t(`plans.eligibility.questions.${q.id}`);
        return (
          <Card key={q.id} style={{ gap: spacing.md }}>
            <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{text}</Text>
            <View style={{ flexDirection: 'row', gap: spacing.sm }}>
              <Chip
                label={t('plans.eligibility.yes')}
                accessibilityLabel={`${text} ${t('plans.eligibility.yes')}`}
                selected={answers[q.id] === true}
                onPress={() => answer(q.id, true)}
              />
              <Chip
                label={t('plans.eligibility.no')}
                accessibilityLabel={`${text} ${t('plans.eligibility.no')}`}
                selected={answers[q.id] === false}
                onPress={() => answer(q.id, false)}
              />
            </View>
          </Card>
        );
      })}

      <CheckLine label={t(kind === 'guide' ? 'plans.eligibility.consentGuide' : 'plans.eligibility.consentPlan')} checked={consent} onChange={setConsent} />
      <Button title={t('plans.eligibility.check')} icon="shield-checkmark-outline" disabled={result === 'incomplete'} onPress={() => setShown(true)} />

      {shown && result === 'eligible' && (
        <Card style={{ gap: spacing.md }}>
          <StatusPill tone="sage" icon="checkmark-circle-outline" label={t('plans.eligibility.eligibleTitle')} />
          <Text style={{ color: c.text, fontSize: font.body }}>{t('plans.eligibility.eligibleText')}</Text>
          <Button title={t('plans.eligibility.buySoon')} icon="lock-closed-outline" disabled onPress={() => {}} />
        </Card>
      )}
      {shown && result === 'not_eligible' && (
        <InfoNote tone="peach" icon="alert-circle-outline" title={t('plans.eligibility.notEligibleTitle')} text={t('plans.eligibility.notEligibleText')} />
      )}
      {shown && result === 'needs_review' && (
        <InfoNote tone="peach" icon="medkit-outline" title={t('plans.eligibility.reviewTitle')} text={t('plans.eligibility.reviewText')} />
      )}
    </Screen>
  );
}
