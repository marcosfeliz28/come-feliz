import { Ionicons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import { memo, useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, Image, Platform, Pressable, TextInput, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SupplementCategoryIcon } from '../components/SupplementCategoryIcon';
import { SUPPLEMENT_CATEGORY_PHOTOS } from '../components/supplementImages';
import {
  BodyText,
  Meta,
  SuppButton,
  SuppH2,
  SuppHeader,
  SuppHeading,
  SuppNotice,
  sz,
  useControlColor,
  useLargeText,
  useSuppMetrics,
} from '../components/supplementsEditorial';
import { DisplayText } from '../components/editorial';
import { Text } from '../components/typography';
import { currentLocale } from '../i18n';
import { allSupplements } from '../lib/supplementCatalog';
import { webPressed } from '../lib/webA11y';
import { categoryCounts, partitionByRisk, searchSupplements, SUPPLEMENT_CATEGORIES, supplementName, type Supplement, type SupplementCategory } from '../lib/supplements';
import { CONTENT_MAX_WIDTH, FONT_FAMILY, useColors, useIsLight } from '../theme';

type RowProps = { id: string; title: string; meta: string; a11y: string; first: boolean };

/** One row of the ingredient index: name, «category · evidence» and an arrow, between hairlines. */
const IndexRow = memo(function IndexRow({ id, title, meta, a11y, first }: RowProps) {
  const c = useColors();
  const onPress = useCallback(() => router.push({ pathname: '/supplement', params: { id } }), [id]);
  return (
    <Pressable
      onPress={onPress}
      testID="supplement-row"
      accessibilityRole="button"
      accessibilityLabel={a11y}
      style={({ pressed }) => ({
        minHeight: 77,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 13,
        paddingVertical: 15,
        borderTopWidth: first ? 0 : 1,
        borderTopColor: c.edBorder,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <View style={{ flex: 1, minWidth: 0 }}>
        <DisplayText style={{ color: c.text, fontSize: sz(21), lineHeight: Math.round(sz(21) * 1.2), fontWeight: '600', letterSpacing: -sz(21) * 0.025 }}>{title}</DisplayText>
        <Meta style={{ marginTop: 4 }}>{meta}</Meta>
      </View>
      <Ionicons name="arrow-forward" size={22} color={c.edPeach} accessibilityElementsHidden importantForAccessibility="no" />
    </Pressable>
  );
});

type TileProps = { category: SupplementCategory; name: string; count: number; a11y: string; selected: boolean; size: number; large: boolean; onPress: (c: SupplementCategory) => void };

/**
 * One category tile: its picture, category and count. A press filters the index. The picture is the category's package reference
 * photo (rights recorded in assets/supplements/category/sources.json), or the category icon when there is none.
 */
const CategoryTile = memo(function CategoryTile({ category, name, count, a11y, selected, size, large, onPress }: TileProps) {
  const { t } = useTranslation();
  const c = useColors();
  const isLight = useIsLight();
  const photo = SUPPLEMENT_CATEGORY_PHOTOS[category];
  return (
    <Pressable
      onPress={() => onPress(category)}
      accessibilityRole="button"
      accessibilityLabel={photo ? `${a11y}. ${t('supplements.ed.packageReference')}` : a11y}
      accessibilityState={{ selected }}
      {...webPressed(selected)}
      style={({ pressed }) => ({ width: size, opacity: pressed ? 0.8 : 1 })}
    >
      {/* The design's thumbnail: 13 radius, hairline border and the soft drop shadow (0 1 0 line, 0 3 6 shadow). */}
      <View style={{ width: size, height: size, borderRadius: 13, boxShadow: `0 1px 0 ${c.edBorder}, 0 3px 6px ${isLight ? '#183E3320' : '#00000055'}` }}>
        {photo ? (
          <Image resizeMethod="resize"
            accessible={false}
            source={large ? photo.large : photo.small}
            style={{ width: size, height: size, borderRadius: 13, borderWidth: 1, borderColor: c.edBorder, backgroundColor: c.edChart }}
          />
        ) : (
          <View testID="supplement-category-icon" style={{ width: size, height: size, borderRadius: 13, borderWidth: 1, borderColor: c.edBorder, backgroundColor: c.edChart, alignItems: 'center', justifyContent: 'center' }}>
            <SupplementCategoryIcon category={category} size={Math.round(Math.min(size * 0.5, 160))} />
          </View>
        )}
        {selected ? <View pointerEvents="none" style={{ position: 'absolute', top: -6, left: -6, right: -6, bottom: -6, borderRadius: 16, borderWidth: 3, borderColor: c.edPeach }} /> : null}
      </View>
      <View style={{ alignItems: 'center', gap: 2, paddingTop: 10, minHeight: 78 }}>
        <Text style={{ width: '100%', color: selected ? c.edPeach : c.text, fontSize: sz(16), lineHeight: Math.round(sz(16) * 1.4), fontWeight: '600', textAlign: 'center' }}>{name}</Text>
        {photo ? <Meta style={{ fontSize: sz(14), lineHeight: Math.round(sz(14) * 1.35), textAlign: 'center' }}>{t('supplements.ed.packageReference')}</Meta> : null}
        <Text style={{ color: c.edMuted, fontSize: sz(16), lineHeight: Math.round(sz(16) * 1.4), fontWeight: '500', fontVariant: ['tabular-nums'], textAlign: 'center' }}>{count}</Text>
      </View>
    </Pressable>
  );
});

/**
 * «Suplementos»: the catalog, built to the approved designs 37, 38 and 52. Search (no accents or case), the nine categories as
 * photographed tiles, and the index of ingredients, each row saying its category and evidence level in words. The medical
 * line stays on top. The ~500 rows are virtualized (FlatList); everything above them is the list header.
 */
export default function SupplementsScreen() {
  const { t } = useTranslation();
  const locale = currentLocale();
  const c = useColors();
  const control = useControlColor();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { pad, narrow } = useSuppMetrics();
  const large = useLargeText();
  const all = allSupplements();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<SupplementCategory | null>(null);
  const [focused, setFocused] = useState(false);
  // Risk-flagged entries (point 30) leave the ordinary index and its counts; they are listed apart at the end, under «Evita».
  const { normal: list, avoid } = useMemo(() => partitionByRisk(searchSupplements(all, query, category, locale)), [all, query, category, locale]);
  const counts = useMemo(() => categoryCounts(all), [all]);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const toggle = useCallback((k: SupplementCategory) => setCategory((cur) => (cur === k ? null : k)), []);
  const clear = () => {
    setQuery('');
    setCategory(null);
  };

  const column = Math.min(width, CONTENT_MAX_WIDTH) - pad * 2;
  const gapX = narrow ? 12 : 14;
  const gapY = narrow ? 18 : 20;
  const tile = large ? column : Math.floor((column - gapX) / 2);

  const keyExtractor = useCallback((s: Supplement) => s.id, []);
  const renderItem = useCallback(
    ({ item: s, index }: { item: Supplement; index: number }) => (
      <IndexRow
        id={s.id}
        title={supplementName(s, locale)}
        meta={`${t(`supplements.category.${s.category}`)} · ${t(`supplements.evidence.${s.evidence}`)}`}
        a11y={t('supplements.ed.openEntry', { name: supplementName(s, locale) })}
        first={index === 0}
      />
    ),
    [locale, t],
  );

  const header = (
    <View style={{ gap: 24 }}>
      <View>
        <SuppHeading title={t('supplements.title')} lede={<Meta>{t('supplements.ed.catalogLede')}</Meta>} />
        {/* Always visible (point 33): who Marcos is; the full notice unfolds below it. */}
        <Meta style={{ marginBottom: 8 }}>{t('supplements.coachLine')}</Meta>
        <SuppNotice label={t('supplements.ed.generalInfo')} flush />
        {/* 24 above the search, the same space as between the other blocks of the screen. */}
        <View style={{ gap: 7, marginTop: 24 }}>
          <Text style={{ color: c.text, fontSize: sz(16), lineHeight: sz(23), fontWeight: '600' }}>{t('supplements.ed.searchLabel')}</Text>
          <TextInput
            value={query}
            onChangeText={setQuery}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={t('supplements.ed.searchPlaceholder')}
            placeholderTextColor={c.edMuted}
            accessibilityLabel={t('supplements.ed.searchLabel')}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            style={[
              {
                minHeight: 54,
                borderWidth: focused ? 2 : 1,
                borderColor: focused ? c.edPeach : control,
                borderRadius: 11,
                backgroundColor: c.edCard,
                paddingVertical: 13,
                paddingHorizontal: focused ? 13 : 14,
                color: c.text,
                fontSize: sz(16),
                fontFamily: FONT_FAMILY,
              },
              Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null,
            ]}
          />
        </View>
      </View>

      <View style={{ gap: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <SuppH2 style={{ flex: 1, minWidth: 0 }}>{t('supplements.ed.exploreCategories')}</SuppH2>
          <Pressable
            onPress={() => setCategory(null)}
            accessibilityRole="button"
            accessibilityLabel={t('supplements.ed.all')}
            accessibilityState={{ selected: category === null }}
            {...webPressed(category === null)}
            style={({ pressed }) => ({ minHeight: 54, minWidth: 48, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
          >
            <Text style={{ color: c.text, fontSize: sz(17), lineHeight: sz(23), fontWeight: '600', textDecorationLine: 'underline' }}>{t('supplements.ed.all')}</Text>
          </Pressable>
        </View>
        {Object.keys(SUPPLEMENT_CATEGORY_PHOTOS).length > 0 ? <Meta>{t('supplements.ed.photoNote')}</Meta> : null}
        <View accessibilityLabel={t('supplements.ed.categoryGroupA11y')} style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: gapX, rowGap: gapY, marginTop: 20, marginBottom: 26 }}>
          {SUPPLEMENT_CATEGORIES.map((k) => (
            <CategoryTile
              key={k}
              category={k}
              name={t(`supplements.category.${k}`)}
              count={counts[k] ?? 0}
              a11y={t('supplements.ed.categoryA11y', { name: t(`supplements.category.${k}`), count: counts[k] ?? 0 })}
              selected={category === k}
              size={tile}
              large={large}
              onPress={toggle}
            />
          ))}
        </View>
      </View>

      <View style={{ gap: 16, marginBottom: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <SuppH2 style={{ flex: 1, minWidth: 0 }}>{t('supplements.ed.index')}</SuppH2>
          {/* The result count is announced from a View region (point 38): Android reads a live View reliably, not a bare Text. */}
          <View testID="supplements-count" accessible accessibilityLiveRegion="polite" accessibilityLabel={t('supplements.count', { count: list.length })}>
            <Text style={{ color: c.edMuted, fontSize: sz(16), lineHeight: sz(23), fontVariant: ['tabular-nums'] }}>{list.length}</Text>
          </View>
        </View>
        <Meta>{t('supplements.ed.indexNote')}</Meta>
      </View>
    </View>
  );

  // «Evita» (point 30): banned or high-risk entries that match the search and the filter, after the ordinary index.
  const footer =
    avoid.length > 0 ? (
      <View testID="supplements-avoid" style={{ gap: 12, marginTop: 32, paddingTop: 20, borderTopWidth: 2, borderTopColor: c.edPeach }}>
        <SuppH2>{t('supplements.avoidTitle')}</SuppH2>
        <Meta>{t('supplements.avoidNote')}</Meta>
        <View>
          {avoid.map((s, i) => (
            <IndexRow
              key={s.id}
              id={s.id}
              title={supplementName(s, locale)}
              meta={`${t(`supplements.category.${s.category}`)} · ${t(s.risk === 'prohibido-dopaje' ? 'supplements.risk.banned.label' : 'supplements.risk.high.label')}`}
              a11y={t('supplements.ed.openEntry', { name: supplementName(s, locale) })}
              first={i === 0}
            />
          ))}
        </View>
      </View>
    ) : null;

  const empty = avoid.length > 0 ? null : (
    <View style={{ gap: 12, paddingTop: 8 }}>
      <Ionicons name="search-outline" size={28} color={c.edMuted} accessibilityElementsHidden importantForAccessibility="no" />
      <SuppH2 style={{ fontSize: sz(21), lineHeight: Math.round(sz(21) * 1.2) }}>{t('supplements.ed.noMatchTitle')}</SuppH2>
      <BodyText>{t('supplements.ed.noMatchText')}</BodyText>
      <SuppButton title={t('supplements.ed.clear')} onPress={clear} />
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.edBackground }}>
      <Stack.Screen options={{ headerShown: false }} />
      <SuppHeader onBack={goBack} backSide="right" />
      <FlatList
        testID="supplements-list"
        style={{ flex: 1 }}
        contentContainerStyle={{ width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center', paddingHorizontal: pad, paddingTop: narrow ? 18 : 20, paddingBottom: 32 + insets.bottom }}
        keyboardShouldPersistTaps="handled"
        data={list}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        ListFooterComponent={footer}
        initialNumToRender={12}
        maxToRenderPerBatch={12}
        windowSize={7}
        removeClippedSubviews={Platform.OS === 'android'}
      />
    </View>
  );
}
