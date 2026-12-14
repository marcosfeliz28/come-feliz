import '../lib/qaTimingStart';
import { Ionicons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, FlatList, Platform, Pressable, TextInput, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import '../lib/qaTimingMarks/core';

import { currentLocale } from '../i18n';
import '../lib/qaTimingMarks/i18n';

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
  useControlColor,
  useLargeText,
  useSuppMetrics,
} from '../components/supplementsEditorial';
import { DisplayText } from '../components/editorial';
import { SubHeading } from '../components/ui';
import { Text } from '../components/typography';
import { ScreenImage } from '../components/ScreenImage';
import '../lib/qaTimingMarks/ui';

import { FEATURED_SUPPLEMENT_IDS } from '../data/supplementsFeatured';
import { allSupplements, isCatalogLoaded, preloadCatalog, supplementBatches, supplementById } from '../lib/supplementCatalog';
import { webPressed } from '../lib/webA11y';
import { categoryCounts, filterByEvidence, partitionByRisk, resolveFeatured, searchSupplements, SHOWN_EVIDENCE, shownEvidence, sortByEvidence, splitByShownEvidence, SUPPLEMENT_CATEGORIES, supplementName, type Supplement, type SupplementCategory, type SupplementEvidence } from '../lib/supplements';
import { CONTENT_MAX_WIDTH, type, useColors, useIsLight } from '../theme';
import '../lib/qaTimingMarks/data';

/**
 * QA builds only (EXPO_PUBLIC_QA_TIMINGS=1): the opening-time meter of L1-15 (src/lib/qaTiming.ts). The condition is folded by
 * the build, so a store bundle has neither the meter nor its text (verify:store checks).
 */
const QT: typeof import('../lib/qaTiming') | null =
  process.env.EXPO_PUBLIC_QA_TIMINGS === '1'
    ? // eslint-disable-next-line @typescript-eslint/no-require-imports -- conditional so store bundles leave it out
      (require('../lib/qaTiming') as typeof import('../lib/qaTiming'))
    : null;
const QaTimingLine: typeof import('../components/QaTimingLine').QaTimingLine | null =
  process.env.EXPO_PUBLIC_QA_TIMINGS === '1'
    ? // eslint-disable-next-line @typescript-eslint/no-require-imports -- conditional so store bundles leave it out
      (require('../components/QaTimingLine') as typeof import('../components/QaTimingLine')).QaTimingLine
    : null;
/** Times `fn` as step `name` in a QA build; a plain call everywhere else. */
function timed<T>(name: string, fn: () => T): T {
  return QT ? QT.span(name, fn) : fn();
}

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
        {/* A row of the list: the subtitle size (16/22) in the display serif of DisplayText. */}
        <DisplayText style={{ color: c.text, fontSize: type.subtitle.fontSize, lineHeight: type.subtitle.lineHeight }}>{title}</DisplayText>
        <Meta style={{ marginTop: 4 }}>{meta}</Meta>
      </View>
      <Ionicons name="arrow-forward" size={22} color={c.edPeach} accessibilityElementsHidden importantForAccessibility="no" />
    </Pressable>
  );
});

/** One entry of «Lo más usado al entrenar»: name and its evidence level as a badge (point 39), only for a level the screens name. */
const FeaturedRow = memo(function FeaturedRow({ id, title, evidence, a11y, first }: { id: string; title: string; evidence: string | null; a11y: string; first: boolean }) {
  const c = useColors();
  const onPress = useCallback(() => router.push({ pathname: '/supplement', params: { id } }), [id]);
  return (
    <Pressable
      onPress={onPress}
      testID="supplement-featured-row"
      accessibilityRole="button"
      accessibilityLabel={a11y}
      style={({ pressed }) => ({ minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderTopWidth: first ? 0 : 1, borderTopColor: c.edBorder, opacity: pressed ? 0.7 : 1 })}
    >
      <View style={{ flex: 1, minWidth: 0, gap: 6 }}>
        <DisplayText style={{ color: c.text, fontSize: type.subtitle.fontSize, lineHeight: type.subtitle.lineHeight, fontWeight: '600' }}>{title}</DisplayText>
        {evidence ? (
          <View testID="supplement-evidence-badge" style={{ alignSelf: 'flex-start', borderWidth: 1, borderColor: c.edPeach, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 }}>
            <Text style={{ color: c.edPeach, ...type.label }}>{evidence}</Text>
          </View>
        ) : null}
      </View>
      <Ionicons name="arrow-forward" size={22} color={c.edPeach} accessibilityElementsHidden importantForAccessibility="no" />
    </Pressable>
  );
});

