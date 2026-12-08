import Constants from 'expo-constants';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable, View, type ScrollView } from 'react-native';
import { Text } from '../../components/typography';

import { AccountCard } from '../../components/AccountCard';
import { BACKUP_REMINDER_OFF_KV, backupReminder, LAST_BACKUP_KV, type BackupReminder } from '../../lib/newPhone';
import { SettingsBack } from '../../components/areaHeader';
import { SettingsHeroLight, SettingsPhotoBand, SettingsRow, SettingsSection, SystemSettingRow } from '../../components/ajustesEditorial';
import { EdBrand, EdScreen, EdTitle, ED } from '../../components/editorial';
import { useReducedMotion } from '../../lib/motion';
import { HIGGSFIELD_ICONS, HIGGSFIELD_OBJECTS, TANDA3_OBJECTS } from '../../components/approvedObjects';
import { DeleteAllDataModal } from '../../components/DeleteAllDataModal';
import { Button, Card, DecorImage, Divider, InfoNote, ListRow, SectionTitle, Segmented, Small, SwitchRow } from '../../components/ui';
import { AI_PROVIDER, BRAND, FEATURES, LEGAL_URLS } from '../../config';
import { kvDelete, kvGet, kvSet, listLoggedDays } from '../../db/repo';
import { currentLocale, type LanguageSetting } from '../../i18n';
import type { AppearanceSetting, MotionSetting } from '../../lib/appearance';
import { adPrivacyOptionsRequired, showAdPrivacyOptions } from '../../lib/ads';
import { aiConsentIsCurrent } from '../../lib/aiConsent';
import { canKeepSafetyCopy, createBackup, inspectBackup, previewLegacyRoutineRestore, RESTORE_NO_SAFETY_COPY } from '../../lib/backup';
import { LEGACY_ROUTINES_MAX } from '../../lib/legacyRoutines';
import { setCoachPush } from '../../lib/coachMessages';
import { deleteAllLocalData, type WipeStep } from '../../lib/deleteAllData';
import { readPendingServerDelete } from '../../lib/pendingServerDelete';
import { deviceDataToolsPolicy } from '../../lib/deviceDataPolicy';
import { todayKey } from '../../lib/dates';
import { commitAutoBackup, discardAutoBackup, pickJsonFile, readAutoBackup, saveAutoBackup, shareTextFile } from '../../lib/files';
import { formatDateFull, formatDateLongInline, formatNumber } from '../../lib/format';
import { libraryAvailable, REPDB_CREDIT, REPDB_URL } from '../../lib/exerciseLibrary';
import { openPage } from '../../lib/links';
import { runRestore } from '../../lib/restoreFlow';
import { discardUndoCopy } from '../../lib/undoRetention';
import type { AppMode, TextSize } from '../../lib/types';
import type { WeighFrequency } from '../../lib/weighFrequency';
import { useApp, useTier } from '../../store/app';
import { useAccess } from '../../store/access';
import { accessLabelKey } from '../../lib/accessLabel';
import { usePlateDraft } from '../../store/plateDraft';
import { useRecipeDraft } from '../../store/recipeDraft';
import { usePaqueteThemed } from '../../components/paqueteUnico';
import { font, spacing, useColors, useScheme } from '../../theme';

