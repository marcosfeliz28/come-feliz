import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BackHandler, View } from 'react-native';

import { FEATURES } from '../config';
import { todayKey } from '../lib/dates';
import { useApp } from '../store/app';
import { DietImage } from './DietImage';
import { preview21, type PreviewGoal } from '../lib/preview21';
import { preview21Copy } from '../lib/preview21Copy';
import { ExerciseThumb } from './ExerciseThumb';
import { FormBadge, FormButton, FormChoice, FormHeading, FormScreen, FormSectionTitle, FormText, useFormTokens } from './formEditorial';

const goals = ['cut', 'bulk', 'maintain'] as const;
const sections = ['diet', 'protocol', 'routine'] as const;
const group = { gap: 12 };
const row = { flexDirection: 'row', flexWrap: 'wrap', gap: 10 } as const;

/** A complete example stays in this component. Exiting drops the answers and all day selections. */
export function Plan21Preview({ onExit }: { onExit: () => void }) {
  const { i18n } = useTranslation();
  const en = i18n.language.startsWith('en') === true;
  const copy = preview21Copy(en);
  const { names, labels, location, dayLabel, nutrition } = copy;
  const [step, setStep] = useState(0);
  const [frequency, setFrequency] = useState<2 | 3 | 4>();
  const [equipment, setEquipment] = useState<'home' | 'gym'>();
  const [goal, setGoal] = useState<PreviewGoal>();
  const [index, setIndex] = useState(0);
  const [firstDay] = useState(() => todayKey());
  const hideNumbers = useApp(s => s.hideNumbers);
  const [section, setSection] = useState<typeof sections[number]>('diet');
  const k = useFormTokens();
  const card = { ...group, padding: 16, borderColor: k.line, borderWidth: 1, borderRadius: 18, backgroundColor: k.surface };
  const days = useMemo(() => goal && frequency && equipment
    ? preview21(goal, frequency, en ? 'en' : 'es', equipment) : [], [goal, frequency, en, equipment]);
  const back = useCallback(() => {
    if (step === 0) onExit();
    else setStep(step - 1);
  }, [step, onExit]);
  useFocusEffect(useCallback(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', () => { back(); return true; });
    return () => listener.remove();
  }, [back]));

  const week = Math.floor(index / 7);
  const current = days[index];
  return (
    <FormScreen key={step} onBack={back}>
      <FormBadge label={copy.badge} />
      {step === 0 && <>
        <FormHeading title={copy.start} subtitle={copy.intro} />
        <FormText>{copy.privacy}</FormText>
        <FormButton title={copy.begin} onPress={() => setStep(1)} />
      </>}
      {step === 1 && <>
        <FormHeading title={copy.questionnaire} />
        <View style={group}>
          <FormSectionTitle>{copy.frequency}</FormSectionTitle>
          <View style={row}>{([2, 3, 4] as const).map(n => (
            <FormChoice grow key={n} label={copy.count(n)} selected={frequency === n} onPress={() => setFrequency(n)} />
          ))}</View>
        </View>
        <View style={group}>
          <FormSectionTitle>{copy.place}</FormSectionTitle>
          {(['home', 'gym'] as const).map(place => (
            <FormChoice key={place} label={location[place]} selected={equipment === place} onPress={() => setEquipment(place)} />
          ))}
        </View>
        <FormButton disabled={!frequency || !equipment} title={copy.pickGoal} onPress={() => setStep(2)} />
      </>}
      {step === 2 && <>
        <FormHeading title={copy.goal} subtitle={copy.goalHint} />
        <View style={group}>{goals.map(g => (
          <FormChoice key={g} label={names[g]} selected={goal === g} onPress={() => setGoal(g)} />
        ))}</View>
        <FormButton disabled={!goal} title={copy.view} onPress={() => { setIndex(0); setSection('diet'); setStep(3); }} />
      </>}
      {step === 3 && current && goal && equipment && <>
        <FormHeading title={dayLabel(current.day)} subtitle={`${names[goal]} · ${location[equipment]} · ${frequency} ${copy.daysPerWeek}`} />
        <View style={group}>
          <View style={row}>{[0, 1, 2].map(w => (
            <FormChoice grow key={w} label={copy.week(w + 1)} selected={week === w} onPress={() => setIndex(w * 7)} />
          ))}</View>
          <View style={row}>{days.slice(week * 7, week * 7 + 7).map(d => (
            <FormChoice key={d.day} label={String(d.day)} accessibilityLabel={dayLabel(d.day)} selected={current.day === d.day} onPress={() => setIndex(d.day - 1)} />
          ))}</View>
        </View>
        {!hideNumbers && <View style={card} accessibilityLiveRegion="polite">
          <FormSectionTitle>{copy.targets(current.day)}</FormSectionTitle>
          <FormText>{nutrition(current.macros)}</FormText>
          <FormText muted>{copy.disclaimer}</FormText>
        </View>}
        <View style={row}>{sections.map(item => (
          <FormChoice grow key={item} label={labels[item]} selected={section === item} onPress={() => setSection(item)} />
        ))}</View>
        <FormSectionTitle>{labels[section]}</FormSectionTitle>
        {section === 'diet' && FEATURES.plansPreview && !FEATURES.plansStore && (
          <DietImage key={current.day} day={current} firstDay={firstDay} en={en} hideNumbers={hideNumbers} />
        )}
        {section === 'protocol' && <>
          <FormText>{copy.optional}</FormText>
          {current.supplements.map(s => (
            <View key={s.id} style={card}>
              <FormSectionTitle>{s.name}</FormSectionTitle>
              <FormText>{s.detail}</FormText>
              <FormButton variant="secondary" title={copy.sheet} accessibilityLabel={copy.fact(s.name)}
                onPress={() => router.push({ pathname: '/supplement', params: { id: s.id } })} />
            </View>
          ))}
        </>}
        {section === 'routine' && <>
          {!current.exercises.length && <FormText>{copy.rest}</FormText>}
          {current.exercises.map(e => (
            <View key={e.id} style={card}>
              <ExerciseThumb id={e.id} size={84} />
              <FormSectionTitle>{e.name}</FormSectionTitle>
              <FormText>{e.sets}</FormText>
              <FormButton variant="secondary" title={copy.technique} accessibilityLabel={copy.exercise(e.name)}
                onPress={() => router.push({ pathname: '/workout-exercise', params: { id: e.id, source: 'plan' } })} />
            </View>
          ))}
        </>}
        <FormButton variant="secondary" title={copy.edit} onPress={() => setStep(1)} />
        <FormButton variant="quiet" title={copy.exit} onPress={onExit} />
      </>}
    </FormScreen>
  );
}
