import { Ionicons } from '@expo/vector-icons';
import { useId, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable, StyleSheet, useWindowDimensions, View, type ImageSourcePropType, type TextStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { currentLocale } from '../i18n';
import { mealArtFor } from '../lib/foodArt';
import { MEAL_ART } from '../lib/mealIcons';
import { mealPhotoFor } from '../lib/foodPhotoMatch';
import { formatNumber } from '../lib/format';
import { isDone, type Habit, type HabitsState } from '../lib/habits';
import { BALANCE_LABEL_MIN_SIZE, fitLabelSize, HOY_HERO_STACKED_PHOTO_HEIGHT, HOY_STACK_FONT_SCALE, shouldStackHoyHero, shouldStackBalance, shouldStackMeals, waterScaleMarks, waterScalePlan, waterScaleRowHeight } from '../lib/hoyLayout';
import { relief } from '../lib/relief';
import { parseDecimal } from '../lib/units';
import { MEAL_TYPES, type LogEntry, type MealType } from '../lib/types';
import { ED_RADIUS, edType, isWide, useColors, useIsLight } from '../theme';
import { CardTitle, CoverPhoto, DisplayText, ED, EdBrand, EdButton, EdCard, Fade } from './editorial';
import { ED_PHOTOS } from './editorialPhotos';
import { FoodArt } from './FoodArt';
import { Text } from './typography';
import { TANDA3_OBJECTS } from './approvedObjects';
import { Button, DecorImage, Field, IconButton } from './ui';
import { ScreenImage } from './ScreenImage';

const GLASS_ML = 250;
const MAX_WATER_ML = 10000;
/** Final glass-of-water photo (ChatGPT H0, 25 Nov 2026); the number and the scale stay live. */
const WATER_GLASS = require('../../assets/water/vaso-agua.webp') as ImageSourcePropType;

/** Deep forest of the dark page (`edBackground`, dark): the scrim fades the photo into it, so it reads as part of the card. */
const SCRIM_COLOR = '#0B1713';

/**
 * A soft dark gradient behind the white text of «Movimiento en tu rutina» only (audit A, 28 Nov 2026): at 320 the title crossed
 * the light grey sky of the approved photo with weak contrast. It starts clear above the text block, reaches `TEXT_SCRIM_ALPHA`
 * just above the title and stays there; the photo itself is untouched. Decorative, never reachable.
 */
const TEXT_SCRIM_ALPHA = 0.64;
/** Height of the soft edge that reaches above the text block; the block itself sits on the full alpha. */
const TEXT_SCRIM_RISE = 76;
function TextScrim() {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, top: -TEXT_SCRIM_RISE }}>
      <Svg width="100%" height={TEXT_SCRIM_RISE} preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={SCRIM_COLOR} stopOpacity={0} />
            <Stop offset="0.55" stopColor={SCRIM_COLOR} stopOpacity={TEXT_SCRIM_ALPHA * 0.28} />
            <Stop offset="1" stopColor={SCRIM_COLOR} stopOpacity={TEXT_SCRIM_ALPHA} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
      <View style={{ flex: 1, backgroundColor: SCRIM_COLOR, opacity: TEXT_SCRIM_ALPHA }} />
    </View>
  );
}

