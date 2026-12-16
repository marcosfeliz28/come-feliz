import { router, useFocusEffect } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as Sharing from 'expo-sharing';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, Alert, findNodeHandle, Image, Platform, Pressable, View } from 'react-native';
import { Text } from '../components/typography';

import { TANDA3_OBJECTS } from '../components/approvedObjects';
import { EdCard } from '../components/editorial';
import { EdSubScreen } from '../components/edSubScreen';
import { requestKeyboardFocus } from '../lib/keyboardFocus';
import { ProgressPhotoViewer } from '../components/ProgressPhotoViewer';
import { Button, EmptyState, ErrorNote, IconButton, InfoNote, SectionTitle, Small } from '../components/ui';
import { currentLocale } from '../i18n';
import { todayKey } from '../lib/dates';
import { formatDateLong, formatDateShort } from '../lib/format';
import { withHeavyMediaReleased } from '../lib/heavyMedia';
import { loadKeepingData } from '../lib/loadGuard';
import { addProgressPhoto, deleteProgressPhoto, listProgressPhotos, type ProgressPhoto } from '../lib/progressPhotos';
import { useSecureScreen } from '../lib/secureScreen';
import { radius, spacing, type, useColors } from '../theme';

/** The photos live in the phone's files (src/lib/photoStore.ts), which the web version doesn't have. */
const WEB = Platform.OS === 'web';

