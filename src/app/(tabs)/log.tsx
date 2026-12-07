import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View, type ImageSourcePropType } from 'react-native';

import { CardTitle, CoverPhoto, ED, EdBrand, EdButton, EdCard, EdScreen, EdSectionTitle, EdTitle } from '../../components/editorial';
import { ED_PHOTOS } from '../../components/editorialPhotos';
import { Text, TextInput } from '../../components/typography';
import { PAQUETE_OBJECTS } from '../../components/paqueteUnico';
import { DecorImage, ErrorNote, useTextScale } from '../../components/ui';
import { getEntriesForDate } from '../../db/repo';
import { currentLocale } from '../../i18n';
import { todayKey } from '../../lib/dates';
import { formatDayMonthLong } from '../../lib/format';
import { loadKeepingData } from '../../lib/loadGuard';
import { suggestedMeal } from '../../lib/meals';
import { MANUAL_ART, MEAL_ART } from '../../lib/mealIcons';
import { relief } from '../../lib/relief';
import { REGISTRAR_ART } from '../../lib/registrarIcons';
import { MEAL_TYPES, type LogEntry } from '../../lib/types';
import { useApp } from '../../store/app';
import { ED_RADIUS, edType, useColors, useIsLight } from '../../theme';
import { ScreenImage } from '../../components/ScreenImage';

/**
 * «Registrar comida» (the central tab), built to ChatGPT's approved dark design of 26 Nov 2026: search, scan and dictate,
 * the day's meals as they really are, and «Añadir alimento». The search field opens the food search (src/app/add.tsx)
 * with what was typed; every meal row opens that meal, or the food search for it when it is empty. The photo is the
 * app's own plate photo (an illustration of a dish, not of what was logged).
 */
