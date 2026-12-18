import type { ComponentProps, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, useWindowDimensions, View, type TextStyle } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { currentLocale } from '../i18n';
import { formatNumber, formatPercent } from '../lib/format';
import { useReducedMotion, useTween } from '../lib/motion';
import { percentOf, remainingOf, ringProgress, ringSizeFor, shareOf, TUDIA_RING, tuDiaLayout, tuDiaState } from '../lib/tuDia';
import { font, useColors, useIsLight } from '../theme';
import type { DaySummaryCard } from './today';
import { Text } from './typography';
import { useTextScale, WordFitText } from './ui';
import { G1_PALETTE, G1_SIZES } from './hoyG1';

/**
 * Hoy «Tu día, de un vistazo» in the editorial design (ChatGPT's `assets/ui/editorial-premium-v1/hoy-dia/`: tu-dia.css, tu-dia.js and
 * HOY-DIA.md, approved by Marcos, sala entry 948d89c). It takes exactly the props of `DaySummaryCard` and the screen computes every
 * number from the diary and the saved goals: nothing here is a sample. States: with data, empty (nothing logged is not a zero record)
 * and «Sin números» (meals in words, ring = meals logged / 4), each with its macro view of the ring.
 */
type Props = ComponentProps<typeof DaySummaryCard> & {
  /** G1 redesign (hoyG1.tsx): eyebrow, G1 colors and sizes, and the «Ver detalle del día» button. Off = the card as it was. */
  g1?: boolean;
  /** G1 only: the button under the macros; it takes the person to the detail of the day. */
  onDetail?: () => void;
};

/* Values of the design's CSS that have no `ed*` token (macro colors, ring track, sheen), per scheme. Everything else comes from the tokens. */
const DESIGN = {
  light: { track: '#E1E6DE', protein: '#A64A2E', carbs: '#748E69', fat: '#BD9161', sheen: 'rgba(255,255,255,0.686)', ringShadow: 'rgba(24,62,51,0.114)', cardShadow: 'rgba(24,62,51,0.09)', lip: undefined },
  dark: { track: '#345044', protein: '#FFB39F', carbs: '#A7C996', fat: '#E1BB8D', sheen: 'rgba(255,255,255,0.082)', ringShadow: 'rgba(24,62,51,0.114)', cardShadow: 'rgba(0,0,0,0.33)', lip: '#0A1511' },
} as const;

/* Weights of the CSS (450, 550, 630, 650) are mapped to the steps React Native has, as the theme does for ED_TYPE. */
const W = { regular: '400', medium: '500', semi: '600', bold: '700' } as const;

const RING_STROKE = 12;
const MACRO_STROKE = 7;
const MACRO_RADII = [59, 47, 35] as const;
const GOAL_MIN_HEIGHT = 54;

/** One arc of a ring in the 148 box of the design; it moves to a new value over 0.2 s (at once with reduced motion, see `useTween`). */
function Arc({ r, stroke, progress, color, track }: { r: number; stroke: number; progress: number; color: string; track: string }) {
  const shown = useTween(progress, 200);
  const circumference = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(shown, 1));
  const c = TUDIA_RING / 2;
  return (
    <>
      <Circle cx={c} cy={c} r={r} stroke={track} strokeWidth={stroke} fill="none" />
      {clamped > 0.001 && (
        <Circle
          cx={c}
          cy={c}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={circumference * (1 - clamped)}
          transform={`rotate(-90 ${c} ${c})`}
        />
      )}
    </>
  );
}

/** Four-point star of the «Sin números» ring (the design's ✦, drawn so it does not depend on a font). */
function Star({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Path d="M12 1.5 14.6 9.4 22.5 12 14.6 14.6 12 22.5 9.4 14.6 1.5 12 9.4 9.4Z" fill={color} />
    </Svg>
  );
}

/** Pencil of the goal button (17 px, 1.7 stroke, the design's path). */
function Pencil({ color }: { color: string }) {
  return (
    <Svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Path d="m5 17 1 3 3-1 10-10-4-4L5 17Z" />
      <Path d="m13 7 4 4" />
    </Svg>
  );
}

