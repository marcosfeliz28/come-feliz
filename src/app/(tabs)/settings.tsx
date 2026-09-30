import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Text, View } from 'react-native';

import { Card, Divider, ListRow, Screen, Segmented, SectionTitle, Small } from '../../components/ui';
import { BRAND, LEGAL_URLS } from '../../config';
import { getEntriesInRange } from '../../db/repo';
import { currentLocale, type LanguageSetting } from '../../i18n';
import { adPrivacyOptionsRequired, showAdPrivacyOptions } from '../../lib/ads';
import { createBackup, entriesToCsv, isBackupFile, restoreBackup } from '../../lib/backup';
import { todayKey } from '../../lib/dates';
import { pickJsonFile, shareTextFile } from '../../lib/files';
import { formatNumber } from '../../lib/format';
import { useApp, useTier } from '../../store/app';
import { font, spacing, useColors } from '../../theme';

export default function SettingsScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const tier = useTier();
  const goals = useApp((s) => s.goals);
  const language = useApp((s) => s.language);
  const setLanguage = useApp((s) => s.setLanguage);
  const [showAdPrivacy, setShowAdPrivacy] = useState(false);

  useEffect(() => {
    adPrivacyOptionsRequired().then(setShowAdPrivacy);
  }, []);

  const open = (url: string) => WebBrowser.openBrowserAsync(url).catch(() => {});

  const exportBackup = async () => {
    try {
      const backup = await createBackup();
      await shareTextFile(`comefeliz-respaldo-${todayKey()}.json`, JSON.stringify(backup), 'application/json', t('settings.exportBackup'));
    } catch (e) {
      console.warn(e);
      Alert.alert(t('settings.shareError'));
    }
  };

  const importBackup = async () => {
    let data: unknown;
    try {
      const text = await pickJsonFile();
      if (text === null) return;
      data = JSON.parse(text);
    } catch {
      Alert.alert(t('settings.importError'));
      return;
    }
    if (!isBackupFile(data)) {
      Alert.alert(t('settings.importError'));
      return;
    }
    const backup = data;
    Alert.alert(t('settings.importBackup'), t('settings.importConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.confirm'),
        style: 'destructive',
        onPress: async () => {
          try {
            await restoreBackup(backup);
            await useApp.getState().load();
            useApp.getState().touchData();
            Alert.alert(t('settings.importDone'));
          } catch {
            Alert.alert(t('settings.importError'));
          }
        },
      },
    ]);
  };

  const exportCsv = async () => {
    try {
      const entries = await getEntriesInRange('0000-01-01', '9999-12-31');
      const csv = entriesToCsv(entries, t('settings.csvHeaders', { returnObjects: true }) as string[], (m) => t(`meals.${m}`));
      await shareTextFile(`comefeliz-diario-${todayKey()}.csv`, csv, 'text/csv', t('settings.exportCsv'));
    } catch (e) {
      console.warn(e);
      Alert.alert(t('settings.shareError'));
    }
  };

  return (
    <Screen>
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: c.primarySoft, borderColor: c.primarySoft }}>
        <Ionicons name="star" size={28} color={c.primary} />
        <View style={{ flex: 1 }}>
          <Small>{t('settings.plan')}</Small>
          <Text style={{ color: c.text, fontSize: font.large, fontWeight: '800' }}>{t(`tiers.${tier}`)}</Text>
        </View>
        <Text onPress={() => router.push('/premium')} style={{ color: c.primary, fontWeight: '700' }} accessibilityRole="button">
          {t('common.seePlans')}
        </Text>
      </Card>

      <Card style={{ paddingVertical: spacing.xs }}>
        <ListRow icon="person-outline" title={t('settings.profile')} chevron onPress={() => router.push('/profile')} />
        <Divider />
        <ListRow
          icon="flag-outline"
          title={t('settings.goals')}
          subtitle={goals ? `${formatNumber(goals.kcal, locale)} kcal · ${t('macros.protein')[0]} ${Math.round(goals.protein)} g · ${t('macros.carbs')[0]} ${Math.round(goals.carbs)} g · ${t('macros.fat')[0]} ${Math.round(goals.fat)} g` : undefined}
          chevron
          onPress={() => router.push('/goals')}
        />
        <Divider />
        <ListRow icon="scale-outline" title={t('settings.weight')} chevron onPress={() => router.push('/weight')} />
        <Divider />
        <ListRow icon="book-outline" title={t('settings.myFoods')} chevron onPress={() => router.push('/my-foods')} />
        <Divider />
        <ListRow icon="notifications-outline" title={t('settings.reminders')} chevron onPress={() => router.push('/reminders')} />
      </Card>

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

      <SectionTitle>{t('settings.data')}</SectionTitle>
      <Small>{t('settings.dataHint')}</Small>
      <Card style={{ paddingVertical: spacing.xs }}>
        <ListRow icon="cloud-upload-outline" title={t('settings.exportBackup')} onPress={exportBackup} />
        <Divider />
        <ListRow icon="cloud-download-outline" title={t('settings.importBackup')} onPress={importBackup} />
        <Divider />
        <ListRow icon="document-text-outline" title={t('settings.exportCsv')} onPress={exportCsv} />
      </Card>

      <SectionTitle>{t('settings.legal')}</SectionTitle>
      <Card style={{ paddingVertical: spacing.xs }}>
        <ListRow icon="help-circle-outline" title={t('settings.support')} chevron onPress={() => open(LEGAL_URLS.support(locale))} />
        <Divider />
        <ListRow icon="shield-checkmark-outline" title={t('settings.privacy')} chevron onPress={() => open(LEGAL_URLS.privacy(locale))} />
        <Divider />
        <ListRow icon="document-outline" title={t('settings.terms')} chevron onPress={() => open(LEGAL_URLS.terms(locale))} />
        {showAdPrivacy && (
          <>
            <Divider />
            <ListRow icon="megaphone-outline" title={t('settings.adPrivacy')} chevron onPress={() => showAdPrivacyOptions()} />
          </>
        )}
      </Card>

      <Small style={{ textAlign: 'center' }}>
        {`${BRAND.appName} · ${t('settings.version', { version: Constants.expoConfig?.version ?? '1.0.0' })}`}
      </Small>
    </Screen>
  );
}
