import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, Pressable, View, type ImageSourcePropType } from 'react-native';

import { DisplayText, ED, EdBrand, EdButton, EdScreen, EdTitle } from '../../components/editorial';
import { FOOD_PHOTOS } from '../../components/foodPhotos';
import { Text, TextInput } from '../../components/typography';
import { getEntriesForDate } from '../../db/repo';
import { currentLocale } from '../../i18n';
import { todayKey } from '../../lib/dates';
import { formatDayMonthLong } from '../../lib/format';
import { suggestedMeal } from '../../lib/meals';
import { MEAL_TYPES, type LogEntry, type MealType } from '../../lib/types';
import { useApp } from '../../store/app';
import { font, useColors } from '../../theme';

const MEAL_ICON: Record<MealType, keyof typeof MaterialCommunityIcons.glyphMap> = {
  breakfast: 'coffee-outline',
  lunch: 'silverware-fork-knife',
  dinner: 'room-service-outline',
  snack: 'food-apple-outline',
};

/**
 * «Registrar comida» (the central tab), built to ChatGPT's approved dark design of 26 Nov 2026: search, scan and dictate,
 * the day's meals as they really are, and «Añadir alimento». The search field opens the food search (src/app/add.tsx)
 * with what was typed; every meal row opens that meal, or the food search for it when it is empty. The photo is the
 * app's own plate photo (an illustration of a dish, not of what was logged).
 */
export default function LogScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const dataVersion = useApp((s) => s.dataVersion);
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [query, setQuery] = useState('');
  const date = todayKey();
  const meal = suggestedMeal();

  const reload = useCallback(() => {
    getEntriesForDate(todayKey()).then(setEntries, () => setEntries([]));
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
    router.push({ pathname: '/add', params: q.length >= 2 ? { meal, date, q } : { meal, date } });
    setQuery('');
  };
  const photo = FOOD_PHOTOS.plate.large as ImageSourcePropType;

  return (
    <EdScreen>
      <EdBrand leafFirst />
      <EdTitle title={t('editorial.logTitle')} size={34} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: ED.inset }}>
        <Ionicons name="calendar-outline" size={26} color={c.edMint} />
        <Text style={{ color: c.text, fontSize: font.large }}>{`${t('common.today')}, ${formatDayMonthLong(date, locale)}`}</Text>
      </View>

      <View style={{ paddingHorizontal: ED.margin, gap: ED.gap, paddingTop: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 56, paddingHorizontal: 14, borderRadius: 12, backgroundColor: c.edCream }}>
          <Ionicons name="search" size={24} color={c.edOnCream} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={search}
            returnKeyType="search"
            placeholder={t('editorial.searchPlaceholder')}
            placeholderTextColor={c.edOnCreamMuted}
            accessibilityLabel={t('editorial.searchLabel')}
            style={{ flex: 1, minHeight: 52, color: c.edOnCream, fontSize: font.large, outlineWidth: 0 } as object}
          />
          {query.trim().length >= 2 && (
            <Pressable onPress={search} accessibilityRole="button" accessibilityLabel={t('editorial.searchGo')} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center', marginRight: -8 }}>
              <Ionicons name="arrow-forward-circle" size={30} color={c.edOnCream} />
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

      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ height: 230, marginTop: 4, backgroundColor: c.inverse }}>
        <Image source={photo} accessible={false} resizeMode="cover" style={{ width: '100%', height: '100%' }} />
      </View>

      <DisplayText accessibilityRole="header" style={{ color: c.text, fontSize: 32, paddingHorizontal: ED.inset, paddingTop: 8 }}>
        {t('editorial.mealsToday')}
      </DisplayText>
      <View style={{ paddingHorizontal: ED.margin, gap: 10 }}>
        {MEAL_TYPES.map((m) => {
          const items = entries.filter((e) => e.meal === m);
          const summary = items.length > 0 ? items.map((e) => e.name).join(', ') : t('editorial.mealNone');
          const name = t(`meals.${m}`);
          return (
            <Pressable
              key={m}
              onPress={() => (items.length > 0 ? router.push({ pathname: '/meal', params: { meal: m, date } }) : router.push({ pathname: '/add', params: { meal: m, date } }))}
              accessibilityRole="button"
              accessibilityLabel={t('editorial.mealRowA11y', { meal: name, text: summary })}
              style={({ pressed }) => ({
                minHeight: 76,
                flexDirection: 'row',
                alignItems: 'center',
                borderRadius: 12,
                borderWidth: 1,
                borderColor: c.edBorder,
                backgroundColor: c.edCard,
                paddingRight: 12,
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <View style={{ width: 64, alignItems: 'center', justifyContent: 'center', alignSelf: 'stretch', borderRightWidth: 1, borderRightColor: c.edBorder, marginVertical: 14 }}>
                <MaterialCommunityIcons name={MEAL_ICON[m]} size={32} color={c.edMint} />
              </View>
              <View style={{ flex: 1, paddingVertical: 12, paddingLeft: 14, gap: 2 }}>
                <Text style={{ color: c.text, fontSize: font.large, fontWeight: '700' }}>{name}</Text>
                <Text numberOfLines={2} style={{ color: c.text, fontSize: font.body }}>
                  {summary}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={24} color={c.text} />
            </Pressable>
          );
        })}
        <EdButton title={t('editorial.addFood')} icon="add" height={60} onPress={() => router.push({ pathname: '/add', params: { meal, date } })} style={{ marginTop: 6 }} />
      </View>
    </EdScreen>
  );
}
