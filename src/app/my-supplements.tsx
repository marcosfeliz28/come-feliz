import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, Share, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  BodyText,
  Meta,
  SuppButton,
  SuppHeader,
  SuppHeading,
  SuppList,
  SuppNotice,
  SuppSection,
  useControlColor,
  useSuppMetrics,
} from '../components/supplementsEditorial';
import { SWITCH_THUMB } from '../components/ui';
import { Text } from '../components/typography';
import { currentLocale } from '../i18n';
import { todayKey } from '../lib/dates';
import { formatTime } from '../lib/format';
import { ensurePermission } from '../lib/notifications';
import { supplementById } from '../lib/supplementCatalog';
import { shownEvidence, supplementName, type Supplement } from '../lib/supplements';
import { canAddToSupplementList, supplementsShareText } from '../lib/supplementsTaking';
import { useSupplementsTaking } from '../lib/useSupplementsTaking';
import { useApp } from '../store/app';
import { CONTENT_MAX_WIDTH, type, useColors } from '../theme';
import { HIDDEN_SWITCH_A11Y, switchRowA11y } from '../lib/a11yState';

const STEP = 15;

/** Round button (±15 min) of the reminder time: 48 dp. */
function StepButton({ icon, label, onPress }: { icon: 'remove-circle-outline' | 'add-circle-outline'; label: string; onPress: () => void }) {
  const c = useColors();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => ({ minHeight: 48, minWidth: 48, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
      <Ionicons name={icon} size={28} color={c.edPeach} accessibilityElementsHidden importantForAccessibility="no" />
    </Pressable>
  );
}

/**
 * «Mis suplementos» (audit point 44): what the person says they take (kept only on this phone), an optional daily reminder, the
 * cautions each of their entries already carries (a neutral list: no new medical logic), and a text to share with their doctor.
 */
export default function MySupplementsScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const control = useControlColor();
  const insets = useSafeAreaInsets();
  const { pad, narrow } = useSuppMetrics();
  const locale = currentLocale();
  const { state, reload, setTaking, setReminder } = useSupplementsTaking();
  // Point 32: as on the entry screen, the pregnancy and breastfeeding warning is left out only for a man's profile.
  const sex = useApp((st) => st.profile?.sex);
  const [denied, setDenied] = useState(false);
  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  const entries = useMemo(
    () => (state && state !== 'unavailable' ? state.ids.map((id) => supplementById(id)).filter((s): s is Supplement => !!s) : []),
    [state],
  );
  // L2-12: an id the catalog no longer has (an entry retired in an update) is never dropped silently: it stays listed, marked
  // «Ya no está en el catálogo», until the person removes it. Nothing is deleted on its own.
  const retired = useMemo(() => (state && state !== 'unavailable' ? state.ids.filter((id) => !supplementById(id)) : []), [state]);
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/supplements'));

  const share = async () => {
    const message = supplementsShareText(
      entries.map((s) => supplementName(s, locale)),
      { title: t('supplements.mine.shareTitle'), intro: t('supplements.mine.shareIntro'), dateLabel: t('supplements.mine.shareDate'), coachLine: t('supplements.coachLine'), notice: t('supplements.notice') },
      todayKey(),
    );
    try {
      await Share.share({ message });
    } catch {
      /* the person closed the share sheet or this device has none */
    }
  };

  const toggleReminder = async (on: boolean) => {
    if (!state || state === 'unavailable') return;
    setDenied(false);
    if (on && !(await ensurePermission())) setDenied(true);
    await setReminder({ ...state.reminder, enabled: on });
  };
  const moveReminder = (delta: number) => {
    if (!state || state === 'unavailable') return;
    const total = (((state.reminder.hour * 60 + state.reminder.minute + delta) % 1440) + 1440) % 1440;
    void setReminder({ ...state.reminder, hour: Math.floor(total / 60), minute: total % 60 });
  };

  const content = { width: '100%' as const, maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' as const, paddingHorizontal: pad, paddingTop: narrow ? 18 : 20, paddingBottom: 32 + insets.bottom, gap: 24 };

  let body;
  if (state === null) {
    body = null;
  } else if (state === 'unavailable') {
    body = <BodyText>{t('supplements.mine.unavailable')}</BodyText>;
  } else {
    const { reminder } = state;
    body = (
      <>
        {entries.length === 0 && retired.length === 0 ? (
          <View style={{ gap: 12 }}>
            <BodyText>{t('supplements.mine.empty')}</BodyText>
            <SuppButton title={t('supplements.mine.seeCatalog')} onPress={() => router.replace('/supplements')} />
          </View>
        ) : (
          <View testID="my-supplements-list">
            {entries.map((s, i) => (
              <View key={s.id} testID="my-supplement-row" style={{ flexDirection: 'row', alignItems: 'center', gap: 8, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: c.edBorder, minHeight: 64 }}>
                <Pressable
                  onPress={() => router.push({ pathname: '/supplement', params: { id: s.id } })}
                  accessibilityRole="button"
                  accessibilityLabel={t('supplements.ed.openEntry', { name: supplementName(s, locale) })}
                  style={({ pressed }) => ({ flex: 1, minWidth: 0, minHeight: 64, justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}
                >
                  <Text style={{ color: c.text, ...type.subtitle }}>{supplementName(s, locale)}</Text>
                  {s.risk ? (
                    // Kept from a list saved before risk-flagged entries were blocked (owner, 7 Dec 2026): marked, no reminder, removable.
                    <View testID="my-supplement-risk" style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginTop: 2 }}>
                      <Ionicons name="warning-outline" size={18} color={c.edPeach} accessibilityElementsHidden importantForAccessibility="no" />
                      <Text style={{ flex: 1, minWidth: 0, color: c.text, ...type.bodySmall }}>
                        {`${t(s.risk === 'prohibido-dopaje' ? 'supplements.risk.banned.label' : 'supplements.risk.high.label')}. ${t('supplements.mine.blockedInList')}`}
                      </Text>
                    </View>
                  ) : shownEvidence(s.evidence) ? (
                    <Meta>{t(`supplements.evidence.${s.evidence}`)}</Meta>
                  ) : null}
                </Pressable>
                <Pressable
                  testID="my-supplement-remove"
                  onPress={() => void setTaking(s.id, false)}
                  accessibilityRole="button"
                  accessibilityLabel={t('supplements.mine.removeA11y', { name: supplementName(s, locale) })}
                  style={({ pressed }) => ({ minHeight: 48, minWidth: 48, paddingHorizontal: 10, justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
                >
                  <Text style={{ color: c.edPeach, ...type.bodyStrong, textDecorationLine: 'underline' }}>{t('supplements.mine.remove')}</Text>
                </Pressable>
              </View>
            ))}
            {retired.map((id) => (
              <View key={id} testID="my-supplement-retired" style={{ flexDirection: 'row', alignItems: 'center', gap: 8, borderTopWidth: entries.length === 0 && id === retired[0] ? 0 : 1, borderTopColor: c.edBorder, minHeight: 64 }}>
                <View style={{ flex: 1, minWidth: 0, paddingVertical: 8 }}>
                  <Text style={{ color: c.text, ...type.subtitle }}>{id}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginTop: 2 }}>
                    <Ionicons name="information-circle-outline" size={18} color={c.edPeach} accessibilityElementsHidden importantForAccessibility="no" />
                    <Text style={{ flex: 1, minWidth: 0, color: c.text, ...type.bodySmall }}>{t('supplements.mine.retired')}</Text>
                  </View>
                </View>
                <Pressable
                  testID="my-supplement-retired-remove"
                  onPress={() => void setTaking(id, false)}
                  accessibilityRole="button"
                  accessibilityLabel={t('supplements.mine.removeA11y', { name: id })}
                  style={({ pressed }) => ({ minHeight: 48, minWidth: 48, paddingHorizontal: 10, justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
                >
                  <Text style={{ color: c.edPeach, ...type.bodyStrong, textDecorationLine: 'underline' }}>{t('supplements.mine.remove')}</Text>
                </Pressable>
              </View>
            ))}
          </View>
        )}

        {entries.length > 0 ? (
          <SuppSection title={t('supplements.mine.interactionsTitle')} accent>
            <Meta>{t('supplements.mine.interactionsNote')}</Meta>
            {entries.map((s) => (
              <View key={s.id} testID="my-supplement-cautions" style={{ gap: 8 }}>
                <Text style={{ color: c.text, ...type.bodyStrong }}>{supplementName(s, locale)}</Text>
                <Meta>{t('supplements.mine.cautionsOf')}</Meta>
                <SuppList items={s.cautions[locale]} />
                {s.pregnancy && sex !== 'male' ? (
                  <>
                    <Meta>{t('supplements.ed.pregnancyTitle')}</Meta>
                    <SuppList items={[s.pregnancy.text[locale]]} />
                  </>
                ) : null}
                {s.interactions ? (
                  <>
                    <Meta>{t('supplements.mine.interactionsOf')}</Meta>
                    <SuppList items={s.interactions[locale]} />
                  </>
                ) : null}
              </View>
            ))}
          </SuppSection>
        ) : null}

        <SuppSection title={t('supplements.mine.reminderTitle')} rules>
          <Pressable
            accessibilityRole="switch"
            {...switchRowA11y(t('supplements.mine.reminderSwitchA11y'), reminder.enabled)}
            onPress={() => void toggleReminder(!reminder.enabled)}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 }}
          >
            <Text style={{ flex: 1, color: c.text, ...type.bodyStrong }}>{t('supplements.mine.reminderSwitchA11y')}</Text>
            <Switch
              testID="my-supplements-reminder-switch"
              value={reminder.enabled}
              onValueChange={(on) => void toggleReminder(on)}
              trackColor={{ true: c.edPeach, false: control }}
              {...SWITCH_THUMB}
              {...HIDDEN_SWITCH_A11Y}
            />
          </Pressable>
          {reminder.enabled ? (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Text style={{ flex: 1, color: c.text, ...type.body }}>{t('supplements.mine.reminderTime')}</Text>
                <StepButton icon="remove-circle-outline" label={t('supplements.mine.reminderEarlier')} onPress={() => moveReminder(-STEP)} />
                <Text testID="my-supplements-reminder-time" accessibilityLiveRegion="polite" style={{ color: c.text, ...type.numMd, minWidth: 72, textAlign: 'center' }}>
                  {formatTime(reminder.hour, reminder.minute)}
                </Text>
                <StepButton icon="add-circle-outline" label={t('supplements.mine.reminderLater')} onPress={() => moveReminder(STEP)} />
              </View>
              {!entries.some((s) => canAddToSupplementList(s.id)) ? <Meta>{t('supplements.mine.reminderNeedsOne')}</Meta> : null}
              {denied ? <Meta>{t('supplements.mine.reminderDenied')}</Meta> : null}
              <Meta>{t('supplements.mine.reminderQuiet')}</Meta>
            </>
          ) : null}
        </SuppSection>

        {entries.length > 0 ? <SuppButton title={t('supplements.mine.share')} onPress={() => void share()} /> : null}
      </>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: c.edBackground }}>
      <Stack.Screen options={{ headerShown: false }} />
      <SuppHeader onBack={goBack} />
      <ScrollView testID="my-supplements-scroll" contentContainerStyle={content} keyboardShouldPersistTaps="handled">
        <View>
          <SuppHeading title={t('supplements.mine.title')} lede={<Meta>{t('supplements.mine.lede')}</Meta>} />
          <Meta style={{ marginBottom: 8 }}>{t('supplements.coachLine')}</Meta>
          <SuppNotice label={t('supplements.ed.generalInfo')} flush />
          <Meta style={{ marginTop: 12 }}>{t('supplements.mine.localOnly')}</Meta>
        </View>
        {body}
      </ScrollView>
    </View>
  );
}