/** «Otras fichas» (DM-07 A): a neutral heading between the named-evidence entries and the rest, with no judgement. */
function OtherEntriesSeparator() {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <View testID="supplements-other-separator" style={{ marginTop: 24, paddingTop: 16, paddingBottom: 4, borderTopWidth: 2, borderTopColor: c.edBorder }}>
      <Text accessibilityRole="header" style={{ color: c.text, ...type.subtitle }}>{t('supplements.ed.otherEntries')}</Text>
    </View>
  );
}

/** A selectable chip (evidence filter, sort): 48 dp tall at least. */
function Chip({ label, selected, onPress, testID }: { label: string; selected: boolean; onPress: () => void; testID?: string }) {
  const c = useColors();
  const control = useControlColor();
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      {...webPressed(selected)}
      style={({ pressed }) => ({ minHeight: 48, paddingHorizontal: 14, justifyContent: 'center', borderRadius: 24, borderWidth: selected ? 2 : 1, borderColor: selected ? c.edPeach : control, backgroundColor: c.edCard, opacity: pressed ? 0.8 : 1 })}
    >
      <Text style={{ color: selected ? c.edPeach : c.text, ...type.button }}>{label}</Text>
    </Pressable>
  );
}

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
          <ScreenImage resizeMethod="resize"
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
        <Text style={{ width: '100%', color: selected ? c.edPeach : c.text, ...type.bodyStrong, textAlign: 'center' }}>{name}</Text>
        {photo ? <Meta style={{ ...type.bodySmall, textAlign: 'center' }}>{t('supplements.ed.packageReference')}</Meta> : null}
        <Text style={{ color: c.edMuted, ...type.body, fontWeight: '500', fontVariant: ['tabular-nums'], textAlign: 'center' }}>{count}</Text>
      </View>
    </Pressable>
  );
});

/**
 * «Suplementos»: the catalog, built to the approved designs 37, 38 and 52. Search (no accents or case), the nine categories as
 * photographed tiles, and the index of ingredients, each row saying its category and evidence level in words. The medical
 * line stays on top. The ~500 rows are virtualized (FlatList); everything above them is the list header.
 */
