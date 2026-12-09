import { Directory, File } from 'expo-file-system';
import { useFocusEffect } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Image, Platform, ScrollView, View } from 'react-native';

import { EdPanel, EdSubScreen } from '../components/edSubScreen';
import { Text } from '../components/typography';
import { Button, Divider, ErrorNote, ListRow, SectionTitle, Small } from '../components/ui';
import { getEntriesInRange, listMeasurements, listOwnWorkoutSets, listWeights } from '../db/repo';
import { currentLocale } from '../i18n';
import { getActiveAppUserId } from '../lib/accountState';
import { entriesToCsv } from '../lib/backup';
import { measurementsToCsv, progressPhotoFileName, setsToCsv, weightsToCsv } from '../lib/dataExport';
import { todayKey } from '../lib/dates';
import { deviceDataToolsPolicy } from '../lib/deviceDataPolicy';
import { shareTextFile } from '../lib/files';
import { formatDateShort } from '../lib/format';
import { withHeavyMediaReleased } from '../lib/heavyMedia';
import { isPerSide, ownExercise } from '../lib/ownExercises';
import { listProgressPhotos, type ProgressPhoto } from '../lib/progressPhotos';
import { useSecureScreen } from '../lib/secureScreen';
import { DENSITY, radius, spacing, type, useColors } from '../theme';

type CsvKind = 'diary' | 'weight' | 'measurements' | 'sets';
const CSV_KINDS: readonly CsvKind[] = ['diary', 'weight', 'measurements', 'sets'];
const ICON = { diary: 'document-text-outline', weight: 'scale-outline', measurements: 'resize-outline', sets: 'barbell-outline' } as const;

/**
 * L3-12: «Exportar mis datos» (Ajustes › Tus datos, the same row that exported the diary). The diary, the weight, the body
 * measurements and the workout sets as CSV files, and all the progress photos at once after seeing them. Free, like weight,
 * measurements and photos. Each file holds personal data: said first, and made only after «Exportar».
 */