export default function SettingsScreen() {
  const { fromTabMenu } = useLocalSearchParams<{ fromTabMenu?: string }>();
  const showBack = fromTabMenu !== '1';
  const pu = usePaqueteThemed();
  const { t } = useTranslation();
  const scrollRef = useRef<ScrollView>(null);
  /** Where «Más ajustes» and «Datos» start, to scroll to them from the design's rows. */
  const anchors = useRef({ more: 0, data: 0 });
  const reducedMotion = useReducedMotion();
  const dark = useScheme() === 'dark';
  const c = useColors();
  const locale = currentLocale();
  const tier = useTier();
  const access = useAccess();
  const goals = useApp((s) => s.goals);
  const language = useApp((s) => s.language);
  const setLanguage = useApp((s) => s.setLanguage);
  const celebrations = useApp((s) => s.celebrations);
  const mode = useApp((s) => s.mode);
  const setMode = useApp((s) => s.setMode);
  const hideNumbers = useApp((s) => s.hideNumbers);
  const setHideNumbers = useApp((s) => s.setHideNumbers);
  const weighFrequency = useApp((s) => s.weighFrequency);
  const setWeighFrequency = useApp((s) => s.setWeighFrequency);
  const appearance = useApp((s) => s.appearance);
  const setAppearance = useApp((s) => s.setAppearance);
  const reduceMotionSetting = useApp((s) => s.reduceMotion);
  const setReduceMotion = useApp((s) => s.setReduceMotion);
  const textSize = useApp((s) => s.textSize);
  const setTextSize = useApp((s) => s.setTextSize);
  const setCelebrations = useApp((s) => s.setCelebrations);
  const showFoodLight = useApp((s) => s.showFoodLight);
  const setShowFoodLight = useApp((s) => s.setShowFoodLight);
  const showCoachTip = useApp((s) => s.showCoachTip);
  const setShowCoachTip = useApp((s) => s.setShowCoachTip);
  /** The coach's messages as notifications (only once the server part is on). */
  const [coachPush, setCoachPushState] = useState(false);
  const toggleCoachPush = async (on: boolean) => {
    setCoachPushState(on);
    const result = await setCoachPush(on, currentLocale());
    if (result === 'denied') Alert.alert(t('reminders.permissionDenied'));
    if (result === 'failed') Alert.alert(t('coachMsg.pushFailed'));
    setCoachPushState(result === 'on');
  };
  const [showAdPrivacy, setShowAdPrivacy] = useState(false);
  const [hasUndo, setHasUndo] = useState(false);
  /** L3-43: the gentle note when the last backup is 30 days old or more (or none after 30 days of use). */
  const [backupNote, setBackupNote] = useState<BackupReminder>({ kind: 'none' });
  const [wipeOpen, setWipeOpen] = useState(false);
  const [wiping, setWiping] = useState(false);
  const [aiConsented, setAiConsented] = useState(false);
  const deviceDataPolicy = deviceDataToolsPolicy();

  // Re-checked on every visit: consent can change after the first launch.
  const refreshState = useCallback(() => {
    adPrivacyOptionsRequired().then((required) => setShowAdPrivacy(required));
    if (deviceDataToolsPolicy().available) {
      kvGet<unknown>('lastAutoBackup').then((v) => setHasUndo(typeof v === 'string'));
      const today = todayKey();
      Promise.all([kvGet<unknown>(LAST_BACKUP_KV), kvGet<unknown>(BACKUP_REMINDER_OFF_KV), listLoggedDays(today)]).then(
        ([lastBackup, off, days]) => setBackupNote(backupReminder({ lastBackup, off, firstLoggedDay: days[days.length - 1] ?? null, today })),
        () => setBackupNote({ kind: 'none' }),
      );
    }
    kvGet<unknown>('aiConsent').then((v) => setAiConsented(aiConsentIsCurrent(v)));
    kvGet<unknown>('coachPush').then((v) => setCoachPushState(v === true));
  }, [setShowAdPrivacy, setHasUndo, setAiConsented]);
  useFocusEffect(refreshState);

  const open = (url: string) => void openPage(url);

  const openAdPrivacy = async () => {
    try {
      await showAdPrivacyOptions();
    } catch {
      // Usually no connection: Google's form couldn't load.
      Alert.alert(t('settings.adPrivacyError'));
    }
    setShowAdPrivacy(await adPrivacyOptionsRequired().catch(() => true));
  };

  /** The permission to send photos to the AI provider can be taken back at any time. */
  const withdrawAiConsent = () => {
    Alert.alert(t('settings.aiConsentWithdrawTitle'), t('settings.aiConsentWithdrawBody', { provider: AI_PROVIDER.name }), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('settings.aiConsentWithdraw'),
        style: 'destructive',
        onPress: async () => {
          await kvDelete('aiConsent');
          setAiConsented(false);
        },
      },
    ]);
  };

  /** The file holds everything stored on this phone: said first, and the file is only made after «Guardar copia». */
  const exportBackup = () => {
    if (!deviceDataToolsPolicy().available) return;
    Alert.alert(t('settings.exportBackup'), t('settings.exportConfirmBody'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('settings.exportConfirm'), onPress: () => void writeBackup() },
    ]);
  };

  /** Returns whether the copy went through the share sheet (it may still have been cancelled there), not an error. */
  const writeBackup = async (): Promise<boolean> => {
    if (!deviceDataToolsPolicy().available) return false;
    try {
      const backup = await createBackup();
      const share = async (): Promise<boolean> => {
        if (!deviceDataToolsPolicy().available) return false;
        try {
          await shareTextFile(`comefeliz-respaldo-${todayKey()}.json`, JSON.stringify(backup), 'application/json', t('settings.exportBackup'));
          // L2-22: «Antes de cambiar de teléfono» says the day a backup was last prepared here.
          void kvSet(LAST_BACKUP_KV, todayKey()).catch(() => undefined);
          setBackupNote({ kind: 'none' });
          return true;
        } catch (e) {
          console.warn(e);
          Alert.alert(t('settings.shareError'));
          return false;
        }
      };
      // The same check a restore makes: a file the app could not load back is never shared silently.
      const check = inspectBackup(backup);
      if (!check.ok) {
        Alert.alert(t('settings.exportBackup'), t('settings.exportInvalid', { detail: check.detail ?? check.reason }), [
          { text: t('common.cancel'), style: 'cancel' },
          { text: t('settings.exportAnyway'), onPress: () => void share() },
        ]);
        return false;
      }
      return await share();
    } catch (e) {
      console.warn(e);
      Alert.alert(t('settings.shareError'));
      return false;
    }
  };

  /** «Borrar todos mis datos de este teléfono»: what goes and what stays, the offer of a copy, then the typed word. */
  const startWipe = () => {
    if (!deviceDataToolsPolicy().available) return;
    Alert.alert(t('settings.wipeTitle'), `${t('settings.wipeWhat')}\n\n${t('settings.wipeServer')}`, [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('settings.wipeBackupFirst'),
        onPress: () => {
          void writeBackup().then((done) => {
            if (done) setWipeOpen(true);
          });
        },
      },
      { text: t('settings.wipeContinue'), style: 'destructive', onPress: () => setWipeOpen(true) },
    ]);
  };

  const wipeEverything = async () => {
    if (!deviceDataToolsPolicy().available || wiping) return;
    setWiping(true);
    const result = await deleteAllLocalData();
    // What the screens kept in memory: the plate and the recipe being edited, then the session read again from the empty database.
    usePlateDraft.getState().clear();
    useRecipeDraft.getState().start();
    try {
      await useApp.getState().load();
      useApp.getState().touchData();
    } catch (e) {
      console.warn('Reload after wiping failed', e);
    }
    setHasUndo(false);
    setWiping(false);
    setWipeOpen(false);
    // The server step is retried by itself (src/lib/pendingServerDelete.ts): said plainly, apart from the local steps.
    const serverPending = result.failed.includes('server') && (await readPendingServerDelete().catch(() => null)) !== null;
    const localFailed = result.failed.filter((step) => !(serverPending && step === 'server'));
    const notes = [
      ...(localFailed.length > 0 ? [t('settings.wipePartial', { steps: localFailed.map((step: WipeStep) => t(`settings.wipeStep_${step}`)).join(', ') })] : []),
      ...(serverPending ? [t('settings.wipeServerPending')] : []),
    ];
    if (result.ok) Alert.alert(t('settings.wipeDone'), t('settings.wipeDoneBody'));
    else Alert.alert(localFailed.length > 0 ? t('settings.wipeTitle') : t('settings.wipeDone'), notes.join('\n\n'));
    router.replace('/onboarding');
  };

  /** The copy kept before a restore goes by itself after 30 days; this is the person saying they do not need it. */
  const dismissUndo = () => {
    if (!deviceDataToolsPolicy().available) return;
    Alert.alert(t('settings.undoDismiss'), t('settings.undoDismissBody'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('settings.undoDismissConfirm'),
        style: 'destructive',
        onPress: async () => {
          try {
            await discardUndoCopy();
            setHasUndo(false);
            Alert.alert(t('settings.undoDismissDone'));
          } catch (e) {
            console.warn('Undo copy not deleted', e);
            Alert.alert(t('settings.undoDismissFailed'));
          }
        },
      },
    ]);
  };

  /** Validates the file completely, shows what it contains and only then replaces the data. */
  const confirmAndRestore = async (data: unknown, source: 'file' | 'undo') => {
    if (!deviceDataToolsPolicy().available) return;
    // «Deshacer la restauración» is its own action (QA 41): its own title and its own «done», not the file restore's.
    const dialogTitle = source === 'undo' ? t('settings.undoRestore') : t('settings.importBackup');
    const inspection = inspectBackup(data);
    if (!inspection.ok) {
      Alert.alert(inspection.reason === 'too_new' ? t('settings.importTooNew') : t('settings.importError'));
      return;
    }
    const n = inspection.counts;
    const summary = t('settings.importSummary', {
      entries: n.entries,
      weights: n.weights,
      foods: n.custom_foods,
      recipes: n.recipes,
      date: formatDateFull(new Date(inspection.backup.exportedAt), locale),
    });
    const cacheNote = inspection.ignored.food_cache
      ? `\n${t('settings.importCacheSkipped', { count: inspection.ignored.food_cache })}`
      : '';
    const kvNote = inspection.ignored.kv_unknown_keys ? `\n${t('settings.importKvIgnored', { count: inspection.ignored.kv_unknown_keys })}` : '';
    // Sets and routines are merged, never attributed (src/lib/backup.ts MERGED_UNOWNED_TABLES, legacyRoutines): they
    // come in as «de antes» to add explicitly, and the local ones stay. The routines are said with the real count after
    // merging with this phone (new ones only), and those that would not fit in «Rutinas de antes» are said too.
    let routines = { added: n.routines ?? 0, notKept: inspection.ignored.routines_over_limit ?? 0 };
    try {
      routines = await previewLegacyRoutineRestore(inspection);
    } catch (error) {
      console.warn('Routine merge preview unavailable', error);
    }
    const earlier = [
      n.workout_sets ? t('settings.importSetsAsEarlier', { count: n.workout_sets }) : null,
      routines.added ? t('settings.importRoutinesAsEarlier', { count: routines.added }) : null,
      routines.notKept ? t('settings.importRoutinesNotKept', { count: routines.notKept, max: LEGACY_ROUTINES_MAX }) : null,
    ].filter((line): line is string => line !== null);
    const profileNote = earlier.length > 0 ? `\n${[...earlier, t('settings.importProfileDataKept')].join('\n')}` : '';
    // «Preservar respaldos»: a restore only runs with a safety copy of the current data made first. If that copy cannot
    // be made, nothing is restored, and the person is told how to keep their data first.
    if (!(await canKeepSafetyCopy())) {
      Alert.alert(dialogTitle, t('settings.importNoSafetyCopy'));
      return;
    }
    Alert.alert(dialogTitle, `${summary}${cacheNote}${kvNote}${profileNote}\n\n${t('settings.importConfirm')}\n\n${t('settings.importSafetyCopy')}`, [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.confirm'),
        style: 'destructive',
        onPress: async () => {
          if (!deviceDataToolsPolicy().available) return;
          try {
            // Keeps a copy of the current data first, so this restore can be undone; an undo too, so the
            // days logged since the restore are never lost without a copy (audit, 3 October 2026).
            // Once the diary is replaced a later failure is a warning, never «failed» (audit E01).
            const { undoAvailable, warnings } = await runRestore(inspection.backup, {
              requireCopy: true,
              keepCopy: (json) => saveAutoBackup(json),
              finishCopy: (committed) => (committed ? commitAutoBackup() : discardAutoBackup()),
              setUndoMarker: (on) => (on ? kvSet('lastAutoBackup', new Date().toISOString()) : kvDelete('lastAutoBackup')),
              refresh: async () => {
                await useApp.getState().load();
                useApp.getState().touchData();
              },
            });
            setHasUndo(undoAvailable);
            const notes = warnings.map((w) => t(`settings.importWarn_${w}`));
            if (undoAvailable && warnings.length === 0) notes.push(t('settings.importUndoHint'));
            Alert.alert(source === 'undo' ? t('settings.undoRestoreDone') : t('settings.importDone'), notes.length > 0 ? notes.join('\n\n') : undefined);
          } catch (e) {
            console.warn('Restore failed', e);
            Alert.alert(e instanceof Error && e.message === RESTORE_NO_SAFETY_COPY ? t('settings.importNoSafetyCopy') : t('settings.importFailed'));
          }
        },
      },
    ]);
  };

  const importBackup = async () => {
    if (!deviceDataToolsPolicy().available) return;
    let data: unknown;
    try {
      const text = await pickJsonFile();
      if (text === null) return;
      data = JSON.parse(text);
    } catch (e) {
      Alert.alert(e instanceof Error && e.message === 'file_too_large' ? t('settings.importTooLarge') : t('settings.importError'));
      return;
    }
    void confirmAndRestore(data, 'file');
  };

  const undoRestore = async () => {
    if (!deviceDataToolsPolicy().available) return;
    try {
      const text = await readAutoBackup();
      if (!text) return;
      await confirmAndRestore(JSON.parse(text), 'undo');
    } catch {
      Alert.alert(t('settings.importError'));
    }
  };

  /** L3-12: «Exportar mis datos»: the diary, weight, measurements and sets as CSV, and all the progress photos (each confirmed there). */
  const exportCsv = () => {
    if (!deviceDataToolsPolicy().available) return;
    router.push('/export-data');
  };

  return (
    <EdScreen scrollRef={scrollRef} contentStyle={dark ? undefined : { paddingTop: 0 }}>
      {dark ? (
        <>
          {showBack && <SettingsBack />}
          <EdBrand leafFirst spaced />
          <EdTitle title={t('settings.title')} subtitle={t('editorial.settingsSubtitle')} />
        </>
      ) : (
        <View>
          <SettingsHeroLight title={t('settings.title')} subtitle={t('editorial.settingsSubtitleLight')} />
          {showBack && <SettingsBack overPhoto />}
        </View>
      )}

      {/* The approved designs (26 Nov 2026). Dark mode and reduce motion follow the phone, so they are shown, not changed, here. */}
      <View style={{ paddingHorizontal: ED.margin, gap: dark ? ED.group : 24 }}>
        {dark && <SettingsPhotoBand />}
        {dark ? (
          <>
            <SettingsSection leadCell title={t('editorial.settingsProfile')}>
              <SettingsRow icon="person-outline" image={TANDA3_OBJECTS.inv29.row} title={t('editorial.settingsPersonal')} onPress={() => router.push('/profile')} />
              <SettingsRow icon="options-outline" image={HIGGSFIELD_OBJECTS.advancedOptions} title={t('editorial.settingsPreferences')} last onPress={() => scrollRef.current?.scrollTo({ y: anchors.current.more, animated: !reducedMotion })} />
            </SettingsSection>
            <SettingsSection leadCell title={t('editorial.settingsPrivacy')}>
              <SettingsRow icon="shield-checkmark-outline" image={TANDA3_OBJECTS.inv30.row} title={t('editorial.settingsPermissions')} onPress={() => router.push('/privacy-info')} />
              <SettingsRow icon="server-outline" image={TANDA3_OBJECTS.inv31.row} title={t('editorial.settingsManageData')} last onPress={() => scrollRef.current?.scrollTo({ y: anchors.current.data, animated: !reducedMotion })} />
            </SettingsSection>
            <SettingsSection leadCell title={t('editorial.settingsAccessibility')}>
              <SystemSettingRow
                icon="play-circle-outline"
                image={TANDA3_OBJECTS.inv32.row}
                title={t('editorial.settingsReduceMotion')}
                hint={`${t('editorial.settingsReduceMotionHint')} ${t(reduceMotionSetting !== 'system' ? 'editorial.settingsSetInApp' : reducedMotion ? 'editorial.settingsSystemOn' : 'editorial.settingsSystemOff')}`}
                on={reducedMotion}
                stateLabel={t(reducedMotion ? 'editorial.stateOn' : 'editorial.stateOff')}
                last
              />
            </SettingsSection>
            <SettingsSection leadCell title={t('editorial.settingsAppearance')}>
              <SystemSettingRow
                icon="moon-outline"
                image={TANDA3_OBJECTS.inv33.row}
                title={t('editorial.settingsDark')}
                hint={t(appearance !== 'system' ? 'editorial.settingsSetInApp' : dark ? 'editorial.settingsSystemOn' : 'editorial.settingsSystemOff')}
                on={dark}
                stateLabel={t(dark ? 'editorial.stateOn' : 'editorial.stateOff')}
                last
              />
            </SettingsSection>
          </>
        ) : (
          <>
            <SettingsSection leadCell title={t('editorial.settingsAccount')}>
              <SettingsRow icon="person-outline" image={TANDA3_OBJECTS.inv35.row} title={t('editorial.settingsProfile')} onPress={() => router.push('/profile')} />
              <SettingsRow icon="lock-closed-outline" image={HIGGSFIELD_OBJECTS.privacy} title={t('editorial.settingsPrivacyRow')} last onPress={() => router.push('/privacy-info')} />
            </SettingsSection>
            <SettingsSection leadCell title={t('editorial.settingsPreferences')}>
              <SystemSettingRow
                icon="moon-outline"
                image={TANDA3_OBJECTS.inv33.row}
                title={t('editorial.settingsDark')}
                hint={t(appearance !== 'system' ? 'editorial.settingsSetInApp' : dark ? 'editorial.settingsSystemOn' : 'editorial.settingsSystemOff')}
                on={dark}
                stateLabel={t(dark ? 'editorial.stateOn' : 'editorial.stateOff')}
              />
              <SystemSettingRow
                icon="pulse-outline"
                image={TANDA3_OBJECTS.inv32.row}
                title={t('editorial.settingsReduceMotion')}
                hint={`${t('editorial.settingsReduceMotionHint')} ${t(reduceMotionSetting !== 'system' ? 'editorial.settingsSetInApp' : reducedMotion ? 'editorial.settingsSystemOn' : 'editorial.settingsSystemOff')}`}
                on={reducedMotion}
                stateLabel={t(reducedMotion ? 'editorial.stateOn' : 'editorial.stateOff')}
                last
              />
            </SettingsSection>
            <SettingsSection leadCell title={t('editorial.settingsHelp')}>
              <SettingsRow icon="shield-outline" image={TANDA3_OBJECTS.inv30.row} title={t('editorial.settingsPermissions')} onPress={() => router.push('/privacy-info')} />
              <SettingsRow icon="medkit-outline" image={pu.diagnostico} title={t('editorial.settingsDiagnostics')} onPress={() => router.push('/diagnostics')} />
              <SettingsRow icon="server-outline" image={TANDA3_OBJECTS.inv31.row} title={t('editorial.settingsStorage')} last onPress={() => scrollRef.current?.scrollTo({ y: anchors.current.data, animated: !reducedMotion })} />
            </SettingsSection>
          </>
        )}
      </View>

      {/* What the app already had on this screen, kept below the design. */}
      <View
        style={{ paddingHorizontal: ED.margin, paddingTop: ED.group - ED.gap, gap: spacing.xl }}
        onLayout={(e) => {
          anchors.current.more = e.nativeEvent.layout.y;
        }}
      >
      <Card
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.md,
          // Large text at 320: «Ver planes» drops under the tier instead of squeezing «Gratis» into two lines.
          flexWrap: 'wrap',
          backgroundColor: c.primarySoft,
          borderColor: c.primarySoft,
        }}
      >
        <DecorImage source={TANDA3_OBJECTS.inv34.row} size={48} />
        <View style={{ flex: 1, minWidth: 110 }}>
          <Small>{t('settings.plan')}</Small>
          <Text style={{ color: c.text, fontSize: font.large, fontWeight: '600' }}>{t(accessLabelKey(access, tier))}</Text>
        </View>
        <Pressable
          onPress={() => router.push('/premium')}
          accessibilityRole="button"
          style={({ pressed }) => ({ minHeight: 48, justifyContent: 'center', paddingHorizontal: spacing.sm, opacity: pressed ? 0.6 : 1 })}
        >
          <Text style={{ color: c.primary, fontWeight: '600', fontSize: font.body }}>{t('common.seePlans')}</Text>
        </Pressable>
      </Card>
      <AccountCard />

      <Card leadCell style={{ paddingVertical: spacing.xs }}>
        <ListRow icon="person-outline" image={TANDA3_OBJECTS.inv35.row} title={t('settings.profile')} chevron onPress={() => router.push('/profile')} />
        <Divider />
        <ListRow
          icon="flag-outline"
          image={HIGGSFIELD_OBJECTS.nutritionGoals}
          title={t('settings.goals')}
          subtitle={
            goals
              ? `${formatNumber(goals.kcal, locale)} ${t('common.kcal')} · ${t('macros.proteinShort')} ${Math.round(goals.protein)} g · ${t('macros.carbsShort')} ${Math.round(goals.carbs)} g · ${t('macros.fatShort')} ${Math.round(goals.fat)} g`
              : undefined
          }
          chevron
          onPress={() => router.push('/goals')}
        />
        <Divider />
        <ListRow icon="scale-outline" image={TANDA3_OBJECTS.inv36.row} title={t('settings.weight')} chevron onPress={() => router.push('/weight')} />
        <Divider />
        <ListRow icon="book-outline" image={TANDA3_OBJECTS.inv37.row} title={t('settings.myFoods')} chevron onPress={() => router.push('/my-foods')} />
        <Divider />
        <ListRow
          icon="notifications-outline"
          image={TANDA3_OBJECTS.inv38.row}
          title={t('settings.reminders')}
          chevron
          onPress={() => router.push('/reminders')}
        />
        <Divider />
        <SwitchRow
          icon="sparkles-outline"
          image={TANDA3_OBJECTS.inv39.row}
          title={t('settings.celebrations')}
          subtitle={t('settings.celebrationsHint')}
          value={celebrations}
          onValueChange={setCelebrations}
        />
        <Divider />
        <SwitchRow
          icon="ellipse-outline"
          image={pu.semaforo}
          title={t('light.setting')}
          subtitle={t('light.settingHint')}
          value={showFoodLight}
          onValueChange={setShowFoodLight}
        />
        <Divider />
        <SwitchRow
          icon="eye-off-outline"
          image={TANDA3_OBJECTS.inv41.row}
          title={t('noNumbers.setting')}
          subtitle={t('noNumbers.settingHint')}
          value={hideNumbers}
          onValueChange={setHideNumbers}
        />
        <Divider />
        <SwitchRow
          icon="bulb-outline"
          image={TANDA3_OBJECTS.inv02.row}
          title={t('coachMsg.tipSetting')}
          subtitle={t('coachMsg.tipSettingHint', { name: BRAND.coachName })}
          value={showCoachTip}
          onValueChange={setShowCoachTip}
        />
        {FEATURES.coachMessages && (
          <>
            <Divider />
            <SwitchRow
              icon="chatbubble-ellipses-outline"
              title={t('coachMsg.pushSetting', { name: BRAND.coachName })}
              subtitle={t('coachMsg.pushSettingHint')}
              value={coachPush}
              onValueChange={toggleCoachPush}
            />
          </>
        )}
      </Card>

      <SectionTitle>{t('settings.weighFrequencyTitle')}</SectionTitle>
      <Segmented<WeighFrequency>
        value={weighFrequency}
        onChange={setWeighFrequency}
        options={[
          { value: 'daily', label: t('settings.weighDaily') },
          { value: 'weekly', label: t('settings.weighWeekly') },
          { value: 'never', label: t('settings.weighNever') },
        ]}
      />
      <Small>{t('settings.weighFrequencyHint')}</Small>

      <SectionTitle>{t('settings.modeTitle')}</SectionTitle>
      <Segmented<AppMode>
        value={mode}
        onChange={setMode}
        options={[
          { value: 'simple', label: t('settings.modeSimple') },
          { value: 'advanced', label: t('settings.modeAdvanced') },
        ]}
      />
      <Small>{t(mode === 'advanced' ? 'settings.modeAdvancedHint' : 'settings.modeSimpleHint')}</Small>

      <SectionTitle>{t('settings.appearanceTitle')}</SectionTitle>
      <Segmented<AppearanceSetting>
        value={appearance}
        onChange={setAppearance}
        options={[
          { value: 'system', label: t('settings.appearanceSystem') },
          { value: 'light', label: t('settings.appearanceLight') },
          { value: 'dark', label: t('settings.appearanceDark') },
        ]}
      />
      <Small>{t('settings.appearanceHint')}</Small>

      <SectionTitle>{t('settings.reduceMotionTitle')}</SectionTitle>
      <Segmented<MotionSetting>
        value={reduceMotionSetting}
        onChange={setReduceMotion}
        options={[
          { value: 'system', label: t('settings.reduceMotionSystem') },
          { value: 'on', label: t('settings.reduceMotionOn') },
          { value: 'off', label: t('settings.reduceMotionOff') },
        ]}
      />
      <Small>{t('settings.reduceMotionHint')}</Small>

      <SectionTitle>{t('settings.textSizeTitle')}</SectionTitle>
      <Segmented<TextSize>
        value={textSize}
        onChange={setTextSize}
        snug
        options={[
          { value: 'small', label: t('settings.textSmall') },
          { value: 'normal', label: t('settings.textNormal') },
          { value: 'large', label: t('settings.textLarge') },
          { value: 'xlarge', label: t('settings.textXLarge') },
        ]}
      />
      <Small>{t('settings.textSizeHint')}</Small>

      <SectionTitle>{t('settings.language')}</SectionTitle>
      <Segmented<LanguageSetting>
        value={language}
        onChange={setLanguage}
        options={[
          { value: 'system', label: t('settings.languageSystem') },
          { value: 'es', label: 'Español' },
          { value: 'en', label: 'English' },
        ]}
      />

      <View
        style={{ gap: spacing.sm }}
        onLayout={(e) => {
          anchors.current.data = anchors.current.more + e.nativeEvent.layout.y;
        }}
      >
      <SectionTitle>{t('settings.data')}</SectionTitle>
      <Small>{t('settings.dataHint')}</Small>
      {backupNote.kind !== 'none' && deviceDataPolicy.available && (
        <View testID="backup-reminder" style={{ gap: spacing.xs }}>
          <InfoNote
            icon="cloud-upload-outline"
            title={t('settings.backupReminderTitle')}
            text={
              backupNote.kind === 'old'
                ? t('settings.backupReminderOld', { date: formatDateLongInline(backupNote.date, locale), count: backupNote.days })
                : t('settings.backupReminderNever', { count: backupNote.days })
            }
            onPress={exportBackup}
          />
          <Button
            small
            variant="ghost"
            title={t('settings.backupReminderOff')}
            onPress={() => {
              setBackupNote({ kind: 'none' });
              void kvSet(BACKUP_REMINDER_OFF_KV, true).catch(() => undefined);
            }}
          />
        </View>
      )}
      <Card leadCell style={{ paddingVertical: spacing.xs }}>
        <ListRow
          icon="cloud-upload-outline"
          image={HIGGSFIELD_OBJECTS.backupUp}
          title={t('settings.exportBackup')}
          subtitle={deviceDataPolicy.available ? undefined : t('settings.deviceDataToolsUnavailable')}
          onPress={deviceDataPolicy.available ? exportBackup : undefined}
        />
        <Divider />
        <ListRow
          icon="cloud-download-outline"
          image={HIGGSFIELD_OBJECTS.backupDown}
          title={t('settings.importBackup')}
          subtitle={deviceDataPolicy.available ? undefined : t('settings.deviceDataToolsUnavailable')}
          onPress={deviceDataPolicy.available ? importBackup : undefined}
        />
        {hasUndo && (
          <>
            <Divider />
            <ListRow
              icon="arrow-undo-outline"
              title={t('settings.undoRestore')}
              subtitle={deviceDataPolicy.available ? undefined : t('settings.deviceDataToolsUnavailable')}
              onPress={deviceDataPolicy.available ? undoRestore : undefined}
            />
            <Divider />
            <ListRow
              icon="trash-bin-outline"
              title={t('settings.undoDismiss')}
              subtitle={deviceDataPolicy.available ? t('settings.undoRetentionHint') : t('settings.deviceDataToolsUnavailable')}
              onPress={deviceDataPolicy.available ? dismissUndo : undefined}
            />
          </>
        )}
        <Divider />
        <ListRow icon="phone-portrait-outline" title={t('newPhone.open')} subtitle={t('newPhone.openHint')} onPress={() => router.push('/new-phone')} />
        <Divider />
        <ListRow
          icon="document-text-outline"
          title={t('settings.exportCsv')}
          subtitle={deviceDataPolicy.available ? undefined : t('settings.deviceDataToolsUnavailable')}
          onPress={deviceDataPolicy.available ? exportCsv : undefined}
        />
      </Card>
      {deviceDataPolicy.available ? (
        <>
          <Small>{t('settings.deviceBackupScope')}</Small>
          <Small>{t('settings.backupNotIncluded')}</Small>
          <Small>{t('settings.backupSetsRoutines')}</Small>
        </>
      ) : (
        <Small>{t('settings.deviceDataToolsUnavailable')}</Small>
      )}
      </View>

      <SectionTitle>{t('settings.legal')}</SectionTitle>
      <Card leadCell style={{ paddingVertical: spacing.xs }}>
        <ListRow
          icon="help-circle-outline"
          image={HIGGSFIELD_ICONS.soporte}
          title={t('settings.support')}
          chevron
          onPress={() => open(LEGAL_URLS.support(locale))}
        />
        <Divider />
        <ListRow icon="eye-outline" image={HIGGSFIELD_ICONS.queSale} title={t('settings.privacyInfo')} subtitle={t('settings.privacyInfoHint')} chevron onPress={() => router.push('/privacy-info')} />
        <Divider />
        <ListRow
          icon="shield-checkmark-outline"
          image={HIGGSFIELD_ICONS.politica}
          title={t('settings.privacy')}
          chevron
          onPress={() => open(LEGAL_URLS.privacy(locale))}
        />
        <Divider />
        <ListRow
          icon="document-outline"
          image={HIGGSFIELD_OBJECTS.legal}
          title={t('settings.terms')}
          chevron
          onPress={() => open(LEGAL_URLS.terms(locale))}
        />
        <Divider />
        <ListRow icon="nutrition-outline" image={HIGGSFIELD_ICONS.fuentes} title={t('settings.foodData')} chevron onPress={() => open(LEGAL_URLS.data(locale))} />
        {showAdPrivacy && (
          <>
            <Divider />
            <ListRow icon="megaphone-outline" image={HIGGSFIELD_OBJECTS.news} title={t('settings.adPrivacy')} chevron onPress={openAdPrivacy} />
          </>
        )}
        {aiConsented && (
          <>
            <Divider />
            <ListRow
              icon="camera-outline"
              title={t('settings.aiConsentTitle')}
              subtitle={t('settings.aiConsentGiven', { provider: AI_PROVIDER.name })}
              onPress={withdrawAiConsent}
            />
          </>
        )}
        {deviceDataPolicy.available && (
          <>
            <Divider />
            <ListRow icon="trash-outline" title={t('settings.wipeRow')} subtitle={t('settings.wipeRowHint')} onPress={startWipe} />
            <Divider />
            <ListRow
              icon="person-remove-outline"
              title={t('settings.wipeAccountRow')}
              subtitle={t('settings.wipeAccountHint')}
              chevron
              onPress={() => open(LEGAL_URLS.deleteAccount(locale))}
            />
          </>
        )}
      </Card>
      <DeleteAllDataModal visible={wipeOpen} busy={wiping} onCancel={() => setWipeOpen(false)} onConfirm={() => void wipeEverything()} />

      <Small>{t('settings.dataSources')}</Small>
      {/* The exercise library's credit, as RepDB's licence asks: visible and linked. */}
      {libraryAvailable() && (
        <Pressable onPress={() => void openPage(REPDB_URL)} accessibilityRole="link" style={{ minHeight: 48, justifyContent: 'center' }}>
          <Small style={{ textDecorationLine: 'underline' }}>{`${t('settings.exerciseSource')} ${REPDB_CREDIT}`}</Small>
        </Pressable>
      )}

      <Small>{t('settings.fontCredit')}</Small>

      {/* One «Diagnóstico» row per look (L3-50; CL-096): the light design has it under «Ayuda»; the dark one only here. */}
      {dark && (
        <Card style={{ paddingVertical: spacing.xs }}>
          <ListRow icon="pulse-outline" image={pu.diagnostico} title={t('diagnostics.title')} subtitle={t('diagnostics.rowHint')} chevron onPress={() => router.push('/diagnostics')} />
        </Card>
      )}

      <Small style={{ textAlign: 'center' }}>
        {`${BRAND.appName} · ${t('settings.version', { version: Constants.expoConfig?.version ?? '1.0.0' })}`}
      </Small>
      </View>
    </EdScreen>
  );
}