/**
 * «Movimiento en tu rutina»: the big card on the left of the dark design, with ChatGPT's approved walking photo (06). It opens
 * «Entrenar». The light design has no such card: its hero photo is the same one.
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
      <CoverPhoto source={ED_PHOTOS.walk.large} ratio={ED_PHOTOS.walk.ratio} focusX={0.62} focusY={0.4} />
      <Fade color={c.edBackground} from={0} to={0.92} style={{ top: '38%' }} />
      <View style={{ padding: ED.padCompact, gap: 8 }}>
        <TextScrim />
        <Text accessibilityRole="header" style={[{ color: '#FFFFFF' }, edType('cardTitle')]}>
          {t('editorial.moveCardTitle')}
        </Text>
        <View style={{ gap: 8 }}>
          <Text style={[{ color: '#FFFFFF' }, edType('body')]}>{t('editorial.moveCardText')}</Text>
          <View style={{ alignSelf: 'flex-end', width: 48, height: 48, borderRadius: 24, backgroundColor: c.edMint, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="arrow-forward" size={26} color={c.edOnMint} />
          </View>
        </View>
      </View>
    </Pressable>
  );
}

/**
 * The top of the light «Hoy»: ChatGPT's walking photo behind «Come Feliz», the day's title, the short terracotta rule and the
 * subtitle, melting into the page at the bottom. The texts stay in the left column; the walker is on the right.
 */
export function HoyHeroLight({ title, subtitle, right, below }: { title: string; subtitle: string; right?: ReactNode; below?: ReactNode }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { fontScale, width } = useWindowDimensions();
  const stacked = shouldStackHoyHero(fontScale);
  const text = (
    <View style={{ paddingHorizontal: ED.inset, gap: 4, paddingTop: 8, maxWidth: stacked ? undefined : '62%' }}>
      <DisplayText accessibilityRole="header" numberOfLines={stacked ? undefined : 2} style={[{ color: c.text }, edType('screenTitle', { wide: isWide(width) })]}>
        {title}
      </DisplayText>
      <View style={{ width: 52, height: 3, borderRadius: 2, backgroundColor: c.edPeach, marginVertical: 8 }} />
      <Text style={[{ color: c.text }, edType('body')]}>{subtitle}</Text>
    </View>
  );
  if (stacked) {
    // Enlarged text: the words keep their own space on the page background and the photo goes under them, never behind.
    return (
      <View style={{ overflow: 'hidden' }}>
        <View style={{ height: insets.top + 8 }} />
        <EdBrand look="plain" right={right} />
        {below}
        {text}
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ height: HOY_HERO_STACKED_PHOTO_HEIGHT, marginTop: 16 }}>
          <CoverPhoto source={ED_PHOTOS.walk.large} ratio={ED_PHOTOS.walk.ratio} focusX={0.5} focusY={0.32} />
          <Fade color={c.edBackground} from={0} to={1} style={{ top: '60%' }} />
        </View>
      </View>
    );
  }
  return (
    <View style={{ minHeight: 350 + insets.top, overflow: 'hidden' }}>
      <CoverPhoto source={ED_PHOTOS.walk.large} ratio={ED_PHOTOS.walk.ratio} focusX={0.5} focusY={0.32} />
      <Fade color={c.edBackground} from={0} to={1} style={{ top: '72%' }} />
      {/* A soft veil from the left, behind the words; the walker on the right stays clear. */}
      <Fade color={c.edBackground} from={0} to={0.92} direction="left" />
      <View style={{ height: insets.top + 8 }} />
      <EdBrand look="plain" right={right && <View style={{ borderRadius: 24, backgroundColor: `${c.edBackground}CC` }}>{right}</View>} />
      {below}
      {text}
    </View>
  );
}

/** Size and place of the glass photo in «Agua»: ChatGPT's premium V1 specimen (preview.html, `.card .water`): 115 × 151, flush bottom right. */
const GLASS = { width: 115, height: 151, focusX: 0.69, focusY: 0.66, ratio: 896 / 1120 } as const;

/**
 * «Agua»: the day's amount against the goal, a live scale, +250 ml and an editor for the total (and taking a glass back).
 * Premium V1 treatment (assets/ui/editorial-premium-v1): the card is a full row with the glass photo at its original quality
 * on the right, the amount as a 17/21 metric, a plain bar and the relief button. With enlarged text the glass moves under the
 * button as a strip so the words keep the whole width. The photo is decoration; the amount and the scale stay live text.
 */