function SupplementsContent() {
  const { t } = useTranslation();
  const locale = currentLocale();
  const c = useColors();
  const control = useControlColor();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { pad, narrow } = useSuppMetrics();
  const large = useLargeText();
  QT?.mark('lr');
  const all = allSupplements();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<SupplementCategory | null>(null);
  const [focused, setFocused] = useState(false);
  const [evidence, setEvidence] = useState<SupplementEvidence | null>(null);
  const [byEvidence, setByEvidence] = useState(false);
  // Risk-flagged entries (point 30) leave the ordinary index and its counts; they are listed apart at the end, under «Evita».
  // The evidence filter and sort (point 39) apply before that split, so the count and the «Evita» list follow them.
  // DM-07 A (owner, 8 Dec 2026): while browsing (no search text), «fuerte» and «moderada» entries come first and the rest
  // follow under «Otras fichas». A search keeps its own order (best match first) and still finds every entry.
  const { list, avoid, otherStart } = useMemo(() => {
    return timed('list', () => {
      const found = filterByEvidence(searchSupplements(all, query, category, locale), evidence);
      const { normal, avoid: risky } = partitionByRisk(byEvidence ? sortByEvidence(found) : found);
      if (query.trim() !== '') return { list: normal, avoid: risky, otherStart: -1 };
      const { shown, other } = splitByShownEvidence(normal);
      return { list: [...shown, ...other], avoid: risky, otherStart: shown.length > 0 && other.length > 0 ? shown.length : -1 };
    });
  }, [all, query, category, locale, evidence, byEvidence]);
  const featured = useMemo(() => timed('feat', () => resolveFeatured(FEATURED_SUPPLEMENT_IDS, supplementById)), []);
  const browsing = query.trim() === '' && category === null && evidence === null;
  const counts = useMemo(() => timed('cnt', () => categoryCounts(all)), [all]);

  // QA meter: «lp» when the full list has been committed and a frame has passed; «idx» measures keys + sort of the other
  // language on a cold cache afterwards (a proxy that does not move the real cost of the list above); «cmp» the sort alone.
  useEffect(() => {
    if (!QT) return;
    const qt = QT;
    const raf = requestAnimationFrame(() => qt.mark('lp'));
    const other = locale === 'es' ? 'en' : 'es';
    const id = setTimeout(() => {
      qt.span('idx', () => searchSupplements(all, '', null, other));
      // The «cmp» probe (512 names through localeCompare(locale) alone) found the cause on a ZTE: 8.3-8.5 s per sort on Hermes/Android.
      // The real list no longer uses localeCompare (compareKeys in lib/supplements.ts), so the probe is gone: it froze QA builds for 8 s.
    }, 50);
    return () => { cancelAnimationFrame(raf); clearTimeout(id); };
  }, [all, locale]);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const toggle = useCallback((k: SupplementCategory) => setCategory((cur) => (cur === k ? null : k)), []);
  const clear = () => {
    setQuery('');
    setCategory(null);
    setEvidence(null);
    setByEvidence(false);
  };

  const column = Math.min(width, CONTENT_MAX_WIDTH) - pad * 2;
  const gapX = narrow ? 12 : 14;
  const gapY = narrow ? 18 : 20;
  const tile = large ? column : Math.floor((column - gapX) / 2);

  const keyExtractor = useCallback((s: Supplement) => s.id, []);
  // Owner's decision (7 Dec 2026): only «Evidencia fuerte» and «Evidencia moderada» are named; the other levels get no label.
  const evidenceLabel = useCallback((level: SupplementEvidence): string | null => {
    const shown = shownEvidence(level);
    return shown ? t(`supplements.evidence.${shown}`) : null;
  }, [t]);
  const renderItem = useCallback(
    ({ item: s, index }: { item: Supplement; index: number }) => {
      const row = (
        <IndexRow
          id={s.id}
          title={supplementName(s, locale)}
          meta={evidenceLabel(s.evidence) ? `${t(`supplements.category.${s.category}`)} · ${evidenceLabel(s.evidence)}` : t(`supplements.category.${s.category}`)}
          a11y={t('supplements.ed.openEntry', { name: supplementName(s, locale) })}
          first={index === 0 || index === otherStart}
        />
      );
      if (index !== otherStart) return row;
      return (
        <View>
          <OtherEntriesSeparator />
          {row}
        </View>
      );
    },
    [locale, t, evidenceLabel, otherStart],
  );

  const header = (
    <View style={{ gap: 24 }}>
      <View>
        <SuppHeading title={t('supplements.title')} lede={<Meta>{t('supplements.ed.catalogLede')}</Meta>} />
        {/* Always visible (point 33): who Marcos is; the full notice unfolds below it. */}
        <Meta style={{ marginBottom: 8 }}>{t('supplements.coachLine')}</Meta>
        <SuppNotice label={t('supplements.ed.generalInfo')} flush />
        {/* Point 44: the person's own list, kept only on this phone. */}
        <View style={{ marginTop: 16 }}>
          <SuppButton title={t('supplements.mine.open')} onPress={() => router.push('/my-supplements')} />
        </View>
        {/* 24 above the search, the same space as between the other blocks of the screen. */}
        <View style={{ gap: 7, marginTop: 24 }}>
          <Text style={{ color: c.text, ...type.bodyStrong }}>{t('supplements.ed.searchLabel')}</Text>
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
                fontSize: type.body.fontSize,
                fontFamily: type.body.fontFamily,
              },
              Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null,
            ]}
          />
        </View>
      </View>

      {browsing && featured.length > 0 ? (
        <View testID="supplements-featured" style={{ gap: 8 }}>
          <SuppH2>{t('supplements.ed.featuredTitle')}</SuppH2>
          <Meta>{t('supplements.ed.featuredNote')}</Meta>
          <View>
            {featured.map((s, i) => (
              <FeaturedRow
                key={s.id}
                id={s.id}
                title={supplementName(s, locale)}
                evidence={evidenceLabel(s.evidence)}
                a11y={[t('supplements.ed.openEntry', { name: supplementName(s, locale) }), evidenceLabel(s.evidence)].filter(Boolean).join(', ')}
                first={i === 0}
              />
            ))}
          </View>
        </View>
      ) : null}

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
            <Text style={{ color: c.text, ...type.subtitle, textDecorationLine: 'underline' }}>{t('supplements.ed.all')}</Text>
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
            <Text style={{ color: c.edMuted, ...type.body, fontVariant: ['tabular-nums'] }}>{list.length}</Text>
          </View>
        </View>
        <Meta>{t('supplements.ed.indexNote')}</Meta>
        <View testID="supplements-evidence-filter" accessibilityLabel={t('supplements.ed.evidenceFilterLabel')} style={{ gap: 8 }}>
          <SubHeading>{t('supplements.ed.evidenceFilterLabel')}</SubHeading>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Chip testID="evidence-chip-all" label={t('supplements.ed.evidenceAll')} selected={evidence === null} onPress={() => setEvidence(null)} />
            {SHOWN_EVIDENCE.map((level) => (
              <Chip key={level} testID={`evidence-chip-${level}`} label={t(`supplements.evidence.${level}`)} selected={evidence === level} onPress={() => setEvidence((cur) => (cur === level ? null : level))} />
            ))}
          </View>
          <SubHeading style={{ marginTop: 4 }}>{t('supplements.ed.sortLabel')}</SubHeading>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Chip testID="sort-name" label={t('supplements.ed.sortByName')} selected={!byEvidence} onPress={() => setByEvidence(false)} />
            <Chip testID="sort-evidence" label={t('supplements.ed.sortByEvidence')} selected={byEvidence} onPress={() => setByEvidence(true)} />
          </View>
        </View>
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
      <SuppH2>{t('supplements.ed.noMatchTitle')}</SuppH2>
      <BodyText>{t('supplements.ed.noMatchText')}</BodyText>
      <SuppButton title={t('supplements.ed.clear')} onPress={clear} />
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.edBackground }}>
      <Stack.Screen options={{ headerShown: false }} />
      <SuppHeader onBack={goBack} />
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
      {QaTimingLine ? <QaTimingLine bottom={insets.bottom} /> : null}
    </View>
  );
}

