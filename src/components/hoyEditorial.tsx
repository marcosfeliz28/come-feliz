import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Image, Pressable, StyleSheet, View, type ImageSourcePropType } from 'react-native';

import { currentLocale } from '../i18n';
import { mealArtFor } from '../lib/foodArt';
import { mealPhotoFor, type FoodPhotoMatch } from '../lib/foodPhotoMatch';
import { formatNumber } from '../lib/format';
import { isDone, type Habit, type HabitsState } from '../lib/habits';
import { parseDecimal } from '../lib/units';
import { MEAL_TYPES, type LogEntry, type MealType } from '../lib/types';
import { font, useColors } from '../theme';
import { CardTitle, ED, EdButton, EdCard, Fade, PhotoReserve } from './editorial';
import { FoodArt } from './FoodArt';
import { Text } from './typography';
import { Button, Field, IconButton } from './ui';

const GLASS_ML = 250;
const MAX_WATER_ML = 10000;
/** Final glass-of-water photo (ChatGPT H0, 25 Nov 2026); the number and the scale stay live. */
const WATER_GLASS = require('../../assets/water/vaso-agua.webp') as ImageSourcePropType;

/**
 * «Movimiento en tu rutina»: the big card on the left of the design. The walking photo is not delivered as a separate
 * file yet, so its place is reserved (never cropped out of the design PNG). It opens «Entrenar».
 */
