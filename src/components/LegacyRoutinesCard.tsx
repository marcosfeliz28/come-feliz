import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Text } from './typography';
import { Button, Card, SectionTitle, Small } from './ui';
import { currentLocale } from '../i18n';
import { adoptLegacyRoutines, readPendingLegacyRoutines, undoLegacyRoutineAdoption } from '../lib/legacyRoutineAdoption';
import type { LegacyRoutine } from '../lib/legacyRoutines';
import { canAdoptPreProfileData } from '../lib/legacyWorkoutSets';
import { ownExercise } from '../lib/ownExercises';
import { personalRoutineOwnerSource, type PersonalRoutineUiSession } from '../lib/personalRoutineUi';
import { ROUTINE_LIMITS, type RoutineItem } from '../lib/routines';
import { font, spacing, useColors } from '../theme';

type Result = { kind: 'adopted'; count: number } | { kind: 'undone'; count: number; kept: number } | { kind: 'nothing' };

/**
 * «Rutinas anteriores de este teléfono» in «Mis rutinas»: the routines of the old kv `routines` (before profiles, or
 * from a backup) that this profile does not have. Read-only (names, exercise count and, opened, their exercises); never
 * started or edited from here. «Añadirlas a mis rutinas» copies them into this profile after a confirmation with the
 * count, guarded like the old sets (src/lib/legacyWorkoutSets.ts), with «Deshacer» right after. The screen keys it by
 * owner, so another profile never sees the previous one's result or undo.
 */
