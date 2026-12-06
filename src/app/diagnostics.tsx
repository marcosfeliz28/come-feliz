import Constants from 'expo-constants';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, Share, View } from 'react-native';
import { LibraryPdfQaButton } from '../components/LibraryPdfQaButton';
import { Text } from '../components/typography';

import { Body, Button, Card, Screen, Small, Title } from '../components/ui';
import { SCHEMA_VERSION } from '../db/schema';
import { adsDiagnostics, adsEvents } from '../lib/ads';
import { type DiagnosticCheck, diagnosticsText, runDatabaseDiagnostics } from '../lib/diagnostics';
import { font, spacing, useColors } from '../theme';

/**
 * Settings → Diagnóstico técnico. Runs, on this phone's real build, the database checks the automated
 * tests can't make (they use Node's SQLite), and shows what the app did with ads and consent in this
 * session. Nothing is sent: the user can share the text with the developer.
 */
export default function DiagnosticsScreen() {
  const { t, i18n } = useTranslation();
  const c = useColors();
  const [checks, setChecks] = useState<DiagnosticCheck[] | null>(null);
  const [ads, setAds] = useState<string[]>([]);
  const [running, setRunning] = useState(false);

  const header = `Come Feliz ${Constants.expoConfig?.version ?? '?'} · ${Platform.OS} ${String(Platform.Version)} · schema ${SCHEMA_VERSION} · ${new Date().toISOString()}`;

  const run = async () => {
    setRunning(true);
    try {
      setChecks(await runDatabaseDiagnostics());
      const events = adsEvents().map((e) => `${new Date(e.at).toISOString().slice(11, 19)} ${e.step}${e.detail ? ` (${e.detail})` : ''}`);
      setAds([...(await adsDiagnostics()), ...(events.length ? events : [t('diagnostics.noAdsEvents')])]);
    } finally {
      setRunning(false);
    }
  };

  const share = () => {
    if (!checks) return;
    const text = diagnosticsText(
      [
        { title: t('diagnostics.database'), checks },
        { title: t('diagnostics.ads'), checks: ads.map((line) => ({ id: 'ads', ok: true, detail: line })) },
      ],
      header,
    );
    Share.share({ message: text }).catch(() => undefined);
  };

  return (
    <Screen>
      <Body>{t('diagnostics.intro')}</Body>
      <Small>{t('diagnostics.privacy')}</Small>
      <Button title={t('diagnostics.run')} icon="pulse" onPress={run} loading={running} />
      {checks && (
        <>
          <Title>{t('diagnostics.database')}</Title>
          <Card style={{ gap: spacing.sm }}>
            {checks.map((check) => (
              <View key={check.id} style={{ gap: 2 }}>
                <Text
                  accessibilityLabel={t(check.skipped ? 'diagnostics.checkSkipped' : check.ok ? 'diagnostics.checkOk' : 'diagnostics.checkFail', { id: check.id })}
                  style={{ color: check.skipped ? c.textMuted : check.ok ? c.success : c.danger, fontSize: font.body, fontWeight: '700' }}
                >
                  {`${check.skipped ? '—' : check.ok ? '✓' : '✗'} ${check.id}`}
                </Text>
                <Small>{check.skipped ? t('diagnostics.skippedWeb') : check.detail}</Small>
              </View>
            ))}
          </Card>
          <Title>{t('diagnostics.ads')}</Title>
          <Card style={{ gap: spacing.xs }}>
            {ads.map((line, i) => (
              <Small key={i}>{line}</Small>
            ))}
          </Card>
          <Small>{t('diagnostics.adsNote')}</Small>
          <Button title={t('diagnostics.share')} icon="share-outline" variant="secondary" onPress={share} />
        </>
      )}
      <LibraryPdfQaButton locale={i18n?.language?.startsWith('en') ? 'en' : 'es'} />
      <Small>{header}</Small>
    </Screen>
  );
}
