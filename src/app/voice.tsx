import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, Pressable, View } from 'react-native';
import { Text } from '../components/typography';

import { PortionControl } from '../components/PortionControl';
import { EdCard } from '../components/editorial';
import { EdSubScreen } from '../components/edSubScreen';
import { Badge, Body, Button, ErrorNote, Field, Segmented, SectionTitle, Small, SubHeading } from '../components/ui';
import { LOCAL_FOODS } from '../data/foods-latam';
import { addEntries, listCustomFoods, listRecipes } from '../db/repo';
import { currentLocale } from '../i18n';
import { dateParam } from '../lib/dates';
import { todayRoute } from '../lib/diaryNavigation';
import { customFoodToItem, recipeToItem, rememberFood } from '../lib/foods';
import { formatNumber } from '../lib/format';
import { loadKeepingData } from '../lib/loadGuard';
import { genericDb, searchGenericFoods, withoutShownNames } from '../lib/genericFoods';
import { isMealType, suggestedMeal } from '../lib/meals';
import { microsForGrams, nutrientsForGrams } from '../lib/nutrition';
import { searchItems, searchLocalFoods } from '../lib/search';
import { MEAL_TYPES, type FoodItem, type MealType } from '../lib/types';
import { parseDecimal } from '../lib/units';
import { buildVoiceCatalog, interpretMeal, type VoiceChoice, type VoiceConfidence, type VoiceItem } from '../lib/voice';
import { useApp } from '../store/app';
import { radius, spacing, type, useColors } from '../theme';

type Row = {
  id: number;
  phrase: string;
  food: FoodItem | null;
  alternatives: FoodItem[];
  quantity: number;
  gramsText: string;
  /** Grams first proposed (centre of the slider). */
  estimate: number;
  portionLabel: string;
  assumed: boolean;
  confidence: VoiceConfidence;
  inside: string[];
  selected: boolean;
  /** Inline search open, with its text. */
  search: string | null;
  /** Preparations to pick from (ambiguous dish): nothing is logged until the user picks one. */
  choices: VoiceChoice[] | null;
};

function typedGrams(row: Row): number | null {
  const g = parseDecimal(row.gramsText);
  return Number.isFinite(g) && g > 0 && g <= 5000 ? g : null;
}

/**
 * Log by voice: the user dictates with the keyboard's microphone (or types), the words are
 * interpreted on the phone (src/lib/voice.ts) and shown as editable cards. Nothing is saved until
 * the user confirms. No AI and no photo credits are used.
 */
