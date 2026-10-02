import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Image, StyleSheet, Text, View } from 'react-native';

import { Button, Chip, EmptyState, PageHeader, Screen, SectionTitle, Small } from '../components/ui';
import { currentLocale } from '../i18n';
import { todayKey } from '../lib/dates';
import { formatDateLong } from '../lib/format';
import { isMealType, suggestedMeal } from '../lib/meals';
import { addPendingPhoto, deletePendingPhoto, listPendingPhotos, type PendingPhoto } from '../lib/pendingPhotos';
import { MEAL_TYPES, type MealType } from '../lib/types';
import { useApp } from '../store/app';
import { font, radius, spacing, useColors } from '../theme';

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
  const [meal, setMeal] = useState<MealType>(isMealType(params.meal) ? params.meal : suggestedMeal());
  const [photos, setPhotos] = useState<PendingPhoto[] | null>(null);
  const [busy, setBusy] = useState(false);
  const date = params.date ?? todayKey();

  const reload = useCallback(() => {
    listPendingPhotos()
      .then(setPhotos)
      .catch(() => setPhotos([]));
  }, []);
  useFocusEffect(reload);

  const add = async (source: 'camera' | 'library') => {
    if (busy) return;
    let result: ImagePicker.ImagePickerResult;
    if (source === 'camera') {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(t('pending.cameraDenied'));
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
      await addPendingPhoto({ uri: asset.uri, width: asset.width, height: asset.height }, date, meal);
      reload();
      touchData();
    } catch {
      Alert.alert(t('pending.saveError'));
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
      <PageHeader eyebrow={t('pending.eyebrow')} title={t('pending.title')} subtitle={t('pending.subtitle')} />

      <View style={{ gap: spacing.md }}>
        <SectionTitle>{t('pending.newPhoto')}</SectionTitle>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {MEAL_TYPES.map((m) => (
            <Chip key={m} tone="strong" label={t(`meals.${m}`)} selected={meal === m} onPress={() => setMeal(m)} />
          ))}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          <Button title={t('pending.takePhoto')} icon="camera-outline" onPress={() => add('camera')} loading={busy} style={{ flexGrow: 1 }} />
          <Button title={t('pending.pickPhoto')} icon="images-outline" variant="secondary" onPress={() => add('library')} disabled={busy} style={{ flexGrow: 1 }} />
        </View>
        <Small>{t('pending.privacy')}</Small>
      </View>

      {photos && photos.length > 0 && <SectionTitle>{t('pending.waiting', { count: photos.length })}</SectionTitle>}
      {photos && photos.length === 0 && <EmptyState icon="images-outline" text={t('pending.empty')} />}
      {photos?.map((photo) => (
        <View
          key={photo.id}
          style={{
            backgroundColor: c.surface,
            borderRadius: radius.xl,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: c.border,
            overflow: 'hidden',
          }}
        >
          <Image
            source={{ uri: photo.uri }}
            style={{ width: '100%', aspectRatio: 4 / 3, backgroundColor: c.surfaceAlt }}
            resizeMode="cover"
            accessible
            accessibilityLabel={t('pending.photoOf', { meal: t(`meals.${photo.meal}`), date: formatDateLong(photo.date, locale) })}
          />
          <View style={{ padding: spacing.lg, gap: spacing.md }}>
            <View>
              <Text style={{ color: c.text, fontSize: font.large, fontWeight: '800' }}>{t(`meals.${photo.meal}`)}</Text>
              <Text style={{ color: c.textMuted, fontSize: font.small + 1 }}>{formatDateLong(photo.date, locale)}</Text>
            </View>
            <Button
              title={t('pending.log')}
              icon="add"
              onPress={() => router.push({ pathname: '/add', params: { meal: photo.meal, date: photo.date, photo: photo.uri } })}
            />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
              <Button
                title={t('pending.analyze')}
                icon="sparkles-outline"
                variant="secondary"
                small
                onPress={() => router.push({ pathname: '/photo', params: { meal: photo.meal, date: photo.date, uri: photo.uri } })}
                style={{ flexGrow: 1 }}
              />
              <Button title={t('pending.done')} icon="checkmark" variant="secondary" small onPress={() => done(photo)} style={{ flexGrow: 1 }} />
            </View>
          </View>
        </View>
      ))}
    </Screen>
  );
}