export function LegacyRoutinesCard({ session, onChanged }: { session: PersonalRoutineUiSession; onChanged: () => void }) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const [pending, setPending] = useState<LegacyRoutine[]>([]);
  const [canAdopt, setCanAdopt] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const owner = session.ownerAppUserId;

  useEffect(() => {
    let current = true;
    void (async () => {
      try {
        const list = await readPendingLegacyRoutines(session.routines);
        const allowed = list.some((item) => item.adoptable) && await canAdoptPreProfileData(owner);
        if (!current) return;
        setPending(list);
        setCanAdopt(allowed);
      } catch (e) {
        // The old routines stay where they are; this profile's list still works.
        console.warn('Earlier routines not read', e);
        if (current) { setPending([]); setCanAdopt(false); }
      }
    })();
    return () => { current = false; };
  }, [session, owner]);

  if (pending.length === 0 && result === null) return null;

  const adoptable = pending.filter((item) => item.adoptable).length;
  const room = Math.max(0, ROUTINE_LIMITS.routines - session.routines.length);
  const toAdd = Math.min(adoptable, room);
  const left = adoptable - toAdd;

  const adopt = async () => {
    if (busy || toAdd === 0) return;
    setBusy(true);
    setError(null);
    try {
      // The guard is checked again right before the write (inside adoptLegacyRoutines), not only when the card loaded.
      if (!(await canAdoptPreProfileData(owner))) { setCanAdopt(false); setConfirm(false); return; }
      const { added } = await adoptLegacyRoutines(personalRoutineOwnerSource, session.permit);
      setConfirm(false);
      setOpen(null);
      setResult(added > 0 ? { kind: 'adopted', count: added } : { kind: 'nothing' });
      onChanged();
    } catch (e) {
      console.warn('Earlier routines not added', e);
      setError(t('routines.legacy.adoptError'));
    } finally {
      setBusy(false);
    }
  };

  const undo = async () => {
    if (busy || result?.kind !== 'adopted') return;
    setBusy(true);
    setError(null);
    try {
      const { removed, kept } = await undoLegacyRoutineAdoption(personalRoutineOwnerSource, session.permit);
      setResult({ kind: 'undone', count: removed, kept });
      onChanged();
    } catch (e) {
      console.warn('Earlier routines adoption not undone', e);
      setError(t('routines.legacy.undoError'));
    } finally {
      setBusy(false);
    }
  };

  const itemLine = (item: RoutineItem) => {
    const name = ownExercise(item.exercise)?.name[locale] ?? item.exercise;
    if (item.reps !== undefined) return t('routines.legacy.itemReps', { name, sets: item.sets, reps: item.reps });
    if (item.seconds !== undefined) return t('routines.legacy.itemSeconds', { name, sets: item.sets, seconds: item.seconds });
    return t('routines.legacy.itemSets', { name, sets: item.sets });
  };

  return (
    <Card style={{ gap: spacing.sm, borderLeftWidth: 4, borderLeftColor: c.textMuted }}>
      {pending.length > 0 && (
        <>
          <SectionTitle>{t('routines.legacy.title')}</SectionTitle>
          <Small>{t('routines.legacy.intro')}</Small>
          <Text style={{ color: c.text, fontSize: font.body }}>{t('routines.legacy.count', { count: pending.length })}</Text>
          {pending.map(({ key, routine }) => {
            const shown = open === key;
            return (
              <View key={key} style={{ gap: spacing.xs }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: c.text, fontSize: font.body, fontWeight: '700' }}>{routine.name}</Text>
                    <Small>{t('routines.summary', { count: routine.items.length })}</Small>
                  </View>
                  <Button small variant="secondary" icon={shown ? 'chevron-up-outline' : 'chevron-down-outline'}
                    title={t(shown ? 'routines.legacy.hide' : 'routines.legacy.show')}
                    accessibilityLabel={t(shown ? 'routines.legacy.hideA11y' : 'routines.legacy.showA11y', { name: routine.name })}
                    onPress={() => setOpen(shown ? null : key)} />
                </View>
                {shown && routine.items.map((item, index) => <Small key={index}>{itemLine(item)}</Small>)}
              </View>
            );
          })}
          {adoptable < pending.length && <Small>{t('routines.legacy.planOnly')}</Small>}
          {canAdopt && adoptable > 0 ? (
            toAdd === 0 ? (
              <Small>{t('routines.legacy.noRoom', { max: ROUTINE_LIMITS.routines })}</Small>
            ) : confirm ? (
              <View accessibilityLiveRegion="polite" style={{ gap: spacing.sm }}>
                <Text style={{ color: c.text, fontSize: font.body, fontWeight: '700' }}>
                  {t('routines.legacy.confirmTitle', { count: toAdd })}
                </Text>
                <Small>{t('routines.legacy.confirmBody')}</Small>
                {left > 0 && <Small>{t('routines.legacy.confirmLeft', { count: left, max: ROUTINE_LIMITS.routines })}</Small>}
                <Button title={t('routines.legacy.confirm')} disabled={busy}
                  accessibilityLabel={t('routines.legacy.confirmA11y', { count: toAdd })}
                  onPress={() => void adopt()} />
                <Button title={t('common.cancel')} variant="secondary" disabled={busy}
                  accessibilityLabel={t('routines.legacy.cancelA11y')}
                  onPress={() => setConfirm(false)} />
              </View>
            ) : (
              <Button title={t('routines.legacy.adopt')} icon="person-add-outline" variant="secondary" disabled={busy}
                accessibilityLabel={t('routines.legacy.adoptA11y', { count: toAdd })}
                onPress={() => { setResult(null); setError(null); setConfirm(true); }} />
            )
          ) : adoptable > 0 ? (
            <Small>{t('routines.legacy.readOnly')}</Small>
          ) : null}
        </>
      )}
      {result && (
        <Text accessibilityLiveRegion="polite" style={{ color: c.text, fontSize: font.body }}>
          {result.kind === 'nothing'
            ? t('routines.legacy.nothingLeft')
            : result.kind === 'adopted'
              ? t('routines.legacy.adopted', { count: result.count })
              : [t('routines.legacy.undone', { count: result.count }), ...(result.kept > 0 ? [t('routines.legacy.undoKept', { count: result.kept })] : [])].join(' ')}
        </Text>
      )}
      {result?.kind === 'adopted' && (
        <Button title={t('routines.legacy.undo')} icon="arrow-undo-outline" variant="secondary" disabled={busy}
          accessibilityLabel={t('routines.legacy.undoA11y')}
          onPress={() => void undo()} />
      )}
      {error && <Text accessibilityLiveRegion="polite" style={{ color: c.danger }}>{error}</Text>}
    </Card>
  );
}