export default function VoiceScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const touchData = useApp((s) => s.touchData);
  const setUndo = useApp((s) => s.setUndo);
  const params = useLocalSearchParams<{ meal?: string; date?: string }>();
  const [meal, setMeal] = useState<MealType>(isMealType(params.meal) ? params.meal : suggestedMeal());
  const [said, setSaid] = useState('');
  const [rows, setRows] = useState<Row[] | null>(null);
  const [mine, setMine] = useState<FoodItem[]>([]);
  const [saving, setSaving] = useState(false);
  const nextId = useRef(1);
  const servingLabel = t('food.servingLabel');

  /** Reading the user's own foods failed: what was typed stays, and the note says own foods may be missing. */
  const [loadError, setLoadError] = useState(false);
  const load = useCallback(() => {
    void loadKeepingData(
      () => Promise.all([listCustomFoods(), listRecipes()]),
      ([customs, recipes]) =>
        setMine([...customs.map(customFoodToItem), ...recipes.filter((r) => r.items.length > 0).map((r) => recipeToItem(r, servingLabel))]),
      setLoadError,
    );
  }, [servingLabel]);
  useFocusEffect(load);

  const catalog = useMemo(() => buildVoiceCatalog(LOCAL_FOODS, mine, locale), [mine, locale]);

  const toRow = (item: VoiceItem): Row => ({
    id: nextId.current++,
    phrase: item.phrase,
    food: item.food,
    alternatives: item.alternatives,
    quantity: item.quantity,
    gramsText: item.food ? String(item.grams) : '',
    estimate: item.grams || 100,
    portionLabel: item.portionLabel,
    assumed: item.assumedPortion,
    confidence: item.confidence,
    inside: [...item.inside],
    selected: item.food !== null,
    search: null,
    choices: item.choices ?? null,
  });

  const understand = () => {
    const result = interpretMeal(said, catalog);
    if (result.meal) setMeal(result.meal);
    setRows(result.items.map(toRow));
  };

  const update = (id: number, patch: Partial<Row>) => setRows((rs) => rs?.map((r) => (r.id === id ? { ...r, ...patch } : r)) ?? null);

  /** Another food for this item: a typical portion of it, as many as were said. */
  const choose = (row: Row, food: FoodItem) => {
    const serving = food.servings.find((s) => s.grams > 0) ?? { label: '100 g', grams: 100 };
    const grams = Math.min(5000, Math.round(serving.grams * row.quantity));
    update(row.id, {
      food,
      alternatives: [row.food, ...row.alternatives].filter((f): f is FoodItem => f !== null && f.key !== food.key),
      gramsText: String(grams),
      estimate: grams,
      portionLabel: row.quantity === 1 ? serving.label : `${row.quantity} × ${serving.label}`,
      assumed: true,
      confidence: 'high',
      selected: true,
      search: null,
    });
  };

  /** The preparation the user picked for an ambiguous dish: its items replace the question. */
  const pick = (row: Row, choice: VoiceChoice) => {
    const picked = choice.items.map(toRow);
    setRows((rs) => {
      if (!rs) return rs;
      const at = rs.findIndex((r) => r.id === row.id);
      return [...rs.slice(0, at), ...picked, ...rs.slice(at + 1)];
    });
  };

  /** A companion taken as part of the dish ("chicharrón" in the mofongo), added as its own item. */
  const addSeparately = (row: Row, phrase: string) => {
    const extra = interpretMeal(phrase, catalog).items.map(toRow);
    setRows((rs) => {
      if (!rs) return rs;
      const at = rs.findIndex((r) => r.id === row.id);
      const updated = { ...row, inside: row.inside.filter((p) => p !== phrase) };
      return [...rs.slice(0, at), updated, ...extra, ...rs.slice(at + 1)];
    });
  };

  const selected = rows?.filter((r) => r.selected && r.food) ?? [];
  const invalid = selected.some((r) => typedGrams(r) === null);

  const savingRef = useRef(false);
  const save = async () => {
    if (selected.length === 0 || invalid) return;
    // A second tap before the next render would log the meal twice (point 84): the ref changes at once, state does not.
    if (savingRef.current) return;
    savingRef.current = true;
    const date = dateParam(params.date);
    setSaving(true);
    try {
      const ids = await addEntries(
        selected.map((r) => {
          const grams = typedGrams(r)!;
          return {
            date,
            meal,
            foodKey: r.food!.key,
            name: r.food!.name,
            brand: r.food!.brand ?? null,
            grams,
            servingLabel: `${formatNumber(grams, locale)} g`,
            quantity: 1,
            ...nutrientsForGrams(r.food!.per100g, grams),
            ...microsForGrams(r.food!.per100g, grams),
          };
        }),
      );
      selected.forEach((r) => rememberFood(r.food!));
      touchData();
      setUndo({ message: t('plateBuilder.saved', { count: ids.length, meal: t(`meals.${meal}`) }), ids });
      router.dismissTo(todayRoute(date));
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  return (
    <EdSubScreen title={t('voice.title')}>
      {loadError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />}
      <EdCard style={{ gap: spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <View style={{ backgroundColor: c.primarySoft, borderRadius: radius.pill, padding: spacing.md }}>
            <Ionicons name="mic" size={28} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
          </View>
          <Body style={{ flex: 1 }}>{t('voice.intro')}</Body>
        </View>
        <Small>{t(Platform.OS === 'web' ? 'voice.dictationHintWeb' : 'voice.dictationHint')}</Small>
      </EdCard>

      <Field
        value={said}
        onChangeText={setSaid}
        placeholder={t('voice.placeholder')}
        multiline
        autoFocus
        style={{ minHeight: 96, textAlignVertical: 'top' }}
        accessibilityLabel={t('voice.fieldLabel')}
      />
      <Button title={t('voice.understand')} icon="sparkles" onPress={understand} disabled={said.trim().length < 2} />

      {rows !== null && (
        <>
          <SectionTitle>{t('voice.resultsTitle')}</SectionTitle>
          {rows.length === 0 ? (
            <Body muted>{t('voice.nothing')}</Body>
          ) : (
            <Small>{t('voice.check')}</Small>
          )}
          {rows.map((row) => (
            <VoiceCard
              key={row.id}
              row={row}
              mine={mine}
              onUpdate={(patch) => update(row.id, patch)}
              onChoose={(food) => choose(row, food)}
              onPick={(choice) => pick(row, choice)}
              onAddSeparately={(phrase) => addSeparately(row, phrase)}
            />
          ))}
          {selected.length > 0 && (
            <>
              <Segmented<MealType>
                value={meal}
                onChange={setMeal}
                options={MEAL_TYPES.map((m) => ({ value: m, label: t(`meals.${m}`) }))}
              />
              <Button
                title={t('voice.add', { count: selected.length })}
                icon="add"
                onPress={save}
                loading={saving}
                disabled={invalid}
              />
            </>
          )}
          <Small>{t('voice.disclaimer')}</Small>
        </>
      )}
    </EdSubScreen>
  );
}

function VoiceCard({
  row,
  mine,
  onUpdate,
  onChoose,
  onPick,
  onAddSeparately,
}: {
  row: Row;
  mine: FoodItem[];
  onUpdate: (patch: Partial<Row>) => void;
  onChoose: (food: FoodItem) => void;
  onPick: (choice: VoiceChoice) => void;
  onAddSeparately: (phrase: string) => void;
}) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const hideNumbers = useApp((s) => s.hideNumbers);
  const food = row.food;
  const grams = typedGrams(row);
  const totals = food && grams !== null ? nutrientsForGrams(food.per100g, grams) : null;

  const query = row.search?.trim() ?? '';
  // Foods of the whole generic list (USDA, offline) as well, for what the built-in list lacks.
  const [generic, setGeneric] = useState<{ query: string; items: FoodItem[] } | null>(null);
  useEffect(() => {
    if (query.length < 2) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      genericDb()
        .then((db) => searchGenericFoods(db, query, locale, 4))
        .then((items) => {
          if (!cancelled) setGeneric({ query, items });
        })
        .catch(() => {});
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, locale]);
  const results = useMemo(() => {
    if (query.length < 2) return [];
    const local = searchLocalFoods(LOCAL_FOODS, query, locale, 4);
    const extra = generic?.query === query ? withoutShownNames(generic.items, local) : [];
    return [...searchItems(mine, query).slice(0, 3), ...local, ...extra].slice(0, 8);
  }, [query, mine, locale, generic]);

  if (row.choices) {
    // «Arroz con habichuelas»: moro, or white rice with stewed beans? The user says which.
    return (
      <EdCard style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <Ionicons name="help-circle-outline" size={24} color={c.warningText} accessibilityElementsHidden importantForAccessibility="no" />
          <SubHeading style={{ flex: 1 }}>{t('voice.choiceTitle', { phrase: row.phrase })}</SubHeading>
        </View>
        {row.choices.map((choice) => (
          <Button
            key={choice.kind}
            variant="secondary"
            small
            title={
              choice.kind === 'together'
                ? t('voice.choiceTogether', { food: choice.items[0]?.food?.name ?? '' })
                : t('voice.choiceSeparate', { foods: choice.items.map((i) => i.food?.name ?? '').join(' + ') })
            }
            onPress={() => onPick(choice)}
          />
        ))}
      </EdCard>
    );
  }

  return (
    <EdCard style={{ gap: spacing.sm, opacity: food && !row.selected ? 0.55 : 1 }}>
      {food ? (
        <Pressable
          onPress={() => onUpdate({ selected: !row.selected })}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: row.selected }}
          aria-checked={row.selected}
          style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}
        >
          <Ionicons name={row.selected ? 'checkbox' : 'square-outline'} size={24} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ color: c.text, ...type.bodyStrong }}>{food.name}</Text>
            <Text style={{ color: c.textMuted, ...type.caption }}>{t('voice.said', { phrase: row.phrase })}</Text>
          </View>
          {row.confidence === 'low' && <Badge label={t('voice.lowMatch')} color={c.warningText} />}
        </Pressable>
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <Ionicons name="help-circle-outline" size={24} color={c.warningText} accessibilityElementsHidden importantForAccessibility="no" />
          <Body style={{ flex: 1 }}>{t('voice.notFound', { phrase: row.phrase })}</Body>
        </View>
      )}

      {food && row.inside.length > 0 && (
        <View style={{ gap: spacing.xs }}>
          <Small>{t('voice.inside', { items: row.inside.join(', '), food: food.name })}</Small>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            {row.inside.map((phrase) => (
              <Chip key={phrase} icon="add" label={t('voice.addSeparately', { item: phrase })} onPress={() => onAddSeparately(phrase)} />
            ))}
          </View>
        </View>
      )}

      {food && row.selected && (
        <>
          <Small style={row.assumed ? { color: c.warningText } : undefined}>
            {row.assumed ? t('voice.assumed', { portion: row.portionLabel }) : row.portionLabel}
          </Small>
          <PortionControl
            gramsText={row.gramsText}
            onChange={(v) => onUpdate({ gramsText: v })}
            estimateGrams={row.estimate}
            label={t('photo.gramsOf', { name: food.name })}
            error={grams === null ? t('common.invalidNumber') : null}
          />
          {totals && !hideNumbers && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <Small style={{ flex: 1 }}>
                {`${t('macros.protein')} ${formatNumber(totals.protein, locale, 1)} g · ${t('macros.carbs')} ${formatNumber(totals.carbs, locale, 1)} g · ${t('macros.fat')} ${formatNumber(totals.fat, locale, 1)} g`}
              </Small>
              <Text style={{ color: c.text, ...type.bodyStrong }}>
                {formatNumber(totals.kcal, locale)} {t('common.kcal')}
              </Text>
            </View>
          )}
        </>
      )}

      {row.search === null ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {row.alternatives.slice(0, 3).map((alt) => (
            <Chip key={alt.key} label={alt.name} onPress={() => onChoose(alt)} />
          ))}
          <Chip icon="search" label={food ? t('voice.other') : t('voice.search')} onPress={() => onUpdate({ search: row.phrase })} />
        </View>
      ) : (
        <View style={{ gap: spacing.xs }}>
          <Field
            value={row.search}
            onChangeText={(v) => onUpdate({ search: v })}
            placeholder={t('add.searchPlaceholder')}
            autoFocus
            autoCorrect={false}
            accessibilityLabel={t('voice.search')}
          />
          {results.map((item) => (
            <Pressable
              key={item.key}
              onPress={() => onChoose(item)}
              accessibilityRole="button"
              style={({ pressed }) => ({ minHeight: 48, justifyContent: 'center', paddingVertical: spacing.sm, opacity: pressed ? 0.6 : 1 })}
            >
              <Text style={{ color: c.text, ...type.body }}>{item.name}</Text>
            </Pressable>
          ))}
          <Chip icon="close" label={t('common.cancel')} onPress={() => onUpdate({ search: null })} />
        </View>
      )}
    </EdCard>
  );
}

function Chip({ label, onPress, icon }: { label: string; onPress: () => void; icon?: 'add' | 'search' | 'close' }) {
  const c = useColors();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        minHeight: 48,
        paddingHorizontal: spacing.md,
        paddingVertical: 6,
        borderRadius: radius.pill,
        backgroundColor: c.primarySoft,
        opacity: pressed ? 0.7 : 1,
        alignSelf: 'flex-start',
      })}
    >
      {icon && <Ionicons name={icon} size={14} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />}
      <Text style={{ color: c.text, ...type.label }}>{label}</Text>
    </Pressable>
  );
}
