import { router, Stack } from 'expo-router';
import { memo, useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, Platform, StyleSheet, useWindowDimensions, View } from 'react-native';

import { SupplementCategoryIcon } from '../components/SupplementCategoryIcon';
import { SupplementNotice } from '../components/SupplementNotice';
import { Card, Chip, Divider, EmptyState, Field, ListRow, PageHeader, SectionTitle } from '../components/ui';
import { currentLocale } from '../i18n';
import { allSupplements } from '../lib/supplementCatalog';
import { searchSupplements, SUPPLEMENT_CATEGORIES, type Supplement, type SupplementCategory } from '../lib/supplements';
import { CONTENT_MAX_WIDTH, radius, screenPadding, spacing, useColors } from '../theme';

type RowProps = { id: string; title: string; subtitle: string; category: SupplementCategory; first: boolean; last: boolean };

/** One catalog row. It draws its slice of the list «card» (side borders, rounded ends) so the look matches a single Card. */
const SupplementRow = memo(function SupplementRow({ id, title, subtitle, category, first, last }: RowProps) {
  const c = useColors();
  const onPress = useCallback(() => router.push({ pathname: '/supplement', params: { id } }), [id]);
  return (
    <View
      style={{
        backgroundColor: c.surface,
        borderColor: c.border,
        borderLeftWidth: StyleSheet.hairlineWidth,
        borderRightWidth: StyleSheet.hairlineWidth,
        borderTopWidth: first ? StyleSheet.hairlineWidth : 0,
        borderBottomWidth: last ? StyleSheet.hairlineWidth : 0,
        borderTopLeftRadius: first ? radius.xl : 0,
        borderTopRightRadius: first ? radius.xl : 0,
        borderBottomLeftRadius: last ? radius.xl : 0,
        borderBottomRightRadius: last ? radius.xl : 0,
        paddingHorizontal: spacing.lg + 4,
        paddingTop: first ? spacing.xs : 0,
        paddingBottom: last ? spacing.xs : 0,
      }}
    >
      {!first && <Divider />}
      <ListRow title={title} iconNode={<SupplementCategoryIcon category={category} size={32} />} subtitle={subtitle} chevron onPress={onPress} />
    </View>
  );
});

/**
 * «Suplementos»: a neutral, sourced list of popular supplements. Search (no accents or case),
 * category chips, and each row says its evidence level in words. The medical notice stays on top.
 * The ~500 rows are virtualized (FlatList); the notice, search and filters are the list header.
 */
export default function SupplementsScreen() {
  const { t } = useTranslation();
  const locale = currentLocale();
  const c = useColors();
  const { width } = useWindowDimensions();
  const pad = screenPadding(width);
  const all = allSupplements();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<SupplementCategory | null>(null);
  const list = useMemo(() => searchSupplements(all, query, category, locale), [all, query, category, locale]);

  const keyExtractor = useCallback((s: Supplement) => s.id, []);
  const renderItem = useCallback(
    ({ item: s, index }: { item: Supplement; index: number }) => (
      <SupplementRow
        id={s.id}
        title={s.name[locale]}
        category={s.category}
        subtitle={`${t(`supplements.category.${s.category}`)} · ${t(`supplements.evidence.${s.evidence}`)}`}
        first={index === 0}
        last={index === list.length - 1}
      />
    ),
    [locale, t, list.length],
  );

  const header = (
    <View style={{ gap: spacing.xl, marginBottom: spacing.xl }}>
      <Stack.Screen options={{ title: '' }} />
      <PageHeader eyebrow={t('supplements.eyebrow')} title={t('supplements.title')} subtitle={t('supplements.intro')} />

      <SupplementNotice />

      <Field
        icon="search-outline"
        value={query}
        onChangeText={setQuery}
        placeholder={t('supplements.searchPlaceholder')}
        accessibilityLabel={t('supplements.searchLabel')}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
      />

      <Card style={{ borderTopWidth: 4, borderTopColor: c.brand, gap: spacing.md }}>
        <SectionTitle>{t('supplements.count', { count: list.length })}</SectionTitle>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          <Chip label={t('supplements.allCategories')} accessibilityLabel={t('supplements.allCategories')} selected={category === null} icon={category === null ? 'checkmark' : undefined} onPress={() => setCategory(null)} />
          {SUPPLEMENT_CATEGORIES.map((k) => (
            <Chip key={k} label={t(`supplements.category.${k}`)} accessibilityLabel={t(`supplements.category.${k}`)} selected={category === k} icon={category === k ? 'checkmark' : undefined} onPress={() => setCategory(k)} />
          ))}
        </View>
      </Card>
    </View>
  );

  return (
    <FlatList
      testID="supplements-list"
      style={{ flex: 1, backgroundColor: c.background }}
      contentContainerStyle={{ padding: pad, paddingBottom: spacing.xxl * 2, width: '100%', maxWidth: CONTENT_MAX_WIDTH + pad * 2, alignSelf: 'center' }}
      keyboardShouldPersistTaps="handled"
      data={list}
      keyExtractor={keyExtractor}
      renderItem={renderItem}
      ListHeaderComponent={header}
      ListEmptyComponent={<EmptyState icon="search-outline" text={t('supplements.empty')} />}
      initialNumToRender={12}
      maxToRenderPerBatch={12}
      windowSize={7}
      removeClippedSubviews={Platform.OS === 'android'}
    />
  );
}
