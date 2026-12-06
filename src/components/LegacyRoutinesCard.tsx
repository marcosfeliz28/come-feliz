import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Text } from './typography';
import { Button, Card, SectionTitle, Small } from './ui';
import { currentLocale } from '../i18n';
import { adoptLegacyRoutines, readPendingLegacyRoutines, undoLegacyRoutineAdoption } from '../lib/legacyRoutineAdoption';
import { routineFingerprint, type LegacyRoutine } from '../lib/legacyRoutines';
import { canAdoptPreProfileData } from '../lib/legacyWorkoutSets';
import { ownExercise } from '../lib/ownExercises';
import { personalRoutineOwnerSource, type PersonalRoutineUiSession } from '../lib/personalRoutineUi';
import { ROUTINE_LIMITS, type RoutineItem } from '../lib/routines';
import { font, spacing, useColors } from '../theme';

type Result = { kind: 'adopted'; count: number } | { kind: 'undone'; count: number; kept: number } | { kind: 'nothing' };

/**
 * «Rutinas de antes en este teléfono» in «Mis rutinas»: the routines of the old kv `routines` (before profiles, or from
 * a backup) and of any other id's store on this phone, that this profile does not have. Read-only (names, exercise
 * count and, opened, their exercises); never started or edited from here. «Son mías: añadirlas a mis rutinas» copies
 * them into this profile after a confirmation («Solo si son tuyas») with the exact count, with «Deshacer» right after.
 * Without a session (the profile's routines could not be opened) or without an identity (`owner` null) the list is
 * still shown, read-only, with no button. The screen keys it by owner, so another profile never sees the previous
 * one's result or undo.
 */
export function LegacyRoutinesCard({ session, owner, onChanged }: {
  session: PersonalRoutineUiSession | null;
  owner: string | null;
  onChanged: () => void;
}) {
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
  const personal = session?.routines ?? [];

  useEffect(() => {
    let current = true;
    void (async () => {
      try {
        const list = await readPendingLegacyRoutines(session?.routines ?? [], owner);
        const allowed = session !== null && list.some((item) => item.adoptable) && await canAdoptPreProfileData(session.ownerAppUserId);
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

  const adoptableItems = pending.filter((item) => item.adoptable);
  const adoptable = adoptableItems.length;
  const room = Math.max(0, ROUTINE_LIMITS.routines - personal.length);
  const toAdd = Math.min(adoptable, room);
  const left = adoptable - toAdd;

  const adopt = async () => {
    if (busy || toAdd === 0 || !session) return;
    setBusy(true);
    setError(null);
    try {
      // The active profile is checked again right before the write (and inside adoptLegacyRoutines, in the transaction).
      if (!(await canAdoptPreProfileData(session.ownerAppUserId))) { setCanAdopt(false); setConfirm(false); return; }
      // Only what the confirmation counted is copied.
      const confirmed = new Set(adoptableItems.slice(0, toAdd).map((item) => routineFingerprint(item.routine)));
      const { added } = await adoptLegacyRoutines(personalRoutineOwnerSource, session.permit, { confirmed });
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
    if (busy || result?.kind !== 'adopted' || !session) return;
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