export function WaterCard({ ml: rawMl, goalMl: rawGoal, onChange, stacked = false }: { ml: number; goalMl: number; onChange: (ml: number) => Promise<void> | void; stacked?: boolean }) {
  const { t } = useTranslation();
  const c = useColors();
  const light = useIsLight();
  const { fontScale } = useWindowDimensions();
  const locale = currentLocale();
  // Bad or missing numbers (no data yet, a goal of 0) never break the card: an unusable goal reads as «no goal».
  const ml = Number.isFinite(rawMl) ? Math.max(0, rawMl) : 0;
  const goalMl = Number.isFinite(rawGoal) ? Math.max(0, rawGoal) : 0;
  const hasGoal = goalMl > 0;
  const busy = useRef(false);
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState('');
  const share = hasGoal ? Math.min(ml / goalMl, 1) : 0;
  const typed = parseDecimal(text);
  const typedValid = Number.isFinite(typed) && typed >= 0 && typed <= MAX_WATER_ML;
  const n = (v: number) => formatNumber(v, locale);
  const bigText = fontScale > HOY_STACK_FONT_SCALE;

  const change = async (next: number) => {
    if (busy.current) return;
    busy.current = true;
    try {
      await onChange(Math.max(0, Math.min(MAX_WATER_ML, Math.round(next))));
    } finally {
      busy.current = false;
    }
  };

  // Three labelled marks (goal on top, half, 0 at the bottom); the rest of the scale is unlabeled strokes.
  const [markZero, markHalf, markGoal] = waterScaleMarks(goalMl);

  const startEdit = () => {
    setText(String(ml));
    setEditing(true);
  };

  const glass = (box: { width: number | '100%'; height: number }) => (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none" style={[box, { overflow: 'hidden', borderTopLeftRadius: ED.cardRadius }]}>
      <CoverPhoto source={WATER_GLASS} ratio={GLASS.ratio} focusX={GLASS.focusX} focusY={GLASS.focusY} />
      {/* Dark: the specimen dims the photo (brightness .86) so it sits on the dark card. */}
      {!light && <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(16,32,27,0.14)' }]} />}
    </View>
  );
  const showGlass = !editing;
  const glassBeside = showGlass && !bigText;

  const card = (
    <EdCard style={[{ padding: ED.padCompact, gap: 8, minHeight: GLASS.height + 2 }, light && !stacked ? { flex: 1 } : null]}>
      {glassBeside && <View style={{ position: 'absolute', right: 0, bottom: 0, width: GLASS.width, height: GLASS.height }}>{glass({ width: GLASS.width, height: GLASS.height })}</View>}
      <View style={glassBeside ? { paddingRight: GLASS.width + 6, gap: 8 } : { gap: 8 }}>
        <CardTitle>{t('editorial.waterTitle')}</CardTitle>
        <Pressable
          onPress={startEdit}
          accessible
          accessibilityRole="button"
          accessibilityLiveRegion="polite"
          accessibilityLabel={`${hasGoal ? t('diary.waterA11y', { current: n(ml), goal: n(goalMl) }) : t('editorial.waterA11yNoGoal', { current: n(ml) })}. ${t('editorial.waterEdit')}`}
          style={{ minHeight: 48, justifyContent: 'center' }}
        >
          <Text style={[{ color: c.text }, edType('metric')]}>{hasGoal ? `${n(ml)} / ${n(goalMl)} ml` : `${n(ml)} ml`}</Text>
        </Pressable>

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
              <Text style={[{ color: c.edMint }, edType('button')]}>{t('diary.waterRemoveShort')}</Text>
            </Pressable>
          </View>
        ) : (
          <>
            {/* A plain bar: its deep green part is today's real level. */}
            <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ gap: 4 }}>
              <View style={{ height: 8, borderRadius: 4, backgroundColor: light ? c.edBorder : c.edChart, overflow: 'hidden' }}>
                <View style={{ width: `${share * 100}%`, height: 8, borderRadius: 4, backgroundColor: c.edMint }} />
              </View>
              {hasGoal && <WaterScaleLabels marks={[markZero, markHalf, markGoal]} format={n} />}
            </View>
            <EdButton title={t('diary.waterAddShort')} tone="peach" accessibilityLabel={t('diary.waterAdd')} onPress={() => change(ml + GLASS_ML)} disabled={ml >= MAX_WATER_ML} style={{ alignSelf: 'flex-start', minWidth: 120 }} />
          </>
        )}
      </View>
      {showGlass && bigText && <View style={{ height: 120, borderRadius: 14, overflow: 'hidden' }}>{glass({ width: '100%', height: 120 })}</View>}
    </EdCard>
  );
  // Light: an equal half of the row on tablets (a wrapper without padding, so the two halves are the same width).
  return light ? <View style={stacked ? { width: '100%' } : { flex: 1, flexBasis: 0, minWidth: 0 }}>{card}</View> : card;
}

