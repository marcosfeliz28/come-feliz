import Constants from 'expo-constants';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, Share, View } from 'react-native';
import { LibraryPdfQaButton } from '../components/LibraryPdfQaButton';
import { EdPanel, EdSubScreen } from '../components/edSubScreen';
import { Text } from '../components/typography';
import i18n, { currentLocale } from '../i18n';

import { Body, Button, SectionTitle, Small } from '../components/ui';
import { BRAND } from '../config';
import { SCHEMA_VERSION } from '../db/schema';
import { adsDiagnostics, adsEvents, adsState, loadAdsModule } from '../lib/ads';
import { type DiagnosticCheck, diagnosticsReportText, diagnosticsText, runDatabaseDiagnostics } from '../lib/diagnostics';
import { mailMarcosOrSupport } from '../lib/links';
import { spacing, type, useColors } from '../theme';

/**
 * QA builds only (EXPO_PUBLIC_QA_TIMINGS=1): read-only counts of sets and diary entries (encargo 85). The condition is folded by
 * the build, so a store bundle has neither the component nor its text (verify:store checks).
 */
const QaCountsLine: typeof import('../components/QaCountsLine').QaCountsLine | null =
  process.env.EXPO_PUBLIC_QA_TIMINGS === '1'
    ? // eslint-disable-next-line @typescript-eslint/no-require-imports -- conditional so store bundles leave it out
      (require('../components/QaCountsLine') as typeof import('../components/QaCountsLine')).QaCountsLine
    : null;

/**
 * Settings → Diagnóstico técnico. Runs, on this phone's real build, the database checks the automated
 * tests can't make (they use Node's SQLite), and shows what the app did with ads and consent in this
 * session. Nothing is sent: the user can share the text with the developer.
 */
export default function DiagnosticsScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const [checks, setChecks] = useState<DiagnosticCheck[] | null>(null);
  const [ads, setAds] = useState<string[]>([]);
  const [adsSummary, setAdsSummary] = useState<'adsIncludedReady' | 'adsIncludedNotReady' | 'adsNotIncluded' | null>(null);
  const [running, setRunning] = useState(false);
  const [details, setDetails] = useState(false);
  // UI audit of 8 Dec 2026 (D5, D6): each check in plain words; the raw ids and states only under «Ver detalles técnicos».
  const checkName = (id: string) => (i18n.exists(`diagnostics.checks.${id}.name`) ? t(`diagnostics.checks.${id}.name`) : id);
  const checkText = (check: DiagnosticCheck) =>
    check.skipped ? t('diagnostics.skippedWeb')
      : !check.ok ? t('diagnostics.checkFailText')
        : i18n.exists(`diagnostics.checks.${check.id}.ok`) ? t(`diagnostics.checks.${check.id}.ok`) : check.detail;

  const header = `Come Feliz ${Constants.expoConfig?.version ?? '?'} · ${Platform.OS} ${String(Platform.Version)} · schema ${SCHEMA_VERSION} · ${new Date().toISOString()}`;

  const run = async () => {
    setRunning(true);
    try {
      setChecks(await runDatabaseDiagnostics());
      const events = adsEvents().map((e) => `${new Date(e.at).toISOString().slice(11, 19)} ${e.step}${e.detail ? ` (${e.detail})` : ''}`);
      setAds([...(await adsDiagnostics()), ...(events.length ? events : [t('diagnostics.noAdsEvents')])]);
      setAdsSummary(!loadAdsModule() ? 'adsNotIncluded' : adsState().ready ? 'adsIncludedReady' : 'adsIncludedNotReady');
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

  // Owner, 8 Dec 2026: the person may email the plain result to Marcos. Only on their tap; their mail app opens and they
  // decide whether to send. Only technical results (diagnosticsReportText), never their data.
  const sendReport = () => {
    if (!checks) return;
    const body = diagnosticsReportText(
      header,
      checks,
      (check) => t(check.skipped ? 'diagnostics.checkSkipped' : check.ok ? 'diagnostics.checkOk' : 'diagnostics.checkFail', { name: checkName(check.id) }),
      adsSummary ? [t(`diagnostics.${adsSummary}`)] : [],
    );
    void mailMarcosOrSupport(currentLocale(), t('diagnostics.reportSubject'), body);
  };

  return (
    <EdSubScreen fallback="/settings" title={t('diagnostics.title')}>
      <Body>{t('diagnostics.intro')}</Body>
      <Small>{t('diagnostics.privacy')}</Small>
      <Button title={t('diagnostics.run')} icon="pulse" onPress={run} loading={running} />
      {checks && (
        <>
          <SectionTitle>{t('diagnostics.database')}</SectionTitle>
          <EdPanel style={{ gap: spacing.sm }}>
            {checks.map((check) => (
              <View key={check.id} style={{ gap: 2 }}>
                <Text
                  accessibilityLabel={t(check.skipped ? 'diagnostics.checkSkipped' : check.ok ? 'diagnostics.checkOk' : 'diagnostics.checkFail', { name: checkName(check.id) })}
                  style={{ color: check.skipped ? c.edMuted : check.ok ? c.success : c.danger, ...type.bodyStrong }}
                >
                  {`${check.skipped ? '—' : check.ok ? '✓' : '✗'} ${checkName(check.id)}`}
                </Text>
                <Small>{checkText(check)}</Small>
                {details && <Small style={{ color: c.edMuted }}>{t('diagnostics.technical', { detail: `${check.id} · ${check.detail}` })}</Small>}
              </View>
            ))}
          </EdPanel>
          <SectionTitle>{t('diagnostics.ads')}</SectionTitle>
          <EdPanel style={{ gap: spacing.xs }}>
            {adsSummary && <Body>{t(`diagnostics.${adsSummary}`)}</Body>}
            {details && ads.map((line, i) => (
              <Small key={i} style={{ color: c.edMuted }}>{line}</Small>
            ))}
          </EdPanel>
          <Button
            title={t(details ? 'diagnostics.hideDetails' : 'diagnostics.showDetails')}
            icon={details ? 'chevron-up' : 'chevron-down'}
            variant="ghost"
            onPress={() => setDetails((d) => !d)}
          />
          <Small>{t('diagnostics.adsNote')}</Small>
          <Button title={t('diagnostics.sendReport', { coach: BRAND.coachName.split(' ')[0] })} icon="mail-outline" onPress={sendReport} />
          <Small>{t('diagnostics.sendReportNote')}</Small>
          <Button title={t('diagnostics.share')} icon="share-outline" variant="secondary" onPress={share} />
        </>
      )}
      <LibraryPdfQaButton />
      {QaCountsLine && <QaCountsLine />}
      <Small>{header}</Small>
    </EdSubScreen>
  );
}
