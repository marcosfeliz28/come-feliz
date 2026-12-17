import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, Alert, Pressable, View } from 'react-native';

import { currentLocale } from '../../i18n';
import { formatNumber } from '../../lib/format';
import type { Goals } from '../../lib/types';
import { useApp } from '../../store/app';
import { font, radius, spacing, useColors } from '../../theme';
import { Text } from '../typography';
import { Button, Small } from '../ui';

const sameTargets = (a: Goals | null, b: Goals) =>
  !!a && a.kcal === b.kcal && a.protein === b.protein && a.carbs === b.carbs && a.fat === b.fat;

/**
 * «Usar como mi meta diaria» (point 74): the Macros result becomes the profile's daily goals (kcal and macros; water stays),
 * after a confirmation and with Deshacer, which puts the previous goals back. Saving goes through the store's own `saveGoals`,
 * which refuses goals outside what the app can keep. The result itself comes from the reviewed calculator, safety limits included.
 * Without a profile (a guest) there are no daily goals to set, so nothing is shown.
 */
export function UseAsGoal({ result }: { result: Goals }) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const profile = useApp((s) => s.profile);
  const stored = useApp((s) => s.goals);
  const overlay = useApp((s) => s.macroOverlay);
  const saveGoals = useApp((s) => s.saveGoals);
  /** Set right after saving: the goals that were there before, for Deshacer. */
  const [previous, setPrevious] = useState<{ goals: Goals; for: Goals } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  if (!profile) return null;
  if (overlay) return <Small>{t('settings.planMacros')}</Small>;

  const n = (v: number) => formatNumber(v, locale);
  const justSet = previous !== null && previous.for === result && sameTargets(stored, result);

  const apply = async () => {
    if (busy) return;
    setBusy(true);
    setError(false);
    const before = stored;
    // Chosen on purpose, so it is kept as the person's own goal: a later profile change does not silently recalculate it.
    const next: Goals = { kcal: result.kcal, protein: result.protein, carbs: result.carbs, fat: result.fat, waterMl: before?.waterMl ?? result.waterMl, custom: true };
    try {
      await saveGoals(next);
      if (before) setPrevious({ goals: before, for: result });
      AccessibilityInfo.announceForAccessibility(t('macrosArea.useAsGoalDone', { kcal: n(result.kcal) }));
    } catch (e) {
      console.warn('Goals not saved', e);
      setError(true);
    } finally {
      setBusy(false);
    }
  };

  const confirm = () =>
    Alert.alert(
      t('macrosArea.useAsGoalConfirmTitle'),
      t('macrosArea.useAsGoalConfirm', { kcal: n(result.kcal), protein: n(result.protein), carbs: n(result.carbs), fat: n(result.fat) }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('macrosArea.useAsGoalOk'), onPress: () => void apply() },
      ],
    );

  const undo = async () => {
    if (!previous || busy) return;
    setBusy(true);
    try {
      await saveGoals(previous.goals);
      setPrevious(null);
      AccessibilityInfo.announceForAccessibility(t('macrosArea.useAsGoalUndone'));
    } catch (e) {
      console.warn('Goals not restored', e);
      setError(true);
    } finally {
      setBusy(false);
    }
  };

  if (justSet) {
    return (
      <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, backgroundColor: c.surfaceAlt }}>
        <Text style={{ flex: 1, color: c.text, fontSize: font.body, fontWeight: '600' }}>{t('macrosArea.useAsGoalDone', { kcal: n(result.kcal) })}</Text>
        <Pressable
          onPress={undo}
          disabled={busy}
          accessibilityRole="button"
          accessibilityLabel={t('common.undo')}
          accessibilityState={{ disabled: busy, busy }}
          style={{ minHeight: 48, minWidth: 48, justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing.xs }}
        >
          <Text style={{ color: c.primary, fontSize: font.body, fontWeight: '600', textDecorationLine: 'underline' }}>{t('common.undo')}</Text>
        </Pressable>
      </View>
    );
  }
  if (sameTargets(stored, result)) return <Small>{t('macrosArea.useAsGoalCurrent')}</Small>;
  return (
    <View style={{ gap: spacing.xs }}>
      <Button title={t('macrosArea.useAsGoal')} icon="flag-outline" onPress={confirm} loading={busy} />
      {error ? <Text accessibilityLiveRegion="polite" style={{ color: c.danger, fontSize: font.small }}>{t('macrosArea.useAsGoalError')}</Text> : null}
    </View>
  );
}