/**
 * The three labelled marks under the water bar: 0, half of the goal, the goal. The half label is centered under the 50 % stroke
 * and, when there is no room to keep a gap from the end labels (a 320 column beside the glass), it is left out: only 0 and the
 * goal stay labelled. Strokes at 25, 50 and 75 % stay.
 */
function WaterScaleLabels({ marks, format }: { marks: [number, number, number]; format: (v: number) => string }) {
  const c = useColors();
  const [box, setBox] = useState(0);
  const [w, setW] = useState<[number, number, number]>([0, 0, 0]);
  const { fontScale } = useWindowDimensions();
  const line = waterScaleRowHeight(edType('note').lineHeight ?? 22, fontScale);
  const plan = waterScalePlan(box, w);
  const side = (i: 0 | 1 | 2) => (e: { nativeEvent: { layout: { width: number } } }) => {
    const width = Math.ceil(e.nativeEvent.layout.width);
    setW((p) => (p[i] === width ? p : (p.map((x, j) => (j === i ? width : x)) as [number, number, number])));
  };
  const textStyle: TextStyle = { color: c.textMuted, position: 'absolute', top: 0, ...edType('note'), fontVariant: ['tabular-nums'] };
  return (
    <View onLayout={(e) => setBox(e.nativeEvent.layout.width)}>
      <View style={{ height: 6 }}>
        {[0, 0.25, 0.5, 0.75, 1].map((f) => (
          <View key={f} style={{ position: 'absolute', top: 0, left: `${f * 100}%`, marginLeft: f === 1 ? -2 : 0, width: 2, height: f === 0.25 || f === 0.75 ? 4 : 6, backgroundColor: c.textMuted }} />
        ))}
      </View>
      {/* The goal label stays in the flow so the row grows with the system font size and «+250 ml» never covers it. */}
      <View style={{ minHeight: line }}>
        <Text onLayout={side(0)} style={[textStyle, { left: 0 }]}>{format(marks[0])}</Text>
        {/* Measured always, drawn only when it keeps its distance from both ends (no room at 320: then only 0 and the goal). */}
        <Text onLayout={side(1)} style={[textStyle, { left: plan.halfLeft, opacity: plan.showHalf ? 1 : 0 }]}>{format(marks[1])}</Text>
        <Text onLayout={side(2)} style={[textStyle, { position: 'relative', alignSelf: 'flex-end' }]}>{format(marks[2])}</Text>
      </View>
    </View>
  );
}

/** The approved still life with the real sneaker (photo 11), in place of the flat shoe glyph. */
function MovementPhoto() {
  return (
    <View style={{ flexGrow: 1, minHeight: 130, borderRadius: 14, overflow: 'hidden' }}>
      <CoverPhoto source={ED_PHOTOS.goals.small} ratio={ED_PHOTOS.goals.ratio} focusX={0.2} focusY={0.55} />
    </View>
  );
}

