import { router, Stack } from 'expo-router';
import { Fragment, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { SupplementCategoryIcon } from '../components/SupplementCategoryIcon';
import { SupplementNotice } from '../components/SupplementNotice';
import { Card, Chip, Divider, EmptyState, Field, ListRow, PageHeader, Screen, SectionTitle } from '../components/ui';
import { currentLocale } from '../i18n';
import { allSupplements } from '../lib/supplementCatalog';
import { searchSupplements, SUPPLEMENT_CATEGORIES, type SupplementCategory } from '../lib/supplements';
import { spacing, useColors } from '../theme';

/**
 * «Suplementos»: a neutral, sourced list of popular supplements. Search (no accents or case),
 * category chips, and each row says its evidence level in words. The medical notice stays on top.
 */
export default function SupplementsScreen() {
  const { t } = useTranslation();
  const locale = currentLocale();
  const c = useColors();
  const all = allSupplements();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<SupplementCategory | null>(null);
  const list = useMemo(() => searchSupplements(all, query, category, locale), [all, query, category, locale]);

  return (
    <Screen>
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

      {list.length === 0 ? (
        <EmptyState icon="search-outline" text={t('supplements.empty')} />
      ) : (
        <Card style={{ paddingVertical: spacing.xs }}>
          {list.map((s, i) => (
            <Fragment key={s.id}>
              {i > 0 && <Divider />}
              <ListRow
                title={s.name[locale]}
                iconNode={<SupplementCategoryIcon category={s.category} size={32} />}
                subtitle={`${t(`supplements.category.${s.category}`)} · ${t(`supplements.evidence.${s.evidence}`)}`}
                chevron
                onPress={() => router.push({ pathname: '/supplement', params: { id: s.id } })}
              />
            </Fragment>
          ))}
        </Card>
      )}

    </Screen>
  );
}
