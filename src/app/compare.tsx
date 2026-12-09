import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Text } from '../components/typography';

import { LightDot, lightWords } from '../components/FoodLight';
import { EdCard } from '../components/editorial';
import { EdLoading, EdSubScreen } from '../components/edSubScreen';
import { Button, EmptyState, ErrorNote, Segmented, Small } from '../components/ui';
import { currentLocale } from '../i18n';
import { COMPARE_ROWS, compareFoods, type CompareRow } from '../lib/compareFoods';
import { evaluateFood } from '../lib/foodQuality';
import { resolveFood } from '../lib/foods';
import { formatNumber } from '../lib/format';
import { loadKeepingData } from '../lib/loadGuard';
import { isHiddenNutrient } from '../lib/hideNumbers';
import type { FoodItem } from '../lib/types';
import { useApp } from '../store/app';
import { radius, spacing, type, useColors } from '../theme';

type Basis = 'per100' | 'serving';

/**
 * «Comparar dos alimentos» (improvement 3): two foods side by side, per 100 g or per the first portion
 * of each. Says which has more of each thing, as a fact; the traffic light of each when it is on.
 */
export default function CompareScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const params = useLocalSearchParams<{ a?: string; b?: string }>();
  const showFoodLight = useApp((s) => s.showFoodLight);
  const hideNumbers = useApp((s) => s.hideNumbers);
  const [foods, setFoods] = useState<[FoodItem | null, FoodItem | null] | null>(null);
  const [basis, setBasis] = useState<Basis>('per100');

  /** Reading a food failed (not «it does not exist»): say so and offer to read it again. */
  const [loadError, setLoadError] = useState(false);
  const alive = useRef(true);
  const load = useCallback(() => {
    const label = t('food.servingLabel');
    const one = (key?: string) => (key ? resolveFood(key, locale, label) : Promise.resolve(null));
    void loadKeepingData(() => Promise.all([one(params.a), one(params.b)]), setFoods, setLoadError, () => alive.current);
  }, [params.a, params.b, locale, t]);
  useEffect(() => {
    alive.current = true;
    load();
    return () => {
      alive.current = false;
    };
  }, [load]);

  if (loadError) {
    return (
      <EdSubScreen title={t('compareFoods.title')}>
        <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />
      </EdSubScreen>
    );
  }
  if (!foods) return <EdLoading title={t('compareFoods.title')} />;
  const [a, b] = foods;
  if (!a || !b) {
    return (
      <EdSubScreen title={t('compareFoods.title')}>
        <EmptyState icon="alert-circle-outline" text={t('food.notFound')} />
      </EdSubScreen>
    );
  }

  const servingA = a.servings[0];
  const servingB = b.servings[0];
  const rows = compareFoods(
    { per100g: a.per100g, missing: a.missing, grams: basis === 'serving' ? servingA?.grams : 100 },
    { per100g: b.per100g, missing: b.missing, grams: basis === 'serving' ? servingB?.grams : 100 },
  );
  const shownRows = COMPARE_ROWS.filter((k) => !isHiddenNutrient(k, hideNumbers)).filter((k) => rows[k].a !== null || rows[k].b !== null);
  const unit = (k: CompareRow) => (k === 'kcal' ? ` ${t('common.kcal')}` : k === 'sodium' ? ' mg' : ' g');
  const value = (k: CompareRow, v: number | null) => (v === null ? '—' : `${formatNumber(v, locale, k === 'kcal' || k === 'sodium' ? 0 : 1)}${unit(k)}`);
  const light = (f: FoodItem) => {
    if (!showFoodLight) return null;
    const e = evaluateFood(f);
    return e.light ? { light: e.light, words: lightWords(t, e, 'short') } : null;
  };

  const column = (f: FoodItem, side: 'a' | 'b') => {
    const l = light(f);
    const serving = side === 'a' ? servingA : servingB;
    return (
      <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
        <Text style={{ color: c.text, ...type.bodyStrong }} numberOfLines={3}>
          {f.name}
        </Text>
        {basis === 'serving' && serving ? <Small>{`${serving.label} · ${formatNumber(serving.grams, locale)} g`}</Small> : null}
        {l && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <LightDot light={l.light} />
            <Small style={{ flex: 1 }}>{l.words}</Small>
          </View>
        )}
      </View>
    );
  };

  return (
    <EdSubScreen eyebrow={t('compareFoods.eyebrow')} title={t('compareFoods.title')}>
      <Segmented<Basis>
        value={basis}
        onChange={setBasis}
        options={[
          { value: 'per100', label: t('compareFoods.per100') },
          { value: 'serving', label: t('compareFoods.perServing') },
        ]}
      />
      <EdCard style={{ gap: spacing.md }}>
        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          <View style={{ width: 96 }} />
          {column(a, 'a')}
          {column(b, 'b')}
        </View>
        {shownRows.map((k, i) => {
          const r = rows[k];
          const more = (side: 'a' | 'b') => r.more === side;
          const cellText = (side: 'a' | 'b') => (
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={{ color: c.text, ...type.body, fontWeight: more(side) ? '600' : '400', fontVariant: ['tabular-nums'] }}>{value(k, r[side])}</Text>
              {more(side) && <Small>{t('compareFoods.more')}</Small>}
            </View>
          );
          return (
            <View
              key={k}
              accessible
              accessibilityLabel={t('compareFoods.rowA11y', { what: t(`compareFoods.row.${k}`), a: a.name, va: value(k, r.a), b: b.name, vb: value(k, r.b) })}
              style={{ flexDirection: 'row', gap: spacing.md, paddingTop: spacing.sm, borderTopWidth: i === 0 ? 0 : StyleSheet.hairlineWidth, borderTopColor: c.edBorder }}
            >
              <Text style={{ width: 96, color: c.textMuted, ...type.caption }}>{t(`compareFoods.row.${k}`)}</Text>
              {cellText('a')}
              {cellText('b')}
            </View>
          );
        })}
      </EdCard>
      <Small>{t('compareFoods.note')}</Small>
      <View style={{ gap: spacing.sm }}>
        <Button title={t('compareFoods.change')} variant="secondary" icon="swap-horizontal" onPress={() => router.replace({ pathname: '/add', params: { mode: 'compare', a: a.key } })} style={{ borderRadius: radius.lg }} />
        <Button title={t('compareFoods.log', { name: a.name })} variant="ghost" onPress={() => router.push({ pathname: '/food', params: { key: a.key } })} />
        <Button title={t('compareFoods.log', { name: b.name })} variant="ghost" onPress={() => router.push({ pathname: '/food', params: { key: b.key } })} />
      </View>
    </EdSubScreen>
  );
}