export default function ExportDataScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  // L3-41: the photo preview is hidden from Android's recent-apps view while this screen is in front.
  useSecureScreen();
  const [photos, setPhotos] = useState<ProgressPhoto[] | null>(null);
  const [photosError, setPhotosError] = useState(false);
  const [saving, setSaving] = useState(false);
  /** iPhone: the photos go one by one through the share sheet; the next one to save. */
  const [next, setNext] = useState(0);
  const available = deviceDataToolsPolicy().available;

  const loadPhotos = useCallback(() => {
    if (Platform.OS === 'web') return;
    listProgressPhotos().then(
      (list) => {
        setPhotos(list);
        setPhotosError(false);
      },
      () => setPhotosError(true),
    );
  }, []);
  useFocusEffect(loadPhotos);

  const csvFor = async (kind: CsvKind): Promise<{ name: string; text: string } | null> => {
    const day = todayKey();
    if (kind === 'diary') {
      const entries = await getEntriesInRange('0000-01-01', '9999-12-31');
      return { name: `comefeliz-diario-${day}.csv`, text: entriesToCsv(entries, t('settings.csvHeaders', { returnObjects: true }) as string[], (m) => t(`meals.${m}`)) };
    }
    if (kind === 'weight') {
      const rows = await listWeights();
      return rows.length ? { name: `comefeliz-peso-${day}.csv`, text: weightsToCsv(rows, t('exportData.weightHeaders', { returnObjects: true }) as string[]) } : null;
    }
    if (kind === 'measurements') {
      const rows = await listMeasurements();
      return rows.length
        ? { name: `comefeliz-medidas-${day}.csv`, text: measurementsToCsv(rows, t('exportData.measurementHeaders', { returnObjects: true }) as string[], (k) => t(`measurements.kind.${k}`)) }
        : null;
    }
    // The sets of the profile in use only (the same rule as «Mis récords»).
    const owner = await getActiveAppUserId();
    const rows = owner ? (await listOwnWorkoutSets(owner)).filter((s) => s.ownerAppUserId === owner) : [];
    return rows.length
      ? {
          name: `comefeliz-series-${day}.csv`,
          text: setsToCsv(
            rows,
            t('exportData.setHeaders', { returnObjects: true }) as string[],
            (id) => ownExercise(id)?.name[locale] ?? id,
            (id) => (isPerSide(id) ? t('workout.records.perSide') : ''),
          ),
        }
      : null;
  };

  const writeCsv = async (kind: CsvKind) => {
    if (!deviceDataToolsPolicy().available) return;
    try {
      const file = await csvFor(kind);
      if (!file) return Alert.alert(t(`exportData.${kind}.title`), t('exportData.nothing'));
      await shareTextFile(file.name, file.text, 'text/csv', t(`exportData.${kind}.title`));
    } catch (e) {
      console.warn(e);
      Alert.alert(t('settings.shareError'));
    }
  };

  const exportCsv = (kind: CsvKind) => {
    if (!deviceDataToolsPolicy().available) return;
    Alert.alert(t(`exportData.${kind}.title`), t(kind === 'diary' ? 'settings.exportCsvConfirmBody' : `exportData.${kind}.confirm`), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('settings.exportCsvConfirm'), onPress: () => void writeCsv(kind) },
    ]);
  };

  /** Android: every photo into a folder the person picks. iPhone: one by one through the share sheet. */
  const saveAll = async () => {
    if (!photos?.length || saving) return;
    if (Platform.OS === 'android') {
      let dir: Directory;
      try {
        dir = await Directory.pickDirectoryAsync();
      } catch {
        return;
      }
      setSaving(true);
      let saved = 0;
      try {
        for (const p of photos) {
          dir.createFile(progressPhotoFileName(p), 'image/jpeg').write(new File(p.uri).bytesSync());
          saved++;
        }
        Alert.alert(t('exportData.photos.savedTitle'), t('exportData.photos.saved', { count: saved }));
      } catch {
        Alert.alert(t('exportData.photos.savedTitle'), t('exportData.photos.partial', { saved, total: photos.length }));
      } finally {
        setSaving(false);
      }
      return;
    }
    const photo = photos[next] ?? photos[0]!;
    try {
      if (!(await Sharing.isAvailableAsync())) throw new Error('sharing_unavailable');
      await withHeavyMediaReleased(() => Sharing.shareAsync(photo.uri, { mimeType: 'image/jpeg', UTI: 'public.jpeg', dialogTitle: t('progressPhotos.saveTitle') }));
      setNext((n) => (n + 1 >= photos.length ? 0 : n + 1));
    } catch {
      Alert.alert(t('progressPhotos.saveFailed'));
    }
  };

  const saveTitle =
    Platform.OS === 'android' || !photos?.length
      ? t('exportData.photos.saveAll', { count: photos?.length ?? 0 })
      : t('exportData.photos.saveNext', { n: Math.min(next, photos.length - 1) + 1, total: photos.length });

  return (
    <EdSubScreen dense fallback="/settings" gap={DENSITY.section} title={t('exportData.title')} subtitle={t('exportData.subtitle')}>
      {!available && <Small>{t('settings.deviceDataToolsUnavailable')}</Small>}
      <EdPanel leadCell style={{ paddingVertical: spacing.xs, gap: 0 }}>
        {CSV_KINDS.map((kind, i) => (
          <View key={kind}>
            {i > 0 && <Divider />}
            <ListRow icon={ICON[kind]} title={t(`exportData.${kind}.title`)} subtitle={t(`exportData.${kind}.hint`)} onPress={available ? () => exportCsv(kind) : undefined} />
          </View>
        ))}
      </EdPanel>

      {Platform.OS !== 'web' && (
        <>
          <SectionTitle>{t('exportData.photos.title')}</SectionTitle>
          {photosError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={loadPhotos} />}
          {photos !== null && photos.length === 0 && <Small>{t('exportData.photos.none')}</Small>}
          {photos !== null && photos.length > 0 && (
            <EdPanel style={{ gap: spacing.sm }}>
              <Text style={{ color: c.text, ...type.bodyStrong }}>{t('exportData.photos.preview', { count: photos.length })}</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
                {photos.map((p) => (
                  <View key={p.id} style={{ gap: 2, alignItems: 'center' }}>
                    <Image
                      source={{ uri: p.uri }}
                      style={{ width: 72, height: 96, borderRadius: radius.md, backgroundColor: c.edTile }}
                      accessible
                      accessibilityLabel={t('progressPhotos.photoOf', { date: formatDateShort(p.date, locale) })}
                    />
                    <Text style={{ color: c.edMuted, ...type.caption }}>{formatDateShort(p.date, locale)}</Text>
                  </View>
                ))}
              </ScrollView>
              <Small>{t(Platform.OS === 'android' ? 'exportData.photos.howAndroid' : 'exportData.photos.howIos')}</Small>
              <Button title={saveTitle} icon="download-outline" onPress={() => void saveAll()} loading={saving} disabled={saving} />
            </EdPanel>
          )}
        </>
      )}
    </EdSubScreen>
  );
}
