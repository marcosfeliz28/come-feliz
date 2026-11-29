import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Image, Linking, Platform, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../components/typography';

import { HIGGSFIELD_EMPTY, TANDA3_OBJECTS } from '../components/approvedObjects';
import { Button, Chip, EmptyState, ErrorNote, IconButton, InfoNote, PageHeader, Screen, SectionTitle, Small, StatusPill } from '../components/ui';
import { currentLocale } from '../i18n';
import { dateParam, daysBetween, todayKey } from '../lib/dates';
import { formatDateLong } from '../lib/format';
import { isMealType, suggestedMeal } from '../lib/meals';
import { addPendingPhoto, deletePendingPhoto, listPendingPhotos, type PendingPhoto } from '../lib/pendingPhotos';
import { MEAL_TYPES, type MealType } from '../lib/types';
import { useApp } from '../store/app';
import { font, radius, spacing, useColors } from '../theme';

/** The photos live in the phone's files (src/lib/photoStore.ts), which the web version doesn't have. */
const WEB = Platform.OS === 'web';

/**
 * Improvement 28, «Foto ahora, anotar después»: take (or pick) a photo of the plate when there is no
 * time to log it, and log it later. The photo stays private on the phone; it is used only as a
 * reminder of what was eaten, unless the user chooses to analyze it with AI (the usual consent and
 * credits apply). Once logged, the user removes it.
 */