export default function LogScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const light = useIsLight();
  // With large text (the phone's or the app's «Muy grande») the picture goes above the words, so «manualmente» keeps the whole width.
  const bigText = useTextScale() >= 1.3;
  const locale = currentLocale();
  const dataVersion = useApp((s) => s.dataVersion);
  const [entries, setEntries] = useState<LogEntry[]>([]);
  /** Reading the diary failed: say so, keep what is on screen and offer to try again. */
  const [loadError, setLoadError] = useState(false);
  const [query, setQuery] = useState('');
  const date = todayKey();
  const meal = suggestedMeal();

  const reload = useCallback(() => {
    void loadKeepingData(() => getEntriesForDate(todayKey()), setEntries, setLoadError);
  }, []);
  const reloadRef = useRef(reload);
  useEffect(() => {
    reloadRef.current = reload;
  }, [reload]);
  useFocusEffect(reload);
  useEffect(() => {
    reloadRef.current();
  }, [dataVersion]);

  const search = () => {
    const q = query.trim();
    // Without a word typed, the search opens with the cursor in it (point 70: one tap less per meal).
    router.push({ pathname: '/add', params: q.length >= 2 ? { meal, date, q } : { meal, date, focus: '1' } });
    setQuery('');
  };
  const photo = (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ height: light ? 220 : 230, marginTop: 4, marginHorizontal: ED.margin, borderRadius: ED.photoRadius, overflow: 'hidden', backgroundColor: c.edTile }}>
      <CoverPhoto source={ED_PHOTOS.plate.large} ratio={ED_PHOTOS.plate.ratio} focusX={0.5} focusY={0.5} />
    </View>
  );
  const mealRows = MEAL_TYPES.map((m) => {
    const items = entries.filter((e) => e.meal === m);
    const summary = items.length > 0 ? items.map((e) => e.name).join(', ') : t('editorial.mealNone');
    const name = t(`meals.${m}`);
    return (
      <Pressable
        key={m}
        onPress={() => (items.length > 0 ? router.push({ pathname: '/meal', params: { meal: m, date } }) : router.push({ pathname: '/add', params: { meal: m, date, focus: '1' } }))}
        accessibilityRole="button"
        accessibilityLabel={t('editorial.mealRowA11y', { meal: name, text: summary })}
        style={({ pressed }) => ({
          minHeight: 76,
          flexDirection: 'row',
          alignItems: 'center',
          borderRadius: ED.cardRadius,
          borderWidth: 1,
          borderColor: c.edBorder,
          backgroundColor: c.edCard,
          paddingRight: 12,
          ...relief('neutral', pressed, light),
        })}
      >
        <View style={{ width: 64, alignItems: 'center', justifyContent: 'center', alignSelf: 'stretch', borderRightWidth: 1, borderRightColor: c.edBorder, marginVertical: 14 }}>
          <ScreenImage resizeMethod="resize" source={MEAL_ART[m]} style={{ width: 52, height: 52 }} resizeMode="contain" accessible={false} accessibilityElementsHidden importantForAccessibility="no" />
        </View>
        <View style={{ flex: 1, paddingVertical: 12, paddingLeft: 14, gap: 2 }}>
          <Text style={[{ color: c.text }, edType('label')]}>{name}</Text>
          <Text numberOfLines={2} style={[{ color: c.text }, edType('body')]}>
            {summary}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={24} color={c.text} accessibilityElementsHidden importantForAccessibility="no" />
      </Pressable>
    );
  });
  const loadErrorNote = loadError ? (
    <View style={{ paddingHorizontal: ED.margin }}>
      <ErrorNote text={t('diary.loadError')} retryLabel={t('common.retry')} onRetry={reload} />
    </View>
  ) : null;
  const open = (pathname: '/scan' | '/voice' | '/custom-food') => router.push({ pathname, params: { meal, date } });

  if (light) {
    // The approved light design: title, search card, three ways to add, the photo, and the day's meals.
    // Each way to add carries its approved 3D object.
    const rows: { art: ImageSourcePropType; title: string; onPress: () => void }[] = [
      { art: REGISTRAR_ART['registrar-escanear'], title: t('editorial.scanRow'), onPress: () => open('/scan') },
      { art: REGISTRAR_ART['registrar-voz'], title: t('editorial.voiceRow'), onPress: () => open('/voice') },
      { art: MANUAL_ART, title: t('editorial.manualRow'), onPress: () => open('/custom-food') },
    ];
    return (
      <EdScreen>
        <EdTitle title={t('editorial.logTitle')} subtitle={t('editorial.logSubtitle')} />
        {loadErrorNote}
        <View style={{ paddingHorizontal: ED.margin, gap: ED.gap }}>
          <EdCard style={{ gap: ED.gap }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <DecorImage source={PAQUETE_OBJECTS.buscar.row} size={40} />
              <CardTitle>{t('editorial.searchTitle')}</CardTitle>
            </View>
            {/* Large text: the button goes under the field, so «Busca un alimento» is not cut at 320. */}
            <View style={{ flexDirection: bigText ? 'column' : 'row', alignItems: 'stretch', minHeight: 56, borderRadius: ED_RADIUS.field, backgroundColor: c.edTile, overflow: 'hidden' }}>
              <TextInput
                value={query}
                onChangeText={setQuery}
                onSubmitEditing={search}
                returnKeyType="search"
                placeholder={t('editorial.searchHint')}
                placeholderTextColor={c.edOnCreamMuted}
                accessibilityLabel={t('editorial.searchLabel')}
                // minWidth 0: on the web an input keeps its default ~20-character width, pushing the button off at 320.
                style={[{ flex: 1, minWidth: 0, minHeight: 56, paddingHorizontal: 14, color: c.text, outlineWidth: 0 }, edType('label')] as object}
              />
              <Pressable onPress={search} accessibilityRole="button" accessibilityLabel={t('editorial.searchGo')} style={{ width: bigText ? undefined : 64, minHeight: bigText ? 56 : undefined, alignItems: 'center', justifyContent: 'center', backgroundColor: c.edPeach }}>
                <Ionicons name="search" size={28} color={c.edOnPeach} accessibilityElementsHidden importantForAccessibility="no" />
              </Pressable>
            </View>
          </EdCard>
          {rows.map((r) => (
            <Pressable
              key={r.title}
              onPress={r.onPress}
              accessibilityRole="button"
              accessibilityLabel={r.title}
              style={({ pressed }) => ({ borderRadius: ED.cardRadius, ...relief('neutral', pressed, light) })}
            >
              <EdCard style={{ flexDirection: bigText ? 'column' : 'row', alignItems: bigText ? 'flex-start' : 'center', gap: bigText ? 8 : 16, minHeight: 72, paddingVertical: 12 }}>
                <ScreenImage resizeMethod="resize" source={r.art} style={{ width: 48, height: 48 }} resizeMode="contain" accessible={false} accessibilityElementsHidden importantForAccessibility="no" />
                <CardTitle style={bigText ? { alignSelf: 'stretch' } : { flex: 1 }}>{r.title}</CardTitle>
                {!bigText && <Ionicons name="chevron-forward" size={24} color={c.text} accessibilityElementsHidden importantForAccessibility="no" />}
              </EdCard>
            </Pressable>
          ))}
        </View>
        {/* Point 88: the same order as the dark design (search and ways to add first, then the approved photo), so the
            decorative picture never pushes the search down. */}
        {photo}
        <EdSectionTitle style={{ paddingHorizontal: ED.inset, paddingTop: ED.group - ED.gap }}>{t('editorial.mealsToday')}</EdSectionTitle>
        <View style={{ paddingHorizontal: ED.margin, gap: ED.gap }}>
          {entries.length === 0 ? (
            <Pressable
              onPress={() => router.push({ pathname: '/add', params: { meal, date, focus: '1' } })}
              accessibilityRole="button"
              accessibilityLabel={`${t('editorial.mealsTodayEmpty')} ${t('editorial.addFood')}`}
              style={({ pressed }) => ({ minHeight: 130, borderRadius: ED.cardRadius, backgroundColor: c.edTile, alignItems: 'center', justifyContent: 'center', gap: 8, padding: ED.pad, opacity: pressed ? 0.8 : 1 })}
            >
              <ScreenImage resizeMethod="resize" source={MEAL_ART[meal]} style={{ width: 72, height: 72 }} resizeMode="contain" accessible={false} accessibilityElementsHidden importantForAccessibility="no" />
              <Text style={[{ color: c.text, textAlign: 'center' }, edType('body')]}>{t('editorial.mealsTodayEmpty')}</Text>
            </Pressable>
          ) : (
            mealRows
          )}
        </View>
      </EdScreen>
    );
  }

  return (
    <EdScreen>
      <EdBrand leafFirst />
      <EdTitle title={t('editorial.logTitle')} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: ED.inset }}>
        <Ionicons name="calendar-outline" size={26} color={c.edMint} accessibilityElementsHidden importantForAccessibility="no" />
        <Text style={[{ color: c.text }, edType('body')]}>{`${t('common.today')}, ${formatDayMonthLong(date, locale)}`}</Text>
      </View>

      {loadErrorNote}
      <View style={{ paddingHorizontal: ED.margin, gap: ED.gap, paddingTop: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 56, paddingHorizontal: 14, borderRadius: ED_RADIUS.field, backgroundColor: c.edCream }}>
          <Ionicons name="search" size={24} color={c.edOnCream} accessibilityElementsHidden importantForAccessibility="no" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={search}
            returnKeyType="search"
            placeholder={t('editorial.searchHint')}
            placeholderTextColor={c.edOnCreamMuted}
            accessibilityLabel={t('editorial.searchLabel')}
            style={[{ flex: 1, minHeight: 52, color: c.edOnCream, outlineWidth: 0 }, edType('label')] as object}
          />
          {query.trim().length >= 2 && (
            <Pressable onPress={search} accessibilityRole="button" accessibilityLabel={t('editorial.searchGo')} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center', marginRight: -8 }}>
              <Ionicons name="arrow-forward-circle" size={30} color={c.edOnCream} accessibilityElementsHidden importantForAccessibility="no" />
            </Pressable>
          )}
        </View>
        <View style={{ flexDirection: 'row', gap: ED.gap }}>
          <EdButton
            title={t('editorial.scan')}
            tone="mint"
            icon="scan-outline"
            height={64}
            style={{ flex: 1 }}
            onPress={() => router.push({ pathname: '/scan', params: { meal, date } })}
          />
          <EdButton
            title={t('editorial.dictate')}
            tone="peach"
            icon="mic-outline"
            height={64}
            style={{ flex: 1 }}
            onPress={() => router.push({ pathname: '/voice', params: { meal, date } })}
          />
        </View>
      </View>

      {photo}

      <EdSectionTitle style={{ paddingHorizontal: ED.inset, paddingTop: ED.group - ED.gap }}>{t('editorial.mealsToday')}</EdSectionTitle>
      <View style={{ paddingHorizontal: ED.margin, gap: ED.gap }}>
        {mealRows}
        <EdButton title={t('editorial.addFood')} icon="add" onPress={() => router.push({ pathname: '/add', params: { meal, date, focus: '1' } })} style={{ marginTop: ED.gap }} />
      </View>
    </EdScreen>
  );
}