/** «Movimiento»: the exercise sets logged today (honest «Sin movimiento» when there are none). */
export function MovementCard({ sets, onOpen, stacked = false, isToday = true }: { sets: number; onOpen: () => void; stacked?: boolean; isToday?: boolean }) {
  const { t } = useTranslation();
  const c = useColors();
  const light = useIsLight();
  const state = sets > 0 ? t('editorial.movementSets', { count: sets }) : t('editorial.movementNone');
  if (light) {
    const text = sets > 0 ? t('editorial.movementSets', { count: sets }) : t('editorial.movementNoneLong');
    return (
      <Pressable
        onPress={onOpen}
        accessibilityRole="button"
        accessibilityLabel={t(isToday ? 'editorial.movementOpenA11y' : 'editorial.movementOpenA11yDay', { state: text })}
        style={({ pressed }) => ({ ...(stacked ? { width: '100%' } : { flex: 1, flexBasis: 0, minWidth: 0 }), opacity: pressed ? 0.85 : 1 })}
      >
        <EdCard style={{ ...(stacked ? null : { flex: 1 }), padding: ED.padCompact, gap: 8 }}>
          <CardTitle>{t('editorial.movementTitle')}</CardTitle>
          <Text style={[{ color: c.text }, edType('body')]}>{text}</Text>
          <MovementPhoto />
        </EdCard>
      </Pressable>
    );
  }
  return (
    <EdCard style={{ padding: ED.padCompact, gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <CardTitle style={{ flex: 1, paddingTop: 2 }}>{t('editorial.movementTitle')}</CardTitle>
        <Pressable
          onPress={() => Alert.alert(t('editorial.movementTitle'), t('editorial.movementInfoText'), [{ text: t('common.ok') }])}
          accessibilityRole="button"
          accessibilityLabel={t('editorial.movementInfo')}
          style={({ pressed }) => ({ width: 48, height: 48, marginRight: -16, marginTop: -14, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
        >
          <Ionicons name="information-circle-outline" size={24} color={c.text} />
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text style={[{ flex: 1, color: c.text }, edType('body')]}>{t(isToday ? 'editorial.movementToday' : 'editorial.movementDay')}</Text>
      </View>
      <MovementPhoto />
      <EdButton
        title={state}
        tone="outline"
        onPress={onOpen}
        accessibilityLabel={t(isToday ? 'editorial.movementOpenA11y' : 'editorial.movementOpenA11yDay', { state })}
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

/**
 * «Tu comida de hoy» (light: «Comida»): the foods of the latest meal logged (with the photo of the dish when the app has one
 * for it), or an honest empty state that opens «Registrar comida». The empty state shows ChatGPT's approved Dominican plate
 * photo (07) as an illustration, not as something the person ate.
 */
export function MealPhotoCard({ entries, onOpen, onAdd, isToday = true }: { entries: LogEntry[]; onOpen: (meal: MealType) => void; onAdd: () => void; isToday?: boolean }) {
  const { t } = useTranslation();
  const c = useColors();
  const light = useIsLight();
  const [width, setWidth] = useState(0);
  const [captionH, setCaptionH] = useState(0);
  const last = latestMeal(entries);
  // Premium V1 food card (assets/ui/editorial-premium-v1/preview.html, `.hero`): the dish photo fills a 232 tall card with radius 22,
  // a soft shadow and a cream caption pill on the bottom left. The card grows only when the caption (large text, long names) needs it.
  const H = Math.max(232, captionH + 24);
  const text = last ? last.items.map((e) => e.name).join(', ') : t(isToday ? 'editorial.mealCardEmpty' : 'editorial.mealCardEmptyDay');
  const title = t(light ? 'editorial.mealCardTitleLight' : isToday ? 'editorial.mealCardTitle' : 'editorial.mealCardTitleDay');
  const RADIUS = 22;
  return (
    <Pressable
      onPress={() => (last ? onOpen(last.meal) : onAdd())}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      accessibilityRole="button"
      accessibilityLabel={last ? t(isToday ? 'editorial.mealCardA11y' : 'editorial.mealCardA11yDay', { text }) : `${title}. ${text}. ${t('editorial.mealCardEmptyAction')}`}
      style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}
      accessibilityHint={last ? undefined : t('editorial.mealCardEmptyAction')}
    >
      <View style={{ height: H, borderRadius: RADIUS, boxShadow: light ? '0 8px 22px rgba(24,62,51,0.10)' : '0 8px 22px rgba(0,0,0,0.35)' }}>
        <View style={{ flex: 1, borderRadius: RADIUS, overflow: 'hidden', backgroundColor: c.edTile, justifyContent: 'flex-end' }}>
          {width > 0 && (
            <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width, height: H }}>
              {last ? (
                <FoodArt kind={mealArtFor(last.items)} photo={mealPhotoFor(last.items)} width={width} height={H} rounded={0} />
              ) : (
                <CoverPhoto source={ED_PHOTOS.plate.large} ratio={ED_PHOTOS.plate.ratio} focusX={0.5} focusY={0.53} />
              )}
            </View>
          )}
          <View
            onLayout={(e) => setCaptionH(Math.ceil(e.nativeEvent.layout.height))}
            style={{ alignSelf: 'flex-start', maxWidth: '88%', margin: 12, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 18, backgroundColor: 'rgba(247,245,241,0.93)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.6)', gap: 2 }}
          >
            <Text accessibilityRole="header" style={[{ color: '#183E33' }, edType('label'), { fontWeight: '600' }]}>
              {title}
            </Text>
            <Text numberOfLines={3} style={[{ color: '#183E33' }, edType('note')]}>
              {text}
            </Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

/**
 * A label that never breaks inside a word: it is measured on one line (a hidden copy in a row wide enough for any word) and,
 * when the column is narrower, drawn a little smaller (down to `BALANCE_LABEL_MIN_SIZE`). The web ignores
 * `adjustsFontSizeToFit`, so the size is computed (`fitLabelSize`). Last resort at the floor: one line, ellipsis.
 */
function WholeWordLabel({ children, style }: { children: string; style: TextStyle }) {
  const [available, setAvailable] = useState(0);
  const [natural, setNatural] = useState(0);
  const size = style.fontSize ?? 16;
  const px = fitLabelSize({ natural, available, size });
  const line = style.lineHeight ? Math.round((style.lineHeight * px) / size) : undefined;
  return (
    <View onLayout={(e) => setAvailable(e.nativeEvent.layout.width)}>
      <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', left: 0, top: 0, width: 2000, flexDirection: 'row', opacity: 0 }}>
        <Text onLayout={(e) => setNatural(e.nativeEvent.layout.width)} style={[style, { flexShrink: 0 }]}>
          {children}
        </Text>
      </View>
      <Text numberOfLines={px <= BALANCE_LABEL_MIN_SIZE ? 1 : 2} style={[style, { fontSize: px, lineHeight: line }]}>
        {children}
      </Text>
    </View>
  );
}

/**
 * «Balance nutricional» (light «Hoy»): the day's real energy and macros against the person's goals, each with its bar.
 * Nothing here is example data; with nothing logged the numbers are zero.
 */
export function BalanceCard({ totals, goals }: { totals: { kcal: number; protein: number; carbs: number; fat: number }; goals: { kcal: number; protein: number; carbs: number; fat: number } }) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const { fontScale } = useWindowDimensions();
  const oneColumn = shouldStackBalance(fontScale, (edType('label').fontSize ?? 16) / 16);
  const items = [
    { key: 'kcal', label: t('editorial.balanceEnergy'), unit: t('common.kcal'), value: totals.kcal, goal: goals.kcal },
    { key: 'protein', label: t('editorial.balanceProtein'), unit: 'g', value: totals.protein, goal: goals.protein },
    { key: 'carbs', label: t('editorial.balanceCarbs'), unit: 'g', value: totals.carbs, goal: goals.carbs },
    { key: 'fat', label: t('editorial.balanceFat'), unit: 'g', value: totals.fat, goal: goals.fat },
  ];
  return (
    <EdCard style={{ gap: ED.gap }}>
      <CardTitle>{t('editorial.balanceTitle')}</CardTitle>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: ED.pad }}>
        {items.map((it, i) => {
          const value = Number.isFinite(it.value) ? it.value : 0;
          const share = it.goal > 0 && Number.isFinite(it.goal) ? Math.min(value / it.goal, 1) : 0;
          const text = `${formatNumber(Math.round(value), locale)} ${it.unit}`;
          return (
            <View
              key={it.key}
              accessible
              accessibilityLabel={`${it.label}: ${text}`}
              style={
                oneColumn
                  ? { width: '100%', gap: 2 }
                  : { width: '50%', paddingLeft: i % 2 === 0 ? 0 : ED.padCompact, paddingRight: i % 2 === 0 ? ED.padCompact : 0, borderLeftWidth: i % 2 === 0 ? 0 : 1, borderLeftColor: c.edBorder, gap: 2 }
              }
            >
              <WholeWordLabel style={{ color: c.text, ...edType('label') }}>{it.label}</WholeWordLabel>
              <Text style={[{ color: c.text }, edType('dataSecondary')]}>{text}</Text>
              <View style={{ height: 8, borderRadius: 4, backgroundColor: c.edBorder, overflow: 'hidden', marginTop: 4 }}>
                <View style={{ width: `${share * 100}%`, height: 8, borderRadius: 4, backgroundColor: c.edMint }} />
              </View>
            </View>
          );
        })}
      </View>
    </EdCard>
  );
}

/**
 * «Nutrición»: the four meals of the day (Meriendas included, point 85), each ticked when it has food logged and, unless the numbers
 * are hidden, with its calories in words (the tick is never the only sign). Two per row on phones, four side by side on wide screens.
 */
export function NutritionCard({ entries, onMeal, hideNumbers = false }: { entries: LogEntry[]; onMeal: (meal: MealType, logged: boolean) => void; hideNumbers?: boolean }) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const { width, fontScale } = useWindowDimensions();
  const stacked = shouldStackMeals(width, fontScale, (edType('label').fontSize ?? 16) / 16);
  const perRow = width >= 600 ? 4 : 2;
  return (
    <EdCard style={{ gap: ED.gap }}>
      <CardTitle>{t('editorial.nutritionTitle')}</CardTitle>
      <View style={{ flexDirection: stacked ? 'column' : 'row', flexWrap: stacked ? 'nowrap' : 'wrap', gap: ED.gap }}>
        {MEAL_TYPES.map((meal) => {
          const items = entries.filter((e) => e.meal === meal);
          const logged = items.length > 0;
          const name = t(`meals.${meal}`);
          const kcal = logged && !hideNumbers ? `${formatNumber(Math.round(items.reduce((sum, e) => sum + (Number.isFinite(e.kcal) ? e.kcal : 0), 0)), locale)} ${t('common.kcal')}` : null;
          const state = kcal ?? t(logged ? 'editorial.mealDoneShort' : 'editorial.mealTodoShort');
          return (
            <Pressable
              key={meal}
              onPress={() => onMeal(meal, logged)}
              accessibilityRole="button"
              accessibilityLabel={`${t(logged ? 'editorial.mealDoneA11y' : 'editorial.mealTodoA11y', { meal: name })}${kcal ? `, ${kcal}` : ''}`}
              accessibilityHint={t(logged ? 'editorial.mealDoneHint' : 'editorial.mealTodoHint')}
              style={({ pressed }) =>
                stacked
                  ? { minHeight: 56, borderRadius: ED_RADIUS.field, backgroundColor: c.edTile, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, paddingHorizontal: 14, opacity: pressed ? 0.8 : 1 }
                  : { flexGrow: 1, flexBasis: `${Math.floor(100 / perRow) - 4}%`, minWidth: 0, minHeight: 104, borderRadius: ED_RADIUS.field, backgroundColor: c.edTile, alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 10, paddingHorizontal: 4, opacity: pressed ? 0.8 : 1 }
              }
            >
              <ScreenImage resizeMethod="resize" source={MEAL_ART[meal]} style={{ width: 48, height: 48 }} resizeMode="contain" accessible={false} accessibilityElementsHidden importantForAccessibility="no" />
              <View style={stacked ? { flex: 1, minWidth: 0 } : { alignItems: 'center', maxWidth: '100%' }}>
                <Text numberOfLines={stacked ? 2 : 1} adjustsFontSizeToFit={!stacked} minimumFontScale={0.9} style={[{ color: c.text }, edType('label')]}>
                  {name}
                </Text>
                <Text numberOfLines={1} style={[{ color: c.textMuted }, edType('note')]}>
                  {state}
                </Text>
              </View>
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
  isToday = true,
}: {
  state: HabitsState | null;
  date: string;
  error: boolean;
  onToggle: (habit: Habit) => void;
  onOpenHabits: () => void;
  label: (habit: Habit) => string;
  isToday?: boolean;
}) {
  const { t } = useTranslation();
  const c = useColors();
  const light = useIsLight();
  const habits = state?.habits ?? [];
  return (
    <View style={{ backgroundColor: c.edCream, borderRadius: ED.cardRadius, padding: ED.pad, gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <DecorImage source={TANDA3_OBJECTS.inv01.row} size={48} />
        <Text accessibilityRole="header" style={[{ color: c.edOnCream }, edType('cardTitle')]}>
          {t(isToday ? 'editorial.planTitle' : 'editorial.planTitleDay')}
        </Text>
      </View>
      {error ? (
        <Text style={[{ color: c.edOnCream }, edType('body')]}>{t('editorial.planLoadError')}</Text>
      ) : habits.length === 0 ? (
        <View style={{ gap: 4 }}>
          <Text style={[{ color: c.edOnCream }, edType('body')]}>{state ? t(isToday ? 'editorial.planEmpty' : 'editorial.planEmptyDay') : t('common.loading')}</Text>
          {state && (
            <Pressable
              onPress={onOpenHabits}
              accessibilityRole="button"
              accessibilityLabel={t('editorial.planAdd')}
              style={({ pressed }) => ({ minHeight: 48, justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
            >
              <Text style={[{ color: c.edOnCream, textDecorationLine: 'underline' }, edType('button')]}>{t('editorial.planAdd')}</Text>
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
                aria-checked={done}
                accessibilityLabel={label(h) || t('editorial.habitUnnamed')}
                style={({ pressed }) => ({
                  minHeight: 56,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  borderTopWidth: i === 0 ? 0 : StyleSheet.hairlineWidth,
                  borderTopColor: c.edOnCreamMuted,
                  opacity: pressed ? 0.7 : 1,
                })}
              >
                <View style={{ width: 29, height: 29, borderRadius: 8, borderWidth: 1, borderColor: done ? c.edOnCream : c.edOnCreamMuted, alignItems: 'center', justifyContent: 'center', backgroundColor: done ? c.edOnCream : c.edCream, ...relief(done ? 'forest' : 'neutral', false, light) }}>
                  {done && <Ionicons name="checkmark" size={18} color={c.edCream} />}
                </View>
                <Text style={[{ flex: 1, color: c.edOnCream }, edType('body')]}>{label(h) || t('editorial.habitUnnamed')}</Text>
              </Pressable>
            );
          })}
          <Pressable onPress={onOpenHabits} accessibilityRole="button" accessibilityLabel={t('habits.title')} style={({ pressed }) => ({ minHeight: 48, justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
            <Text style={[{ color: c.edOnCream, textDecorationLine: 'underline' }, edType('button')]}>{t('habits.title')}</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}