export default function PendingPhotosScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const params = useLocalSearchParams<{ meal?: string; date?: string }>();
  const touchData = useApp((s) => s.touchData);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [meal, setMeal] = useState<MealType>(isMealType(params.meal) ? params.meal : suggestedMeal());
  const [photos, setPhotos] = useState<PendingPhoto[] | null>(null);
  const [busy, setBusy] = useState(false);
  /** The camera permission was refused: explain, offer the phone's settings and the gallery (asked again only on a tap). */
  const [cameraDenied, setCameraDenied] = useState<null | { canAskAgain: boolean }>(null);
  const [error, setError] = useState<null | 'load' | 'save'>(null);
  const date = dateParam(params.date);

  const reload = useCallback(() => {
    if (WEB) return;
    listPendingPhotos()
      .then((list) => {
        setPhotos(list);
        setError((e) => (e === 'load' ? null : e));
      })
      .catch(() => {
        setPhotos((p) => p ?? []);
        setError('load');
      });
  }, []);
  useFocusEffect(reload);

  const add = async (source: 'camera' | 'library') => {
    if (busy) return;
    let result: ImagePicker.ImagePickerResult;
    if (source === 'camera') {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        setCameraDenied({ canAskAgain: perm.canAskAgain });
        return;
      }
      setCameraDenied(null);
      result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.9 });
    } else {
      result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.9 });
    }
    const asset = result.canceled ? undefined : result.assets?.[0];
    if (!asset) return;
    setBusy(true);
    try {
      await addPendingPhoto({ uri: asset.uri, width: asset.width, height: asset.height }, date, meal);
      setError(null);
      reload();
      touchData();
    } catch {
      setError('save');
    } finally {
      setBusy(false);
    }
  };

  const done = (photo: PendingPhoto) =>
    Alert.alert(t('pending.doneConfirm'), t('pending.doneConfirmHint'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('pending.remove'),
        style: 'destructive',
        onPress: async () => {
          await deletePendingPhoto(photo);
          reload();
          touchData();
        },
      },
    ]);

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <PageHeader title={t('pending.title')} subtitle={t('pending.subtitle')} />

      {WEB ? (
        <InfoNote icon="phone-portrait-outline" tone="peach" title={t('pending.webTitle')} text={t('pending.webText')} />
      ) : (
        <View style={{ gap: spacing.md }}>
          <SectionTitle>{t('pending.newPhoto')}</SectionTitle>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            {MEAL_TYPES.map((m) => (
              <Chip key={m} tone="strong" label={t(`meals.${m}`)} selected={meal === m} onPress={() => setMeal(m)} />
            ))}
          </View>
          <Button title={t('pending.takePhoto')} icon="camera-outline" onPress={() => add('camera')} loading={busy} />
          <Button title={t('pending.pickPhoto')} icon="images-outline" variant="secondary" onPress={() => add('library')} disabled={busy} />
          {cameraDenied && (
            <View style={{ gap: spacing.sm }}>
              <InfoNote
                icon="camera-outline"
                tone="peach"
                title={t('pending.cameraDeniedTitle')}
                text={cameraDenied.canAskAgain ? t('pending.cameraDeniedAgain') : t('pending.cameraDeniedSettings')}
              />
              {!cameraDenied.canAskAgain && (
                <Button title={t('pending.openSettings')} icon="settings-outline" variant="secondary" small onPress={() => Linking.openSettings().catch(() => {})} />
              )}
            </View>
          )}
          {error === 'save' && <ErrorNote text={t('pending.saveError')} />}
        </View>
      )}

      {error === 'load' && <ErrorNote text={t('pending.loadError')} retryLabel={t('common.retry')} onRetry={reload} />}
      {photos && photos.length > 0 && <SectionTitle>{t('pending.waiting', { count: photos.length })}</SectionTitle>}
      {photos && photos.length === 0 && !error && <EmptyState icon="images-outline" object={HIGGSFIELD_EMPTY.pendingPhotos} title={t('pending.emptyTitle')} text={t('pending.empty')} />}
      {photos?.map((photo) => {
        const age = daysBetween(photo.date, todayKey());
        const when = age === 0 ? t('common.today') : age === 1 ? t('common.yesterday') : formatDateLong(photo.date, locale);
        return (
          <View
            key={photo.id}
            style={{
              backgroundColor: c.surface,
              borderRadius: radius.xl,
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: c.border,
              padding: spacing.md,
              gap: spacing.md,
            }}
          >
            <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center' }}>
              <Image
                source={{ uri: photo.uri }}
                style={{ width: 104, height: 84, borderRadius: radius.lg, backgroundColor: c.surfaceAlt }}
                resizeMode="cover"
                accessible
                accessibilityLabel={t('pending.photoOf', { meal: t(`meals.${photo.meal}`), date: when })}
              />
              <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
                <Text style={{ color: c.text, fontSize: font.large, fontWeight: '700' }}>{t(`meals.${photo.meal}`)}</Text>
                <Text style={{ color: c.textMuted, fontSize: font.small }}>{when}</Text>
                <StatusPill label={t('pending.status')} icon="time-outline" />
              </View>
              <IconButton icon="trash-outline" color={c.textMuted} label={t('pending.removeA11y', { meal: t(`meals.${photo.meal}`) })} onPress={() => done(photo)} />
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
              <Button
                title={t('pending.log')}
                icon="add"
                small
                onPress={() => router.push({ pathname: '/add', params: { meal: photo.meal, date: photo.date, pending: String(photo.id) } })}
                style={{ flexGrow: 1 }}
              />
              <Button
                title={t('pending.analyze')}
                icon="sparkles-outline"
                variant="secondary"
                small
                onPress={() => router.push({ pathname: '/photo', params: { meal: photo.meal, date: photo.date, pending: String(photo.id) } })}
                style={{ flexGrow: 1 }}
              />
            </View>
          </View>
        );
      })}
      <InfoNote icon="sparkles-outline" image={TANDA3_OBJECTS.inv48.row} title={t('pending.aiNoteTitle')} text={t('pending.aiNote')} />
      {/* «Ver privacidad» (board 3): where the photos are kept, folded under one row. */}
      <View style={{ gap: spacing.sm }}>
        <Pressable
          onPress={() => setPrivacyOpen((v) => !v)}
          accessibilityRole="button"
          accessibilityState={{ expanded: privacyOpen }}
          style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 48, opacity: pressed ? 0.6 : 1 })}
        >
          <Ionicons name="lock-closed-outline" size={22} color={c.text} accessibilityElementsHidden importantForAccessibility="no" />
          <Text style={{ flex: 1, color: c.text, fontSize: font.body, fontWeight: '600' }}>{t('pending.seePrivacy')}</Text>
          <Ionicons name={privacyOpen ? 'chevron-up' : 'chevron-forward'} size={20} color={c.textMuted} accessibilityElementsHidden importantForAccessibility="no" />
        </Pressable>
        {privacyOpen && <Small>{t('pending.privacy')}</Small>}
      </View>
    </Screen>
  );
}