/**
 * QA 62 (L1-15): the first read of the catalog (13 JSON batches) blocked the JS thread ~12 s on a low-memory phone with
 * nothing on screen. The screen now paints a light shell with a spinner first and reads the catalog right after that paint,
 * so a tap always shows progress at once (and no row exists to receive a stray second tap while the thread is busy).
 */
export default function SupplementsScreen() {
  const { t } = useTranslation();
  const c = useColors();
  QT?.markNav();
  const [ready, setReady] = useState(isCatalogLoaded);
  useEffect(() => {
    QT?.mark('spin');
    if (ready) return;
    const id = setTimeout(() => {
      if (QT) {
        const qt = QT;
        qt.span('cat', () => {
          qt.span('req', supplementBatches);
          qt.span('read', preloadCatalog);
        });
        qt.mark('cat');
      } else {
        preloadCatalog();
      }
      setReady(true);
    }, 60);
    return () => clearTimeout(id);
  }, [ready]);
  if (ready) return <SupplementsContent />;
  return (
    <View testID="supplements-loading" style={{ flex: 1, backgroundColor: c.edBackground, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
      <Stack.Screen options={{ headerShown: false }} />
      <ActivityIndicator size="large" color={c.edPeach} accessibilityLabel={t('supplements.loading')} />
      <Text style={{ color: c.edMuted, ...type.body }}>{t('supplements.loading')}</Text>
      {QaTimingLine ? <QaTimingLine /> : null}
    </View>
  );
}