export function TuDiaCard({ totals, goals, empty, view, onToggleView, onEditGoal, hideNumbers = false, mealsLogged = 0, g1 = false, onDetail }: Props) {
  const { t } = useTranslation();
  const c = useColors();
  const light = useIsLight();
  const base = light ? DESIGN.light : DESIGN.dark;
  const gp = G1_PALETTE[light ? 'light' : 'dark'];
  const pal = g1 ? gp : { ink: c.text, muted: c.edMuted, line: c.edBorder, card: c.edCard, accent: c.edPeach };
  const d = g1 ? { ...base, track: gp.line, protein: gp.protein, carbs: gp.carbs, fat: gp.fat } : base;
  const locale = currentLocale();
  const scale = useTextScale();
  const { width } = useWindowDimensions();
  const reduced = useReducedMotion();
  const flow = tuDiaLayout(width, scale);
  // G1 keeps the ring beside the figures down to 320 (its sheet reflows, it does not stack); only large text stacks.
  const layout = g1 ? { ...flow, stacked: flow.large } : flow;
  const state = tuDiaState({ empty, hideNumbers });
  /** The app's text size setting; the phone's own size is applied by the Text component. Each size here scales exactly once. */
  const k = font.body / 16;
  const ty = (size: number, line: number, weight: TextStyle['fontWeight'], extra?: TextStyle): TextStyle => ({
    fontSize: Math.round(size * k),
    lineHeight: Math.round(size * line * k),
    fontWeight: weight,
    ...extra,
  });
  const tabular: TextStyle = { fontVariant: ['tabular-nums'] };
  // G1 ring: 142 (116 on the narrow phones) at normal text; it grows with the text like the old one.
  const ringBox = g1 ? Math.round((flow.compact ? G1_SIZES.ringCompact : G1_SIZES.ring) * Math.min(Math.max(scale, 1), 1.3)) : ringSizeFor(scale);
  const pad = layout.compact ? 16 : 20;

  const remaining = remainingOf(goals.kcal, totals.kcal);
  const balance = empty
    ? t('diary.noEntriesYet')
    : remaining.kind === 'left'
      ? t('diary.leftKcal', { amount: formatNumber(remaining.amount, locale) })
      : t('diary.aboveGoal', { amount: formatNumber(remaining.amount, locale) });
  const macros = [
    { key: 'protein', value: totals.protein, goal: goals.protein, color: d.protein },
    { key: 'carbs', value: totals.carbs, goal: goals.carbs, color: d.carbs },
    { key: 'fat', value: totals.fat, goal: goals.fat, color: d.fat },
  ] as const;
  const progress = ringProgress(state, { kcal: totals.kcal, goalKcal: goals.kcal, mealsLogged });

  const cardShadow = [`inset 0 1px 0 ${d.sheen}`, `0 2px 0 ${d.lip ?? pal.line}`, `0 13px 24px ${d.cardShadow}`].join(', ');
  const ringShadow = [`inset 0 1px 2px ${d.sheen}`, `0 2px 0 ${pal.line}`, `0 6px 10px ${d.ringShadow}`].join(', ');

  const titleText = (
    <Text
      accessibilityRole="header"
      style={[{ color: pal.ink, fontFamily: font.display }, ty(layout.compact ? 25 : 27, 1.1, W.bold, { letterSpacing: Math.round((layout.compact ? 25 : 27) * k * -0.025 * 100) / 100 })]}
    >
      {t('diary.atAGlance')}
    </Text>
  );

  const title = g1 ? (
    <View style={{ gap: 3 }}>
      <Text style={[{ color: pal.accent }, ty(16, 1.2, W.bold, { letterSpacing: 16 * k * 0.06 })]}>
        {t('diary.glanceEyebrow')}
      </Text>
      {titleText}
    </View>
  ) : (
    titleText
  );

  /* Card: warm panel with a soft sheen from the top-left corner, a hairline and a 2 px lip (the CSS box-shadow). */
  const shell = (children: ReactNode, label?: string) => (
    <View
      accessible={label ? true : undefined}
      accessibilityLabel={label}
      style={{ borderRadius: g1 ? (flow.compact ? G1_SIZES.radiusCompact : G1_SIZES.radius) : 23, borderWidth: 1, borderColor: pal.line, backgroundColor: pal.card, boxShadow: cardShadow }}
    >
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: g1 ? (flow.compact ? G1_SIZES.radiusCompact : G1_SIZES.radius) - 1 : 22, overflow: 'hidden' }]}>
        <Svg width="100%" height="100%" preserveAspectRatio="none">
          <Defs>
            <LinearGradient id="tdSheen" x1="0.29" y1="0" x2="0.71" y2="1">
              <Stop offset="0" stopColor="#FFFFFF" stopOpacity={light ? 0.686 : 0.082} />
              <Stop offset="0.33" stopColor="#FFFFFF" stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#tdSheen)" />
        </Svg>
      </View>
      <View style={{ padding: pad }}>
        <View style={{ marginBottom: layout.compact ? 13 : 19 }}>{title}</View>
        {children}
      </View>
    </View>
  );

  const sheenDisc = (
    <Svg width={ringBox} height={ringBox} viewBox={`0 0 ${TUDIA_RING} ${TUDIA_RING}`} style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <RadialGradient id="tdDisc" cx="0.38" cy="0.32" rx="0.55" ry="0.55" fx="0.38" fy="0.32">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={light ? 0.686 : 0.082} />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={74} cy={74} r={74} fill="url(#tdDisc)" />
    </Svg>
  );

  /* «Sin números»: the meals logged in words inside a full 148 ring (border 12), drawn as an arc of meals / 4; none when empty. */
  if (state === 'words' || state === 'wordsEmpty') {
    const words = state === 'wordsEmpty' ? t('noNumbers.empty') : t('noNumbers.meals', { count: mealsLogged });
    const hint = t('noNumbers.hint');
    return shell(
      <View style={{ alignItems: 'center', gap: 14, paddingHorizontal: 8, paddingTop: 4, paddingBottom: 2 }}>
        <View
          style={{ width: ringBox, height: ringBox, borderRadius: ringBox / 2, alignItems: 'center', justifyContent: 'center', boxShadow: `0 2px 0 ${pal.line}, 0 6px 10px ${d.ringShadow}` }}
        >
          <Svg width={ringBox} height={ringBox} viewBox={`0 0 ${TUDIA_RING} ${TUDIA_RING}`} style={StyleSheet.absoluteFill} pointerEvents="none">
            <Arc r={68} stroke={RING_STROKE} progress={progress} color={pal.accent} track={d.track} />
          </Svg>
          <View style={{ alignItems: 'center', gap: 3, paddingHorizontal: Math.round(10 * (ringBox / TUDIA_RING)), maxWidth: ringBox - 24 }}>
            <Star size={Math.round(23 * k)} color={pal.accent} />
            <Text style={[{ color: pal.ink, textAlign: 'center' }, ty(16, 1.13, W.bold)]}>{words}</Text>
          </View>
        </View>
        <Text style={[{ color: pal.muted, textAlign: 'center' }, ty(16, 1.35, W.regular)]}>{hint}</Text>
      </View>,
      `${words}. ${hint}`,
    );
  }

  const goalText = `${formatNumber(goals.kcal, locale)} ${t('common.kcal')}`;
  const ringLabel =
    view === 'kcal'
      ? empty
        ? `${t('diary.noEntriesYet')}. ${t('diary.changeGoalA11y', { goal: formatNumber(goals.kcal, locale) }).split('.')[0]}`
        : `${t('diary.ringKcal', { eaten: formatNumber(totals.kcal, locale), goal: formatNumber(goals.kcal, locale) })}. ${balance}`
      : macros.map((m) => `${t(`macros.${m.key}`)} ${formatPercent(percentOf(m.value, m.goal), locale)}`).join(', ');
  const centerWidth = Math.round((TUDIA_RING - 50) * (ringBox / TUDIA_RING));
  const macroWidth = Math.round((TUDIA_RING - 76) * (ringBox / TUDIA_RING));

  const ringButton = (
    <Pressable
      onPress={onToggleView}
      accessibilityRole="button"
      accessibilityLabel={ringLabel}
      accessibilityHint={t('diary.ringHint')}
      style={({ pressed }) => ({
        width: ringBox,
        height: ringBox,
        borderRadius: ringBox / 2,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: pal.card,
        boxShadow: pressed && !reduced ? `inset 0 2px 3px rgba(24,62,51,0.165), 0 1px 0 ${pal.line}` : ringShadow,
        // A 1 px press; with reduced motion nothing moves (the inner shadow alone shows it).
        transform: pressed && !reduced ? [{ translateY: 1 }] : [],
      })}
    >
      {sheenDisc}
      <Svg width={ringBox} height={ringBox} viewBox={`0 0 ${TUDIA_RING} ${TUDIA_RING}`} style={StyleSheet.absoluteFill} pointerEvents="none">
        {view === 'kcal' ? (
          <Arc r={59} stroke={RING_STROKE} progress={progress} color={pal.accent} track={d.track} />
        ) : (
          macros.map((m, i) => <Arc key={m.key} r={MACRO_RADII[i]} stroke={MACRO_STROKE} progress={shareOf(m.value, m.goal)} color={m.color} track={d.track} />)
        )}
      </Svg>
      {view === 'kcal' ? (
        <View style={{ width: centerWidth, alignItems: 'center', justifyContent: 'center' }}>
          {empty ? (
            <WordFitText text={t('diary.noEntriesShort')} style={{ color: pal.muted, textAlign: 'center', alignSelf: 'stretch', ...ty(16, 1.2, W.medium) }} />
          ) : (
            <>
              <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} style={[{ color: pal.ink, maxWidth: centerWidth }, ty(32, 1, W.bold, { ...tabular, letterSpacing: Math.round(32 * k * -0.04 * 100) / 100 })]}>
                {formatNumber(totals.kcal, locale)}
              </Text>
              <Text style={[{ color: pal.muted, marginTop: 3, textAlign: 'center' }, ty(16, 1.2, W.medium)]}>{t('common.kcal')}</Text>
            </>
          )}
        </View>
      ) : (
        <View style={{ width: macroWidth, alignItems: 'center', justifyContent: 'center' }}>
          {macros.map((m) => (
            <Text key={m.key} style={[{ color: pal.ink, textAlign: 'center' }, ty(16, 1.1, W.semi)]}>
              {`${t(`diary.macroInitial.${m.key}`)} ${formatPercent(percentOf(m.value, m.goal), locale)}`}
            </Text>
          ))}
        </View>
      )}
    </Pressable>
  );

  const goalButton = (
    <Pressable
      onPress={onEditGoal}
      accessibilityRole="button"
      accessibilityLabel={t('diary.changeGoalA11y', { goal: formatNumber(goals.kcal, locale) })}
      style={({ pressed }) => ({ minHeight: GOAL_MIN_HEIGHT, paddingVertical: 4, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 4, opacity: pressed ? 0.6 : 1 })}
    >
      <Text style={[{ color: pal.muted, width: '100%' }, ty(16, 1.25, W.regular)]}>{t('diary.goal')}</Text>
      <Text style={[{ color: pal.ink }, ty(18, 1.2, W.bold, tabular)]}>{goalText}</Text>
      <Pencil color={pal.accent} />
    </Pressable>
  );

  const remainingBlock = empty ? null : (
    <View accessible accessibilityLabel={balance} accessibilityLiveRegion="polite">
      <Text style={[{ color: pal.muted, marginTop: layout.compact ? 0 : 3 }, ty(16, 1.3, W.medium)]}>
        {remaining.kind === 'left' ? t('diary.leftLabel') : t('diary.aboveLabel')}
      </Text>
      <Text style={[{ color: pal.ink }, ty(layout.compact ? 19 : 21, 1.1, W.bold, tabular)]}>{`${formatNumber(remaining.amount, locale)} ${t('common.kcal')}`}</Text>
    </View>
  );

  const registered = empty ? null : <Text style={[{ color: pal.muted }, ty(16, 1.2, W.medium)]}>{t('diary.registered')}</Text>;

  const summary = layout.stacked ? (
    <View style={{ gap: 10 }}>
      <View style={{ alignItems: 'center', gap: 5 }}>
        {ringButton}
        {registered}
      </View>
      {layout.large ? (
        <View style={{ gap: 4 }}>
          {goalButton}
          {remainingBlock}
        </View>
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', columnGap: 12 }}>
          <View style={{ flex: 1, minWidth: 0 }}>{goalButton}</View>
          <View style={{ flex: 1, minWidth: 0 }}>{remainingBlock}</View>
        </View>
      )}
    </View>
  ) : (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 15, minWidth: 0 }}>
      <View style={{ width: TUDIA_RING, alignItems: 'center', gap: 5 }}>
        {ringButton}
        {registered}
      </View>
      <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
        {goalButton}
        {remainingBlock}
      </View>
    </View>
  );

  return shell(
    <>
      {summary}
      {empty ? (
        <View style={{ alignItems: 'center', paddingHorizontal: 8, paddingTop: 14, paddingBottom: 2 }}>
          <Text style={[{ color: pal.muted, textAlign: 'center' }, ty(16, 1.35, W.regular)]}>{t('diary.noEntriesYet')}</Text>
        </View>
      ) : (
        <>
          <View style={{ height: 1, backgroundColor: pal.line, marginVertical: 18 }} />
          <View style={{ gap: g1 ? (flow.compact ? 10 : 13) : 15 }}>
            {macros.map((m) => {
              const v = Math.round(m.value);
              const g = Math.round(m.goal);
              const over = g > 0 && v > g;
              return (
                <View
                  key={m.key}
                  accessible
                  accessibilityLabel={t('diary.macroA11y', { name: t(`macros.${m.key}`), value: v, goal: g }) + (over ? t('diary.macroOverA11y', { amount: v - g }) : '')}
                  style={{ gap: 6 }}
                >
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', columnGap: 10 }}>
                    <Text style={[{ color: pal.ink, flexShrink: 1 }, ty(16, 1.25, W.semi)]}>{t(`macros.${m.key}`)}</Text>
                    <Text style={[{ color: pal.ink }, ty(16, 1.25, W.bold, tabular)]}>{`${v} / ${g} g`}</Text>
                  </View>
                  {over ? <Text style={[{ color: c.warningText }, ty(16, 1.25, W.bold)]}>{t('diary.macroOver', { amount: v - g })}</Text> : null}
                  <View style={{ height: g1 ? 9 : 8, borderRadius: 99, backgroundColor: d.track, overflow: 'hidden' }}>
                    <View style={{ width: `${shareOf(m.value, m.goal) * 100}%`, height: '100%', borderRadius: 99, backgroundColor: m.color }} />
                  </View>
                </View>
              );
            })}
          </View>
        </>
      )}
      {g1 && onDetail ? (
        <Pressable
          onPress={onDetail}
          accessibilityRole="button"
          accessibilityLabel={t('diary.seeDayDetail')}
          style={({ pressed }) => ({
            minHeight: 48,
            marginTop: 16,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: pal.line,
            backgroundColor: gp.bg,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            columnGap: 10,
            paddingHorizontal: 12,
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <Text style={[{ color: pal.ink, flexShrink: 1, textAlign: 'center' }, ty(16, 1.2, W.bold)]}>{t('diary.seeDayDetail')}</Text>
          <Text accessibilityElementsHidden importantForAccessibility="no" style={[{ color: pal.accent }, ty(22, 1, W.regular)]}>
            →
          </Text>
        </Pressable>
      ) : null}
    </>,
  );
}