export function MoveRoutineCard({ onPress }: { onPress: () => void }) {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${t('editorial.moveCardTitle')}. ${t('editorial.moveCardText')}`}
      accessibilityHint={t('editorial.moveCardOpen')}
      style={({ pressed }) => ({ flex: 1, minHeight: 320, borderRadius: ED.photoRadius, overflow: 'hidden', borderWidth: 1, borderColor: c.edBorder, justifyContent: 'flex-end', opacity: pressed ? 0.9 : 1 })}
    >
      <PhotoReserve />
      <Fade color="#0A2018" from={0} to={0.85} style={{ top: '45%' }} />
      <View style={{ padding: ED.pad, gap: 8 }}>
        <Text accessibilityRole="header" style={{ color: '#FFFFFF', fontFamily: font.display, fontWeight: '700', fontSize: 26, lineHeight: 30 }}>
          {t('editorial.moveCardTitle')}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
          <Text style={{ flex: 1, color: '#FFFFFF', fontSize: font.body }}>{t('editorial.moveCardText')}</Text>
          <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: c.edMint, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="arrow-forward" size={26} color={c.edOnMint} />
          </View>
        </View>
      </View>
    </Pressable>
  );
}

/** «Agua»: the day's amount against the goal, a live scale, +250 ml and an editor for the total (and taking a glass back). */
export function WaterCard({ ml, goalMl, onChange }: { ml: number; goalMl: number; onChange: (ml: number) => Promise<void> | void }) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const busy = useRef(false);
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState('');
  const share = goalMl > 0 ? Math.min(ml / goalMl, 1) : 0;
  const typed = parseDecimal(text);
  const typedValid = Number.isFinite(typed) && typed >= 0 && typed <= MAX_WATER_ML;
  const n = (v: number) => formatNumber(v, locale);

  const change = async (next: number) => {
    if (busy.current) return;
    busy.current = true;
    try {
      await onChange(Math.max(0, Math.min(MAX_WATER_ML, Math.round(next))));
    } finally {
      busy.current = false;
    }
  };

  const SCALE_H = 112;
  const ticks = [1, 0.75, 0.5, 0.25, 0].map((f) => Math.round((goalMl * f) / 10) * 10);

  return (
    <EdCard style={{ padding: 12, gap: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <CardTitle>{t('editorial.waterTitle')}</CardTitle>
        <Pressable
          onPress={() => {
            setText(String(ml));
            setEditing(true);
          }}
          accessibilityRole="button"
          accessibilityLabel={t('editorial.waterEdit')}
          style={({ pressed }) => ({ width: 48, height: 48, marginRight: -10, marginTop: -8, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
        >
          <Ionicons name="pencil-outline" size={22} color={c.text} />
        </Pressable>
      </View>
      <Text
        accessible
        accessibilityLabel={t('diary.waterA11y', { current: n(ml), goal: n(goalMl) })}
        style={{ color: c.text, fontSize: font.body, fontVariant: ['tabular-nums'], marginTop: -8 }}
      >
        <Text style={{ color: c.edMint, fontSize: 22, fontWeight: '700' }}>{n(ml)}</Text>
        {` / ${n(goalMl)} ml`}
      </Text>

      {editing ? (
        <View style={{ gap: 8 }}>
          <Field
            label={t('diary.waterEditLabel')}
            value={text}
            onChangeText={setText}
            keyboardType="number-pad"
            suffix="ml"
            autoFocus
            error={text !== '' && !typedValid ? t('diary.waterInvalid', { max: n(MAX_WATER_ML) }) : null}
          />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Button
              title={t('common.save')}
              small
              disabled={!typedValid}
              onPress={async () => {
                await change(typed);
                setEditing(false);
              }}
            />
            <IconButton icon="close" label={t('common.cancel')} color={c.textMuted} onPress={() => setEditing(false)} />
          </View>
          <Pressable
            onPress={() => change(ml - GLASS_ML)}
            disabled={ml <= 0}
            accessibilityRole="button"
            accessibilityLabel={t('diary.waterRemove')}
            accessibilityState={{ disabled: ml <= 0 }}
            style={({ pressed }) => ({ minHeight: 48, justifyContent: 'center', opacity: ml <= 0 ? 0.45 : pressed ? 0.6 : 1 })}
          >
            <Text style={{ color: c.edMint, fontSize: font.body, fontWeight: '700' }}>{t('diary.waterRemoveShort')}</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <View accessible accessibilityLabel={t('editorial.waterScale', { goal: n(goalMl) })} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, height: SCALE_H }}>
            <View
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={{ width: 72, height: 90, borderRadius: 8, overflow: 'hidden', backgroundColor: c.waterSoft }}
            >
              <Image source={WATER_GLASS} accessible={false} resizeMode="cover" style={{ width: '100%', height: '100%' }} />
            </View>
            <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={{ flex: 1, height: SCALE_H, flexDirection: 'row' }}>
              {/* The bracket: its mint part is today's real level. */}
              <View style={{ width: 4, height: SCALE_H - 16, marginTop: 8, borderRadius: 2, backgroundColor: c.edBorder, justifyContent: 'flex-end' }}>
                <View style={{ height: `${share * 100}%`, borderRadius: 2, backgroundColor: c.edMint }} />
              </View>
              <View style={{ flex: 1, height: SCALE_H }}>
                {ticks.map((v, i) => (
                  <Text
                    key={v}
                    numberOfLines={1}
                    style={{ position: 'absolute', left: 6, top: (i * (SCALE_H - 20)) / 4, color: c.textMuted, fontSize: font.small, lineHeight: 20, fontVariant: ['tabular-nums'] }}
                  >
                    {n(v)}
                  </Text>
                ))}
              </View>
            </View>
          </View>
          <EdButton title={t('diary.waterAddShort')} accessibilityLabel={t('diary.waterAdd')} onPress={() => change(ml + GLASS_ML)} height={48} />
        </>
      )}
    </EdCard>
  );
}

/** «Movimiento»: the exercise sets logged today (honest «Sin movimiento» when there are none). */
export function MovementCard({ sets, onOpen }: { sets: number; onOpen: () => void }) {
  const { t } = useTranslation();
  const c = useColors();
  const state = sets > 0 ? t('editorial.movementSets', { count: sets }) : t('editorial.movementNone');
  return (
    <EdCard style={{ padding: 12, gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <CardTitle style={{ fontSize: 22, flex: 1, paddingTop: 2 }}>{t('editorial.movementTitle')}</CardTitle>
        <Pressable
          onPress={() => Alert.alert(t('editorial.movementTitle'), t('editorial.movementInfoText'), [{ text: t('common.ok') }])}
          accessibilityRole="button"
          accessibilityLabel={t('editorial.movementInfo')}
          style={({ pressed }) => ({ width: 48, height: 48, marginRight: -12, marginTop: -10, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
        >
          <Ionicons name="information-circle-outline" size={24} color={c.text} />
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <MaterialCommunityIcons name="shoe-sneaker" size={30} color={c.edMint} />
        <Text style={{ flex: 1, color: c.text, fontSize: font.body }}>{t('editorial.movementToday')}</Text>
      </View>
      <EdButton
        title={state}
        tone="outline"
        height={48}
        textSize={font.body}
        onPress={onOpen}
        accessibilityLabel={t('editorial.movementOpenA11y', { state })}
      />
    </EdCard>
  );
}

/** What the card «Tu comida de hoy» shows: the latest meal logged today, with its foods and photo. */
export function latestMeal(entries: LogEntry[]): { meal: MealType; items: LogEntry[] } | null {
  for (const meal of ['dinner', 'lunch', 'breakfast', 'snack'] as const) {
    const items = entries.filter((e) => e.meal === meal);
    if (items.length > 0) return { meal, items };
  }
  return null;
}

const PLATE: FoodPhotoMatch = { kind: 'plate' };

/**
 * «Tu comida de hoy»: the foods of the latest meal logged (with the photo of the dish when the app has one for it),
 * or an honest empty state that opens «Registrar comida». The empty state shows the app's plate photo as an illustration.
 */
export function MealPhotoCard({ entries, onOpen, onAdd }: { entries: LogEntry[]; onOpen: (meal: MealType) => void; onAdd: () => void }) {
  const { t } = useTranslation();
  const c = useColors();
  const [width, setWidth] = useState(0);
  const last = latestMeal(entries);
  const H = 156;
  const photoW = Math.round(width * 0.54);
  const text = last ? last.items.map((e) => e.name).join(', ') : t('editorial.mealCardEmpty');
  return (
    <Pressable
      onPress={() => (last ? onOpen(last.meal) : onAdd())}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      accessibilityRole="button"
      accessibilityLabel={last ? t('editorial.mealCardA11y', { text }) : `${t('editorial.mealCardTitle')}. ${text}. ${t('editorial.mealCardEmptyAction')}`}
      style={({ pressed }) => ({ height: H, borderRadius: ED.photoRadius, overflow: 'hidden', borderWidth: 1, borderColor: c.edBorder, backgroundColor: c.inverse, opacity: pressed ? 0.9 : 1 })}
    >
      {width > 0 && (
        <View style={{ position: 'absolute', right: 0, top: 0 }}>
          <FoodArt
            kind={last ? mealArtFor(last.items) : 'plate'}
            photo={last ? mealPhotoFor(last.items) : PLATE}
            width={photoW}
            height={H}
            rounded={0}
          />
        </View>
      )}
      <Fade color="#16120D" from={0.97} to={0} direction="right" style={{ width: '66%' }} />
      <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '46%', padding: ED.pad, justifyContent: 'center', gap: 6 }}>
        <Text accessibilityRole="header" style={{ color: '#FFFFFF', fontFamily: font.display, fontWeight: '700', fontSize: 24, lineHeight: 28 }}>
          {t('editorial.mealCardTitle')}
        </Text>
        <Text numberOfLines={4} style={{ color: '#FFFFFF', fontSize: font.body }}>
          {text}
        </Text>
      </View>
    </Pressable>
  );
}

const MEAL_ICON: Record<'breakfast' | 'lunch' | 'dinner', keyof typeof MaterialCommunityIcons.glyphMap> = {
  breakfast: 'bowl-mix-outline',
  lunch: 'room-service-outline',
  dinner: 'silverware-fork-knife',
};

/** «Nutrición»: breakfast, lunch and dinner, ticked when the day has food logged on them. */
export function NutritionCard({ entries, onMeal }: { entries: LogEntry[]; onMeal: (meal: MealType, logged: boolean) => void }) {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <EdCard style={{ gap: 10 }}>
      <CardTitle>{t('editorial.nutritionTitle')}</CardTitle>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {MEAL_TYPES.filter((m): m is 'breakfast' | 'lunch' | 'dinner' => m !== 'snack').map((meal) => {
          const logged = entries.some((e) => e.meal === meal);
          const name = t(`meals.${meal}`);
          return (
            <Pressable
              key={meal}
              onPress={() => onMeal(meal, logged)}
              accessibilityRole="button"
              accessibilityLabel={t(logged ? 'editorial.mealDoneA11y' : 'editorial.mealTodoA11y', { meal: name })}
              style={({ pressed }) => ({ flex: 1, minHeight: 104, borderRadius: 12, backgroundColor: c.edTile, alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, paddingHorizontal: 2, opacity: pressed ? 0.8 : 1 })}
            >
              <MaterialCommunityIcons name={MEAL_ICON[meal]} size={30} color={c.text} />
              <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.9} style={{ color: c.text, fontSize: font.body }}>
                {name}
              </Text>
              <Ionicons name={logged ? 'checkmark-circle' : 'ellipse-outline'} size={24} color={logged ? c.edMint : c.textMuted} />
            </Pressable>
          );
        })}
      </View>
    </EdCard>
  );
}

/**
 * «Plan de hoy»: the person's own daily habits (the same ones as «Hábitos diarios»), ticked for the day. The design's
 * three example items are not installed: with no habits it says so and opens the habits screen.
 */
export function TodayPlanCard({
  state,
  date,
  error,
  onToggle,
  onOpenHabits,
  label,
}: {
  state: HabitsState | null;
  date: string;
  error: boolean;
  onToggle: (habit: Habit) => void;
  onOpenHabits: () => void;
  label: (habit: Habit) => string;
}) {
  const { t } = useTranslation();
  const c = useColors();
  const habits = state?.habits ?? [];
  return (
    <View style={{ backgroundColor: c.edCream, borderRadius: ED.cardRadius, padding: ED.pad, gap: 4 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Ionicons name="calendar-outline" size={26} color="#C0582F" />
        <Text accessibilityRole="header" style={{ color: c.edOnCream, fontFamily: font.display, fontWeight: '700', fontSize: 24 }}>
          {t('editorial.planTitle')}
        </Text>
      </View>
      {error ? (
        <Text style={{ color: c.edOnCream, fontSize: font.body }}>{t('editorial.planLoadError')}</Text>
      ) : habits.length === 0 ? (
        <View style={{ gap: 4 }}>
          <Text style={{ color: c.edOnCream, fontSize: font.body }}>{state ? t('editorial.planEmpty') : t('common.loading')}</Text>
          {state && (
            <Pressable
              onPress={onOpenHabits}
              accessibilityRole="button"
              style={({ pressed }) => ({ minHeight: 48, justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
            >
              <Text style={{ color: c.edOnCream, fontSize: font.body, fontWeight: '700', textDecorationLine: 'underline' }}>{t('editorial.planAdd')}</Text>
            </Pressable>
          )}
        </View>
      ) : (
        <>
          {habits.slice(0, 5).map((h, i) => {
            const done = state ? isDone(state, h.id, date) : false;
            return (
              <Pressable
                key={h.id}
                onPress={() => onToggle(h)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: done }}
                accessibilityLabel={label(h)}
                style={({ pressed }) => ({
                  minHeight: 48,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  borderTopWidth: i === 0 ? 0 : StyleSheet.hairlineWidth,
                  borderTopColor: c.edOnCreamMuted,
                  opacity: pressed ? 0.7 : 1,
                })}
              >
                <View style={{ width: 26, height: 26, borderRadius: 6, borderWidth: 2, borderColor: c.edOnCream, alignItems: 'center', justifyContent: 'center', backgroundColor: done ? c.edOnCream : 'transparent' }}>
                  {done && <Ionicons name="checkmark" size={18} color={c.edCream} />}
                </View>
                <Text style={{ flex: 1, color: c.edOnCream, fontSize: font.body }}>{label(h)}</Text>
              </Pressable>
            );
          })}
          <Pressable onPress={onOpenHabits} accessibilityRole="button" style={({ pressed }) => ({ minHeight: 48, justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
            <Text style={{ color: c.edOnCream, fontSize: font.body, fontWeight: '700', textDecorationLine: 'underline' }}>{t('habits.title')}</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}