/** Improvement 5 (Avanzado): private progress photos, kept only on this phone. */
export default function ProgressPhotosScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  // L3-41: hidden from Android's recent-apps view while this screen is in front.
  useSecureScreen();
  const [photos, setPhotos] = useState<ProgressPhoto[] | null>(null);
  const [busy, setBusy] = useState(false);
  /** The photo open full screen (its id, so a reload or a delete never leaves the viewer on another one). */
  const [viewing, setViewing] = useState<number | null>(null);

  /** Listing the photos failed: say so instead of «no photos yet» (none was deleted), and offer to try again. */
  const [loadError, setLoadError] = useState(false);
  const reload = useCallback(() => {
    if (WEB) return;
    void loadKeepingData(listProgressPhotos, setPhotos, setLoadError);
  }, []);
  useFocusEffect(reload);

  const add = async (source: 'camera' | 'library') => {
    if (busy) return;
    let result: ImagePicker.ImagePickerResult;
    if (source === 'camera') {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(t('progressPhotos.cameraDenied'));
        return;
      }
      result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.9 });
    } else {
      result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.9 });
    }
    const asset = result.canceled ? undefined : result.assets?.[0];
    if (!asset) return;
    setBusy(true);
    try {
      await addProgressPhoto({ uri: asset.uri, width: asset.width, height: asset.height }, todayKey());
      reload();
    } catch {
      Alert.alert(t('progressPhotos.saveError'));
    } finally {
      setBusy(false);
    }
  };

  const remove = (photo: ProgressPhoto) =>
    Alert.alert(t('progressPhotos.deleteConfirm'), undefined, [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: async () => {
          await deleteProgressPhoto(photo);
          reload();
        },
      },
    ]);

  // The person decides where a copy goes (gallery, Files, Drive…): the system's share sheet.
  const save = async (photo: ProgressPhoto) => {
    try {
      if (!(await Sharing.isAvailableAsync())) throw new Error('sharing_unavailable');
      await withHeavyMediaReleased(() => Sharing.shareAsync(photo.uri, { mimeType: 'image/jpeg', UTI: 'public.jpeg', dialogTitle: t('progressPhotos.saveTitle') }));
    } catch {
      Alert.alert(t('progressPhotos.saveFailed'));
    }
  };

  const viewerOpen = viewing !== null;
  const first = photos?.[0];
  const last = photos?.[photos.length - 1];
  const newestFirst = photos ? [...photos].reverse() : [];

  // The thumbnail that opened the viewer gets the focus back on closing (Photo remounts on every render, so refs are looked up by key).
  const thumbs = useRef(new Map<string, View>());
  const opener = useRef<string | null>(null);
  const Photo = ({ photo, height, slot }: { photo: ProgressPhoto; height: number; slot: string }) => (
    <Pressable
      ref={(node) => {
        const key = `${slot}-${photo.id}`;
        if (node) thumbs.current.set(key, node);
        else thumbs.current.delete(key);
      }}
      focusable={viewerOpen ? false : undefined}
      onPress={() => {
        opener.current = `${slot}-${photo.id}`;
        setViewing(photo.id);
      }}
      accessibilityRole="button"
      accessibilityLabel={t('progressPhotos.open', { date: formatDateLong(photo.date, locale) })}
      style={({ pressed }) => ({ minHeight: 48, opacity: pressed ? 0.8 : 1 })}
    >
      <Image source={{ uri: photo.uri }} style={{ width: '100%', height, borderRadius: radius.md, backgroundColor: c.surfaceAlt }} resizeMode="cover" accessible={false} importantForAccessibility="no" />
    </Pressable>
  );
  const viewerIndex = viewing === null ? -1 : newestFirst.findIndex((p) => p.id === viewing);
  const closeViewer = () => {
    setViewing(null);
    const key = opener.current;
    // Two frames: the thumbnails become focusable again (focusable={viewerOpen ? false : undefined}) once the viewer is gone.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const thumb = key ? thumbs.current.get(key) ?? null : null;
        try {
          const node = findNodeHandle(thumb);
          if (node != null) AccessibilityInfo.setAccessibilityFocus(node);
          requestKeyboardFocus(thumb);
        } catch {
          /* the screen may be gone by now; focus is only a convenience */
        }
      }),
    );
  };

  return (
    <View style={{ flex: 1 }}>
      {/* Under the viewer the screen is out of reach of screen readers, so focus stays on the photo. */}
      <View style={{ flex: 1 }} importantForAccessibility={viewerIndex >= 0 ? 'no-hide-descendants' : 'auto'} accessibilityElementsHidden={viewerIndex >= 0}>
    <EdSubScreen title={t('progressPhotos.title')}>
      <Small>{t('progressPhotos.privacy')}</Small>
      {WEB ? (
        <InfoNote icon="phone-portrait-outline" tone="peach" title={t('progressPhotos.webTitle')} text={t('progressPhotos.webText')} />
      ) : (
        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          <Button title={t('progressPhotos.take')} icon="camera" onPress={() => add('camera')} focusable={viewerOpen ? false : undefined} loading={busy} disabled={busy} style={{ flex: 1 }} />
          <Button title={t('progressPhotos.pick')} icon="images-outline" variant="secondary" onPress={() => add('library')} focusable={viewerOpen ? false : undefined} disabled={busy} style={{ flex: 1 }} />
        </View>
      )}

      {loadError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={reload} />}
      {photos !== null && photos.length === 0 && <EmptyState icon="image-outline" object={TANDA3_OBJECTS.inv49.empty} text={t('progressPhotos.empty')} />}

      {first && last && photos && photos.length > 1 && (
        <EdCard style={{ gap: spacing.md }}>
          <SectionTitle>{t('progressPhotos.compare')}</SectionTitle>
          <View style={{ flexDirection: 'row', gap: spacing.md }}>
            {[first, last].map((p, i) => (
              <View key={p.id} style={{ flex: 1, gap: spacing.xs }}>
                <Photo photo={p} height={220} slot="compare" />
                <Text style={{ color: c.textMuted, ...type.caption, textAlign: 'center' }}>
                  {`${t(i === 0 ? 'progressPhotos.first' : 'progressPhotos.latest')} · ${formatDateShort(p.date, locale)}`}
                </Text>
              </View>
            ))}
          </View>
        </EdCard>
      )}

      {newestFirst.length > 0 && <SectionTitle>{t('progressPhotos.all')}</SectionTitle>}
      {/* L3-12: all of them at once, after seeing them (Exportar mis datos). */}
      {newestFirst.length > 1 && (
        <Button title={t('exportData.photos.saveAll', { count: newestFirst.length })} icon="download-outline" variant="secondary" focusable={viewerOpen ? false : undefined} onPress={() => router.push('/export-data')} />
      )}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
        {newestFirst.map((p) => (
          <View key={p.id} style={{ width: '47%', gap: spacing.xs }}>
            <Photo photo={p} height={180} slot="grid" />
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={{ flex: 1, color: c.textMuted, ...type.caption }}>{formatDateShort(p.date, locale)}</Text>
              <IconButton icon="share-outline" label={t('progressPhotos.save', { date: formatDateLong(p.date, locale) })} color={c.textMuted} size={20} focusable={viewerOpen ? false : undefined} onPress={() => save(p)} />
              <IconButton icon="trash-outline" label={t('progressPhotos.delete', { date: formatDateLong(p.date, locale) })} color={c.textMuted} size={20} focusable={viewerOpen ? false : undefined} onPress={() => remove(p)} />
            </View>
          </View>
        ))}
      </View>
    </EdSubScreen>
      </View>
      {viewerIndex >= 0 && (
        <ProgressPhotoViewer photos={newestFirst} index={viewerIndex} onIndexChange={(i) => setViewing(newestFirst[i]?.id ?? null)} onClose={closeViewer} />
      )}
    </View>
  );
}
