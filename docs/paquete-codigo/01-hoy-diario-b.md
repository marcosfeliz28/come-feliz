# Come Feliz — paquete 01-hoy-diario-b: Hoy y diario

Candidato: `wt/cand15` (fe10a6bb). Parte 2 de 3 de esta área.
Formato: cada archivo va tras `### FILE: <ruta> (commit <sha del último cambio>)` y lleva numeración `  N| código`. Cita siempre `archivo:línea`. Si algo no está aquí, di «no está en el paquete».

Archivos de este paquete:
- src/components/charts.tsx
- src/components/hoyEditorial.tsx
- src/components/hoyG1.tsx
- src/components/progresoEditorial.tsx
- src/components/seguimientoEditorial.tsx
- src/components/today.tsx
- src/db/index.ts
- src/db/integrity.ts
- src/db/migrate.ts
- src/db/planRepo.ts
- src/db/repo.ts
- src/db/schema.ts
- src/lib/chartData.ts
- src/lib/chartLayout.ts
- src/lib/compareRecords.ts
- src/lib/consistency.ts
- src/lib/dates.ts
- src/lib/dayChange.ts
- src/lib/diaryNavigation.ts
- src/lib/fasting.ts
- src/lib/format.ts
- src/lib/goalNotes.ts
- src/lib/habits.ts
- src/lib/hoyLayout.ts
- src/lib/monthSummary.ts
- src/lib/periods.ts
- src/lib/streak.ts
- src/lib/summary.ts
- src/lib/trend.ts
- src/lib/tuDia.ts
- src/lib/types.ts
- src/lib/undoRetention.ts
- src/lib/validate.ts
- src/lib/weeklyReview.ts

---

### FILE: src/components/charts.tsx (commit b81cd5c0)
```tsx
  1| import { useState } from 'react';
  2| import { useTranslation } from 'react-i18next';
  3| import { Pressable, useWindowDimensions, View, type LayoutChangeEvent } from 'react-native';
  4| import { Text } from './typography';
  5| import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';
  6| 
  7| import { axisTicks, rangeTicks } from '../lib/chartData';
  8| import { percentsTo100 } from '../lib/format';
  9| import { useTween } from '../lib/motion';
 10| import { webPressed } from '../lib/webA11y';
 11| import { font, FONT_FAMILY, radius, spacing, typeSize, useColors } from '../theme';
 12| import { axisFontSize, dayLabelSize } from '../lib/chartLayout';
 13| 
 14| /** Size of the text inside charts (axes, values, dates): nothing under 16 (plan of 25 Nov 2026). */
 15| 
 16| /** One ring of a progress chart; the arc moves smoothly to a new value (at once with reduced motion). */
 17| function Arc({ center, r, stroke, progress, color }: { center: number; r: number; stroke: number; progress: number; color: string }) {
 18|   const c = useColors();
 19|   const shown = useTween(progress, 700);
 20|   const circumference = 2 * Math.PI * r;
 21|   const clamped = Math.max(0, Math.min(shown, 1));
 22|   return (
 23|     <>
 24|       <Circle cx={center} cy={center} r={r} stroke={c.track} strokeWidth={stroke} fill="none" />
 25|       {clamped > 0.001 && (
 26|         <Circle
 27|           cx={center}
 28|           cy={center}
 29|           r={r}
 30|           stroke={color}
 31|           strokeWidth={stroke}
 32|           fill="none"
 33|           strokeLinecap="round"
 34|           strokeDasharray={`${circumference} ${circumference}`}
 35|           strokeDashoffset={circumference * (1 - clamped)}
 36|           transform={`rotate(-90 ${center} ${center})`}
 37|         />
 38|       )}
 39|     </>
 40|   );
 41| }
 42| 
 43| /** Calorie ring: shows the eaten share of the goal; turns red when over. */
 44| export function ProgressRing({
 45|   progress,
 46|   size = 170,
 47|   stroke = 14,
 48|   color,
 49|   overColor,
 50|   children,
 51| }: {
 52|   progress: number;
 53|   size?: number;
 54|   stroke?: number;
 55|   color?: string;
 56|   /** Color once past 100 % (red unless given: Today keeps its green, without judging). */
 57|   overColor?: string;
 58|   children?: React.ReactNode;
 59| }) {
 60|   const c = useColors();
 61|   return (
 62|     <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
 63|       <Svg width={size} height={size} style={{ position: 'absolute' }}>
 64|         <Arc center={size / 2} r={(size - stroke) / 2} stroke={stroke} progress={progress} color={progress > 1 ? (overColor ?? c.danger) : (color ?? c.primary)} />
 65|       </Svg>
 66|       {children}
 67|     </View>
 68|   );
 69| }
 70| 
 71| /** Concentric rings, outermost first (e.g. protein, carbs and fat against their goals). */
 72| export function MultiRing({
 73|   rings,
 74|   size = 170,
 75|   stroke = 12,
 76|   gap = 4,
 77|   children,
 78| }: {
 79|   rings: { progress: number; color: string }[];
 80|   size?: number;
 81|   stroke?: number;
 82|   gap?: number;
 83|   children?: React.ReactNode;
 84| }) {
 85|   return (
 86|     <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
 87|       <Svg width={size} height={size} style={{ position: 'absolute' }}>
 88|         {rings.map((ring, i) => (
 89|           <Arc key={i} center={size / 2} r={(size - stroke) / 2 - i * (stroke + gap)} stroke={stroke} progress={ring.progress} color={ring.color} />
 90|         ))}
 91|       </Svg>
 92|       {children}
 93|     </View>
 94|   );
 95| }
 96| 
 97| export function MacroBar({ label, value, goal, color, unit = 'g' }: { label: string; value: number; goal: number; color: string; unit?: string }) {
 98|   const c = useColors();
 99|   const pct = goal > 0 ? Math.min(value / goal, 1) : 0;
100|   return (
101|     <View style={{ flex: 1, gap: 6 }}>
102|       <Text style={{ color: c.textMuted, fontSize: font.small, fontWeight: '600' }} numberOfLines={1}>
103|         {label}
104|       </Text>
105|       <View style={{ height: 8, backgroundColor: c.track, borderRadius: radius.pill, overflow: 'hidden' }}>
106|         <View style={{ width: `${pct * 100}%`, height: '100%', backgroundColor: color, borderRadius: radius.pill }} />
107|       </View>
108|       <Text style={{ color: c.text, fontSize: font.small, fontWeight: '600' }}>
109|         {Math.round(value)}
110|         <Text style={{ color: c.textMuted, fontWeight: '400' }}>
111|           {' '}
112|           / {Math.round(goal)} {unit}
113|         </Text>
114|       </Text>
115|     </View>
116|   );
117| }
118| 
119| function useWidth(): [number, (e: LayoutChangeEvent) => void] {
120|   const [width, setWidth] = useState(0);
121|   return [width, (e) => setWidth(e.nativeEvent.layout.width)];
122| }
123| 
124| /** Smallest touch target side (px). */
125| export const MIN_TARGET = 44;
126| 
127| /**
128|  * Where a bar's touch column sits. With a week of bars (7 or fewer) a column narrower than 44 px is
129|  * widened to 44, centered on its slot and kept inside the chart: the bars look the same. With many bars
130|  * the columns stay at their slot width, so neighbours do not cover each other.
131|  */
132| export function columnBox(i: number, slot: number, axisW: number, width: number, count: number): { left: number; width: number } {
133|   const center = axisW + i * slot + slot / 2;
134|   const w = count <= 7 ? Math.max(slot, MIN_TARGET) : slot;
135|   const left = Math.min(Math.max(center - w / 2, 0), Math.max(width - w, 0));
136|   return { left, width: w };
137| }
138| 
139| /** A bar with a 4 px rounded top and a square foot on the baseline. */
140| function barPath(x: number, y: number, w: number, h: number): string {
141|   const r = Math.min(4, w / 2, h);
142|   return `M${x} ${y + h}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h}Z`;
143| }
144| 
145| export type ChartBar = {
146|   /** Under the bar (e.g. «Mié» and «30/9»); shown every `labelEvery` bars. */
147|   label: string;
148|   sublabel?: string;
149|   /** What a screen reader and the readout say for this bar (e.g. «miércoles 30 sept»). */
150|   longLabel: string;
151|   /** Null: no record (no bar, and said in words). */
152|   value: number | null;
153| };
154| 
155| /**
156|  * Calories per day (or per week) for Progreso (redesign PRO02, dataviz guide): round ticks on a
157|  * hairline grid, the person's goal as a solid labeled line, one terracotta bar per period (never red
158|  * for going over), values on the bars only when there are few. Each bar can be tapped or reached
159|  * with a screen reader, and «Ver tabla» lists every value in words.
160|  */
161| export function CalorieChart({
162|   bars,
163|   goal,
164|   goalLabel,
165|   formatValue,
166|   noRecord,
167|   hint,
168|   tableLabels,
169|   labelEvery = 1,
170|   showValues = false,
171|   height = 200,
172| }: {
173|   bars: ChartBar[];
174|   goal: number;
175|   goalLabel: string;
176|   formatValue: (v: number) => string;
177|   noRecord: string;
178|   hint: string;
179|   tableLabels: { show: string; hide: string };
180|   labelEvery?: number;
181|   showValues?: boolean;
182|   height?: number;
183| }) {
184|   const c = useColors();
185|   const { fontScale } = useWindowDimensions();
186|   // Axis text: the caption role with the phone's text size (was a fixed 16, larger than the body).
187|   const AXIS_FONT = axisFontSize(typeSize('caption'), fontScale);
188|   const [width, onLayout] = useWidth();
189|   const [selected, setSelected] = useState<number | null>(null);
190|   const [table, setTable] = useState(false);
191|   const axisW = 54;
192|   const top = showValues ? 22 : 12;
193|   const labelH = bars.some((b) => b.sublabel) ? 44 : 24;
194|   const plotH = height - top - labelH;
195|   const ticks = axisTicks(Math.max(goal, ...bars.map((b) => b.value ?? 0), 1));
196|   const maxTick = ticks[ticks.length - 1];
197|   const plotW = Math.max(0, width - axisW);
198|   const slot = bars.length > 0 ? plotW / bars.length : 0;
199|   const barW = Math.max(3, Math.min(24, slot * 0.6));
200|   const yOf = (v: number) => top + plotH - (v / maxTick) * plotH;
201|   // On a narrow chart the dates under neighbouring bars run into each other: then every other bar carries one.
202|   const subEvery = slot < AXIS_FONT * 3.2 ? Math.max(labelEvery, 2) : labelEvery;
203|   const sel = selected !== null ? bars[selected] : null;
204|   // Labels sit under their bar; with thin bars (labels every few) the first and last ones are kept
205|   // inside the chart, aligned to its edges.
206|   const labelAt = (i: number): { x: number; textAnchor: 'start' | 'middle' | 'end' } =>
207|     labelEvery > 1 && i === bars.length - 1
208|       ? { x: width - 1, textAnchor: 'end' }
209|       : labelEvery > 1 && i === 0
210|         ? { x: axisW + 1, textAnchor: 'start' }
211|         : { x: axisW + i * slot + slot / 2, textAnchor: 'middle' };
212| 
213|   return (
214|     <View style={{ gap: spacing.sm }}>
215|       {/* What the tapped bar says, in words (the same as the table). */}
216|       <Text accessibilityLiveRegion="polite" style={{ color: sel ? c.text : c.textMuted, fontSize: font.small, fontWeight: sel ? '600' : '400', minHeight: 20 }}>
217|         {sel ? `${sel.longLabel}: ${sel.value === null ? noRecord : formatValue(sel.value)}` : hint}
218|       </Text>
219|       <View onLayout={onLayout} style={{ height }}>
220|         {width > 0 && (
221|           <>
222|             <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute' }}>
223|               <Svg width={width} height={height}>
224|                 {ticks.map((tk) => (
225|                   <Line key={`g${tk}`} x1={axisW} x2={width} y1={yOf(tk)} y2={yOf(tk)} stroke={c.border} strokeWidth={1} />
226|                 ))}
227|                 {ticks.map((tk) => (
228|                   <SvgText fontFamily={FONT_FAMILY} key={`t${tk}`} x={axisW - 6} y={yOf(tk) + 5} fontSize={AXIS_FONT} fill={c.textMuted} textAnchor="end">
229|                     {formatAxis(tk)}
230|                   </SvgText>
231|                 ))}
232|                 {bars.map((b, i) => {
233|                   if (b.value === null || b.value <= 0) return null;
234|                   const h = Math.max(2, (b.value / maxTick) * plotH);
235|                   const x = axisW + i * slot + (slot - barW) / 2;
236|                   return <Path key={`b${i}`} d={barPath(x, top + plotH - h, barW, h)} fill={selected === i ? c.brand : c.primary} />;
237|                 })}
238|                 {showValues &&
239|                   bars.map((b, i) =>
240|                     b.value !== null && b.value > 0 ? (
241|                       <SvgText fontFamily={FONT_FAMILY} key={`v${i}`} x={axisW + i * slot + slot / 2} y={Math.max(AXIS_FONT, yOf(b.value) - 5)} fontSize={AXIS_FONT} fontWeight="600" fill={c.text} textAnchor="middle">
242|                         {formatAxis(b.value)}
243|                       </SvgText>
244|                     ) : null,
245|                   )}
246|                 {goal > 0 && (
247|                   <>
248|                     <Line x1={axisW} x2={width} y1={yOf(goal)} y2={yOf(goal)} stroke={c.brand} strokeWidth={1.5} />
249|                     <SvgText fontFamily={FONT_FAMILY} x={width - 2} y={yOf(goal) - 5} fontSize={AXIS_FONT} fontWeight="600" fill={c.brand} textAnchor="end">
250|                       {goalLabel}
251|                     </SvgText>
252|                   </>
253|                 )}
254|                 {bars.map((b, i) =>
255|                   (bars.length - 1 - i) % labelEvery === 0 ? (
256|                     <SvgText fontFamily={FONT_FAMILY} key={`l${i}`} {...labelAt(i)} y={top + plotH + 18} fontSize={labelEvery === 1 ? dayLabelSize(slot, AXIS_FONT) : AXIS_FONT} fill={c.textMuted}>
257|                       {b.label}
258|                     </SvgText>
259|                   ) : null,
260|                 )}
261|                 {bars.map((b, i) =>
262|                   b.sublabel && (bars.length - 1 - i) % subEvery === 0 ? (
263|                     <SvgText fontFamily={FONT_FAMILY} key={`s${i}`} {...(subEvery > 1 && i === bars.length - 1 ? { x: width - 1, textAnchor: 'end' as const } : labelAt(i))} y={top + plotH + 38} fontSize={AXIS_FONT} fill={c.textMuted}>
264|                       {b.sublabel}
265|                     </SvgText>
266|                   ) : null,
267|                 )}
268|               </Svg>
269|             </View>
270|             {/* Each period's whole column can be touched (bigger than its bar) and read aloud. */}
271|             {bars.map((b, i) => (
272|               <Pressable
273|                 key={`p${i}`}
274|                 onPress={() => setSelected((s) => (s === i ? null : i))}
275|                 accessibilityRole="button"
276|                 accessibilityState={{ selected: selected === i }}
277|                 {...webPressed(selected === i)}
278|                 accessibilityLabel={`${b.longLabel}: ${b.value === null ? noRecord : formatValue(b.value)}`}
279|                 style={{ position: 'absolute', ...columnBox(i, slot, axisW, width, bars.length), top: 0, height }}
280|               />
281|             ))}
282|           </>
283|         )}
284|       </View>
285|       <Pressable
286|         onPress={() => setTable((v) => !v)}
287|         accessibilityRole="button"
288|         accessibilityState={{ expanded: table }}
289|         style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 48, alignSelf: 'flex-start', opacity: pressed ? 0.6 : 1 })}
290|       >
291|         <Text style={{ color: c.primary, fontSize: typeSize('label'), fontWeight: '600' }}>{table ? tableLabels.hide : tableLabels.show}</Text>
292|       </Pressable>
293|       {table && (
294|         <View>
295|           {bars.map((b, i) => (
296|             <View
297|               key={`r${i}`}
298|               accessible
299|               accessibilityLabel={`${b.longLabel}: ${b.value === null ? noRecord : formatValue(b.value)}`}
300|               style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md, paddingVertical: 6, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: c.border }}
301|             >
302|               <Text style={{ flex: 1, color: c.text, fontSize: font.small }}>{b.longLabel}</Text>
303|               <Text style={{ color: b.value === null ? c.textMuted : c.text, fontSize: font.small, fontWeight: b.value === null ? '400' : '600', fontVariant: ['tabular-nums'] }}>
304|                 {b.value === null ? noRecord : formatValue(b.value)}
305|               </Text>
306|             </View>
307|           ))}
308|         </View>
309|       )}
310|     </View>
311|   );
312| }
313| 
314| /** Axis numbers without decimals and with thousands grouped (1,000 / 2,000). */
315| function formatAxis(v: number): string {
316|   return Math.round(v).toLocaleString('en-US');
317| }
318| 
319| /**
320|  * Weight (or a measurement) over time, each point at its date (redesign PES02, dataviz guide): round
321|  * ticks on a hairline grid around the values, every weigh-in as a dot with a ring, and the trend as a
322|  * 2 px line only when there is one (`trend`, decided by the screen). Without a trend the dots stay
323|  * apart: nothing is drawn between days that have no weigh-in. The last value is labeled; the screen's
324|  * history list is the table.
325|  */
326| export function LineChart({
327|   points,
328|   trend,
329|   height = 180,
330|   formatValue,
331|   accessibilityLabel,
332|   legend,
333| }: {
334|   points: { x: number; value: number; label?: string }[];
335|   /** Smoothed values, one per point; omitted while there is no trend yet. */
336|   trend?: number[];
337|   height?: number;
338|   formatValue: (v: number) => string;
339|   accessibilityLabel?: string;
340|   /** Names of the dots and the line, shown when the trend is drawn. */
341|   legend?: { points: string; trend: string };
342| }) {
343|   const c = useColors();
344|   const { t } = useTranslation();
345|   const { fontScale } = useWindowDimensions();
346|   const AXIS_FONT = axisFontSize(typeSize('caption'), fontScale);
347|   const [width, onLayout] = useWidth();
348|   if (points.length === 0) return null;
349|   const smooth = trend && trend.length === points.length ? trend : null;
350|   const vs = [...points.map((p) => p.value), ...(smooth ?? [])];
351|   const ticks = rangeTicks(Math.min(...vs), Math.max(...vs));
352|   const lo = ticks[0];
353|   const hi = ticks[ticks.length - 1];
354|   const decimals = ticks.length > 1 && ticks[1] - ticks[0] < 1 ? 1 : 0;
355|   const axisW = 54;
356|   const padR = 12;
357|   const top = 22;
358|   const bottom = 26;
359|   const plotH = height - top - bottom;
360|   const xs = points.map((p) => p.x);
361|   const minX = Math.min(...xs);
362|   const maxX = Math.max(...xs);
363|   const plotW = Math.max(0, width - axisW - padR);
364|   const px = (x: number) => (maxX === minX ? axisW + plotW / 2 : axisW + 8 + ((x - minX) / (maxX - minX)) * (plotW - 16));
365|   const py = (v: number) => top + (1 - (v - lo) / (hi - lo || 1)) * plotH;
366|   const d = smooth ? points.map((p, i) => `${i === 0 ? 'M' : 'L'}${px(p.x).toFixed(1)},${py(smooth[i]).toFixed(1)}`).join(' ') : '';
367|   const first = points[0];
368|   const last = points[points.length - 1];
369|   // The latest weigh-in is labelled beside its own dot (left of it, above, or below near the top),
370|   // never the trend's value next to a dot that says something else.
371|   const lastY = py(last.value);
372|   const lastLabelY = lastY - 10 < 18 ? lastY + 20 : lastY - 10;
373|   // A screen reader hears the values too, not only what the chart is (TalkBack/VoiceOver read nothing inside the drawing).
374|   const when = (label?: string) => (label ? ` (${label})` : '');
375|   const values =
376|     points.length > 1
377|       ? t('chart.valuesRange', { first: formatValue(first.value), firstDate: when(first.label), last: formatValue(last.value), lastDate: when(last.label) })
378|       : t('chart.valueOne', { last: formatValue(last.value), lastDate: when(last.label) });
379|   const fullLabel = accessibilityLabel ? `${accessibilityLabel}. ${values}` : values;
380|   return (
381|     <View style={{ gap: spacing.sm }}>
382|       {smooth && legend && (
383|         <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
384|           <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
385|             <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c.textMuted }} />
386|             <Text style={{ color: c.textMuted, fontSize: font.meta }}>{legend.points}</Text>
387|           </View>
388|           <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
389|             <View style={{ width: 14, height: 2, borderRadius: 1, backgroundColor: c.brand }} />
390|             <Text style={{ color: c.textMuted, fontSize: font.meta }}>{legend.trend}</Text>
391|           </View>
392|         </View>
393|       )}
394|       <View onLayout={onLayout} style={{ height }} accessible accessibilityRole="image" accessibilityLabel={fullLabel}>
395|         {width > 0 && (
396|           <Svg width={width} height={height}>
397|             {ticks.map((tk) => (
398|               <Line key={`g${tk}`} x1={axisW} x2={width - padR} y1={py(tk)} y2={py(tk)} stroke={c.border} strokeWidth={1} />
399|             ))}
400|             {ticks.map((tk) => (
401|               <SvgText fontFamily={FONT_FAMILY} key={`t${tk}`} x={axisW - 6} y={py(tk) + 5} fontSize={AXIS_FONT} fill={c.textMuted} textAnchor="end">
402|                 {tk.toFixed(decimals)}
403|               </SvgText>
404|             ))}
405|             {smooth && <Path d={d} stroke={c.brand} strokeWidth={2} fill="none" strokeLinejoin="round" strokeLinecap="round" />}
406|             {points.map((p, i) => (
407|               <Circle
408|                 key={i}
409|                 cx={px(p.x)}
410|                 cy={py(p.value)}
411|                 r={points.length > 30 ? 3 : 4}
412|                 fill={smooth ? c.textMuted : c.brand}
413|                 stroke={c.surface}
414|                 strokeWidth={2}
415|               />
416|             ))}
417|             <SvgText
418|               fontFamily={FONT_FAMILY}
419|               x={points.length > 1 ? px(last.x) - 8 : px(last.x)}
420|               y={lastLabelY}
421|               fontSize={AXIS_FONT}
422|               fontWeight="600"
423|               fill={c.text}
424|               textAnchor={points.length > 1 ? 'end' : 'middle'}
425|             >
426|               {formatValue(last.value)}
427|             </SvgText>
428|             {first.label && (
429|               <SvgText fontFamily={FONT_FAMILY} x={px(first.x)} y={height - 5} fontSize={AXIS_FONT} fill={c.textMuted} textAnchor={points.length > 1 ? 'start' : 'middle'}>
430|                 {first.label}
431|               </SvgText>
432|             )}
433|             {last.label && points.length > 1 && (
434|               <SvgText fontFamily={FONT_FAMILY} x={px(last.x)} y={height - 5} fontSize={AXIS_FONT} fill={c.textMuted} textAnchor="end">
435|                 {last.label}
436|               </SvgText>
437|             )}
438|           </Svg>
439|         )}
440|       </View>
441|     </View>
442|   );
443| }
444| 
445| /** Horizontal stacked bar showing the calorie share of each macro. */
446| export function MacroSplit({
447|   protein,
448|   carbs,
449|   fat,
450|   labels,
451|   under = false,
452| }: {
453|   protein: number;
454|   carbs: number;
455|   fat: number;
456|   labels: { protein: string; carbs: string; fat: string };
457|   /** Percentages under their own part of the bar instead of a legend (the names are said above it). */
458|   under?: boolean;
459| }) {
460|   const c = useColors();
461|   // Whole percentages that add up to 100 (largest remainder): 26 / 39 / 35, never 26 / 39 / 36.
462|   const pcts = percentsTo100([protein, carbs, fat]);
463|   const parts = [
464|     { key: 'protein', value: protein, pct: pcts[0], color: c.protein, ink: c.protein, label: labels.protein },
465|     { key: 'carbs', value: carbs, pct: pcts[1], color: c.carbs, ink: c.carbsText, label: labels.carbs },
466|     { key: 'fat', value: fat, pct: pcts[2], color: c.fat, ink: c.fatText, label: labels.fat },
467|   ];
468|   return (
469|     <View style={{ gap: spacing.sm }}>
470|       <View style={{ flexDirection: 'row', height: 14, borderRadius: radius.pill, overflow: 'hidden', backgroundColor: c.track }}>
471|         {parts.map((p) => (
472|           <View key={p.key} style={{ flex: p.value, backgroundColor: p.color }} />
473|         ))}
474|       </View>
475|       {under ? (
476|         <View
477|           style={{ flexDirection: 'row' }}
478|           accessible
479|           accessibilityLabel={parts.map((p) => `${p.label} ${p.pct} %`).join(', ')}
480|         >
481|           {parts.map((p) => (
482|             // A small part still gets room for its number: at «Muy grande» «16 %» is wider than 16 % of a 320 dp card (29 Nov 2026).
483|             <View key={p.key} style={{ flex: Math.max(p.value, (protein + carbs + fat) * 0.16), minWidth: Math.ceil(font.small * 2.8), alignItems: 'center' }}>
484|               <Text numberOfLines={1} style={{ color: c.text, fontSize: font.small, fontVariant: ['tabular-nums'] }}>{`${p.pct}\u00A0%`}</Text>
485|             </View>
486|           ))}
487|         </View>
488|       ) : (
489|       <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg, rowGap: spacing.xs }}>
490|         {parts.map((p) => (
491|           <View key={p.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
492|             <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: p.color }} />
493|             {/* The name in its own color (the AA text variant, point 87) and the share in plain text: never color alone. */}
494|             <Text style={{ color: c.text, fontSize: font.small }}>
495|               <Text style={{ color: p.ink, fontWeight: '600' }}>{p.label}</Text>
496|               {`\u00A0${p.pct}\u00A0%`}
497|             </Text>
498|           </View>
499|         ))}
500|       </View>
501|       )}
502|     </View>
503|   );
504| }
```

### FILE: src/components/hoyEditorial.tsx (commit 33b50202)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { useId, useRef, useState, type ReactNode } from 'react';
  3| import { useTranslation } from 'react-i18next';
  4| import { Alert, Pressable, StyleSheet, useWindowDimensions, View, type ImageSourcePropType, type TextStyle } from 'react-native';
  5| import { useSafeAreaInsets } from 'react-native-safe-area-context';
  6| import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
  7| 
  8| import { currentLocale } from '../i18n';
  9| import { mealArtFor } from '../lib/foodArt';
 10| import { MEAL_ART } from '../lib/mealIcons';
 11| import { mealPhotoFor } from '../lib/foodPhotoMatch';
 12| import { formatNumber } from '../lib/format';
 13| import { isDone, type Habit, type HabitsState } from '../lib/habits';
 14| import { BALANCE_LABEL_MIN_SIZE, fitLabelSize, HOY_HERO_STACKED_PHOTO_HEIGHT, HOY_STACK_FONT_SCALE, shouldStackHoyHero, shouldStackBalance, shouldStackMeals, waterScaleMarks, waterScalePlan, waterScaleRowHeight } from '../lib/hoyLayout';
 15| import { relief } from '../lib/relief';
 16| import { parseDecimal } from '../lib/units';
 17| import { MEAL_TYPES, type LogEntry, type MealType } from '../lib/types';
 18| import { ED_RADIUS, edType, isWide, useColors, useIsLight } from '../theme';
 19| import { CardTitle, CoverPhoto, DisplayText, ED, EdBrand, EdButton, EdCard, Fade } from './editorial';
 20| import { ED_PHOTOS } from './editorialPhotos';
 21| import { FoodArt } from './FoodArt';
 22| import { Text } from './typography';
 23| import { TANDA3_OBJECTS } from './approvedObjects';
 24| import { Button, DecorImage, Field, IconButton } from './ui';
 25| import { ScreenImage } from './ScreenImage';
 26| 
 27| const GLASS_ML = 250;
 28| const MAX_WATER_ML = 10000;
 29| /** Final glass-of-water photo (ChatGPT H0, 25 Nov 2026); the number and the scale stay live. */
 30| const WATER_GLASS = require('../../assets/water/vaso-agua.webp') as ImageSourcePropType;
 31| 
 32| /** Deep forest of the dark page (`edBackground`, dark): the scrim fades the photo into it, so it reads as part of the card. */
 33| const SCRIM_COLOR = '#0B1713';
 34| 
 35| /**
 36|  * A soft dark gradient behind the white text of «Movimiento en tu rutina» only (audit A, 28 Nov 2026): at 320 the title crossed
 37|  * the light grey sky of the approved photo with weak contrast. It starts clear above the text block, reaches `TEXT_SCRIM_ALPHA`
 38|  * just above the title and stays there; the photo itself is untouched. Decorative, never reachable.
 39|  */
 40| const TEXT_SCRIM_ALPHA = 0.64;
 41| /** Height of the soft edge that reaches above the text block; the block itself sits on the full alpha. */
 42| const TEXT_SCRIM_RISE = 76;
 43| function TextScrim() {
 44|   const id = useId().replace(/[^a-zA-Z0-9]/g, '');
 45|   return (
 46|     <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, top: -TEXT_SCRIM_RISE }}>
 47|       <Svg width="100%" height={TEXT_SCRIM_RISE} preserveAspectRatio="none">
 48|         <Defs>
 49|           <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
 50|             <Stop offset="0" stopColor={SCRIM_COLOR} stopOpacity={0} />
 51|             <Stop offset="0.55" stopColor={SCRIM_COLOR} stopOpacity={TEXT_SCRIM_ALPHA * 0.28} />
 52|             <Stop offset="1" stopColor={SCRIM_COLOR} stopOpacity={TEXT_SCRIM_ALPHA} />
 53|           </LinearGradient>
 54|         </Defs>
 55|         <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
 56|       </Svg>
 57|       <View style={{ flex: 1, backgroundColor: SCRIM_COLOR, opacity: TEXT_SCRIM_ALPHA }} />
 58|     </View>
 59|   );
 60| }
 61| 
 62| /**
 63|  * «Movimiento en tu rutina»: the big card on the left of the dark design, with ChatGPT's approved walking photo (06). It opens
 64|  * «Entrenar». The light design has no such card: its hero photo is the same one.
 65|  */
 66| export function MoveRoutineCard({ onPress }: { onPress: () => void }) {
 67|   const { t } = useTranslation();
 68|   const c = useColors();
 69|   return (
 70|     <Pressable
 71|       onPress={onPress}
 72|       accessibilityRole="button"
 73|       accessibilityLabel={`${t('editorial.moveCardTitle')}. ${t('editorial.moveCardText')}`}
 74|       accessibilityHint={t('editorial.moveCardOpen')}
 75|       style={({ pressed }) => ({ flex: 1, minHeight: 320, borderRadius: ED.photoRadius, overflow: 'hidden', borderWidth: 1, borderColor: c.edBorder, justifyContent: 'flex-end', opacity: pressed ? 0.9 : 1 })}
 76|     >
 77|       <CoverPhoto source={ED_PHOTOS.walk.large} ratio={ED_PHOTOS.walk.ratio} focusX={0.62} focusY={0.4} />
 78|       <Fade color={c.edBackground} from={0} to={0.92} style={{ top: '38%' }} />
 79|       <View style={{ padding: ED.padCompact, gap: 8 }}>
 80|         <TextScrim />
 81|         <Text accessibilityRole="header" style={[{ color: '#FFFFFF' }, edType('cardTitle')]}>
 82|           {t('editorial.moveCardTitle')}
 83|         </Text>
 84|         <View style={{ gap: 8 }}>
 85|           <Text style={[{ color: '#FFFFFF' }, edType('body')]}>{t('editorial.moveCardText')}</Text>
 86|           <View style={{ alignSelf: 'flex-end', width: 48, height: 48, borderRadius: 24, backgroundColor: c.edMint, alignItems: 'center', justifyContent: 'center' }}>
 87|             <Ionicons name="arrow-forward" size={26} color={c.edOnMint} />
 88|           </View>
 89|         </View>
 90|       </View>
 91|     </Pressable>
 92|   );
 93| }
 94| 
 95| /**
 96|  * The top of the light «Hoy»: ChatGPT's walking photo behind «Come Feliz», the day's title, the short terracotta rule and the
 97|  * subtitle, melting into the page at the bottom. The texts stay in the left column; the walker is on the right.
 98|  */
 99| export function HoyHeroLight({ title, subtitle, right, below }: { title: string; subtitle: string; right?: ReactNode; below?: ReactNode }) {
100|   const c = useColors();
101|   const insets = useSafeAreaInsets();
102|   const { fontScale, width } = useWindowDimensions();
103|   const stacked = shouldStackHoyHero(fontScale);
104|   const text = (
105|     <View style={{ paddingHorizontal: ED.inset, gap: 4, paddingTop: 8, maxWidth: stacked ? undefined : '62%' }}>
106|       <DisplayText accessibilityRole="header" numberOfLines={stacked ? undefined : 2} style={[{ color: c.text }, edType('screenTitle', { wide: isWide(width) })]}>
107|         {title}
108|       </DisplayText>
109|       <View style={{ width: 52, height: 3, borderRadius: 2, backgroundColor: c.edPeach, marginVertical: 8 }} />
110|       <Text style={[{ color: c.text }, edType('body')]}>{subtitle}</Text>
111|     </View>
112|   );
113|   if (stacked) {
114|     // Enlarged text: the words keep their own space on the page background and the photo goes under them, never behind.
115|     return (
116|       <View style={{ overflow: 'hidden' }}>
117|         <View style={{ height: insets.top + 8 }} />
118|         <EdBrand look="plain" right={right} />
119|         {below}
120|         {text}
121|         <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ height: HOY_HERO_STACKED_PHOTO_HEIGHT, marginTop: 16 }}>
122|           <CoverPhoto source={ED_PHOTOS.walk.large} ratio={ED_PHOTOS.walk.ratio} focusX={0.5} focusY={0.32} />
123|           <Fade color={c.edBackground} from={0} to={1} style={{ top: '60%' }} />
124|         </View>
125|       </View>
126|     );
127|   }
128|   return (
129|     <View style={{ minHeight: 350 + insets.top, overflow: 'hidden' }}>
130|       <CoverPhoto source={ED_PHOTOS.walk.large} ratio={ED_PHOTOS.walk.ratio} focusX={0.5} focusY={0.32} />
131|       <Fade color={c.edBackground} from={0} to={1} style={{ top: '72%' }} />
132|       {/* A soft veil from the left, behind the words; the walker on the right stays clear. */}
133|       <Fade color={c.edBackground} from={0} to={0.92} direction="left" />
134|       <View style={{ height: insets.top + 8 }} />
135|       <EdBrand look="plain" right={right && <View style={{ borderRadius: 24, backgroundColor: `${c.edBackground}CC` }}>{right}</View>} />
136|       {below}
137|       {text}
138|     </View>
139|   );
140| }
141| 
142| /** Size and place of the glass photo in «Agua»: ChatGPT's premium V1 specimen (preview.html, `.card .water`): 115 × 151, flush bottom right. */
143| const GLASS = { width: 115, height: 151, focusX: 0.69, focusY: 0.66, ratio: 896 / 1120 } as const;
144| 
145| /**
146|  * «Agua»: the day's amount against the goal, a live scale, +250 ml and an editor for the total (and taking a glass back).
147|  * Premium V1 treatment (assets/ui/editorial-premium-v1): the card is a full row with the glass photo at its original quality
148|  * on the right, the amount as a 17/21 metric, a plain bar and the relief button. With enlarged text the glass moves under the
149|  * button as a strip so the words keep the whole width. The photo is decoration; the amount and the scale stay live text.
150|  */
151| export function WaterCard({ ml: rawMl, goalMl: rawGoal, onChange, stacked = false }: { ml: number; goalMl: number; onChange: (ml: number) => Promise<void> | void; stacked?: boolean }) {
152|   const { t } = useTranslation();
153|   const c = useColors();
154|   const light = useIsLight();
155|   const { fontScale } = useWindowDimensions();
156|   const locale = currentLocale();
157|   // Bad or missing numbers (no data yet, a goal of 0) never break the card: an unusable goal reads as «no goal».
158|   const ml = Number.isFinite(rawMl) ? Math.max(0, rawMl) : 0;
159|   const goalMl = Number.isFinite(rawGoal) ? Math.max(0, rawGoal) : 0;
160|   const hasGoal = goalMl > 0;
161|   const busy = useRef(false);
162|   const [editing, setEditing] = useState(false);
163|   const [text, setText] = useState('');
164|   const share = hasGoal ? Math.min(ml / goalMl, 1) : 0;
165|   const typed = parseDecimal(text);
166|   const typedValid = Number.isFinite(typed) && typed >= 0 && typed <= MAX_WATER_ML;
167|   const n = (v: number) => formatNumber(v, locale);
168|   const bigText = fontScale > HOY_STACK_FONT_SCALE;
169| 
170|   const change = async (next: number) => {
171|     if (busy.current) return;
172|     busy.current = true;
173|     try {
174|       await onChange(Math.max(0, Math.min(MAX_WATER_ML, Math.round(next))));
175|     } finally {
176|       busy.current = false;
177|     }
178|   };
179| 
180|   // Three labelled marks (goal on top, half, 0 at the bottom); the rest of the scale is unlabeled strokes.
181|   const [markZero, markHalf, markGoal] = waterScaleMarks(goalMl);
182| 
183|   const startEdit = () => {
184|     setText(String(ml));
185|     setEditing(true);
186|   };
187| 
188|   const glass = (box: { width: number | '100%'; height: number }) => (
189|     <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none" style={[box, { overflow: 'hidden', borderTopLeftRadius: ED.cardRadius }]}>
190|       <CoverPhoto source={WATER_GLASS} ratio={GLASS.ratio} focusX={GLASS.focusX} focusY={GLASS.focusY} />
191|       {/* Dark: the specimen dims the photo (brightness .86) so it sits on the dark card. */}
192|       {!light && <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(16,32,27,0.14)' }]} />}
193|     </View>
194|   );
195|   const showGlass = !editing;
196|   const glassBeside = showGlass && !bigText;
197| 
198|   const card = (
199|     <EdCard style={[{ padding: ED.padCompact, gap: 8, minHeight: GLASS.height + 2 }, light && !stacked ? { flex: 1 } : null]}>
200|       {glassBeside && <View style={{ position: 'absolute', right: 0, bottom: 0, width: GLASS.width, height: GLASS.height }}>{glass({ width: GLASS.width, height: GLASS.height })}</View>}
201|       <View style={glassBeside ? { paddingRight: GLASS.width + 6, gap: 8 } : { gap: 8 }}>
202|         <CardTitle>{t('editorial.waterTitle')}</CardTitle>
203|         <Pressable
204|           onPress={startEdit}
205|           accessible
206|           accessibilityRole="button"
207|           accessibilityLiveRegion="polite"
208|           accessibilityLabel={`${hasGoal ? t('diary.waterA11y', { current: n(ml), goal: n(goalMl) }) : t('editorial.waterA11yNoGoal', { current: n(ml) })}. ${t('editorial.waterEdit')}`}
209|           style={{ minHeight: 48, justifyContent: 'center' }}
210|         >
211|           <Text style={[{ color: c.text }, edType('metric')]}>{hasGoal ? `${n(ml)} / ${n(goalMl)} ml` : `${n(ml)} ml`}</Text>
212|         </Pressable>
213| 
214|         {editing ? (
215|           <View style={{ gap: 8 }}>
216|             <Field
217|               label={t('diary.waterEditLabel')}
218|               value={text}
219|               onChangeText={setText}
220|               keyboardType="number-pad"
221|               suffix="ml"
222|               autoFocus
223|               error={text !== '' && !typedValid ? t('diary.waterInvalid', { max: n(MAX_WATER_ML) }) : null}
224|             />
225|             <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
226|               <Button
227|                 title={t('common.save')}
228|                 small
229|                 disabled={!typedValid}
230|                 onPress={async () => {
231|                   await change(typed);
232|                   setEditing(false);
233|                 }}
234|               />
235|               <IconButton icon="close" label={t('common.cancel')} color={c.textMuted} onPress={() => setEditing(false)} />
236|             </View>
237|             <Pressable
238|               onPress={() => change(ml - GLASS_ML)}
239|               disabled={ml <= 0}
240|               accessibilityRole="button"
241|               accessibilityLabel={t('diary.waterRemove')}
242|               accessibilityState={{ disabled: ml <= 0 }}
243|               style={({ pressed }) => ({ minHeight: 48, justifyContent: 'center', opacity: ml <= 0 ? 0.45 : pressed ? 0.6 : 1 })}
244|             >
245|               <Text style={[{ color: c.edMint }, edType('button')]}>{t('diary.waterRemoveShort')}</Text>
246|             </Pressable>
247|           </View>
248|         ) : (
249|           <>
250|             {/* A plain bar: its deep green part is today's real level. */}
251|             <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ gap: 4 }}>
252|               <View style={{ height: 8, borderRadius: 4, backgroundColor: light ? c.edBorder : c.edChart, overflow: 'hidden' }}>
253|                 <View style={{ width: `${share * 100}%`, height: 8, borderRadius: 4, backgroundColor: c.edMint }} />
254|               </View>
255|               {hasGoal && <WaterScaleLabels marks={[markZero, markHalf, markGoal]} format={n} />}
256|             </View>
257|             <EdButton title={t('diary.waterAddShort')} tone="peach" accessibilityLabel={t('diary.waterAdd')} onPress={() => change(ml + GLASS_ML)} disabled={ml >= MAX_WATER_ML} style={{ alignSelf: 'flex-start', minWidth: 120 }} />
258|           </>
259|         )}
260|       </View>
261|       {showGlass && bigText && <View style={{ height: 120, borderRadius: 14, overflow: 'hidden' }}>{glass({ width: '100%', height: 120 })}</View>}
262|     </EdCard>
263|   );
264|   // Light: an equal half of the row on tablets (a wrapper without padding, so the two halves are the same width).
265|   return light ? <View style={stacked ? { width: '100%' } : { flex: 1, flexBasis: 0, minWidth: 0 }}>{card}</View> : card;
266| }
267| 
268| /**
269|  * The three labelled marks under the water bar: 0, half of the goal, the goal. The half label is centered under the 50 % stroke
270|  * and, when there is no room to keep a gap from the end labels (a 320 column beside the glass), it is left out: only 0 and the
271|  * goal stay labelled. Strokes at 25, 50 and 75 % stay.
272|  */
273| function WaterScaleLabels({ marks, format }: { marks: [number, number, number]; format: (v: number) => string }) {
274|   const c = useColors();
275|   const [box, setBox] = useState(0);
276|   const [w, setW] = useState<[number, number, number]>([0, 0, 0]);
277|   const { fontScale } = useWindowDimensions();
278|   const line = waterScaleRowHeight(edType('note').lineHeight ?? 22, fontScale);
279|   const plan = waterScalePlan(box, w);
280|   const side = (i: 0 | 1 | 2) => (e: { nativeEvent: { layout: { width: number } } }) => {
281|     const width = Math.ceil(e.nativeEvent.layout.width);
282|     setW((p) => (p[i] === width ? p : (p.map((x, j) => (j === i ? width : x)) as [number, number, number])));
283|   };
284|   const textStyle: TextStyle = { color: c.textMuted, position: 'absolute', top: 0, ...edType('note'), fontVariant: ['tabular-nums'] };
285|   return (
286|     <View onLayout={(e) => setBox(e.nativeEvent.layout.width)}>
287|       <View style={{ height: 6 }}>
288|         {[0, 0.25, 0.5, 0.75, 1].map((f) => (
289|           <View key={f} style={{ position: 'absolute', top: 0, left: `${f * 100}%`, marginLeft: f === 1 ? -2 : 0, width: 2, height: f === 0.25 || f === 0.75 ? 4 : 6, backgroundColor: c.textMuted }} />
290|         ))}
291|       </View>
292|       {/* The goal label stays in the flow so the row grows with the system font size and «+250 ml» never covers it. */}
293|       <View style={{ minHeight: line }}>
294|         <Text onLayout={side(0)} style={[textStyle, { left: 0 }]}>{format(marks[0])}</Text>
295|         {/* Measured always, drawn only when it keeps its distance from both ends (no room at 320: then only 0 and the goal). */}
296|         <Text onLayout={side(1)} style={[textStyle, { left: plan.halfLeft, opacity: plan.showHalf ? 1 : 0 }]}>{format(marks[1])}</Text>
297|         <Text onLayout={side(2)} style={[textStyle, { position: 'relative', alignSelf: 'flex-end' }]}>{format(marks[2])}</Text>
298|       </View>
299|     </View>
300|   );
301| }
302| 
303| /** The approved still life with the real sneaker (photo 11), in place of the flat shoe glyph. */
304| function MovementPhoto() {
305|   return (
306|     <View style={{ flexGrow: 1, minHeight: 130, borderRadius: 14, overflow: 'hidden' }}>
307|       <CoverPhoto source={ED_PHOTOS.goals.small} ratio={ED_PHOTOS.goals.ratio} focusX={0.2} focusY={0.55} />
308|     </View>
309|   );
310| }
311| 
312| /** «Movimiento»: the exercise sets logged today (honest «Sin movimiento» when there are none). */
313| export function MovementCard({ sets, onOpen, stacked = false, isToday = true }: { sets: number; onOpen: () => void; stacked?: boolean; isToday?: boolean }) {
314|   const { t } = useTranslation();
315|   const c = useColors();
316|   const light = useIsLight();
317|   const state = sets > 0 ? t('editorial.movementSets', { count: sets }) : t('editorial.movementNone');
318|   if (light) {
319|     const text = sets > 0 ? t('editorial.movementSets', { count: sets }) : t('editorial.movementNoneLong');
320|     return (
321|       <Pressable
322|         onPress={onOpen}
323|         accessibilityRole="button"
324|         accessibilityLabel={t(isToday ? 'editorial.movementOpenA11y' : 'editorial.movementOpenA11yDay', { state: text })}
325|         style={({ pressed }) => ({ ...(stacked ? { width: '100%' } : { flex: 1, flexBasis: 0, minWidth: 0 }), opacity: pressed ? 0.85 : 1 })}
326|       >
327|         <EdCard style={{ ...(stacked ? null : { flex: 1 }), padding: ED.padCompact, gap: 8 }}>
328|           <CardTitle>{t('editorial.movementTitle')}</CardTitle>
329|           <Text style={[{ color: c.text }, edType('body')]}>{text}</Text>
330|           <MovementPhoto />
331|         </EdCard>
332|       </Pressable>
333|     );
334|   }
335|   return (
336|     <EdCard style={{ padding: ED.padCompact, gap: 8 }}>
337|       <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
338|         <CardTitle style={{ flex: 1, paddingTop: 2 }}>{t('editorial.movementTitle')}</CardTitle>
339|         <Pressable
340|           onPress={() => Alert.alert(t('editorial.movementTitle'), t('editorial.movementInfoText'), [{ text: t('common.ok') }])}
341|           accessibilityRole="button"
342|           accessibilityLabel={t('editorial.movementInfo')}
343|           style={({ pressed }) => ({ width: 48, height: 48, marginRight: -16, marginTop: -14, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
344|         >
345|           <Ionicons name="information-circle-outline" size={24} color={c.text} />
346|         </Pressable>
347|       </View>
348|       <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
349|         <Text style={[{ flex: 1, color: c.text }, edType('body')]}>{t(isToday ? 'editorial.movementToday' : 'editorial.movementDay')}</Text>
350|       </View>
351|       <MovementPhoto />
352|       <EdButton
353|         title={state}
354|         tone="outline"
355|         onPress={onOpen}
356|         accessibilityLabel={t(isToday ? 'editorial.movementOpenA11y' : 'editorial.movementOpenA11yDay', { state })}
357|       />
358|     </EdCard>
359|   );
360| }
361| 
362| /** What the card «Tu comida de hoy» shows: the latest meal logged today, with its foods and photo. */
363| export function latestMeal(entries: LogEntry[]): { meal: MealType; items: LogEntry[] } | null {
364|   for (const meal of ['dinner', 'lunch', 'breakfast', 'snack'] as const) {
365|     const items = entries.filter((e) => e.meal === meal);
366|     if (items.length > 0) return { meal, items };
367|   }
368|   return null;
369| }
370| 
371| /**
372|  * «Tu comida de hoy» (light: «Comida»): the foods of the latest meal logged (with the photo of the dish when the app has one
373|  * for it), or an honest empty state that opens «Registrar comida». The empty state shows ChatGPT's approved Dominican plate
374|  * photo (07) as an illustration, not as something the person ate.
375|  */
376| export function MealPhotoCard({ entries, onOpen, onAdd, isToday = true }: { entries: LogEntry[]; onOpen: (meal: MealType) => void; onAdd: () => void; isToday?: boolean }) {
377|   const { t } = useTranslation();
378|   const c = useColors();
379|   const light = useIsLight();
380|   const [width, setWidth] = useState(0);
381|   const [captionH, setCaptionH] = useState(0);
382|   const last = latestMeal(entries);
383|   // Premium V1 food card (assets/ui/editorial-premium-v1/preview.html, `.hero`): the dish photo fills a 232 tall card with radius 22,
384|   // a soft shadow and a cream caption pill on the bottom left. The card grows only when the caption (large text, long names) needs it.
385|   const H = Math.max(232, captionH + 24);
386|   const text = last ? last.items.map((e) => e.name).join(', ') : t(isToday ? 'editorial.mealCardEmpty' : 'editorial.mealCardEmptyDay');
387|   const title = t(light ? 'editorial.mealCardTitleLight' : isToday ? 'editorial.mealCardTitle' : 'editorial.mealCardTitleDay');
388|   const RADIUS = 22;
389|   return (
390|     <Pressable
391|       onPress={() => (last ? onOpen(last.meal) : onAdd())}
392|       onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
393|       accessibilityRole="button"
394|       accessibilityLabel={last ? t(isToday ? 'editorial.mealCardA11y' : 'editorial.mealCardA11yDay', { text }) : `${title}. ${text}. ${t('editorial.mealCardEmptyAction')}`}
395|       style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}
396|       accessibilityHint={last ? undefined : t('editorial.mealCardEmptyAction')}
397|     >
398|       <View style={{ height: H, borderRadius: RADIUS, boxShadow: light ? '0 8px 22px rgba(24,62,51,0.10)' : '0 8px 22px rgba(0,0,0,0.35)' }}>
399|         <View style={{ flex: 1, borderRadius: RADIUS, overflow: 'hidden', backgroundColor: c.edTile, justifyContent: 'flex-end' }}>
400|           {width > 0 && (
401|             <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width, height: H }}>
402|               {last ? (
403|                 <FoodArt kind={mealArtFor(last.items)} photo={mealPhotoFor(last.items)} width={width} height={H} rounded={0} />
404|               ) : (
405|                 <CoverPhoto source={ED_PHOTOS.plate.large} ratio={ED_PHOTOS.plate.ratio} focusX={0.5} focusY={0.53} />
406|               )}
407|             </View>
408|           )}
409|           <View
410|             onLayout={(e) => setCaptionH(Math.ceil(e.nativeEvent.layout.height))}
411|             style={{ alignSelf: 'flex-start', maxWidth: '88%', margin: 12, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 18, backgroundColor: 'rgba(247,245,241,0.93)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.6)', gap: 2 }}
412|           >
413|             <Text accessibilityRole="header" style={[{ color: '#183E33' }, edType('label'), { fontWeight: '600' }]}>
414|               {title}
415|             </Text>
416|             <Text numberOfLines={3} style={[{ color: '#183E33' }, edType('note')]}>
417|               {text}
418|             </Text>
419|           </View>
420|         </View>
421|       </View>
422|     </Pressable>
423|   );
424| }
425| 
426| /**
427|  * A label that never breaks inside a word: it is measured on one line (a hidden copy in a row wide enough for any word) and,
428|  * when the column is narrower, drawn a little smaller (down to `BALANCE_LABEL_MIN_SIZE`). The web ignores
429|  * `adjustsFontSizeToFit`, so the size is computed (`fitLabelSize`). Last resort at the floor: one line, ellipsis.
430|  */
431| function WholeWordLabel({ children, style }: { children: string; style: TextStyle }) {
432|   const [available, setAvailable] = useState(0);
433|   const [natural, setNatural] = useState(0);
434|   const size = style.fontSize ?? 16;
435|   const px = fitLabelSize({ natural, available, size });
436|   const line = style.lineHeight ? Math.round((style.lineHeight * px) / size) : undefined;
437|   return (
438|     <View onLayout={(e) => setAvailable(e.nativeEvent.layout.width)}>
439|       <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', left: 0, top: 0, width: 2000, flexDirection: 'row', opacity: 0 }}>
440|         <Text onLayout={(e) => setNatural(e.nativeEvent.layout.width)} style={[style, { flexShrink: 0 }]}>
441|           {children}
442|         </Text>
443|       </View>
444|       <Text numberOfLines={px <= BALANCE_LABEL_MIN_SIZE ? 1 : 2} style={[style, { fontSize: px, lineHeight: line }]}>
445|         {children}
446|       </Text>
447|     </View>
448|   );
449| }
450| 
451| /**
452|  * «Balance nutricional» (light «Hoy»): the day's real energy and macros against the person's goals, each with its bar.
453|  * Nothing here is example data; with nothing logged the numbers are zero.
454|  */
455| export function BalanceCard({ totals, goals }: { totals: { kcal: number; protein: number; carbs: number; fat: number }; goals: { kcal: number; protein: number; carbs: number; fat: number } }) {
456|   const { t } = useTranslation();
457|   const c = useColors();
458|   const locale = currentLocale();
459|   const { fontScale } = useWindowDimensions();
460|   const oneColumn = shouldStackBalance(fontScale, (edType('label').fontSize ?? 16) / 16);
461|   const items = [
462|     { key: 'kcal', label: t('editorial.balanceEnergy'), unit: t('common.kcal'), value: totals.kcal, goal: goals.kcal },
463|     { key: 'protein', label: t('editorial.balanceProtein'), unit: 'g', value: totals.protein, goal: goals.protein },
464|     { key: 'carbs', label: t('editorial.balanceCarbs'), unit: 'g', value: totals.carbs, goal: goals.carbs },
465|     { key: 'fat', label: t('editorial.balanceFat'), unit: 'g', value: totals.fat, goal: goals.fat },
466|   ];
467|   return (
468|     <EdCard style={{ gap: ED.gap }}>
469|       <CardTitle>{t('editorial.balanceTitle')}</CardTitle>
470|       <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: ED.pad }}>
471|         {items.map((it, i) => {
472|           const value = Number.isFinite(it.value) ? it.value : 0;
473|           const share = it.goal > 0 && Number.isFinite(it.goal) ? Math.min(value / it.goal, 1) : 0;
474|           const text = `${formatNumber(Math.round(value), locale)} ${it.unit}`;
475|           return (
476|             <View
477|               key={it.key}
478|               accessible
479|               accessibilityLabel={`${it.label}: ${text}`}
480|               style={
481|                 oneColumn
482|                   ? { width: '100%', gap: 2 }
483|                   : { width: '50%', paddingLeft: i % 2 === 0 ? 0 : ED.padCompact, paddingRight: i % 2 === 0 ? ED.padCompact : 0, borderLeftWidth: i % 2 === 0 ? 0 : 1, borderLeftColor: c.edBorder, gap: 2 }
484|               }
485|             >
486|               <WholeWordLabel style={{ color: c.text, ...edType('label') }}>{it.label}</WholeWordLabel>
487|               <Text style={[{ color: c.text }, edType('dataSecondary')]}>{text}</Text>
488|               <View style={{ height: 8, borderRadius: 4, backgroundColor: c.edBorder, overflow: 'hidden', marginTop: 4 }}>
489|                 <View style={{ width: `${share * 100}%`, height: 8, borderRadius: 4, backgroundColor: c.edMint }} />
490|               </View>
491|             </View>
492|           );
493|         })}
494|       </View>
495|     </EdCard>
496|   );
497| }
498| 
499| /**
500|  * «Nutrición»: the four meals of the day (Meriendas included, point 85), each ticked when it has food logged and, unless the numbers
501|  * are hidden, with its calories in words (the tick is never the only sign). Two per row on phones, four side by side on wide screens.
502|  */
503| export function NutritionCard({ entries, onMeal, hideNumbers = false }: { entries: LogEntry[]; onMeal: (meal: MealType, logged: boolean) => void; hideNumbers?: boolean }) {
504|   const { t } = useTranslation();
505|   const c = useColors();
506|   const locale = currentLocale();
507|   const { width, fontScale } = useWindowDimensions();
508|   const stacked = shouldStackMeals(width, fontScale, (edType('label').fontSize ?? 16) / 16);
509|   const perRow = width >= 600 ? 4 : 2;
510|   return (
511|     <EdCard style={{ gap: ED.gap }}>
512|       <CardTitle>{t('editorial.nutritionTitle')}</CardTitle>
513|       <View style={{ flexDirection: stacked ? 'column' : 'row', flexWrap: stacked ? 'nowrap' : 'wrap', gap: ED.gap }}>
514|         {MEAL_TYPES.map((meal) => {
515|           const items = entries.filter((e) => e.meal === meal);
516|           const logged = items.length > 0;
517|           const name = t(`meals.${meal}`);
518|           const kcal = logged && !hideNumbers ? `${formatNumber(Math.round(items.reduce((sum, e) => sum + (Number.isFinite(e.kcal) ? e.kcal : 0), 0)), locale)} ${t('common.kcal')}` : null;
519|           const state = kcal ?? t(logged ? 'editorial.mealDoneShort' : 'editorial.mealTodoShort');
520|           return (
521|             <Pressable
522|               key={meal}
523|               onPress={() => onMeal(meal, logged)}
524|               accessibilityRole="button"
525|               accessibilityLabel={`${t(logged ? 'editorial.mealDoneA11y' : 'editorial.mealTodoA11y', { meal: name })}${kcal ? `, ${kcal}` : ''}`}
526|               accessibilityHint={t(logged ? 'editorial.mealDoneHint' : 'editorial.mealTodoHint')}
527|               style={({ pressed }) =>
528|                 stacked
529|                   ? { minHeight: 56, borderRadius: ED_RADIUS.field, backgroundColor: c.edTile, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, paddingHorizontal: 14, opacity: pressed ? 0.8 : 1 }
530|                   : { flexGrow: 1, flexBasis: `${Math.floor(100 / perRow) - 4}%`, minWidth: 0, minHeight: 104, borderRadius: ED_RADIUS.field, backgroundColor: c.edTile, alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 10, paddingHorizontal: 4, opacity: pressed ? 0.8 : 1 }
531|               }
532|             >
533|               <ScreenImage resizeMethod="resize" source={MEAL_ART[meal]} style={{ width: 48, height: 48 }} resizeMode="contain" accessible={false} accessibilityElementsHidden importantForAccessibility="no" />
534|               <View style={stacked ? { flex: 1, minWidth: 0 } : { alignItems: 'center', maxWidth: '100%' }}>
535|                 <Text numberOfLines={stacked ? 2 : 1} adjustsFontSizeToFit={!stacked} minimumFontScale={0.9} style={[{ color: c.text }, edType('label')]}>
536|                   {name}
537|                 </Text>
538|                 <Text numberOfLines={1} style={[{ color: c.textMuted }, edType('note')]}>
539|                   {state}
540|                 </Text>
541|               </View>
542|               <Ionicons name={logged ? 'checkmark-circle' : 'ellipse-outline'} size={24} color={logged ? c.edMint : c.textMuted} />
543|             </Pressable>
544|           );
545|         })}
546|       </View>
547|     </EdCard>
548|   );
549| }
550| 
551| /**
552|  * «Plan de hoy»: the person's own daily habits (the same ones as «Hábitos diarios»), ticked for the day. The design's
553|  * three example items are not installed: with no habits it says so and opens the habits screen.
554|  */
555| export function TodayPlanCard({
556|   state,
557|   date,
558|   error,
559|   onToggle,
560|   onOpenHabits,
561|   label,
562|   isToday = true,
563| }: {
564|   state: HabitsState | null;
565|   date: string;
566|   error: boolean;
567|   onToggle: (habit: Habit) => void;
568|   onOpenHabits: () => void;
569|   label: (habit: Habit) => string;
570|   isToday?: boolean;
571| }) {
572|   const { t } = useTranslation();
573|   const c = useColors();
574|   const light = useIsLight();
575|   const habits = state?.habits ?? [];
576|   return (
577|     <View style={{ backgroundColor: c.edCream, borderRadius: ED.cardRadius, padding: ED.pad, gap: 8 }}>
578|       <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
579|         <DecorImage source={TANDA3_OBJECTS.inv01.row} size={48} />
580|         <Text accessibilityRole="header" style={[{ color: c.edOnCream }, edType('cardTitle')]}>
581|           {t(isToday ? 'editorial.planTitle' : 'editorial.planTitleDay')}
582|         </Text>
583|       </View>
584|       {error ? (
585|         <Text style={[{ color: c.edOnCream }, edType('body')]}>{t('editorial.planLoadError')}</Text>
586|       ) : habits.length === 0 ? (
587|         <View style={{ gap: 4 }}>
588|           <Text style={[{ color: c.edOnCream }, edType('body')]}>{state ? t(isToday ? 'editorial.planEmpty' : 'editorial.planEmptyDay') : t('common.loading')}</Text>
589|           {state && (
590|             <Pressable
591|               onPress={onOpenHabits}
592|               accessibilityRole="button"
593|               accessibilityLabel={t('editorial.planAdd')}
594|               style={({ pressed }) => ({ minHeight: 48, justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
595|             >
596|               <Text style={[{ color: c.edOnCream, textDecorationLine: 'underline' }, edType('button')]}>{t('editorial.planAdd')}</Text>
597|             </Pressable>
598|           )}
599|         </View>
600|       ) : (
601|         <>
602|           {habits.slice(0, 5).map((h, i) => {
603|             const done = state ? isDone(state, h.id, date) : false;
604|             return (
605|               <Pressable
606|                 key={h.id}
607|                 onPress={() => onToggle(h)}
608|                 accessibilityRole="checkbox"
609|                 accessibilityState={{ checked: done }}
610|                 aria-checked={done}
611|                 accessibilityLabel={label(h) || t('editorial.habitUnnamed')}
612|                 style={({ pressed }) => ({
613|                   minHeight: 56,
614|                   flexDirection: 'row',
615|                   alignItems: 'center',
616|                   gap: 12,
617|                   borderTopWidth: i === 0 ? 0 : StyleSheet.hairlineWidth,
618|                   borderTopColor: c.edOnCreamMuted,
619|                   opacity: pressed ? 0.7 : 1,
620|                 })}
621|               >
622|                 <View style={{ width: 29, height: 29, borderRadius: 8, borderWidth: 1, borderColor: done ? c.edOnCream : c.edOnCreamMuted, alignItems: 'center', justifyContent: 'center', backgroundColor: done ? c.edOnCream : c.edCream, ...relief(done ? 'forest' : 'neutral', false, light) }}>
623|                   {done && <Ionicons name="checkmark" size={18} color={c.edCream} />}
624|                 </View>
625|                 <Text style={[{ flex: 1, color: c.edOnCream }, edType('body')]}>{label(h) || t('editorial.habitUnnamed')}</Text>
626|               </Pressable>
627|             );
628|           })}
629|           <Pressable onPress={onOpenHabits} accessibilityRole="button" accessibilityLabel={t('habits.title')} style={({ pressed }) => ({ minHeight: 48, justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
630|             <Text style={[{ color: c.edOnCream, textDecorationLine: 'underline' }, edType('button')]}>{t('habits.title')}</Text>
631|           </Pressable>
632|         </>
633|       )}
634|     </View>
635|   );
636| }
```

### FILE: src/components/hoyG1.tsx (commit 33b50202)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { useId, useState, type ReactNode } from 'react';
  3| import { useTranslation } from 'react-i18next';
  4| import { Pressable, StyleSheet, useWindowDimensions, View, type ImageSourcePropType } from 'react-native';
  5| import { useSafeAreaInsets } from 'react-native-safe-area-context';
  6| import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
  7| 
  8| import { font } from '../theme';
  9| import { Text } from './typography';
 10| import { useTextScale } from './ui';
 11| import { ScreenImage } from './ScreenImage';
 12| 
 13| /**
 14|  * G1 «Tu día, de un vistazo» (ChatGPT, paquete único 30 Nov 2026, G/G1-tu-dia-final.css + SPEC-G.md): Hoy opens with the G2 photo of a
 15|  * Dominican plate, «Come Feliz», the profile/settings buttons and the day selector over it, and the summary card (ring + macros)
 16|  * overlapping the photo. Marcos wants to compare it with the current Hoy («cual quede mejor y de mejor calidad se queda»).
 17|  *
 18|  * REVERSIBLE: set `HOY_G1 = false` and Hoy is exactly what it was (the TuDiaCard goes back to its place in the detail section).
 19|  */
 20| export const HOY_G1 = true;
 21| 
 22| /**
 23|  * G2 photo, the 800 × 800 crop of the package (G/G2-plato-dominicano-800x800.png, 1.2 MB) as a WebP of the same 800 × 800 (98 KB,
 24|  * ImageMagick `-quality 82`, no resize): large PNGs must not enter the bundle (see paqueteUnico.ts). The G1 sheet uses this same crop.
 25|  */
 26| export const G2_PHOTO = require('../../assets/ui/hoy-g1/G2-plato-800x800.webp') as ImageSourcePropType;
 27| 
 28| /** Colors of the G1 sheet (SPEC-G.md and G1-tu-dia-final.css), in hex. `bg` is the sheet's page color; the app keeps its own page background. */
 29| export const G1_PALETTE = {
 30|   light: { bg: '#F7F5F1', card: '#FFFEFB', ink: '#183E33', muted: '#617269', line: '#D9D9CF', accent: '#B74426', protein: '#B74426', carbs: '#78916F', fat: '#BD9161' },
 31|   dark: { bg: '#10201B', card: '#192C25', ink: '#F7F5F1', muted: '#BAC8BF', line: '#3B5147', accent: '#FFB39F', protein: '#FF9D83', carbs: '#A6C995', fat: '#E0BB8A' },
 32| } as const;
 33| 
 34| /** Measures of the sheet: 390 (card margin 14, radius 28, ring 142, hero 215) and the real reflow at 320 (10, 24, 116, 174). The hero here is 28 taller than the sheet so the whole day pill stays above the card (in the sheet the card covers its lower third). */
 35| // Density (owner, Dec 2026): the hero photo is 180 / 150 tall (was 215 / 174).
 36| export const G1_SIZES = { ring: 142, ringCompact: 116, radius: 28, radiusCompact: 24, hero: 180, heroCompact: 150, margin: 14, marginCompact: 10, overlap: 34 } as const;
 37| 
 38| const HERO_GREEN = '#183E33';
 39| const SHADE = '#08130E';
 40| const SHADE_END = '#10201B';
 41| 
 42| /** The sheet's `.hero-shade`: 180° from #08130E at 50 % to clear at 48 % and to #10201B at 87 % at the bottom. Decorative. */
 43| function HeroShade({ width, height }: { width: number; height: number }) {
 44|   const id = useId().replace(/[^a-zA-Z0-9]/g, '');
 45|   return (
 46|     <Svg width={width} height={height} preserveAspectRatio="none" style={StyleSheet.absoluteFill} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
 47|       <Defs>
 48|         <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
 49|           <Stop offset="0" stopColor={SHADE} stopOpacity={0.5} />
 50|           <Stop offset="0.48" stopColor={SHADE} stopOpacity={0.07} />
 51|           <Stop offset="1" stopColor={SHADE_END} stopOpacity={0.87} />
 52|         </LinearGradient>
 53|       </Defs>
 54|       <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
 55|     </Svg>
 56|   );
 57| }
 58| 
 59| /** Round 48 button of the sheet's `.profile` (light disc, dark ink) for the header buttons over the photo. */
 60| export function HeroButton({ icon, label, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void }) {
 61|   return (
 62|     <Pressable
 63|       onPress={onPress}
 64|       accessibilityRole="button"
 65|       accessibilityLabel={label}
 66|       style={({ pressed }) => ({
 67|         width: 48,
 68|         height: 48,
 69|         borderRadius: 24,
 70|         borderWidth: 1,
 71|         borderColor: 'rgba(255,255,255,0.47)',
 72|         backgroundColor: 'rgba(247,245,241,0.91)',
 73|         alignItems: 'center',
 74|         justifyContent: 'center',
 75|         opacity: pressed ? 0.7 : 1,
 76|       })}
 77|     >
 78|       <Ionicons name={icon} size={26} color={HERO_GREEN} />
 79|     </Pressable>
 80|   );
 81| }
 82| 
 83| /** The day selector pill of the sheet («‹ Hoy ›»), 48 high; both arrows are 48 × 48 targets. */
 84| function DayPill({ label, onPrev, onNext, nextDisabled }: { label: string; onPrev: () => void; onNext: () => void; nextDisabled: boolean }) {
 85|   const { t } = useTranslation();
 86|   // The pill grows with the text size (the app's setting times the phone's): box sizes do not scale by themselves, font sizes do once (k).
 87|   const scale = Math.min(Math.max(useTextScale(), 1), 1.6);
 88|   const k = font.body / 16;
 89|   const box = Math.round(48 * scale);
 90|   return (
 91|     <View
 92|       style={{
 93|         alignSelf: 'center',
 94|         minWidth: Math.round(170 * scale),
 95|         maxWidth: '100%',
 96|         minHeight: box,
 97|         flexDirection: 'row',
 98|         alignItems: 'center',
 99|         justifyContent: 'space-between',
100|         borderRadius: 24,
101|         borderWidth: 1,
102|         borderColor: 'rgba(255,255,255,0.4)',
103|         backgroundColor: 'rgba(24,62,51,0.85)',
104|       }}
105|     >
106|       <Pressable onPress={onPrev} accessibilityRole="button" accessibilityLabel={t('diary.prevDay')} style={{ width: 48, minHeight: box, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' }}>
107|         <Ionicons name="chevron-back" size={Math.round(22 * scale)} color="#FFFAF1" />
108|       </Pressable>
109|       <Text accessibilityRole="header" style={{ color: '#FFFAF1', fontSize: Math.round(17 * k), lineHeight: Math.round(22 * k), fontWeight: '600', textAlign: 'center', flexShrink: 1, paddingVertical: 4 }}>
110|         {label}
111|       </Text>
112|       <Pressable
113|         onPress={onNext}
114|         disabled={nextDisabled}
115|         accessibilityRole="button"
116|         accessibilityLabel={t('diary.nextDay')}
117|         accessibilityState={{ disabled: nextDisabled }}
118|         style={{ width: 48, minHeight: box, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', opacity: nextDisabled ? 0.4 : 1 }}
119|       >
120|         <Ionicons name="chevron-forward" size={Math.round(22 * scale)} color="#FFFAF1" />
121|       </Pressable>
122|     </View>
123|   );
124| }
125| 
126| /**
127|  * The top of Hoy in G1: photo with «Come Feliz» and the buttons (`right`), the day pill at its foot, and `children` (the summary card)
128|  * pulled up over the photo. Full width of the page: it takes the status bar inset into its own padding.
129|  */
130| export function HoyG1Top({
131|   dayLabel,
132|   right,
133|   onPrev,
134|   onNext,
135|   nextDisabled,
136|   children,
137| }: {
138|   dayLabel: string;
139|   right?: ReactNode;
140|   onPrev: () => void;
141|   onNext: () => void;
142|   nextDisabled: boolean;
143|   children?: ReactNode;
144| }) {
145|   const insets = useSafeAreaInsets();
146|   const { width } = useWindowDimensions();
147|   const compact = width < 375;
148|   const m = compact ? G1_SIZES.marginCompact : G1_SIZES.margin;
149|   const height = compact ? G1_SIZES.heroCompact : G1_SIZES.hero;
150|   const k = font.body / 16;
151|   const minHeight = height + 28 + insets.top;
152|   // The photo gets the container's real height in dp (measured), not '100%': on Android an absolute image inside a box that only has
153|   // minHeight and padding stops at about two thirds. Until measured it uses the minimum; the box grows with the text and the photo follows.
154|   const [box, setBox] = useState<{ w: number; h: number } | null>(null);
155|   return (
156|     <View>
157|       <View
158|         onLayout={(e) => {
159|           const { width: w, height: h } = e.nativeEvent.layout;
160|           setBox((b) => (b && b.w === w && b.h === h ? b : { w, h }));
161|         }}
162|         style={{ minHeight, backgroundColor: HERO_GREEN, overflow: 'hidden', justifyContent: 'space-between', paddingTop: insets.top + (compact ? 12 : 16), paddingBottom: G1_SIZES.overlap + 12 }}>
163|         <ScreenImage resizeMethod="resize" source={G2_PHOTO} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" resizeMode="cover" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: box?.w ?? '100%', height: box?.h ?? minHeight }} />
164|         <HeroShade width={box?.w ?? width} height={box?.h ?? minHeight} />
165|         <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', paddingLeft: compact ? 16 : 20, paddingRight: compact ? 12 : 16, columnGap: 8 }}>
166|           <Text
167|             accessibilityRole="header"
168|             style={{ flex: 1, color: '#FFF8EC', fontFamily: font.display, fontSize: Math.round((compact ? 27 : 31) * k), lineHeight: Math.round((compact ? 32 : 36) * k), fontWeight: '600', letterSpacing: -0.6, textShadowColor: 'rgba(0,0,0,0.53)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 8 }}
169|           >
170|             Come Feliz
171|           </Text>
172|           <View style={{ flexDirection: 'row' }}>{right}</View>
173|         </View>
174|         <View style={{ paddingHorizontal: 12, marginTop: 16 }}>
175|           <DayPill label={dayLabel} onPrev={onPrev} onNext={onNext} nextDisabled={nextDisabled} />
176|         </View>
177|       </View>
178|       {children ? <View style={{ marginTop: -G1_SIZES.overlap, paddingHorizontal: m }}>{children}</View> : null}
179|     </View>
180|   );
181| }
```

### FILE: src/components/progresoEditorial.tsx (commit 33b50202)
```tsx
  1| import { useState, type ReactNode } from 'react';
  2| import { useTranslation } from 'react-i18next';
  3| import { useWindowDimensions, View, type TextStyle, type ViewStyle } from 'react-native';
  4| import Svg, { Circle, Line, Polygon, Polyline, Text as SvgText } from 'react-native-svg';
  5| 
  6| import { useSafeAreaInsets } from 'react-native-safe-area-context';
  7| 
  8| import { currentLocale } from '../i18n';
  9| import { axisFontSize, dayLabelSize } from '../lib/chartLayout';
 10| import { formatNumber, formatWeekdayShort } from '../lib/format';
 11| import type { Locale } from '../lib/types';
 12| import { BRAND } from '../config';
 13| import { ED_TYPE, edType, font, FONT_FAMILY, isWide, typeSize, useColors, useIsLight } from '../theme';
 14| import { TANDA3_OBJECTS } from './approvedObjects';
 15| import { CoverPhoto, DisplayText, ED, EdButton, EdCard } from './editorial';
 16| import { ED_PHOTOS } from './editorialPhotos';
 17| import { GOALS_PHOTO, GOALS_PHOTO_SIZE } from './higgsfieldFotos';
 18| import { Text } from './typography';
 19| import { DecorImage } from './ui';
 20| import { ScreenImage } from './ScreenImage';
 21| 
 22| const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
 23| 
 24| /** One weigh-in of the week: its day ('YYYY-MM-DD') and the weight in the person's unit. */
 25| export type WeekWeight = { date: string; value: number };
 26| 
 27| /**
 28|  * Premium V1 layout of «Progreso» (assets/ui/editorial-premium-v1/progreso.css, approved by Marcos 28 Nov 2026 for the standard
 29|  * empty state only): side margin 22 (16 on a narrow phone, below 360), cards of 21 radius with a 2 px contact edge and a soft shadow,
 30|  * 12/16 padding (16 all round when narrow) and card titles of 27 px (a size of the specimen, not of `ED_TYPE.cardTitle`).
 31|  */
 32| export function useProgressLayout() {
 33|   const { width } = useWindowDimensions();
 34|   const light = useIsLight();
 35|   const compact = width < 360;
 36|   const margin = compact ? 16 : 22;
 37|   const card: ViewStyle = {
 38|     paddingVertical: compact ? 16 : 12,
 39|     paddingHorizontal: 16,
 40|     boxShadow: light ? '0 2px 0 #D8D8CF, 0 9px 18px rgba(24,62,51,0.043)' : '0 2px 0 #0A1511, 0 9px 18px rgba(0,0,0,0.2)',
 41|   };
 42|   return { compact, margin, card, cardRadius: 21 };
 43| }
 44| 
 45| /** The 27/28.6 card title of the Progreso specimen (Source Serif 4, 630 shown as 600), scaled with the text size setting. */
 46| function specimenTitle(): TextStyle {
 47|   const base = edType('cardTitle');
 48|   const k = Number(base.fontSize) / ED_TYPE.cardTitle.size;
 49|   return { ...base, fontSize: Math.round(27 * k), lineHeight: Math.round(28.6 * k), letterSpacing: Math.round(27 * k * -0.025 * 100) / 100 };
 50| }
 51| 
 52| function SpecimenTitle({ children }: { children: string }) {
 53|   const c = useColors();
 54|   return (
 55|     <DisplayText accessibilityRole="header" style={[{ color: c.text }, specimenTitle()]}>
 56|       {children}
 57|     </DisplayText>
 58|   );
 59| }
 60| 
 61| /**
 62|  * The top of «Progreso» (premium V1): brand (COME in ink, FELIZ in the action color) over a hairline, the 47 px title,
 63|  * «Cada paso cuenta.» in the secondary ink and ChatGPT's approved jogger photo (23) in a 22 radius card with the
 64|  * «Escena ilustrativa» pill. Light and dark share this layout; only the tokens change.
 65|  */
 66| export function ProgressHero({ title, subtitle, below }: { title: string; subtitle: string; below?: ReactNode }) {
 67|   const { t } = useTranslation();
 68|   const c = useColors();
 69|   const light = useIsLight();
 70|   const insets = useSafeAreaInsets();
 71|   const { compact, margin } = useProgressLayout();
 72|   const brand = edType('brand');
 73|   const { width } = useWindowDimensions();
 74|   const titleStyle = edType('screenTitle', { wide: isWide(width) });
 75|   const k = Number(titleStyle.fontSize) / ED_TYPE.screenTitle.size;
 76|   const size = Math.round((compact ? 46 : 47) * k);
 77|   const [first, ...rest] = BRAND.appName.split(' ');
 78|   return (
 79|     <View>
 80|       <View accessible accessibilityLabel={BRAND.appName} style={{ marginHorizontal: margin, paddingTop: insets.top + 31, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: light ? '#C9D0C8' : '#3E574B' }}>
 81|         <DisplayText style={{ color: c.text, ...brand, lineHeight: Math.round(25 * (Number(brand.fontSize) / 25)), textTransform: 'uppercase' }}>
 82|           {first}
 83|           <DisplayText style={{ color: c.edPeach, ...brand, textTransform: 'uppercase' }}>{` ${rest.join(' ')}`}</DisplayText>
 84|         </DisplayText>
 85|       </View>
 86|       {below}
 87|       <View style={{ marginHorizontal: margin, marginTop: 10, marginBottom: 12 }}>
 88|         <DisplayText accessibilityRole="header" numberOfLines={2} style={[{ color: c.text }, titleStyle, { fontSize: size, lineHeight: Math.round(size * 0.97), letterSpacing: Math.round(size * -0.045 * 100) / 100 }]}>
 89|           {title}
 90|         </DisplayText>
 91|         <Text style={[{ color: c.edMuted, marginTop: 5 }, edType('body'), { lineHeight: Math.round(Number(edType('body').fontSize) * (23 / 17)) }]}>{subtitle}</Text>
 92|       </View>
 93|       <View
 94|         accessibilityElementsHidden
 95|         importantForAccessibility="no-hide-descendants"
 96|         style={{
 97|           height: compact ? 179 : 226,
 98|           marginHorizontal: margin,
 99|           borderRadius: 22,
100|           overflow: 'hidden',
101|           backgroundColor: c.edTile,
102|           boxShadow: '0 8px 22px rgba(24,62,51,0.10)',
103|         }}
104|       >
105|         <CoverPhoto source={ED_PHOTOS.progressHero.large} ratio={ED_PHOTOS.progressHero.ratio} focusX={0.5} focusY={0.5} />
106|         <View style={{ position: 'absolute', left: 12, bottom: 11, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.6)', paddingVertical: 6, paddingHorizontal: 11, backgroundColor: 'rgba(247,245,241,0.92)' }}>
107|           <Text style={[{ color: '#183E33' }, edType('button'), { lineHeight: 21 }]}>{t('editorial.coachScene')}</Text>
108|         </View>
109|       </View>
110|     </View>
111|   );
112| }
113| 
114| /**
115|  * «Peso» of the last 7 days: the real weigh-ins on a small chart (day labels, grid, mint line and dots) and the three
116|  * figures under it (start, now, change). With none it says so and offers to log one. Nothing here is example data.
117|  */
118| export function WeekWeightCard({
119|   days,
120|   weights: rawWeights,
121|   unit,
122|   locale,
123|   onLog,
124| }: {
125|   days: string[];
126|   weights: WeekWeight[];
127|   unit: string;
128|   locale: Locale;
129|   onLog: () => void;
130| }) {
131|   const { t } = useTranslation();
132|   const c = useColors();
133|   const { card, cardRadius } = useProgressLayout();
134|   const { fontScale } = useWindowDimensions();
135|   // Axis text: the caption role with the phone's text size (was a fixed 16).
136|   const axis = axisFontSize(typeSize('caption'), fontScale);
137|   const [width, setWidth] = useState(0);
138|   const n1 = (v: number) => formatNumber(v, locale, 1);
139|   // A weigh-in that is not a number never reaches the chart (it would break the scale and the lines).
140|   const weights = rawWeights.filter((w) => Number.isFinite(w.value));
141|   const byDate = new Map(weights.map((w) => [w.date, w.value]));
142|   const first = weights[0];
143|   const last = weights[weights.length - 1];
144|   const change = first && last ? last.value - first.value : 0;
145|   const changeText = `${change > 0 ? '+' : change < 0 ? '−' : ''}${n1(Math.abs(change))} ${unit}`;
146| 
147|   // The chart's vertical range: three equal steps (0,5 kg or more) that hold every weight, with a little air.
148|   const lo = weights.length ? Math.min(...weights.map((w) => w.value)) : 0;
149|   const hi = weights.length ? Math.max(...weights.map((w) => w.value)) : 1;
150|   const step = [0.5, 1, 2, 5, 10, 20, 50].find((st) => hi - lo <= st * 1.5) ?? 50;
151|   const bottom = Math.floor((lo - step * 0.2) / step) * step;
152|   const top = bottom + step * 3;
153|   const ticks = [0, 1, 2, 3].map((k) => top - k * step);
154| 
155|   const LEFT = 52;
156|   const H = 124;
157|   const PAD_B = 26;
158|   const plotW = Math.max(width - LEFT - 6, 10);
159|   const plotH = H - PAD_B - 8;
160|   const x = (i: number) => LEFT + (plotW / days.length) * (i + 0.5);
161|   const y = (v: number) => 8 + plotH * (1 - (v - bottom) / (top - bottom));
162|   const pts = days.map((d, i) => (byDate.has(d) ? { i, v: byDate.get(d)! } : null)).filter((p): p is { i: number; v: number } => p !== null);
163| 
164|   const a11y = weights.length
165|     ? t('editorial.weightA11y', { start: `${n1(first.value)} ${unit}`, now: `${n1(last.value)} ${unit}`, change: changeText })
166|     : t('editorial.weightChartA11yNone');
167| 
168|   const chart = (
169|     <View accessible accessibilityRole="image" accessibilityLabel={a11y} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
170|         {width > 0 && (
171|           <Svg width={width} height={H}>
172|             {ticks.map((v, i) => (
173|               <Line key={i} x1={LEFT} x2={LEFT + plotW} y1={y(v)} y2={y(v)} stroke={c.edBorder} strokeWidth={1} />
174|             ))}
175|             {ticks.map((v, i) => (
176|               <SvgText key={`l${i}`} x={LEFT - 6} y={y(v) + 5} fontSize={axis} fill={c.edMuted} textAnchor="end" fontFamily={FONT_FAMILY}>
177|                 {n1(v)}
178|               </SvgText>
179|             ))}
180|             {days.map((d, i) => (
181|               <SvgText key={`d${d}`} x={x(i)} y={H - 4} fontSize={dayLabelSize(plotW / days.length, axis)} fill={c.edMuted} textAnchor="middle" fontFamily={FONT_FAMILY}>
182|                 {cap(formatWeekdayShort(d, locale))}
183|               </SvgText>
184|             ))}
185|             {pts.length > 1 && (
186|               <Polygon points={`${x(pts[0].i)},${8 + plotH} ${pts.map((p) => `${x(p.i)},${y(p.v)}`).join(' ')} ${x(pts[pts.length - 1].i)},${8 + plotH}`} fill={c.edChart} />
187|             )}
188|             {pts.length > 1 && <Polyline points={pts.map((p) => `${x(p.i)},${y(p.v)}`).join(' ')} fill="none" stroke={c.text} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />}
189|             {pts.map((p) => (
190|               <Circle key={p.i} cx={x(p.i)} cy={y(p.v)} r={4.5} fill={c.text} stroke={c.edCard} strokeWidth={2} />
191|             ))}
192|           </Svg>
193|         )}
194|       </View>
195|   );
196|   // Nothing logged this week (premium V1, approved): the title, then a soft panel with the plain sentence and the action. No empty chart.
197|   const noWeights = (
198|     <View style={{ gap: 11 }}>
199|       <SpecimenTitle>{`${t('editorial.weightTitle')} (${unit})`}</SpecimenTitle>
200|       <View style={{ gap: 10, alignItems: 'flex-start', borderRadius: 15, backgroundColor: c.edChart, padding: 13 }}>
201|         <Text style={[{ color: c.text }, edType('body'), { lineHeight: 23 }]}>{t('editorial.weightNone')}</Text>
202|         {/* The button's 3 px lip is not layout in the specimen (its shadow is): the negative margin gives it back. */}
203|         <EdButton title={t('editorial.weightAdd')} tone="peach" onPress={onLog} style={{ marginBottom: -3 }} />
204|       </View>
205|     </View>
206|   );
207| 
208|   // v2 (designs 25/26): «PESO ACTUAL» card with «Actual», the figure, «Inicio» and «Cambio»; then the chart card.
209|   // Light and dark are the same layout. Real weigh-ins only (the design's example figures are not installed).
210|   const serif = { fontFamily: font.display, fontWeight: '600' as const };
211|   return (
212|     <>
213|       {weights.length > 0 && (
214|         <EdCard radiusValue={cardRadius} style={[card, { gap: ED.gap }]}>
215|           <View accessible accessibilityLabel={`${t('editorial.weightNow')}: ${n1(last.value)} ${unit}. ${t('editorial.weightStart')}: ${n1(first.value)} ${unit}. ${t('editorial.weightChange')}: ${weights.length > 1 ? changeText : '—'}`} style={{ gap: ED.gap }}>
216|             <View style={{ gap: 6 }}>
217|               <Text style={[{ color: c.edPeach, textTransform: 'uppercase' }, edType('overline')]}>{t('editorial.weightNowOverline')}</Text>
218|               <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 9 }}>
219|                 <Text style={[{ color: c.text }, edType('sectionTitle'), serif, { fontWeight: '600' }]}>{t('editorial.weightNow')}</Text>
220|                 <Text style={[{ color: c.text }, edType('dataMain')]}>{`${n1(last.value)} ${unit}`}</Text>
221|               </View>
222|             </View>
223|             <View style={{ height: 1, backgroundColor: c.edBorder }} />
224|             <View style={{ flexDirection: 'row' }}>
225|               {[
226|                 { label: t('editorial.weightStart'), value: `${n1(first.value)} ${unit}` },
227|                 { label: t('editorial.weightChange'), value: weights.length > 1 ? changeText : '—' },
228|               ].map((st, i) => (
229|                 <View key={st.label} style={{ flex: 1, paddingLeft: i === 0 ? 0 : ED.padCompact, borderLeftWidth: i === 0 ? 0 : 1, borderLeftColor: c.edBorder, gap: 2 }}>
230|                   <Text style={[{ color: c.edMuted }, edType('label')]}>{st.label}</Text>
231|                   <Text style={[{ color: c.text }, edType('dataSecondary'), { fontSize: Math.round(20 * (font.body / 16)), lineHeight: Math.round(23 * (font.body / 16)), fontWeight: '600' }]}>{st.value}</Text>
232|                 </View>
233|               ))}
234|             </View>
235|           </View>
236|         </EdCard>
237|       )}
238|       <EdCard radiusValue={cardRadius} style={[card, { gap: ED.gap }]}>
239|         {weights.length === 0 ? (
240|           noWeights
241|         ) : (
242|           <>
243|             <Text style={[{ color: c.text }, edType('label'), { fontWeight: '600' }]}>{`${t('editorial.weightTitle')} (${unit})`}</Text>
244|             {chart}
245|           </>
246|         )}
247|       </EdCard>
248|     </>
249|   );
250| }
251| 
252| /** «Movimiento» of the last 7 days: the exercise sets logged (Entrenar) and the days that have any. */
253| export function WeekMovementCard({ sets, activeDays }: { sets: number; activeDays: number }) {
254|   const { t } = useTranslation();
255|   const c = useColors();
256|   const locale = currentLocale();
257|   const { card, cardRadius } = useProgressLayout();
258|   const metric = edType('dataSecondary');
259|   const mk = Number(metric.fontSize) / ED_TYPE.dataSecondary.size;
260|   return (
261|     <EdCard radiusValue={cardRadius} style={[card, { gap: 17 }]}>
262|       <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
263|         <DecorImage source={TANDA3_OBJECTS.inv18.row} size={48} />
264|         <SpecimenTitle>{t('editorial.movementWeekTitle')}</SpecimenTitle>
265|       </View>
266|       <View style={{ flexDirection: 'row' }}>
267|         {[
268|           { v: formatNumber(sets, locale), l: t('editorial.movementWeekSets') },
269|           { v: formatNumber(activeDays, locale), l: t('editorial.movementWeekDays') },
270|         ].map((s, i) => (
271|           <View key={s.l} accessible accessibilityLabel={`${s.l}: ${s.v}`} style={{ flex: 1, paddingLeft: i === 0 ? 0 : ED.padCompact, borderLeftWidth: i === 0 ? 0 : 1, borderLeftColor: c.edBorder, gap: 2 }}>
272|             <Text style={[{ color: c.text }, metric, { fontSize: Math.round(26 * mk), lineHeight: Math.round(29 * mk) }]}>{s.v}</Text>
273|             <Text style={[{ color: c.text }, edType('note'), { lineHeight: Math.round(Number(edType('note').fontSize) * 1.3) }]}>{s.l}</Text>
274|           </View>
275|         ))}
276|       </View>
277|     </EdCard>
278|   );
279| }
280| 
281| /** Shown when there is nothing real yet: says so plainly (the design's «Aún no hay registros reales»). */
282| export function NoRecordsCard() {
283|   const { t } = useTranslation();
284|   const c = useColors();
285|   const { card, cardRadius } = useProgressLayout();
286|   return (
287|     <EdCard radiusValue={cardRadius} style={[card, { gap: 8 }]}>
288|       <SpecimenTitle>{t('editorial.emptyTitle')}</SpecimenTitle>
289|       <Text style={[{ color: c.edMuted }, edType('note'), { lineHeight: Math.round(Number(edType('note').fontSize) * 1.4) }]}>{t('editorial.emptyText')}</Text>
290|     </EdCard>
291|   );
292| }
293| 
294| /**
295|  * «Metas» (v2, designs 25/26): the title, «Define tu próxima meta.», «Crear meta» (opens the goals screen) and, on the right,
296|  * a Higgsfield photograph of an archery target (higgsfield-fotos-2026-11-29/metas), decorative.
297|  */
298| export function GoalsCard({ onPress }: { onPress: () => void }) {
299|   const { t } = useTranslation();
300|   const c = useColors();
301|   const { card, cardRadius } = useProgressLayout();
302|   return (
303|     <EdCard radiusValue={cardRadius} style={[card, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 7 }]}>
304|       <View style={{ flex: 1, alignItems: 'flex-start' }}>
305|         <SpecimenTitle>{t('editorial.goalsTitle')}</SpecimenTitle>
306|         <Text style={[{ color: c.edMuted, marginTop: 3 }, edType('body'), { lineHeight: 23 }]}>{t('editorial.goalsText')}</Text>
307|         <EdButton title={t('editorial.goalsAction')} tone="peach" onPress={onPress} accessibilityHint={t('editorial.goalsHint')} style={{ marginTop: 12, marginBottom: -3 }} />
308|       </View>
309|       <ScreenImage resizeMethod="resize"
310|         source={GOALS_PHOTO}
311|         accessible={false}
312|         accessibilityElementsHidden
313|         importantForAccessibility="no"
314|         resizeMode="cover"
315|         style={{ width: GOALS_PHOTO_SIZE, height: GOALS_PHOTO_SIZE, borderRadius: 14 }}
316|       />
317|     </EdCard>
318|   );
319| }
```

### FILE: src/components/seguimientoEditorial.tsx (commit 47f19869)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { useTranslation } from 'react-i18next';
  3| import { View } from 'react-native';
  4| 
  5| import { FEATURES } from '../config';
  6| import { edType } from '../theme';
  7| import { FormBadge, FormButton, FormHeading, FormSectionTitle, FormText, useFormTokens } from './formEditorial';
  8| import { Text } from './typography';
  9| 
 10| /*
 11|  * «Seguimiento» of a personalized plan, as approved on 27 Nov 2026 (aprobados/sesion-2-62-pantallas-27, numbers 33, 34 and 60):
 12|  * the stage of the plan with its three-step line (Formulario, Preparación, Entrega), the one button that stage may have, and the
 13|  * note that Marcos is a coach. In the app this is what the plan card of the Coach tab shows (planStatus.* and PLAN_VIEW in
 14|  * src/app/(tabs)/coach.tsx); it is a component, not a route, so Coach can show it in place of its plan card.
 15|  */
 16| 
 17| /** The views of a plan, as Coach maps the server's states to them. */
 18| export type PlanProgressView = 'formPending' | 'inReview' | 'delivered' | 'finished' | 'notViable' | 'refunded';
 19| 
 20| /** Stage reached on the line: 0 form, 1 preparation, 2 delivery. A plan Marcos could not take on, or a refunded one, has no line. */
 21| const STEP: Record<PlanProgressView, number | null> = { formPending: 0, inReview: 1, delivered: 2, finished: null, notViable: null, refunded: null };
 22| 
 23| /**
 24|  * What each view says comes only from `view`, which Coach takes from the state the server reports: «Tu formulario ya está con
 25|  * Marcos» is the text of `inReview` alone (the form was received), never of `formPending`. `heading` adds the page title and
 26|  * subtitle (localized); `example` marks a demonstration with the design's «Ejemplo de seguimiento» badge.
 27|  */
 28| export function PlanProgress({
 29|   view,
 30|   onFillForm,
 31|   onOpenPlan,
 32|   heading = false,
 33|   example = false,
 34|   dueText,
 35|   coachText,
 36|   noteText,
 37| }: {
 38|   view: PlanProgressView;
 39|   onFillForm: () => void;
 40|   onOpenPlan: () => void;
 41|   heading?: boolean;
 42|   example?: boolean;
 43|   /** While Marcos prepares it: «Llega a más tardar el …» (2 business days from the form). */
 44|   dueText?: string;
 45|   /** «Tu coach: Génesis Vargas» (audit point 65), once the server said who attends the plan. */
 46|   coachText?: string;
 47|   /** A line under the state's text: a renewal whose earlier form was deleted says the form is asked again. */
 48|   noteText?: string;
 49| }) {
 50|   const { t } = useTranslation();
 51|   const step = STEP[view];
 52|   return (
 53|     <View style={{ gap: 16 }}>
 54|       {heading && <FormHeading title={t('planStatus.progressTitle')} subtitle={t('planStatus.progressSubtitle')} />}
 55|       {example && <FormBadge label={t('planStatus.exampleBadge')} />}
 56|       <FormSectionTitle>{t(`planStatus.${view}.title`)}</FormSectionTitle>
 57|       <FormText>{t(`planStatus.${view}.text`)}</FormText>
 58|       {noteText ? <FormText>{noteText}</FormText> : null}
 59|       {coachText ? <FormText>{coachText}</FormText> : null}
 60|       {view === 'inReview' && dueText ? <FormText>{dueText}</FormText> : null}
 61|       {step !== null && <PlanTimeline step={step} />}
 62|       {view === 'formPending' && <FormButton title={t('planStatus.formPending.action')} onPress={onFillForm} />}
 63|       {view === 'inReview' && <FormButton variant="secondary" title={t('planStatus.inReview.action')} onPress={onFillForm} />}
 64|       {(view === 'delivered' || view === 'finished') && FEATURES.chat && <FormButton title={t(`planStatus.${view}.action`)} onPress={onOpenPlan} />}
 65|       <FormText muted>{t('intake.notMedical')}</FormText>
 66|     </View>
 67|   );
 68| }
 69| 
 70| /** The three stages: a done stage has a check, the current one its number filled, the next one an empty ring. */
 71| export function PlanTimeline({ step }: { step: number }) {
 72|   const { t } = useTranslation();
 73|   const k = useFormTokens();
 74|   const labels = [t('planStatus.stages.form'), t('planStatus.stages.preparation'), t('planStatus.stages.delivery')];
 75|   const size = 32;
 76|   return (
 77|     <View accessibilityRole="list" accessibilityLabel={t('planStatus.stagesLabel')}>
 78|       {labels.map((label, index) => {
 79|         const done = index < step || step === 2;
 80|         const current = index === step;
 81|         const filled = done || current;
 82|         const last = index === labels.length - 1;
 83|         return (
 84|           <View
 85|             key={label}
 86|             accessible
 87|             accessibilityRole="text"
 88|             accessibilityLabel={`${label}${done ? ', ✓' : current ? ' (' + (index + 1) + '/3)' : ''}`}
 89|             style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 13, paddingBottom: last ? 0 : 20 }}
 90|           >
 91|             {!last && <View style={{ position: 'absolute', left: size / 2 - 0.5, top: size + 2, bottom: 4, width: 1, backgroundColor: k.line }} />}
 92|             <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 1, borderColor: filled ? k.ink : k.line, backgroundColor: filled ? k.ink : k.bg, alignItems: 'center', justifyContent: 'center' }}>
 93|               {done ? <Ionicons name="checkmark" size={19} color={k.bg} /> : <Text style={[{ color: filled ? k.bg : k.ink }, edType('label'), { fontWeight: '600' }]}>{index + 1}</Text>}
 94|             </View>
 95|             <Text style={[{ color: k.ink, flex: 1, flexShrink: 1, paddingTop: 2 }, edType('body')]}>{label}</Text>
 96|           </View>
 97|         );
 98|       })}
 99|     </View>
100|   );
101| }
```

### FILE: src/components/today.tsx (commit 33b50202)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import type { ReactNode } from 'react';
  3| import { useTranslation } from 'react-i18next';
  4| import { Pressable, StyleSheet, useWindowDimensions, View, type ImageSourcePropType } from 'react-native';
  5| import { Text } from './typography';
  6| 
  7| import { currentLocale } from '../i18n';
  8| import { MEAL_ART } from '../lib/mealIcons';
  9| import { relief } from '../lib/relief';
 10| import { mealArtFor, type FoodArtKind } from '../lib/foodArt';
 11| import { foodPhotoFor, mealPhotoFor } from '../lib/foodPhotoMatch';
 12| import { shouldStackQuickTiles } from '../lib/hoyLayout';
 13| import { formatNumber } from '../lib/format';
 14| import type { Goals, LogEntry, MacroTotals, MealType } from '../lib/types';
 15| import { font, radius, spacing, typeSize, useColors, useIsLight } from '../theme';
 16| import { MultiRing, ProgressRing } from './charts';
 17| import { FoodArt } from './FoodArt';
 18| 
 19| import { TANDA3_OBJECTS } from './approvedObjects';
 20| import { DecorImage, IconButton, useTextScale, WordFitText, type IconName } from './ui';
 21| import { ScreenImage } from './ScreenImage';
 22| 
 23| /** A label part as a sentence: a period only if it doesn't already end in one, «?» or «!» (no «?.»). */
 24| const sentence = (s: string) => (/[.?!…]$/.test(s.trim()) ? s.trim() : `${s.trim()}.`);
 25| 
 26| /**
 27|  * Pieces of the Today screen in the new design (ChatGPT review with Gemini's proposal). Every number
 28|  * comes from the props, which the screen computes from the diary and the saved goals.
 29|  */
 30| 
 31| const RING = 132;
 32| /** Minimum touch target of the project (48 dp, Android's guideline). */
 33| const TOUCH = 48;
 34| 
 35| 
 36| /** Small uppercase label over a section. */
 37| export function Eyebrow({ children, color }: { children: ReactNode; color?: string }) {
 38|   const c = useColors();
 39|   return (
 40|     <Text style={{ color: color ?? c.textMuted, fontSize: font.small, fontWeight: '600', letterSpacing: 1.2, textTransform: 'uppercase' }}>
 41|       {children}
 42|     </Text>
 43|   );
 44| }
 45| 
 46| /** Big day title with the streak beside it, and the date with buttons to the previous and next day. */
 47| export function DayHeader({
 48|   title,
 49|   dateLabel,
 50|   aside,
 51|   onPrev,
 52|   onNext,
 53|   nextDisabled,
 54|   bare,
 55| }: {
 56|   title: string;
 57|   dateLabel: string;
 58|   aside?: ReactNode;
 59|   onPrev: () => void;
 60|   onNext: () => void;
 61|   nextDisabled: boolean;
 62|   /** Hoy G1: the header already shows the day and its selector, so only `aside` (the streak) stays. */
 63|   bare?: boolean;
 64| }) {
 65|   const { t } = useTranslation();
 66|   const c = useColors();
 67|   if (bare) return aside ? <View>{aside}</View> : null;
 68|   return (
 69|     <View style={{ gap: 2 }}>
 70|       <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm }}>
 71|         <Text accessibilityRole="header" style={{ color: c.text, fontSize: typeSize('h2'), fontWeight: '600', letterSpacing: -0.5 }}>
 72|           {title}
 73|         </Text>
 74|         {aside}
 75|       </View>
 76|       <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
 77|         <Text style={{ flex: 1, color: c.textMuted, fontSize: typeSize('label') }}>{dateLabel}</Text>
 78|         <IconButton icon="chevron-back" size={24} label={t('diary.prevDay')} onPress={onPrev} />
 79|         <IconButton icon="chevron-forward" size={24} label={t('diary.nextDay')} disabled={nextDisabled} onPress={onNext} />
 80|       </View>
 81|     </View>
 82|   );
 83| }
 84| 
 85| /**
 86|  * One macro as a stacked row (plan of 25 Nov 2026): the name on the left, «eaten / goal g» on the right
 87|  * and a thin bar under both. Going over is said in words, not only with color.
 88|  */
 89| export function MacroCell({ label, value, goal, color }: { label: string; value: number; goal: number; color: string }) {
 90|   const { t } = useTranslation();
 91|   const c = useColors();
 92|   const v = Math.round(value);
 93|   const g = Math.round(goal);
 94|   const over = g > 0 && v > g;
 95|   const share = g > 0 ? Math.min(value / goal, 1) : 0;
 96|   const a11y = t('diary.macroA11y', { name: label, value: v, goal: g }) + (over ? t('diary.macroOverA11y', { amount: v - g }) : '');
 97|   return (
 98|     <View accessible accessibilityLabel={a11y} style={{ gap: 6 }}>
 99|       <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', columnGap: spacing.md, flexWrap: 'wrap' }}>
100|         <Text style={{ flexShrink: 1, color: c.text, fontSize: font.body, fontWeight: '600' }}>{label}</Text>
101|         <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600', fontVariant: ['tabular-nums'] }}>{`${v} / ${g} g`}</Text>
102|       </View>
103|       {over ? <Text style={{ color: c.warningText, fontSize: font.small, fontWeight: '600' }}>{t('diary.macroOver', { amount: v - g })}</Text> : null}
104|       <View style={{ height: 6, backgroundColor: c.track, borderRadius: radius.pill, overflow: 'hidden' }}>
105|         <View style={{ width: `${share * 100}%`, height: '100%', backgroundColor: color, borderRadius: radius.pill }} />
106|       </View>
107|     </View>
108|   );
109| }
110| 
111| /**
112|  * The day at a glance (redesign of 2 October 2026, owner's choice): the calories logged are the big
113|  * number, the goal beside them, and what is left (or above the goal) in neutral words, never red.
114|  * A day with nothing logged says so instead of showing a zero. Tapping the ring switches to the three
115|  * macro rings.
116|  */
117| export function DaySummaryCard({
118|   totals,
119|   goals,
120|   empty,
121|   view,
122|   onToggleView,
123|   onEditGoal,
124|   hideNumbers = false,
125|   mealsLogged = 0,
126| }: {
127|   totals: MacroTotals;
128|   goals: Pick<Goals, 'kcal' | 'protein' | 'carbs' | 'fat'>;
129|   /** Nothing logged on this day (not the same as logging zero). */
130|   empty: boolean;
131|   view: 'kcal' | 'macros';
132|   onToggleView: () => void;
133|   onEditGoal: () => void;
134|   /** «Sin números» (improvement 6): the meals logged in words, no calories, goal or macros. */
135|   hideNumbers?: boolean;
136|   /** Meals with something logged, for «Sin números». */
137|   mealsLogged?: number;
138| }) {
139|   const { t } = useTranslation();
140|   const c = useColors();
141|   const locale = currentLocale();
142|   const scale = useTextScale();
143|   // The ring grows with the text so the number and its words still fit inside.
144|   const ring = Math.round(RING * Math.min(scale, 1.3));
145|   // From the rounded numbers on screen, so eaten + left = goal (point 85).
146|   const remaining = Math.round(goals.kcal) - Math.round(totals.kcal);
147|   const progress = goals.kcal > 0 ? totals.kcal / goals.kcal : 0;
148|   const macros = [
149|     { key: 'protein', value: totals.protein, goal: goals.protein, color: c.protein },
150|     { key: 'carbs', value: totals.carbs, goal: goals.carbs, color: c.carbs },
151|     { key: 'fat', value: totals.fat, goal: goals.fat, color: c.fat },
152|   ] as const;
153|   const pct = (value: number, goal: number) => (goal > 0 ? Math.round((value / goal) * 100) : 0);
154|   const balance = empty
155|     ? t('diary.noEntriesYet')
156|     : remaining >= 0
157|       ? t('diary.leftKcal', { amount: formatNumber(remaining, locale) })
158|       : t('diary.aboveGoal', { amount: formatNumber(-remaining, locale) });
159|   const ringLabel =
160|     view === 'kcal'
161|       ? empty
162|         ? `${t('diary.noEntriesYet')}. ${t('diary.changeGoalA11y', { goal: formatNumber(goals.kcal, locale) }).split('.')[0]}`
163|         : `${t('diary.ringKcal', { eaten: formatNumber(totals.kcal, locale), goal: formatNumber(goals.kcal, locale) })}. ${balance}`
164|       : macros.map((m) => `${t(`macros.${m.key}`)} ${pct(m.value, m.goal)}%`).join(', ');
165| 
166|   if (hideNumbers) {
167|     const words = empty ? t('noNumbers.empty') : t('noNumbers.meals', { count: mealsLogged });
168|     return (
169|       <View
170|         accessible
171|         accessibilityLabel={`${words}. ${t('noNumbers.hint')}`}
172|         style={{ backgroundColor: c.surface, borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth, borderColor: c.border, padding: spacing.xl - 4, gap: spacing.md, alignItems: 'center' }}
173|       >
174|         <Eyebrow>{t('diary.atAGlance')}</Eyebrow>
175|         <ProgressRing progress={Math.min(1, mealsLogged / 4)} size={ring} stroke={12} color={c.brand} overColor={c.brand}>
176|           <Ionicons name={empty ? 'restaurant-outline' : 'leaf-outline'} size={32} color={empty ? c.textMuted : c.primary} />
177|           <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600', textAlign: 'center', maxWidth: ring - 40, marginTop: 4 }}>{words}</Text>
178|         </ProgressRing>
179|         <Text style={{ color: c.textMuted, fontSize: font.meta, textAlign: 'center' }}>{t('noNumbers.hint')}</Text>
180|       </View>
181|     );
182|   }
183| 
184|   return (
185|     <View
186|       style={{
187|         backgroundColor: c.surface,
188|         borderRadius: radius.xl,
189|         borderWidth: StyleSheet.hairlineWidth,
190|         borderColor: c.border,
191|         padding: spacing.xl - 4,
192|         gap: spacing.lg,
193|       }}
194|     >
195|       <Eyebrow>{t('diary.atAGlance')}</Eyebrow>
196|       {/* Compact (plan of 25 Nov 2026): the ring on the left, the goal and what is left beside it, so «Registrar comida» shows without scrolling. */}
197|       <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg }}>
198|         <Pressable onPress={onToggleView} accessibilityRole="button" accessibilityLabel={ringLabel} accessibilityHint={t('diary.ringHint')}>
199|           {view === 'kcal' ? (
200|             <ProgressRing progress={empty ? 0 : progress} size={ring} stroke={12} color={c.brand} overColor={c.brand}>
201|               {empty ? (
202|                 <>
203|                   <Ionicons name="restaurant-outline" size={28} color={c.textMuted} />
204|                   <Text style={{ color: c.textMuted, fontSize: font.meta, textAlign: 'center', maxWidth: ring - 40, marginTop: 4 }}>{t('diary.noEntriesShort')}</Text>
205|                 </>
206|               ) : (
207|                 <>
208|                   <Text
209|                     numberOfLines={1}
210|                     adjustsFontSizeToFit
211|                     style={{ color: c.text, fontSize: font.hero, fontWeight: '700', letterSpacing: -0.8, maxWidth: ring - 30, fontVariant: ['tabular-nums'] }}
212|                   >
213|                     {formatNumber(totals.kcal, locale)}
214|                   </Text>
215|                   <Text style={{ color: c.textMuted, fontSize: font.meta, textAlign: 'center', maxWidth: ring - 40 }}>{t('diary.kcalRegistered')}</Text>
216|                 </>
217|               )}
218|             </ProgressRing>
219|           ) : (
220|             <MultiRing size={ring} rings={macros.map((m) => ({ progress: m.goal > 0 ? m.value / m.goal : 0, color: m.color }))}>
221|               {macros.map((m) => (
222|                 <Text key={m.key} style={{ color: c.text, fontSize: font.small, fontWeight: '600' }}>
223|                   {`${t(`macros.${m.key}Short`)} ${pct(m.value, m.goal)}%`}
224|                 </Text>
225|               ))}
226|             </MultiRing>
227|           )}
228|         </Pressable>
229|         <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
230|           <Pressable
231|             onPress={onEditGoal}
232|             accessibilityRole="button"
233|             accessibilityLabel={t('diary.changeGoalA11y', { goal: formatNumber(goals.kcal, locale) })}
234|             style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 2, minHeight: TOUCH, opacity: pressed ? 0.6 : 1 })}
235|           >
236|             <Text style={{ color: c.textMuted, fontSize: font.body }}>
237|               {t('diary.goal')} <Text style={{ color: c.text, fontWeight: '600' }}>{`${formatNumber(goals.kcal, locale)}\u00A0${t('common.kcal')}`}</Text>
238|             </Text>
239|             <Ionicons name="create-outline" size={16} color={c.primary} style={{ marginLeft: 4 }} />
240|           </Pressable>
241|           <Text accessibilityLiveRegion="polite" style={{ color: c.textMuted, fontSize: font.meta, fontVariant: ['tabular-nums'] }}>
242|             {balance}
243|           </Text>
244|         </View>
245|       </View>
246|       <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: c.border }} />
247|       <View style={{ gap: spacing.md }}>
248|         {macros.map((m) => (
249|           <MacroCell key={m.key} label={t(`macros.${m.key}`)} value={m.value} goal={m.goal} color={m.color} />
250|         ))}
251|       </View>
252|     </View>
253|   );
254| }
255| 
256| /** The other ways to log (scan, photo, voice) as three equal tiles; none logs anything by itself. */
257| export function QuickTiles({ quick }: { quick: { label: string; onPress: () => void; icon?: IconName; art?: ImageSourcePropType }[] }) {
258|   const c = useColors();
259|   const light = useIsLight();
260|   // Enlarged text (the phone's or the app's «Muy grande»): one tile per row, so the label gets the whole width and never
261|   // breaks inside a word («Escanea/r», 29 Nov 2026).
262|   const stacked = shouldStackQuickTiles(useTextScale());
263|   return (
264|     <View style={{ flexDirection: stacked ? 'column' : 'row', gap: spacing.sm }}>
265|       {quick.map((q) => (
266|         <Pressable
267|           key={q.label}
268|           onPress={q.onPress}
269|           accessibilityRole="button"
270|           accessibilityLabel={q.label}
271|           style={({ pressed, focused }: { pressed: boolean; focused?: boolean }) => ({
272|             ...(stacked ? { flexDirection: 'row' as const } : { flex: 1 }),
273|             alignItems: 'center',
274|             justifyContent: 'center',
275|             gap: 6,
276|             minHeight: 76,
277|             // The 2 of border come out of the padding, so the label has the room it had before.
278|             paddingHorizontal: spacing.xs - 2,
279|             paddingVertical: spacing.sm - 2,
280|             borderRadius: radius.lg,
281|             backgroundColor: c.primarySoft,
282|             // Visible keyboard focus on the web; the transparent border keeps the size the same without it.
283|             borderWidth: 2,
284|             borderColor: focused ? c.primary : 'transparent',
285|             ...relief('neutral', pressed, light),
286|           })}
287|         >
288|           {q.art ? (
289|             // The approved 3D object (decorative): the label below is the button's name.
290|             <ScreenImage resizeMethod="resize" source={q.art} style={{ width: 56, height: 56 }} resizeMode="contain" accessible={false} accessibilityElementsHidden importantForAccessibility="no" />
291|           ) : q.icon ? (
292|             <Ionicons name={q.icon} size={26} color={c.primary} />
293|           ) : null}
294|           <WordFitText text={q.label} style={{ color: c.primary, fontSize: font.small, fontWeight: '600', textAlign: 'center', ...(stacked ? { flex: 1, minWidth: 0 } : { alignSelf: 'stretch' }) }} />
295|         </Pressable>
296|       ))}
297|     </View>
298|   );
299| }
300| 
301| /**
302|  * Entry to «¿Qué como ahora?» as on the board: one dish from here (the first idea of the «Comida de
303|  * aquí» order for what is left today), its picture and «Ver ideas». The picture shows the kind of
304|  * food, never a portion; the person chooses what and how much in the ideas screen.
305|  */
306| export function WhatToEatCard({ idea, onPress }: { idea: { name: string; kind: FoodArtKind; key: string } | null; onPress: () => void }) {
307|   const { t } = useTranslation();
308|   const c = useColors();
309|   const { width } = useWindowDimensions();
310|   const picture = Math.round(Math.min(168, Math.max(116, width * 0.36)));
311|   return (
312|     <Pressable
313|       onPress={onPress}
314|       accessibilityRole="button"
315|       accessibilityLabel={[t('diary.ideasEyebrow'), idea ? idea.name : t('whatToEat.title'), t('diary.whatToEatHint')].map(sentence).join(' ')}
316|       style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'stretch', minHeight: 176, borderRadius: radius.xl, backgroundColor: c.primarySoft, overflow: 'hidden', opacity: pressed ? 0.85 : 1 })}
317|     >
318|       <View style={{ flex: 1, gap: 6, padding: spacing.lg, justifyContent: 'center' }}>
319|         <Eyebrow color={c.primary}>{t('diary.ideasEyebrow')}</Eyebrow>
320|         <Text style={{ color: c.text, fontSize: typeSize('subtitle'), fontWeight: '600', letterSpacing: -0.2 }}>{idea ? idea.name : t('whatToEat.title')}</Text>
321|         <Text style={{ color: c.textMuted, fontSize: font.meta, lineHeight: Math.round(font.meta * 1.4) }}>{t('diary.whatToEatHint')}</Text>
322|         <View style={{ alignSelf: 'flex-start', marginTop: 6, paddingHorizontal: spacing.lg, minHeight: 44, justifyContent: 'center', borderRadius: radius.md, backgroundColor: c.primary }}>
323|           <Text style={{ color: c.onPrimary, fontSize: typeSize('label'), fontWeight: '600' }}>{t('diary.seeIdeas')}</Text>
324|         </View>
325|       </View>
326|       <FoodArt kind={idea?.kind ?? 'plate'} photo={foodPhotoFor(idea?.key)} width={picture} height={176} rounded={0} />
327|     </Pressable>
328|   );
329| }
330| 
331| /**
332|  * «Tu próximo paso» (board 1): one kind suggestion about logging, never about eating: log the first
333|  * meal, complete the day, or mark it as complete once the main meals are in.
334|  */
335| export function NextStepCard({ text, onPress }: { text: string; onPress: () => void }) {
336|   const { t } = useTranslation();
337|   const c = useColors();
338|   const light = useIsLight();
339|   return (
340|     <Pressable
341|       onPress={onPress}
342|       accessibilityRole="button"
343|       accessibilityLabel={`${t('diary.nextStepTitle')}. ${text}`}
344|       style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 64, padding: spacing.lg, borderRadius: radius.xl, backgroundColor: c.surfaceAlt, ...relief('neutral', pressed, light) })}
345|     >
346|       <DecorImage source={TANDA3_OBJECTS.inv03.row} />
347|       <View style={{ flex: 1, gap: 2 }}>
348|         <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{t('diary.nextStepTitle')}</Text>
349|         <Text style={{ color: c.textMuted, fontSize: font.meta }}>{text}</Text>
350|       </View>
351|       <Ionicons name="chevron-forward" size={20} color={c.textMuted} />
352|     </Pressable>
353|   );
354| }
355| 
356| /**
357|  * One meal as a compact row: a drawing of its main food, name, what was eaten and calories. Tapping
358|  * it opens «Tu plato», with its foods (each one editable) and its actions. A meal with nothing
359|  * logged says «Sin registrar» (not zero calories) and opens «Añadir» directly, where «Copiar de otro
360|  * día» shows a preview before adding anything (as on board 1, the row itself has no other links).
361|  */
362| export function MealRow({
363|   meal,
364|   entries,
365|   first,
366|   onOpen,
367|   onAdd,
368|   proteinTarget,
369|   hideNumbers = false,
370| }: {
371|   meal: MealType;
372|   entries: LogEntry[];
373|   first: boolean;
374|   onOpen: () => void;
375|   onAdd: () => void;
376|   /** Grams of protein the person wants in this meal (Avanzado, «Proteína por comida»). */
377|   proteinTarget?: number;
378|   /** «Sin números»: no calories on the row. */
379|   hideNumbers?: boolean;
380| }) {
381|   const { t } = useTranslation();
382|   const c = useColors();
383|   const locale = currentLocale();
384|   const name = t(`meals.${meal}`);
385|   const total = entries.reduce((s, e) => s + e.kcal, 0);
386|   const empty = entries.length === 0;
387|   const summary = empty ? t('diary.notLogged') : entries.map((e) => e.name).join(', ');
388|   const protein = entries.reduce((s, e) => s + e.protein, 0);
389|   const proteinLine =
390|     proteinTarget && proteinTarget > 0
391|       ? t('proteinSplit.mealProgress', { eaten: formatNumber(protein, locale), target: formatNumber(proteinTarget, locale) })
392|       : null;
393|   const thumb = 64;
394| 
395|   return (
396|     <View style={{ borderTopWidth: first ? 0 : StyleSheet.hairlineWidth, borderTopColor: c.border, paddingVertical: spacing.xs }}>
397|       <Pressable
398|         onPress={empty ? onAdd : onOpen}
399|         accessibilityRole="button"
400|         accessibilityLabel={
401|           (empty ? t('diary.mealEmptyA11y', { meal: name }) : hideNumbers ? `${name}: ${summary}` : t('diary.mealA11y', { meal: name, kcal: formatNumber(total, locale), count: entries.length })) +
402|           (proteinLine ? `. ${proteinLine}` : '')
403|         }
404|         style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 72, opacity: pressed ? 0.7 : 1 })}
405|       >
406|         {empty ? (
407|           <View
408|             accessibilityElementsHidden
409|             importantForAccessibility="no-hide-descendants"
410|             style={{ width: thumb, height: thumb, borderRadius: radius.lg, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' }}
411|           >
412|             <ScreenImage resizeMethod="resize" source={MEAL_ART[meal]} style={{ width: 52, height: 52 }} resizeMode="contain" accessible={false} accessibilityElementsHidden importantForAccessibility="no" />
413|           </View>
414|         ) : (
415|           <FoodArt kind={mealArtFor(entries)} photo={mealPhotoFor(entries)} width={thumb} rounded={radius.lg} />
416|         )}
417|         <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
418|           <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{name}</Text>
419|           <Text style={{ color: c.textMuted, fontSize: font.meta }} numberOfLines={2}>
420|             {summary}
421|           </Text>
422|           {proteinLine && (
423|             <Text style={{ color: protein >= (proteinTarget ?? 0) ? c.success : c.textMuted, fontSize: font.small, fontWeight: protein >= (proteinTarget ?? 0) ? '600' : '400' }}>
424|               {proteinLine}
425|             </Text>
426|           )}
427|         </View>
428|         {empty || hideNumbers ? (
429|           <Ionicons name="chevron-forward" size={20} color={c.textMuted} />
430|         ) : (
431|           <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
432|             <Text style={{ color: c.text, fontSize: typeSize('label'), fontWeight: '600', fontVariant: ['tabular-nums'] }}>
433|               {formatNumber(total, locale)}
434|               <Text style={{ fontWeight: '400', color: c.textMuted }}>{`\u00A0${t('common.kcal')}`}</Text>
435|             </Text>
436|             <Ionicons name="chevron-forward" size={18} color={c.textMuted} />
437|           </View>
438|         )}
439|       </Pressable>
440| 
441|     </View>
442|   );
443| }
```

### FILE: src/db/index.ts (commit 9770723f)
```ts
 1| import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
 2| import { Platform } from 'react-native';
 3| 
 4| import { excludePrivateDataFromICloud } from '../lib/backupExclusionNative';
 5| import { ORPHAN_CLEANUP_SQL } from './integrity';
 6| import { runMigrations } from './migrate';
 7| import { MIGRATIONS, SCHEMA_VERSION } from './schema';
 8| 
 9| let dbPromise: Promise<SQLiteDatabase> | null = null;
10| 
11| async function open(): Promise<SQLiteDatabase> {
12|   const db = await openDatabaseAsync('comefeliz.db');
13|   await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
14|   // Nothing else can query yet (getDb() resolves after this), but keep migrations exclusive too.
15|   await runMigrations(db, MIGRATIONS, (task) =>
16|     Platform.OS === 'web' ? db.withTransactionAsync(() => task(db)) : db.withExclusiveTransactionAsync((txn) => task(txn)),
17|   );
18|   // References left behind by older versions (the cascade didn't run on native; drafts and favorites of
19|   // deleted recipes and foods): they would make backups fail or point at nothing. See integrity.ts.
20|   await db.execAsync(ORPHAN_CLEANUP_SQL);
21|   // iPhone: the diary and the private photos stay out of iCloud backups (Apple's rule 5.1.3).
22|   excludePrivateDataFromICloud();
23|   return db;
24| }
25| 
26| export function getDb(): Promise<SQLiteDatabase> {
27|   if (!dbPromise) {
28|     dbPromise = open().catch((error) => {
29|       dbPromise = null;
30|       throw error;
31|     });
32|   }
33|   return dbPromise;
34| }
35| 
36| export { SCHEMA_VERSION };
37| 
38| /*
39|  * All writes go through one queue. Multi-statement writes (restore, recipes, AI results) run in an
40|  * exclusive transaction on native, which makes other concurrent writes fail with "database is
41|  * locked" instead of waiting — the queue prevents that and keeps writes from interleaving.
42|  */
43| let writeQueue: Promise<unknown> = Promise.resolve();
44| 
45| export function withWriteLock<T>(task: () => Promise<T>): Promise<T> {
46|   const run = writeQueue.then(task, task);
47|   writeQueue = run.catch(() => undefined);
48|   return run;
49| }
50| 
51| /**
52|  * Runs `task` atomically; every query inside must use the `tx` it receives. Web has no exclusive
53|  * transactions (expo-sqlite), so there the write queue is what keeps other writes out.
54|  */
55| export function runInTransaction(task: (tx: SQLiteDatabase) => Promise<void>): Promise<void> {
56|   return withWriteLock(async () => {
57|     const db = await getDb();
58|     if (Platform.OS === 'web') {
59|       await db.withTransactionAsync(() => task(db));
60|     } else {
61|       await db.withExclusiveTransactionAsync((txn) => task(txn));
62|     }
63|   });
64| }
```

### FILE: src/db/integrity.ts (commit 9770723f)
```ts
 1| /**
 2|  * References between the phone's tables, and how each one is kept whole (no native imports: the same
 3|  * SQL is used by src/db/index.ts at start, by the diagnostics screen and by the tests on real SQLite).
 4|  *
 5|  *   recipe_items.recipe_id → recipes.id   Declared FOREIGN KEY ... ON DELETE CASCADE, but NOT relied on:
 6|  *                                         on native, writes run on expo-sqlite's exclusive-transaction
 7|  *                                         connection, where `PRAGMA foreign_keys` can't be switched on
 8|  *                                         (its BEGIN runs first). deleteRecipe deletes them explicitly,
 9|  *                                         backups with orphans are refused, and the start cleans them.
10|  *   favorites.food_key "custom:N"         Text reference to custom_foods.id. deleteCustomFood deletes it;
11|  *   favorites.food_key "recipe:N"         to recipes.id: deleteRecipe deletes it. The start cleans both.
12|  *   saved_meal_items.saved_meal_id → saved_meals.id
13|  *                                         Same as recipe ingredients: declared cascade not relied on;
14|  *                                         deleteSavedMeal deletes the items explicitly, backups with
15|  *                                         orphans are refused, and the start cleans them.
16|  *   custom_portions.food_key "custom:N" / "recipe:N"
17|  *                                         The user's own portions of their own foods and recipes:
18|  *                                         deleted with them; the start cleans them. Portions of
19|  *                                         built-in foods (local:, generic:, off:…) stay.
20|  *   kv "recipeDraft:N"                    Unsaved edit of recipe N. Deleting the recipe discards it; the
21|  *                                         start cleans drafts of recipes that no longer exist.
22|  *   entries.food_key, recipe_items.food_key
23|  *                                         Kept on purpose when the food is deleted: entries and
24|  *                                         ingredients store their own nutrients (a snapshot), so the
25|  *                                         diary and the recipes don't change; the food screen says the
26|  *                                         food is no longer available.
27|  *   food_cache.food_key                   A cache of downloaded foods, not a reference: nothing to clean.
28|  */
29| export type OrphanCheck = { what: string; count: string; clean: string };
30| 
31| export const ORPHAN_CHECKS: readonly OrphanCheck[] = [
32|   {
33|     what: 'recipe_items',
34|     count: 'SELECT COUNT(*) AS n FROM recipe_items WHERE recipe_id NOT IN (SELECT id FROM recipes)',
35|     clean: 'DELETE FROM recipe_items WHERE recipe_id NOT IN (SELECT id FROM recipes)',
36|   },
37|   {
38|     what: 'saved_meal_items',
39|     count: 'SELECT COUNT(*) AS n FROM saved_meal_items WHERE saved_meal_id NOT IN (SELECT id FROM saved_meals)',
40|     clean: 'DELETE FROM saved_meal_items WHERE saved_meal_id NOT IN (SELECT id FROM saved_meals)',
41|   },
42|   {
43|     what: 'favorites_custom',
44|     count: `SELECT COUNT(*) AS n FROM favorites WHERE food_key LIKE 'custom:%'
45|               AND CAST(substr(food_key, 8) AS INTEGER) NOT IN (SELECT id FROM custom_foods)`,
46|     clean: `DELETE FROM favorites WHERE food_key LIKE 'custom:%'
47|               AND CAST(substr(food_key, 8) AS INTEGER) NOT IN (SELECT id FROM custom_foods)`,
48|   },
49|   {
50|     what: 'favorites_recipe',
51|     count: `SELECT COUNT(*) AS n FROM favorites WHERE food_key LIKE 'recipe:%'
52|               AND CAST(substr(food_key, 8) AS INTEGER) NOT IN (SELECT id FROM recipes)`,
53|     clean: `DELETE FROM favorites WHERE food_key LIKE 'recipe:%'
54|               AND CAST(substr(food_key, 8) AS INTEGER) NOT IN (SELECT id FROM recipes)`,
55|   },
56|   {
57|     what: 'portions_custom',
58|     count: `SELECT COUNT(*) AS n FROM custom_portions WHERE food_key LIKE 'custom:%'
59|               AND CAST(substr(food_key, 8) AS INTEGER) NOT IN (SELECT id FROM custom_foods)`,
60|     clean: `DELETE FROM custom_portions WHERE food_key LIKE 'custom:%'
61|               AND CAST(substr(food_key, 8) AS INTEGER) NOT IN (SELECT id FROM custom_foods)`,
62|   },
63|   {
64|     what: 'portions_recipe',
65|     count: `SELECT COUNT(*) AS n FROM custom_portions WHERE food_key LIKE 'recipe:%'
66|               AND CAST(substr(food_key, 8) AS INTEGER) NOT IN (SELECT id FROM recipes)`,
67|     clean: `DELETE FROM custom_portions WHERE food_key LIKE 'recipe:%'
68|               AND CAST(substr(food_key, 8) AS INTEGER) NOT IN (SELECT id FROM recipes)`,
69|   },
70|   {
71|     what: 'recipe_drafts',
72|     count: `SELECT COUNT(*) AS n FROM kv WHERE key LIKE 'recipeDraft:%' AND key <> 'recipeDraft:new'
73|               AND CAST(substr(key, 13) AS INTEGER) NOT IN (SELECT id FROM recipes)`,
74|     clean: `DELETE FROM kv WHERE key LIKE 'recipeDraft:%' AND key <> 'recipeDraft:new'
75|               AND CAST(substr(key, 13) AS INTEGER) NOT IN (SELECT id FROM recipes)`,
76|   },
77| ];
78| 
79| /** All orphan clean-ups, as one script (run once at start, after the migrations). */
80| export const ORPHAN_CLEANUP_SQL = ORPHAN_CHECKS.map((c) => `${c.clean};`).join('\n');
```

### FILE: src/db/migrate.ts (commit 9770723f)
```ts
 1| /**
 2|  * The migration runner, without native imports (src/db/index.ts gives it expo-sqlite; tests give it
 3|  * real SQLite through node:sqlite). Each migration runs in its own transaction together with its
 4|  * `PRAGMA user_version` bump, so a failure halfway leaves every earlier migration applied and that one
 5|  * not at all (SQLite rolls back DDL too), and the error is thrown: the app never opens a half-migrated
 6|  * database, and the next start tries the same migration again.
 7|  */
 8| export type MigrationDb = {
 9|   getFirstAsync<T>(sql: string): Promise<T | null>;
10| };
11| 
12| export type MigrationTx = {
13|   execAsync(sql: string): Promise<void>;
14| };
15| 
16| /** Runs `task` in one transaction (exclusive on native), committing only if it resolves. */
17| export type InTransaction = (task: (tx: MigrationTx) => Promise<void>) => Promise<void>;
18| 
19| export async function userVersion(db: MigrationDb): Promise<number> {
20|   const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
21|   return Number(row?.user_version ?? 0);
22| }
23| 
24| /** Applies the pending migrations in order. Returns the version reached (all of them, or it throws). */
25| export async function runMigrations(db: MigrationDb, migrations: readonly string[], inTransaction: InTransaction): Promise<number> {
26|   let version = await userVersion(db);
27|   while (version < migrations.length) {
28|     const sql = migrations[version]!;
29|     const next = version + 1;
30|     await inTransaction(async (tx) => {
31|       await tx.execAsync(sql);
32|       await tx.execAsync(`PRAGMA user_version = ${next}`);
33|     });
34|     version = next;
35|   }
36|   return version;
37| }
```

### FILE: src/db/planRepo.ts (commit 9770723f)
```ts
  1| import type { SQLiteDatabase } from 'expo-sqlite';
  2| 
  3| import { transition, isServiceState, type ServiceState } from '../lib/planService';
  4| import type { ServerService } from '../lib/planSync';
  5| import { isProductId, productKind, type ProductId } from '../lib/plans';
  6| import { getDb, runInTransaction } from './index';
  7| import { insertEntry, type NewEntry } from './repo';
  8| 
  9| /*
 10|  * Services of «Retos y planes» on the phone (migration 8): the service and its state, the marks
 11|  * (meals, sets, days) and the queue of events (proposal v2, sections 5 and 7). In phase A nothing is
 12|  * sent: the queue only fills, and an event leaves it when its confirmation is saved (confirmEvents).
 13|  */
 14| 
 15| export type PlanService = {
 16|   id: string;
 17|   product: ProductId;
 18|   state: ServiceState;
 19|   template: string | null;
 20|   startDate: string | null;
 21|   example: boolean;
 22|   createdAt: number;
 23|   updatedAt: number;
 24|   /** Phase B (bought services, from the server; empty for the example). */
 25|   endDate: string | null;
 26|   epoch: number;
 27|   validUntil: number | null;
 28|   serverTime: number | null;
 29|   round: number;
 30|   pausedAt: number | null;
 31|   pausesUsed: number;
 32|   account: string | null;
 33| };
 34| 
 35| /** Who and when, for one event: its own id (a repeat is ignored), account and epoch (section 7). */
 36| export type EventMeta = { id: string; account: string | null; epoch: number; at: number };
 37| 
 38| /** A diary entry written by «Lo comí»: undo deletes it only if it is still that same entry. */
 39| export type EntryRef = { id: number; foodKey: string; createdAt: number };
 40| 
 41| export type Mark = { done: boolean; entries: EntryRef[] };
 42| 
 43| export type PlanEvent = { id: string; serviceId: string; target: string; done: boolean; account: string | null; epoch: number; createdAt: number };
 44| 
 45| type ServiceRow = {
 46|   id: string;
 47|   product: string;
 48|   state: string;
 49|   template: string | null;
 50|   start_date: string | null;
 51|   example: number;
 52|   created_at: number;
 53|   updated_at: number;
 54|   end_date: string | null;
 55|   epoch: number;
 56|   valid_until: number | null;
 57|   server_time: number | null;
 58|   round: number;
 59|   paused_at: number | null;
 60|   pauses_used: number;
 61|   account: string | null;
 62| };
 63| 
 64| function toService(r: ServiceRow): PlanService | null {
 65|   if (!isProductId(r.product) || !isServiceState(r.state)) return null;
 66|   return {
 67|     id: r.id,
 68|     product: r.product,
 69|     state: r.state,
 70|     template: r.template,
 71|     startDate: r.start_date,
 72|     example: r.example === 1,
 73|     createdAt: r.created_at,
 74|     updatedAt: r.updated_at,
 75|     endDate: r.end_date ?? null,
 76|     epoch: r.epoch ?? 0,
 77|     validUntil: r.valid_until ?? null,
 78|     serverTime: r.server_time ?? null,
 79|     round: r.round ?? 1,
 80|     pausedAt: r.paused_at ?? null,
 81|     pausesUsed: r.pauses_used ?? 0,
 82|     account: r.account ?? null,
 83|   };
 84| }
 85| 
 86| async function readService(db: Pick<SQLiteDatabase, 'getFirstAsync'>, id: string): Promise<PlanService | null> {
 87|   const row = await db.getFirstAsync<ServiceRow>('SELECT * FROM plan_services WHERE id = ?', id);
 88|   return row ? toService(row) : null;
 89| }
 90| 
 91| export async function getService(id: string): Promise<PlanService | null> {
 92|   return readService(await getDb(), id);
 93| }
 94| 
 95| /** The example guide of phase A, if there is one. */
 96| export async function getExampleService(): Promise<PlanService | null> {
 97|   const db = await getDb();
 98|   const row = await db.getFirstAsync<ServiceRow>("SELECT * FROM plan_services WHERE example = 1 AND state != 'deleted' ORDER BY created_at DESC LIMIT 1");
 99|   return row ? toService(row) : null;
100| }
101| 
102| /**
103|  * Starts the EXAMPLE guide: there is no purchase, so it begins already «assigned». Only one example at a
104|  * time; asking again returns the one there is.
105|  */
106| export async function createExampleService(id: string, product: ProductId, template: string, now: number): Promise<PlanService> {
107|   if (productKind(product) !== 'guide') throw new Error('example_not_guide');
108|   let created = null as PlanService | null;
109|   await runInTransaction(async (tx) => {
110|     const existing = await tx.getFirstAsync<ServiceRow>("SELECT * FROM plan_services WHERE example = 1 AND state != 'deleted' LIMIT 1");
111|     if (existing) {
112|       created = toService(existing);
113|       return;
114|     }
115|     await tx.runAsync(
116|       "INSERT INTO plan_services (id, product, state, template, start_date, example, created_at, updated_at) VALUES (?, ?, 'assigned', ?, NULL, 1, ?, ?)",
117|       id,
118|       product,
119|       template,
120|       now,
121|       now,
122|     );
123|     created = await readService(tx, id);
124|   });
125|   if (!created) throw new Error('example_not_created');
126|   return created;
127| }
128| 
129| /** The person picks day 1 (assigned → active). The phone takes this step only for the example. */
130| export async function activateService(id: string, startDate: string, now: number): Promise<void> {
131|   await runInTransaction(async (tx) => {
132|     const service = await readService(tx, id);
133|     if (!service) throw new Error('service_missing');
134|     const state = transition(service.state, 'active', 'phone', productKind(service.product), service.example);
135|     await tx.runAsync('UPDATE plan_services SET state = ?, start_date = ?, updated_at = ? WHERE id = ?', state, startDate, now, id);
136|   });
137| }
138| 
139| /**
140|  * Removes the example and everything marked in it. The diary keeps what «Lo comí» wrote: it is the
141|  * person's own log (a refund never erases the diary either, section 7).
142|  */
143| export async function deleteExampleService(id: string): Promise<void> {
144|   await runInTransaction(async (tx) => {
145|     const service = await readService(tx, id);
146|     if (!service?.example) throw new Error('not_example');
147|     await tx.runAsync('DELETE FROM plan_marks WHERE service_id = ?', id);
148|     await tx.runAsync('DELETE FROM plan_events WHERE service_id = ?', id);
149|     await tx.runAsync('DELETE FROM plan_services WHERE id = ?', id);
150|   });
151| }
152| 
153| /* ---------- marks ---------- */
154| 
155| function parseRefs(value: string | null): EntryRef[] {
156|   if (!value) return [];
157|   try {
158|     const list = JSON.parse(value) as unknown;
159|     if (!Array.isArray(list)) return [];
160|     return list.filter(
161|       (r): r is EntryRef => !!r && typeof r === 'object' && Number.isInteger((r as EntryRef).id) && typeof (r as EntryRef).foodKey === 'string' && Number.isFinite((r as EntryRef).createdAt),
162|     );
163|   } catch {
164|     return [];
165|   }
166| }
167| 
168| export async function listMarks(serviceId: string): Promise<Record<string, Mark>> {
169|   const db = await getDb();
170|   const rows = await db.getAllAsync<{ target: string; done: number; entries: string | null }>('SELECT target, done, entries FROM plan_marks WHERE service_id = ?', serviceId);
171|   return Object.fromEntries(rows.map((r) => [r.target, { done: r.done === 1, entries: parseRefs(r.entries) }]));
172| }
173| 
174| async function requireActive(tx: SQLiteDatabase, serviceId: string): Promise<void> {
175|   const service = await readService(tx, serviceId);
176|   if (service?.state !== 'active') throw new Error('service_not_active');
177| }
178| 
179| /**
180|  * Saves one event and, if it is new, makes it the mark of its target. Returns false for an event already
181|  * saved (the same id again): it changes nothing, so a repeat can never bring back an undone mark.
182|  */
183| async function recordEvent(tx: SQLiteDatabase, serviceId: string, target: string, done: boolean, meta: EventMeta, entries: EntryRef[] | null): Promise<boolean> {
184|   const res = await tx.runAsync(
185|     'INSERT OR IGNORE INTO plan_events (id, service_id, target, done, account, epoch, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
186|     meta.id,
187|     serviceId,
188|     target,
189|     done ? 1 : 0,
190|     meta.account,
191|     meta.epoch,
192|     meta.at,
193|   );
194|   if (res.changes === 0) return false;
195|   await tx.runAsync(
196|     `INSERT INTO plan_marks (service_id, target, done, event_id, entries, updated_at) VALUES (?, ?, ?, ?, ?, ?)
197|      ON CONFLICT(service_id, target) DO UPDATE SET done = excluded.done, event_id = excluded.event_id, entries = excluded.entries, updated_at = excluded.updated_at`,
198|     serviceId,
199|     target,
200|     done ? 1 : 0,
201|     meta.id,
202|     entries ? JSON.stringify(entries) : null,
203|     meta.at,
204|   );
205|   return true;
206| }
207| 
208| /** Marks or unmarks a set or a day. Marking what is already marked adds nothing. */
209| export async function setMark(serviceId: string, target: string, done: boolean, meta: EventMeta): Promise<void> {
210|   await runInTransaction(async (tx) => {
211|     await requireActive(tx, serviceId);
212|     const current = await tx.getFirstAsync<{ done: number }>('SELECT done FROM plan_marks WHERE service_id = ? AND target = ?', serviceId, target);
213|     if ((current?.done === 1) === done) return;
214|     await recordEvent(tx, serviceId, target, done, meta, null);
215|   });
216| }
217| 
218| export type LogMealResult = { status: 'logged'; ids: number[] } | { status: 'already' };
219| 
220| /**
221|  * «Lo comí»: writes the meal's entries in the diary and marks it, all or nothing. A meal already marked
222|  * is not written again (a double tap never logs it twice): a second portion is logged on purpose,
223|  * from the diary.
224|  */
225| export async function logMeal(serviceId: string, target: string, entries: NewEntry[], meta: EventMeta): Promise<LogMealResult> {
226|   let result = { status: 'already' } as LogMealResult;
227|   await runInTransaction(async (tx) => {
228|     await requireActive(tx, serviceId);
229|     const current = await tx.getFirstAsync<{ done: number }>('SELECT done FROM plan_marks WHERE service_id = ? AND target = ?', serviceId, target);
230|     if (current?.done === 1) return;
231|     const refs: EntryRef[] = [];
232|     for (const entry of entries) {
233|       const id = await insertEntry(tx, entry);
234|       const row = await tx.getFirstAsync<{ created_at: number }>('SELECT created_at FROM entries WHERE id = ?', id);
235|       refs.push({ id, foodKey: entry.foodKey, createdAt: row?.created_at ?? 0 });
236|     }
237|     if (!(await recordEvent(tx, serviceId, target, true, meta, refs))) throw new Error('event_repeated');
238|     result = { status: 'logged', ids: refs.map((r) => r.id) };
239|   });
240|   return result;
241| }
242| 
243| /**
244|  * Undo of «Lo comí»: unmarks the meal and deletes the entries it wrote that are still there. An entry
245|  * whose id now belongs to another food (for example after restoring a backup) is left alone.
246|  */
247| export async function undoMeal(serviceId: string, target: string, meta: EventMeta): Promise<boolean> {
248|   let undone = false as boolean;
249|   await runInTransaction(async (tx) => {
250|     await requireActive(tx, serviceId);
251|     const mark = await tx.getFirstAsync<{ done: number; entries: string | null }>('SELECT done, entries FROM plan_marks WHERE service_id = ? AND target = ?', serviceId, target);
252|     if (mark?.done !== 1) return;
253|     for (const ref of parseRefs(mark.entries)) {
254|       await tx.runAsync('DELETE FROM entries WHERE id = ? AND food_key = ? AND created_at = ?', ref.id, ref.foodKey, ref.createdAt);
255|     }
256|     undone = await recordEvent(tx, serviceId, target, false, meta, null);
257|   });
258|   return undone;
259| }
260| 
261| /* ---------- the queue ---------- */
262| 
263| /**
264|  * Events still waiting to be sent, oldest first, for this account and epoch only: after signing out or
265|  * switching accounts, the previous account's events are never sent (section 7).
266|  */
267| export async function pendingEvents(account: string | null, epoch: number): Promise<PlanEvent[]> {
268|   const db = await getDb();
269|   const rows = await db.getAllAsync<{ id: string; service_id: string; target: string; done: number; account: string | null; epoch: number; created_at: number }>(
270|     'SELECT * FROM plan_events WHERE confirmed_at IS NULL AND account IS ? AND epoch = ? ORDER BY created_at, rowid',
271|     account,
272|     epoch,
273|   );
274|   return rows.map((r) => ({ id: r.id, serviceId: r.service_id, target: r.target, done: r.done === 1, account: r.account, epoch: r.epoch, createdAt: r.created_at }));
275| }
276| 
277| /** Takes events out of the queue once the server's confirmation is saved. Unknown ids change nothing. */
278| export async function confirmEvents(ids: string[], at: number): Promise<void> {
279|   await runInTransaction(async (tx) => {
280|     for (const id of ids) await tx.runAsync('UPDATE plan_events SET confirmed_at = ? WHERE id = ? AND confirmed_at IS NULL', at, id);
281|   });
282| }
283| 
284| /* ---------- phase B: what the server says (docs/FASE_B.md) ---------- */
285| 
286| type Tx = Pick<SQLiteDatabase, 'runAsync' | 'getFirstAsync' | 'getAllAsync'>;
287| 
288| /**
289|  * Stores one service the server signed (the caller checked the signature). If the server's epoch is newer
290|  * (its data was deleted, from this phone or another) or the service is «deleted», the marks and queued
291|  * events kept here go first. The diary is never touched. Then the server's marks are applied, and the
292|  * events still waiting to be sent are applied again on top: they are newer than what the server has.
293|  */
294| async function upsertServerService(tx: Tx, account: string, s: ServerService, now: number): Promise<void> {
295|   const local = await tx.getFirstAsync<{ epoch: number; account: string | null }>('SELECT epoch, account FROM plan_services WHERE id = ?', s.id);
296|   // The epoch only goes up: an older answer (a stale server read) is ignored entirely — no downgrade, no marks applied,
297|   // no marks deleted. Same-or-newer epochs apply; a newer one clears the local marks below.
298|   if (local && local.epoch > s.epoch) return;
299|   if (local && (local.epoch < s.epoch || s.state === 'deleted' || local.account !== account)) {
300|     await tx.runAsync('DELETE FROM plan_marks WHERE service_id = ?', s.id);
301|     await tx.runAsync('DELETE FROM plan_events WHERE service_id = ?', s.id);
302|   }
303|   await tx.runAsync(
304|     `INSERT INTO plan_services (id, product, state, template, start_date, example, created_at, updated_at, end_date, epoch, valid_until, server_time, signature, round, paused_at, pauses_used, account)
305|      VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
306|      ON CONFLICT(id) DO UPDATE SET product = excluded.product, state = excluded.state, template = excluded.template,
307|        start_date = excluded.start_date, updated_at = excluded.updated_at, end_date = excluded.end_date, epoch = excluded.epoch,
308|        valid_until = excluded.valid_until, server_time = excluded.server_time, signature = excluded.signature, round = excluded.round,
309|        paused_at = excluded.paused_at, pauses_used = excluded.pauses_used, account = excluded.account, example = 0`,
310|     s.id,
311|     s.product,
312|     s.state,
313|     s.template,
314|     s.startDate,
315|     now,
316|     now,
317|     s.endDate,
318|     s.epoch,
319|     s.validUntil,
320|     s.serverTime,
321|     s.signature,
322|     s.round,
323|     s.pausedAt,
324|     s.pausesUsed,
325|     account,
326|   );
327|   if (s.state === 'deleted') return;
328| 
329|   const pending = await tx.getAllAsync<{ target: string; done: number; id: string; created_at: number }>(
330|     'SELECT target, done, id, created_at FROM plan_events WHERE service_id = ? AND confirmed_at IS NULL AND epoch = ? ORDER BY created_at, rowid',
331|     s.id,
332|     s.epoch,
333|   );
334|   const waiting = new Set(pending.map((e) => e.target));
335|   const fromServer = new Set(s.marks.map((m) => m.target));
336|   // A mark the server does not have and no queued event explains came from an event it refused: it goes.
337|   const locals = await tx.getAllAsync<{ target: string }>('SELECT target FROM plan_marks WHERE service_id = ?', s.id);
338|   for (const { target } of locals) {
339|     if (!fromServer.has(target) && !waiting.has(target)) await tx.runAsync('DELETE FROM plan_marks WHERE service_id = ? AND target = ?', s.id, target);
340|   }
341|   for (const m of s.marks) {
342|     if (waiting.has(m.target)) continue;
343|     // Keep the diary entries «Lo comí» wrote on this phone while the meal stays marked (for undo).
344|     await tx.runAsync(
345|       `INSERT INTO plan_marks (service_id, target, done, event_id, entries, updated_at) VALUES (?, ?, ?, 'server', NULL, ?)
346|        ON CONFLICT(service_id, target) DO UPDATE SET done = excluded.done, event_id = 'server', updated_at = excluded.updated_at,
347|          entries = CASE WHEN excluded.done = 1 THEN plan_marks.entries ELSE NULL END`,
348|       s.id,
349|       m.target,
350|       m.done ? 1 : 0,
351|       now,
352|     );
353|   }
354| }
355| 
356| /**
357|  * The account's services as the server listed them (all signed and checked by the caller). Only what the
358|  * server says explicitly changes: each listed service is stored, and a «deleted» one loses its marks and
359|  * queue (upsertServerService). A service that is simply missing from the answer is NOT removed: an
360|  * incomplete answer must never delete marks, queue or rows, and rows of other accounts are never touched
361|  * (reads are always scoped to the active account). The example of phase A stays.
362|  */
363| export async function saveServerServices(account: string, services: readonly ServerService[], now: number): Promise<void> {
364|   await runInTransaction(async (tx) => {
365|     for (const s of services) await upsertServerService(tx, account, s, now);
366|   });
367| }
368| 
369| /** One service the server just answered with (after activating, pausing…), without touching the others. */
370| export async function saveServerService(account: string, service: ServerService, now: number): Promise<void> {
371|   await runInTransaction((tx) => upsertServerService(tx, account, service, now));
372| }
373| 
374| /**
375|  * Events of bought services waiting to be sent, oldest first: only this account's, and only those of the
376|  * service's current epoch (an older one would be refused). The example's events are never sent.
377|  */
378| export async function pendingSyncEvents(account: string): Promise<PlanEvent[]> {
379|   const db = await getDb();
380|   const rows = await db.getAllAsync<{ id: string; service_id: string; target: string; done: number; account: string | null; epoch: number; created_at: number }>(
381|     `SELECT e.* FROM plan_events e JOIN plan_services s ON s.id = e.service_id
382|      WHERE e.confirmed_at IS NULL AND e.account IS ? AND s.example = 0 AND s.account IS ? AND e.epoch = s.epoch
383|      ORDER BY e.created_at, e.rowid`,
384|     account,
385|     account,
386|   );
387|   return rows.map((r) => ({ id: r.id, serviceId: r.service_id, target: r.target, done: r.done === 1, account: r.account, epoch: r.epoch, createdAt: r.created_at }));
388| }
389| 
390| /** Events the server refused for good (old epoch, not this account's…): out of the queue. The next sync fixes the marks. */
391| export async function dropEvents(ids: readonly string[]): Promise<void> {
392|   if (ids.length === 0) return;
393|   await runInTransaction(async (tx) => {
394|     for (const id of ids) await tx.runAsync('DELETE FROM plan_events WHERE id = ? AND confirmed_at IS NULL', id);
395|   });
396| }
397| 
398| /** The latest time the server signed, for the clock rule (planSync.effectiveNow). */
399| export async function lastServerTime(): Promise<number | null> {
400|   const db = await getDb();
401|   const row = await db.getFirstAsync<{ t: number | null }>('SELECT MAX(server_time) AS t FROM plan_services WHERE example = 0');
402|   return row?.t ?? null;
403| }
404| 
405| /** The bought challenge to show: the running one first, else one to start. */
406| export async function getBoughtGuide(account: string): Promise<PlanService | null> {
407|   const db = await getDb();
408|   const row = await db.getFirstAsync<ServiceRow>(
409|     `SELECT * FROM plan_services WHERE example = 0 AND account IS ? AND product IN ('guide_cut', 'guide_bulk') AND state IN ('active', 'paused', 'assigned')
410|      ORDER BY CASE state WHEN 'active' THEN 0 WHEN 'paused' THEN 1 ELSE 2 END, round DESC LIMIT 1`,
411|     account,
412|   );
413|   return row ? toService(row) : null;
414| }
415| 
416| export async function listBoughtServices(account: string): Promise<PlanService[]> {
417|   const db = await getDb();
418|   const rows = await db.getAllAsync<ServiceRow>('SELECT * FROM plan_services WHERE example = 0 AND account IS ? ORDER BY created_at', account);
419|   return rows.map(toService).filter((s): s is PlanService => s !== null);
420| }
```

### FILE: src/db/repo.ts (commit 25ae1492)
```ts
   1| import { addDays } from '../lib/dates';
   2| import type { Fast } from '../lib/fasting';
   3| import { APP_USER_ID_RE, getAccountTransitionVersion, isAccountTransitioning } from '../lib/accountState';
   4| import type { FoodItem, LogEntry, MacroTotals, MealType, MeasurementKind } from '../lib/types';
   5| import {
   6|   MAX_ADOPTION_BATCHES,
   7|   sanitizeFoodItem,
   8|   sanitizeWorkoutSetAdoptions,
   9|   WORKOUT_SET_ADOPTIONS_KV,
  10|   type WorkoutSetAdoptionBatch,
  11|   type WorkoutSetAdoptions,
  12| } from '../lib/validate';
  13| import { getWorkoutJournalOwner } from '../lib/workoutJournalOwner';
  14| import type { SQLiteDatabase } from 'expo-sqlite';
  15| 
  16| import { getDb, runInTransaction, withWriteLock } from './index';
  17| 
  18| /** Runs a single write through the shared write queue. */
  19| function write<T>(task: (db: SQLiteDatabase) => Promise<T>): Promise<T> {
  20|   return withWriteLock(async () => task(await getDb()));
  21| }
  22| 
  23| /* ---------- key/value settings ---------- */
  24| 
  25| export async function kvGet<T>(key: string): Promise<T | null> {
  26|   const db = await getDb();
  27|   const row = await db.getFirstAsync<{ value: string }>('SELECT value FROM kv WHERE key = ?', key);
  28|   if (!row) return null;
  29|   try {
  30|     return JSON.parse(row.value) as T;
  31|   } catch {
  32|     return null;
  33|   }
  34| }
  35| 
  36| /** Every kv row whose key starts with `prefix`, parsed (an unreadable value comes back as null), in key order. */
  37| export async function kvListByPrefix(prefix: string): Promise<{ key: string; value: unknown }[]> {
  38|   const db = await getDb();
  39|   const rows = await db.getAllAsync<{ key: string; value: string }>(
  40|     'SELECT key, value FROM kv WHERE substr(key, 1, ?) = ? ORDER BY key',
  41|     prefix.length,
  42|     prefix,
  43|   );
  44|   return rows.map((row) => {
  45|     try {
  46|       return { key: row.key, value: JSON.parse(row.value) as unknown };
  47|     } catch {
  48|       return { key: row.key, value: null };
  49|     }
  50|   });
  51| }
  52| 
  53| const KV_UPSERT = 'INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value';
  54| 
  55| export function kvSet(key: string, value: unknown): Promise<void> {
  56|   return write(async (db) => {
  57|     await db.runAsync(KV_UPSERT, key, JSON.stringify(value));
  58|   });
  59| }
  60| 
  61| /** Saves several settings atomically (e.g. profile + goals). */
  62| export function kvSetMany(values: Record<string, unknown>): Promise<void> {
  63|   return runInTransaction(async (tx) => {
  64|     for (const [key, value] of Object.entries(values)) {
  65|       await tx.runAsync(KV_UPSERT, key, JSON.stringify(value));
  66|     }
  67|   });
  68| }
  69| 
  70| export function kvDelete(key: string): Promise<void> {
  71|   return write(async (db) => {
  72|     await db.runAsync('DELETE FROM kv WHERE key = ?', key);
  73|   });
  74| }
  75| 
  76| /* ---------- diary entries ---------- */
  77| 
  78| type EntryRow = {
  79|   id: number;
  80|   date: string;
  81|   meal: MealType;
  82|   food_key: string;
  83|   name: string;
  84|   brand: string | null;
  85|   grams: number;
  86|   serving_label: string;
  87|   quantity: number;
  88|   kcal: number;
  89|   protein: number;
  90|   carbs: number;
  91|   fat: number;
  92|   fiber?: number | null;
  93|   sugar?: number | null;
  94|   sodium?: number | null;
  95|   created_at: number;
  96| };
  97| 
  98| const toEntry = (r: EntryRow): LogEntry => ({
  99|   id: r.id,
 100|   date: r.date,
 101|   meal: r.meal,
 102|   foodKey: r.food_key,
 103|   name: r.name,
 104|   brand: r.brand,
 105|   grams: r.grams,
 106|   servingLabel: r.serving_label,
 107|   quantity: r.quantity,
 108|   kcal: r.kcal,
 109|   protein: r.protein,
 110|   carbs: r.carbs,
 111|   fat: r.fat,
 112|   fiber: r.fiber ?? null,
 113|   sugar: r.sugar ?? null,
 114|   sodium: r.sodium ?? null,
 115|   createdAt: r.created_at,
 116| });
 117| 
 118| export type NewEntry = Omit<LogEntry, 'id' | 'createdAt'>;
 119| 
 120| /** Inserts one entry with the given connection (inside a caller's transaction). Returns its id. */
 121| export async function insertEntry(db: SQLiteDatabase, entry: NewEntry): Promise<number> {
 122|   const res = await db.runAsync(
 123|     `INSERT INTO entries (date, meal, food_key, name, brand, grams, serving_label, quantity, kcal, protein, carbs, fat, fiber, sugar, sodium, created_at)
 124|      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
 125|     entry.date,
 126|     entry.meal,
 127|     entry.foodKey,
 128|     entry.name,
 129|     entry.brand ?? null,
 130|     entry.grams,
 131|     entry.servingLabel,
 132|     entry.quantity,
 133|     entry.kcal,
 134|     entry.protein,
 135|     entry.carbs,
 136|     entry.fat,
 137|     entry.fiber ?? null,
 138|     entry.sugar ?? null,
 139|     entry.sodium ?? null,
 140|     Date.now(),
 141|   );
 142|   return res.lastInsertRowId;
 143| }
 144| 
 145| export function addEntry(entry: NewEntry): Promise<number> {
 146|   return write((db) => insertEntry(db, entry));
 147| }
 148| 
 149| /** Adds several entries at once (all or nothing). Returns their ids, in order (for undo). */
 150| export async function addEntries(entries: NewEntry[]): Promise<number[]> {
 151|   const ids: number[] = [];
 152|   await runInTransaction(async (tx) => {
 153|     for (const e of entries) ids.push(await insertEntry(tx, e));
 154|   });
 155|   return ids;
 156| }
 157| 
 158| /** Deletes several entries at once (all or nothing). Existing callers keep their normal semantics. */
 159| export function deleteEntries(ids: number[]): Promise<void> {
 160|   return runInTransaction(async (tx) => {
 161|     for (const id of ids) await tx.runAsync('DELETE FROM entries WHERE id = ?', id);
 162|   });
 163| }
 164| 
 165| /**
 166|  * Undo only the exact rows just inserted by a logging action.
 167|  *
 168|  * Unlike a general delete, undo must never report success when SQLite changed no row: otherwise the
 169|  * offer disappears while the food remains. The preflight also keeps a stale or malformed undo token
 170|  * from deleting a partial set. Any failure rolls the transaction back and lets the UI offer Retry.
 171|  */
 172| export function undoEntries(ids: number[]): Promise<void> {
 173|   const exactIds = [...new Set(ids)];
 174|   if (
 175|     exactIds.length === 0 ||
 176|     exactIds.length !== ids.length ||
 177|     exactIds.some((id) => !Number.isSafeInteger(id) || id <= 0)
 178|   ) {
 179|     return Promise.reject(new Error('undo_invalid_entry_ids'));
 180|   }
 181| 
 182|   return runInTransaction(async (tx) => {
 183|     const placeholders = exactIds.map(() => '?').join(', ');
 184|     const before = await tx.getAllAsync<{ id: number }>(
 185|       `SELECT id FROM entries WHERE id IN (${placeholders})`,
 186|       ...exactIds,
 187|     );
 188|     if (before.length !== exactIds.length) throw new Error('undo_entries_missing');
 189| 
 190|     for (const id of exactIds) {
 191|       const result = await tx.runAsync('DELETE FROM entries WHERE id = ?', id);
 192|       if (result.changes !== 1) throw new Error('undo_delete_failed');
 193|     }
 194| 
 195|     const remaining = await tx.getAllAsync<{ id: number }>(
 196|       `SELECT id FROM entries WHERE id IN (${placeholders})`,
 197|       ...exactIds,
 198|     );
 199|     if (remaining.length !== 0) throw new Error('undo_delete_failed');
 200|   });
 201| }
 202| 
 203| /** An entry logged again, on another day or meal, with its own nutrients copied (a snapshot). */
 204| export const entryCopy = (e: Omit<LogEntry, 'id' | 'createdAt' | 'date' | 'meal'>, date: string, meal: MealType): NewEntry => ({
 205|   date,
 206|   meal,
 207|   foodKey: e.foodKey,
 208|   name: e.name,
 209|   brand: e.brand ?? null,
 210|   grams: e.grams,
 211|   servingLabel: e.servingLabel,
 212|   quantity: e.quantity,
 213|   kcal: e.kcal,
 214|   protein: e.protein,
 215|   carbs: e.carbs,
 216|   fat: e.fat,
 217|   fiber: e.fiber ?? null,
 218|   sugar: e.sugar ?? null,
 219|   sodium: e.sodium ?? null,
 220| });
 221| 
 222| /** A meal on one day: its entries, for copying (improvement 13). */
 223| export type DayMeal = { date: string; meal: MealType; entries: LogEntry[]; kcal: number };
 224| 
 225| /**
 226|  * The last days (newest first, before or after `exceptDate`) that have entries in `meal`, for the
 227|  * "copy from another day" list. At most `limit` days.
 228|  */
 229| export async function listDayMeals(meal: MealType, exceptDate: string, limit = 14): Promise<DayMeal[]> {
 230|   const db = await getDb();
 231|   const days = await db.getAllAsync<{ date: string }>(
 232|     'SELECT DISTINCT date FROM entries WHERE meal = ? AND date <> ? ORDER BY date DESC LIMIT ?',
 233|     meal,
 234|     exceptDate,
 235|     limit,
 236|   );
 237|   const out: DayMeal[] = [];
 238|   for (const { date } of days) {
 239|     const rows = await db.getAllAsync<EntryRow>('SELECT * FROM entries WHERE date = ? AND meal = ? ORDER BY created_at', date, meal);
 240|     const entries = rows.map(toEntry);
 241|     out.push({ date, meal, entries, kcal: entries.reduce((s, e) => s + e.kcal, 0) });
 242|   }
 243|   return out;
 244| }
 245| 
 246| /** Copies a meal of one day into a meal of another day (all or nothing). Returns the new ids (for undo). */
 247| export async function copyMeal(from: { date: string; meal: MealType }, to: { date: string; meal: MealType }): Promise<number[]> {
 248|   const ids: number[] = [];
 249|   await runInTransaction(async (tx) => {
 250|     const rows = await tx.getAllAsync<EntryRow>('SELECT * FROM entries WHERE date = ? AND meal = ? ORDER BY created_at', from.date, from.meal);
 251|     for (const row of rows) ids.push(await insertEntry(tx, entryCopy(toEntry(row), to.date, to.meal)));
 252|   });
 253|   return ids;
 254| }
 255| 
 256| export function updateEntry(id: number, entry: NewEntry): Promise<void> {
 257|   return write(async (db) => {
 258|     await db.runAsync(
 259|       `UPDATE entries SET date = ?, meal = ?, food_key = ?, name = ?, brand = ?, grams = ?, serving_label = ?,
 260|      quantity = ?, kcal = ?, protein = ?, carbs = ?, fat = ?, fiber = ?, sugar = ?, sodium = ? WHERE id = ?`,
 261|       entry.date,
 262|       entry.meal,
 263|       entry.foodKey,
 264|       entry.name,
 265|       entry.brand ?? null,
 266|       entry.grams,
 267|       entry.servingLabel,
 268|       entry.quantity,
 269|       entry.kcal,
 270|       entry.protein,
 271|       entry.carbs,
 272|       entry.fat,
 273|       entry.fiber ?? null,
 274|       entry.sugar ?? null,
 275|       entry.sodium ?? null,
 276|       id,
 277|     );
 278|   });
 279| }
 280| 
 281| export function deleteEntry(id: number): Promise<void> {
 282|   return write(async (db) => {
 283|     await db.runAsync('DELETE FROM entries WHERE id = ?', id);
 284|   });
 285| }
 286| 
 287| export async function getEntry(id: number): Promise<LogEntry | null> {
 288|   const db = await getDb();
 289|   const row = await db.getFirstAsync<EntryRow>('SELECT * FROM entries WHERE id = ?', id);
 290|   return row ? toEntry(row) : null;
 291| }
 292| 
 293| export async function getEntriesForDate(date: string): Promise<LogEntry[]> {
 294|   const db = await getDb();
 295|   const rows = await db.getAllAsync<EntryRow>('SELECT * FROM entries WHERE date = ? ORDER BY created_at', date);
 296|   return rows.map(toEntry);
 297| }
 298| 
 299| export async function getEntriesInRange(from: string, to: string): Promise<LogEntry[]> {
 300|   const db = await getDb();
 301|   const rows = await db.getAllAsync<EntryRow>(
 302|     'SELECT * FROM entries WHERE date BETWEEN ? AND ? ORDER BY date, created_at',
 303|     from,
 304|     to,
 305|   );
 306|   return rows.map(toEntry);
 307| }
 308| 
 309| export type DayTotals = MacroTotals & { date: string };
 310| 
 311| export async function getDailyTotals(from: string, to: string): Promise<DayTotals[]> {
 312|   const db = await getDb();
 313|   return db.getAllAsync<DayTotals>(
 314|     `SELECT date, SUM(kcal) AS kcal, SUM(protein) AS protein, SUM(carbs) AS carbs, SUM(fat) AS fat
 315|      FROM entries WHERE date BETWEEN ? AND ? GROUP BY date ORDER BY date`,
 316|     from,
 317|     to,
 318|   );
 319| }
 320| 
 321| /** Most recently logged distinct foods, newest first. */
 322| export async function getRecentEntries(limit = 40): Promise<LogEntry[]> {
 323|   const db = await getDb();
 324|   const rows = await db.getAllAsync<EntryRow>(
 325|     `SELECT e.* FROM entries e
 326|      JOIN (SELECT food_key, MAX(id) AS max_id FROM entries GROUP BY food_key) last ON last.max_id = e.id
 327|      ORDER BY e.created_at DESC LIMIT ?`,
 328|     limit,
 329|   );
 330|   return rows.map(toEntry);
 331| }
 332| 
 333| /** How many times each food was logged (for «Las que más anotas» in the ideas). */
 334| export async function listFoodUseCounts(): Promise<Map<string, number>> {
 335|   const db = await getDb();
 336|   const rows = await db.getAllAsync<{ food_key: string; n: number }>('SELECT food_key, COUNT(*) AS n FROM entries GROUP BY food_key');
 337|   return new Map(rows.map((r) => [r.food_key, r.n]));
 338| }
 339| 
 340| /** Days with at least one food logged, up to `until` (included), newest first. For the logging streak. */
 341| export async function listLoggedDays(until: string): Promise<string[]> {
 342|   const db = await getDb();
 343|   const rows = await db.getAllAsync<{ date: string }>(
 344|     'SELECT DISTINCT date FROM entries WHERE date <= ? ORDER BY date DESC',
 345|     until,
 346|   );
 347|   return rows.map((r) => r.date);
 348| }
 349| 
 350| /** Count days with a diary entry in the seven local calendar days ending on today. */
 351| export async function countCheckInLoggedDays(today: string): Promise<number> {
 352|   const db = await getDb();
 353|   const row = await db.getFirstAsync<{ n: number }>(
 354|     'SELECT COUNT(DISTINCT date) AS n FROM entries WHERE date BETWEEN ? AND ?',
 355|     addDays(today, -6),
 356|     today,
 357|   );
 358|   return row?.n ?? 0;
 359| }
 360| 
 361| /* ---------- food cache & favorites ---------- */
 362| 
 363| export function cacheFood(item: FoodItem): Promise<void> {
 364|   return write(async (db) => {
 365|     await db.runAsync(
 366|       `INSERT INTO food_cache (food_key, data, updated_at) VALUES (?, ?, ?)
 367|      ON CONFLICT(food_key) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at`,
 368|       item.key,
 369|       JSON.stringify(item),
 370|       Date.now(),
 371|     );
 372|   });
 373| }
 374| 
 375| export async function getCachedFood(key: string): Promise<FoodItem | null> {
 376|   const db = await getDb();
 377|   const row = await db.getFirstAsync<{ data: string }>('SELECT data FROM food_cache WHERE food_key = ?', key);
 378|   if (!row) return null;
 379|   try {
 380|     // Downloaded data: only a well-formed food is used (a broken row must not crash the food screen).
 381|     return sanitizeFoodItem(JSON.parse(row.data), key);
 382|   } catch {
 383|     return null;
 384|   }
 385| }
 386| 
 387| export async function listFavoriteKeys(): Promise<string[]> {
 388|   const db = await getDb();
 389|   const rows = await db.getAllAsync<{ food_key: string }>('SELECT food_key FROM favorites ORDER BY created_at DESC');
 390|   return rows.map((r) => r.food_key);
 391| }
 392| 
 393| export async function isFavorite(key: string): Promise<boolean> {
 394|   const db = await getDb();
 395|   const row = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM favorites WHERE food_key = ?', key);
 396|   return (row?.n ?? 0) > 0;
 397| }
 398| 
 399| export async function setFavorite(item: FoodItem, favorite: boolean): Promise<void> {
 400|   if (favorite) await cacheFood(item);
 401|   await write(async (db) => {
 402|     if (favorite) {
 403|       await db.runAsync('INSERT OR REPLACE INTO favorites (food_key, created_at) VALUES (?, ?)', item.key, Date.now());
 404|     } else {
 405|       await db.runAsync('DELETE FROM favorites WHERE food_key = ?', item.key);
 406|     }
 407|   });
 408| }
 409| 
 410| /* ---------- custom foods ---------- */
 411| 
 412| export type CustomFood = {
 413|   id: number;
 414|   name: string;
 415|   brand: string | null;
 416|   barcode: string | null;
 417|   servingLabel: string;
 418|   servingGrams: number;
 419|   /** Values for one serving. */
 420|   kcal: number;
 421|   protein: number;
 422|   carbs: number;
 423|   fat: number;
 424| };
 425| 
 426| type CustomFoodRow = {
 427|   id: number;
 428|   name: string;
 429|   brand: string | null;
 430|   barcode: string | null;
 431|   serving_label: string;
 432|   serving_grams: number;
 433|   kcal: number;
 434|   protein: number;
 435|   carbs: number;
 436|   fat: number;
 437| };
 438| 
 439| const toCustomFood = (r: CustomFoodRow): CustomFood => ({
 440|   id: r.id,
 441|   name: r.name,
 442|   brand: r.brand,
 443|   barcode: r.barcode,
 444|   servingLabel: r.serving_label,
 445|   servingGrams: r.serving_grams,
 446|   kcal: r.kcal,
 447|   protein: r.protein,
 448|   carbs: r.carbs,
 449|   fat: r.fat,
 450| });
 451| 
 452| export async function listCustomFoods(): Promise<CustomFood[]> {
 453|   const db = await getDb();
 454|   const rows = await db.getAllAsync<CustomFoodRow>('SELECT * FROM custom_foods ORDER BY name COLLATE NOCASE');
 455|   return rows.map(toCustomFood);
 456| }
 457| 
 458| export async function getCustomFood(id: number): Promise<CustomFood | null> {
 459|   const db = await getDb();
 460|   const row = await db.getFirstAsync<CustomFoodRow>('SELECT * FROM custom_foods WHERE id = ?', id);
 461|   return row ? toCustomFood(row) : null;
 462| }
 463| 
 464| export async function findCustomFoodByBarcode(barcode: string): Promise<CustomFood | null> {
 465|   const db = await getDb();
 466|   const row = await db.getFirstAsync<CustomFoodRow>('SELECT * FROM custom_foods WHERE barcode = ? LIMIT 1', barcode);
 467|   return row ? toCustomFood(row) : null;
 468| }
 469| 
 470| export function saveCustomFood(food: Omit<CustomFood, 'id'> & { id?: number }): Promise<number> {
 471|   return write(async (db) => {
 472|     if (food.id) {
 473|       await db.runAsync(
 474|         `UPDATE custom_foods SET name = ?, brand = ?, barcode = ?, serving_label = ?, serving_grams = ?,
 475|        kcal = ?, protein = ?, carbs = ?, fat = ? WHERE id = ?`,
 476|         food.name,
 477|         food.brand,
 478|         food.barcode,
 479|         food.servingLabel,
 480|         food.servingGrams,
 481|         food.kcal,
 482|         food.protein,
 483|         food.carbs,
 484|         food.fat,
 485|         food.id,
 486|       );
 487|       return food.id;
 488|     }
 489|     const res = await db.runAsync(
 490|       `INSERT INTO custom_foods (name, brand, barcode, serving_label, serving_grams, kcal, protein, carbs, fat, created_at)
 491|      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
 492|       food.name,
 493|       food.brand,
 494|       food.barcode,
 495|       food.servingLabel,
 496|       food.servingGrams,
 497|       food.kcal,
 498|       food.protein,
 499|       food.carbs,
 500|       food.fat,
 501|       Date.now(),
 502|     );
 503|     return res.lastInsertRowId;
 504|   });
 505| }
 506| 
 507| export function deleteCustomFood(id: number): Promise<void> {
 508|   return runInTransaction(async (tx) => {
 509|     await tx.runAsync('DELETE FROM custom_foods WHERE id = ?', id);
 510|     await tx.runAsync('DELETE FROM favorites WHERE food_key = ?', `custom:${id}`);
 511|     await tx.runAsync('DELETE FROM custom_portions WHERE food_key = ?', `custom:${id}`);
 512|   });
 513| }
 514| 
 515| /* ---------- recipes ---------- */
 516| 
 517| export type RecipeItem = MacroTotals & { foodKey: string; name: string; grams: number };
 518| 
 519| export type Recipe = {
 520|   id: number;
 521|   name: string;
 522|   servings: number;
 523|   /** Weight of the finished dish, if the user weighed it (null: sum of the raw ingredients). */
 524|   cookedGrams: number | null;
 525|   items: RecipeItem[];
 526| };
 527| 
 528| type RecipeRow = { id: number; name: string; servings: number; cooked_grams: number | null };
 529| 
 530| const toRecipeItem = (i: RecipeItemRow): RecipeItem => ({
 531|   foodKey: i.food_key,
 532|   name: i.name,
 533|   grams: i.grams,
 534|   kcal: i.kcal,
 535|   protein: i.protein,
 536|   carbs: i.carbs,
 537|   fat: i.fat,
 538| });
 539| 
 540| type RecipeItemRow = MacroTotals & { recipe_id: number; food_key: string; name: string; grams: number };
 541| 
 542| export async function listRecipes(): Promise<Recipe[]> {
 543|   const db = await getDb();
 544|   const recipes = await db.getAllAsync<RecipeRow>(
 545|     'SELECT id, name, servings, cooked_grams FROM recipes ORDER BY name COLLATE NOCASE',
 546|   );
 547|   const items = await db.getAllAsync<RecipeItemRow>('SELECT * FROM recipe_items ORDER BY id');
 548|   // Group the ingredients once, instead of filtering all of them for every recipe.
 549|   const byRecipe = new Map<number, RecipeItem[]>();
 550|   for (const i of items) {
 551|     const list = byRecipe.get(i.recipe_id);
 552|     if (list) list.push(toRecipeItem(i));
 553|     else byRecipe.set(i.recipe_id, [toRecipeItem(i)]);
 554|   }
 555|   return recipes.map((r) => ({
 556|     id: r.id,
 557|     name: r.name,
 558|     servings: r.servings,
 559|     cookedGrams: r.cooked_grams,
 560|     items: byRecipe.get(r.id) ?? [],
 561|   }));
 562| }
 563| 
 564| export async function getRecipe(id: number): Promise<Recipe | null> {
 565|   const db = await getDb();
 566|   const r = await db.getFirstAsync<RecipeRow>('SELECT id, name, servings, cooked_grams FROM recipes WHERE id = ?', id);
 567|   if (!r) return null;
 568|   const items = await db.getAllAsync<RecipeItemRow>('SELECT * FROM recipe_items WHERE recipe_id = ? ORDER BY id', id);
 569|   return { id: r.id, name: r.name, servings: r.servings, cookedGrams: r.cooked_grams, items: items.map(toRecipeItem) };
 570| }
 571| 
 572| export async function saveRecipe(recipe: Omit<Recipe, 'id'> & { id?: number }): Promise<number> {
 573|   let id = recipe.id ?? 0;
 574|   await runInTransaction(async (tx) => {
 575|     if (id) {
 576|       await tx.runAsync(
 577|         'UPDATE recipes SET name = ?, servings = ?, cooked_grams = ? WHERE id = ?',
 578|         recipe.name,
 579|         recipe.servings,
 580|         recipe.cookedGrams,
 581|         id,
 582|       );
 583|       await tx.runAsync('DELETE FROM recipe_items WHERE recipe_id = ?', id);
 584|     } else {
 585|       const res = await tx.runAsync(
 586|         'INSERT INTO recipes (name, servings, cooked_grams, created_at) VALUES (?, ?, ?, ?)',
 587|         recipe.name,
 588|         recipe.servings,
 589|         recipe.cookedGrams,
 590|         Date.now(),
 591|       );
 592|       id = res.lastInsertRowId;
 593|     }
 594|     for (const i of recipe.items) {
 595|       await tx.runAsync(
 596|         `INSERT INTO recipe_items (recipe_id, food_key, name, grams, kcal, protein, carbs, fat)
 597|          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
 598|         id,
 599|         i.foodKey,
 600|         i.name,
 601|         i.grams,
 602|         i.kcal,
 603|         i.protein,
 604|         i.carbs,
 605|         i.fat,
 606|       );
 607|     }
 608|   });
 609|   return id;
 610| }
 611| 
 612| export function deleteRecipe(id: number): Promise<void> {
 613|   return runInTransaction(async (tx) => {
 614|     // Explicitly: the exclusive-transaction connection on native doesn't enforce ON DELETE CASCADE
 615|     // (foreign keys can't be switched on once its BEGIN has run).
 616|     await tx.runAsync('DELETE FROM recipe_items WHERE recipe_id = ?', id);
 617|     await tx.runAsync('DELETE FROM recipes WHERE id = ?', id);
 618|     await tx.runAsync('DELETE FROM favorites WHERE food_key = ?', `recipe:${id}`);
 619|     await tx.runAsync('DELETE FROM custom_portions WHERE food_key = ?', `recipe:${id}`);
 620|   });
 621| }
 622| 
 623| /* ---------- water ---------- */
 624| 
 625| export async function getWater(date: string): Promise<number> {
 626|   const db = await getDb();
 627|   const row = await db.getFirstAsync<{ ml: number }>('SELECT ml FROM water WHERE date = ?', date);
 628|   return row?.ml ?? 0;
 629| }
 630| 
 631| export function setWater(date: string, ml: number): Promise<void> {
 632|   return write(async (db) => {
 633|     await db.runAsync(
 634|       'INSERT INTO water (date, ml) VALUES (?, ?) ON CONFLICT(date) DO UPDATE SET ml = excluded.ml',
 635|       date,
 636|       Math.max(0, ml),
 637|     );
 638|   });
 639| }
 640| 
 641| export async function getWaterRange(from: string, to: string): Promise<{ date: string; ml: number }[]> {
 642|   const db = await getDb();
 643|   return db.getAllAsync('SELECT date, ml FROM water WHERE date BETWEEN ? AND ? ORDER BY date', from, to);
 644| }
 645| 
 646| /* ---------- weight ---------- */
 647| 
 648| export type WeightRow = { date: string; kg: number };
 649| 
 650| export function setWeight(date: string, kg: number): Promise<void> {
 651|   return write(async (db) => {
 652|     await db.runAsync(
 653|       `INSERT INTO weights (date, kg, created_at) VALUES (?, ?, ?)
 654|      ON CONFLICT(date) DO UPDATE SET kg = excluded.kg, created_at = excluded.created_at`,
 655|       date,
 656|       kg,
 657|       Date.now(),
 658|     );
 659|   });
 660| }
 661| 
 662| /**
 663|  * Moves a weigh-in to another date (and sets its weight) in one transaction: if anything fails, the
 664|  * weigh-in stays where it was (audit, 3 October 2026). Refuses to overwrite another day's weigh-in.
 665|  */
 666| export async function moveWeight(fromDate: string, toDate: string, kg: number): Promise<void> {
 667|   await runInTransaction(async (tx) => {
 668|     if (fromDate !== toDate) {
 669|       const taken = await tx.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM weights WHERE date = ?', toDate);
 670|       if ((taken?.n ?? 0) > 0) throw new Error('weight_date_taken');
 671|       await tx.runAsync('DELETE FROM weights WHERE date = ?', fromDate);
 672|     }
 673|     await tx.runAsync(
 674|       `INSERT INTO weights (date, kg, created_at) VALUES (?, ?, ?)
 675|      ON CONFLICT(date) DO UPDATE SET kg = excluded.kg, created_at = excluded.created_at`,
 676|       toDate,
 677|       kg,
 678|       Date.now(),
 679|     );
 680|   });
 681| }
 682| 
 683| export function deleteWeight(date: string): Promise<void> {
 684|   return write(async (db) => {
 685|     await db.runAsync('DELETE FROM weights WHERE date = ?', date);
 686|   });
 687| }
 688| 
 689| export async function listWeights(from?: string, to?: string): Promise<WeightRow[]> {
 690|   const db = await getDb();
 691|   if (from && to) {
 692|     return db.getAllAsync<WeightRow>('SELECT date, kg FROM weights WHERE date BETWEEN ? AND ? ORDER BY date', from, to);
 693|   }
 694|   return db.getAllAsync<WeightRow>('SELECT date, kg FROM weights ORDER BY date');
 695| }
 696| 
 697| export async function latestWeight(): Promise<WeightRow | null> {
 698|   const db = await getDb();
 699|   return db.getFirstAsync<WeightRow>('SELECT date, kg FROM weights ORDER BY date DESC LIMIT 1');
 700| }
 701| 
 702| /* ---------- saved meals (improvement 14) ---------- */
 703| 
 704| export type SavedMealItem = Omit<LogEntry, 'id' | 'createdAt' | 'date' | 'meal'>;
 705| export type SavedMeal = { id: number; name: string; items: SavedMealItem[]; kcal: number };
 706| 
 707| type SavedMealItemRow = {
 708|   saved_meal_id: number;
 709|   food_key: string;
 710|   name: string;
 711|   brand: string | null;
 712|   grams: number;
 713|   serving_label: string;
 714|   quantity: number;
 715|   kcal: number;
 716|   protein: number;
 717|   carbs: number;
 718|   fat: number;
 719|   fiber?: number | null;
 720|   sugar?: number | null;
 721|   sodium?: number | null;
 722| };
 723| 
 724| const toSavedItem = (r: SavedMealItemRow): SavedMealItem => ({
 725|   foodKey: r.food_key,
 726|   name: r.name,
 727|   brand: r.brand,
 728|   grams: r.grams,
 729|   servingLabel: r.serving_label,
 730|   quantity: r.quantity,
 731|   kcal: r.kcal,
 732|   protein: r.protein,
 733|   carbs: r.carbs,
 734|   fat: r.fat,
 735|   fiber: r.fiber ?? null,
 736|   sugar: r.sugar ?? null,
 737|   sodium: r.sodium ?? null,
 738| });
 739| 
 740| /** Saved meals, most recently created first, with their foods. */
 741| export async function listSavedMeals(): Promise<SavedMeal[]> {
 742|   const db = await getDb();
 743|   const meals = await db.getAllAsync<{ id: number; name: string }>('SELECT id, name FROM saved_meals ORDER BY created_at DESC, id DESC');
 744|   const items = await db.getAllAsync<SavedMealItemRow>('SELECT * FROM saved_meal_items ORDER BY id');
 745|   return meals.map((m) => {
 746|     const own = items.filter((i) => i.saved_meal_id === m.id).map(toSavedItem);
 747|     return { id: m.id, name: m.name, items: own, kcal: own.reduce((s, i) => s + i.kcal, 0) };
 748|   });
 749| }
 750| 
 751| /** Saves foods (e.g. today's breakfast) as a meal to log again in one go. Returns its id. */
 752| export async function saveMeal(name: string, items: SavedMealItem[]): Promise<number> {
 753|   let id = 0;
 754|   await runInTransaction(async (tx) => {
 755|     const res = await tx.runAsync('INSERT INTO saved_meals (name, created_at) VALUES (?, ?)', name, Date.now());
 756|     id = res.lastInsertRowId;
 757|     for (const i of items) {
 758|       await tx.runAsync(
 759|         `INSERT INTO saved_meal_items (saved_meal_id, food_key, name, brand, grams, serving_label, quantity, kcal, protein, carbs, fat, fiber, sugar, sodium)
 760|          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
 761|         id,
 762|         i.foodKey,
 763|         i.name,
 764|         i.brand ?? null,
 765|         i.grams,
 766|         i.servingLabel,
 767|         i.quantity,
 768|         i.kcal,
 769|         i.protein,
 770|         i.carbs,
 771|         i.fat,
 772|         i.fiber ?? null,
 773|         i.sugar ?? null,
 774|         i.sodium ?? null,
 775|       );
 776|     }
 777|   });
 778|   return id;
 779| }
 780| 
 781| export function deleteSavedMeal(id: number): Promise<void> {
 782|   return runInTransaction(async (tx) => {
 783|     // Explicitly, like recipes: the declared cascade is not enforced on native (src/db/integrity.ts).
 784|     await tx.runAsync('DELETE FROM saved_meal_items WHERE saved_meal_id = ?', id);
 785|     await tx.runAsync('DELETE FROM saved_meals WHERE id = ?', id);
 786|   });
 787| }
 788| 
 789| /** Logs every food of a saved meal into a day's meal (all or nothing). Returns the new ids (for undo). */
 790| export async function logSavedMeal(id: number, date: string, meal: MealType): Promise<number[]> {
 791|   const ids: number[] = [];
 792|   await runInTransaction(async (tx) => {
 793|     const rows = await tx.getAllAsync<SavedMealItemRow>('SELECT * FROM saved_meal_items WHERE saved_meal_id = ? ORDER BY id', id);
 794|     for (const row of rows) ids.push(await insertEntry(tx, entryCopy(toSavedItem(row), date, meal)));
 795|   });
 796|   return ids;
 797| }
 798| 
 799| /* ---------- day status ---------- */
 800| 
 801| /** Whether the user said this day's log is complete (null: not said). */
 802| export async function getDayComplete(date: string): Promise<boolean | null> {
 803|   const db = await getDb();
 804|   const row = await db.getFirstAsync<{ complete: number }>('SELECT complete FROM day_status WHERE date = ?', date);
 805|   return row ? row.complete === 1 : null;
 806| }
 807| 
 808| export function setDayComplete(date: string, complete: boolean): Promise<void> {
 809|   return write(async (db) => {
 810|     await db.runAsync(
 811|       `INSERT INTO day_status (date, complete, updated_at) VALUES (?, ?, ?)
 812|        ON CONFLICT(date) DO UPDATE SET complete = excluded.complete, updated_at = excluded.updated_at`,
 813|       date,
 814|       complete ? 1 : 0,
 815|       Date.now(),
 816|     );
 817|   });
 818| }
 819| 
 820| /** Days marked complete between two dates (inclusive). */
 821| export async function listCompleteDays(from: string, to: string): Promise<string[]> {
 822|   const db = await getDb();
 823|   const rows = await db.getAllAsync<{ date: string }>(
 824|     'SELECT date FROM day_status WHERE complete = 1 AND date BETWEEN ? AND ? ORDER BY date',
 825|     from,
 826|     to,
 827|   );
 828|   return rows.map((r) => r.date);
 829| }
 830| 
 831| /* ---------- body measurements (improvement 5) ---------- */
 832| 
 833| export type MeasurementRow = { date: string; kind: MeasurementKind; cm: number };
 834| 
 835| /** Saves the measurements of one day (one per kind; a new value replaces that day's old one). */
 836| export function setMeasurements(date: string, values: Partial<Record<MeasurementKind, number>>): Promise<void> {
 837|   return runInTransaction(async (tx) => {
 838|     for (const [kind, cm] of Object.entries(values)) {
 839|       if (cm === undefined) continue;
 840|       await tx.runAsync(
 841|         `INSERT INTO measurements (date, kind, cm, created_at) VALUES (?, ?, ?, ?)
 842|          ON CONFLICT(date, kind) DO UPDATE SET cm = excluded.cm`,
 843|         date,
 844|         kind,
 845|         cm,
 846|         Date.now(),
 847|       );
 848|     }
 849|   });
 850| }
 851| 
 852| /** Every measurement, oldest first. */
 853| export async function listMeasurements(): Promise<MeasurementRow[]> {
 854|   const db = await getDb();
 855|   return db.getAllAsync<MeasurementRow>('SELECT date, kind, cm FROM measurements ORDER BY date, kind');
 856| }
 857| 
 858| export function deleteMeasurementsOfDay(date: string): Promise<void> {
 859|   return write(async (db) => {
 860|     await db.runAsync('DELETE FROM measurements WHERE date = ?', date);
 861|   });
 862| }
 863| 
 864| /* ---------- progress photos (rows; the files: src/lib/progressPhotos.ts) ---------- */
 865| 
 866| export type ProgressPhotoRow = { id: number; date: string; file: string };
 867| 
 868| export function insertProgressPhoto(date: string, file: string): Promise<number> {
 869|   return write(async (db) => {
 870|     const res = await db.runAsync('INSERT INTO progress_photos (date, file, created_at) VALUES (?, ?, ?)', date, file, Date.now());
 871|     return res.lastInsertRowId;
 872|   });
 873| }
 874| 
 875| /** Progress photos, oldest first. */
 876| export async function listProgressPhotoRows(): Promise<ProgressPhotoRow[]> {
 877|   const db = await getDb();
 878|   return db.getAllAsync<ProgressPhotoRow>('SELECT id, date, file FROM progress_photos ORDER BY date, id');
 879| }
 880| 
 881| export function deleteProgressPhotoRow(id: number): Promise<void> {
 882|   return write(async (db) => {
 883|     await db.runAsync('DELETE FROM progress_photos WHERE id = ?', id);
 884|   });
 885| }
 886| 
 887| /* ---------- photos to log later (improvement 28) ---------- */
 888| 
 889| export type PendingPhotoRow = { id: number; date: string; meal: MealType; file: string };
 890| 
 891| export function insertPendingPhoto(date: string, meal: MealType, file: string): Promise<number> {
 892|   return write(async (db) => {
 893|     const res = await db.runAsync('INSERT INTO pending_photos (date, meal, file, created_at) VALUES (?, ?, ?, ?)', date, meal, file, Date.now());
 894|     return res.lastInsertRowId;
 895|   });
 896| }
 897| 
 898| /** Photos waiting to be logged, oldest first. */
 899| export async function listPendingPhotoRows(): Promise<PendingPhotoRow[]> {
 900|   const db = await getDb();
 901|   return db.getAllAsync<PendingPhotoRow>('SELECT id, date, meal, file FROM pending_photos ORDER BY created_at, id');
 902| }
 903| 
 904| export function deletePendingPhotoRow(id: number): Promise<void> {
 905|   return write(async (db) => {
 906|     await db.runAsync('DELETE FROM pending_photos WHERE id = ?', id);
 907|   });
 908| }
 909| 
 910| /* ---------- the user's household portions (phase 6) ---------- */
 911| 
 912| export type CustomPortion = { id: number; foodKey: string; label: string; grams: number };
 913| 
 914| /** The user's own portions of a food, oldest first. */
 915| export async function listCustomPortions(foodKey: string): Promise<CustomPortion[]> {
 916|   const db = await getDb();
 917|   const rows = await db.getAllAsync<{ id: number; food_key: string; label: string; grams: number }>(
 918|     'SELECT id, food_key, label, grams FROM custom_portions WHERE food_key = ? ORDER BY id',
 919|     foodKey,
 920|   );
 921|   return rows.map((r) => ({ id: r.id, foodKey: r.food_key, label: r.label, grams: r.grams }));
 922| }
 923| 
 924| /** Saves a portion of a food (the same name again replaces its grams). */
 925| export function saveCustomPortion(foodKey: string, label: string, grams: number): Promise<void> {
 926|   return write(async (db) => {
 927|     await db.runAsync(
 928|       `INSERT INTO custom_portions (food_key, label, grams, created_at) VALUES (?, ?, ?, ?)
 929|        ON CONFLICT(food_key, label) DO UPDATE SET grams = excluded.grams`,
 930|       foodKey,
 931|       label,
 932|       grams,
 933|       Date.now(),
 934|     );
 935|   });
 936| }
 937| 
 938| export function deleteCustomPortion(id: number): Promise<void> {
 939|   return write(async (db) => {
 940|     await db.runAsync('DELETE FROM custom_portions WHERE id = ?', id);
 941|   });
 942| }
 943| 
 944| /* ---------- intermittent fasts (improvement 11) ---------- */
 945| 
 946| type FastRow = { id: number; started_at: number; ended_at: number | null; target_hours: number };
 947| const toFast = (r: FastRow): Fast => ({ id: r.id, startedAt: r.started_at, endedAt: r.ended_at, targetHours: r.target_hours });
 948| 
 949| /** The fast running now, if any. */
 950| export async function getActiveFast(): Promise<Fast | null> {
 951|   const db = await getDb();
 952|   const row = await db.getFirstAsync<FastRow>(
 953|     'SELECT id, started_at, ended_at, target_hours FROM fasts WHERE ended_at IS NULL ORDER BY started_at DESC LIMIT 1',
 954|   );
 955|   return row ? toFast(row) : null;
 956| }
 957| 
 958| /** The latest fasts (finished or not), newest first. */
 959| export async function listFasts(limit = 7): Promise<Fast[]> {
 960|   const db = await getDb();
 961|   const rows = await db.getAllAsync<FastRow>(
 962|     'SELECT id, started_at, ended_at, target_hours FROM fasts ORDER BY started_at DESC, id DESC LIMIT ?',
 963|     limit,
 964|   );
 965|   return rows.map(toFast);
 966| }
 967| 
 968| /** Starts a fast. One at a time: a fast still running is ended at the new start. */
 969| export async function startFast(targetHours: number, startedAt: number): Promise<number> {
 970|   let id = 0;
 971|   await runInTransaction(async (tx) => {
 972|     await tx.runAsync('UPDATE fasts SET ended_at = MAX(started_at, ?) WHERE ended_at IS NULL', startedAt);
 973|     const res = await tx.runAsync(
 974|       'INSERT INTO fasts (started_at, ended_at, target_hours, created_at) VALUES (?, NULL, ?, ?)',
 975|       startedAt,
 976|       targetHours,
 977|       Date.now(),
 978|     );
 979|     id = res.lastInsertRowId;
 980|   });
 981|   return id;
 982| }
 983| 
 984| export function endFast(id: number, endedAt: number): Promise<void> {
 985|   return write(async (db) => {
 986|     await db.runAsync('UPDATE fasts SET ended_at = MAX(started_at, ?) WHERE id = ? AND ended_at IS NULL', endedAt, id);
 987|   });
 988| }
 989| 
 990| /** Moves the start of the running fast ("I started earlier"). */
 991| export function setFastStart(id: number, startedAt: number): Promise<void> {
 992|   return write(async (db) => {
 993|     await db.runAsync('UPDATE fasts SET started_at = ? WHERE id = ? AND ended_at IS NULL', startedAt, id);
 994|   });
 995| }
 996| 
 997| /** When the fast before the running one ended (a new start can't go earlier than that). */
 998| export async function previousFastEnd(beforeStart: number): Promise<number | null> {
 999|   const db = await getDb();
1000|   const row = await db.getFirstAsync<{ ended_at: number }>(
1001|     'SELECT ended_at FROM fasts WHERE ended_at IS NOT NULL AND ended_at <= ? ORDER BY ended_at DESC LIMIT 1',
1002|     beforeStart,
1003|   );
1004|   return row?.ended_at ?? null;
1005| }
1006| 
1007| export function deleteFast(id: number): Promise<void> {
1008|   return write(async (db) => {
1009|     await db.runAsync('DELETE FROM fasts WHERE id = ?', id);
1010|   });
1011| }
1012| 
1013| /* ---------- exercise sets (registro de series, table workout_sets) ---------- */
1014| 
1015| /** Where a set was logged: free training, a guide round or a plan. */
1016| export type WorkoutSource = 'free' | 'guide' | 'plan';
1017| 
1018| export type WorkoutSet = {
1019|   id: number;
1020|   /** Active app identity that logged the set; null only for preserved rows from before schema 11. */
1021|   ownerAppUserId: string | null;
1022|   /** 'YYYY-MM-DD', local. */
1023|   date: string;
1024|   /** Id of the exercise, e.g. 'squat'. */
1025|   exercise: string;
1026|   setNo: number;
1027|   /** null = no weight (bodyweight). */
1028|   kg: number | null;
1029|   /** null when the set is timed. */
1030|   reps: number | null;
1031|   /** null when the set counts repetitions. */
1032|   seconds: number | null;
1033|   source: WorkoutSource;
1034|   createdAt: number;
1035| };
1036| 
1037| export type NewWorkoutSet = Omit<WorkoutSet, 'id' | 'createdAt' | 'ownerAppUserId'>;
1038| 
1039| type WorkoutSetRow = {
1040|   id: number;
1041|   owner_app_user_id: string | null;
1042|   date: string;
1043|   exercise: string;
1044|   set_no: number;
1045|   kg: number | null;
1046|   reps: number | null;
1047|   seconds: number | null;
1048|   source: WorkoutSource;
1049|   created_at: number;
1050| };
1051| 
1052| const toWorkoutSet = (r: WorkoutSetRow): WorkoutSet => ({
1053|   id: r.id,
1054|   ownerAppUserId: r.owner_app_user_id,
1055|   date: r.date,
1056|   exercise: r.exercise,
1057|   setNo: r.set_no,
1058|   kg: r.kg,
1059|   reps: r.reps,
1060|   seconds: r.seconds,
1061|   source: r.source,
1062|   createdAt: r.created_at,
1063| });
1064| 
1065| const WORKOUT_SET_COLUMNS = 'id, owner_app_user_id, date, exercise, set_no, kg, reps, seconds, source, created_at';
1066| 
1067| /**
1068|  * Resolve at the operation boundary so an account switch cannot reuse the previous account's scope.
1069|  * Account state only calls the repo's kv functions when these operations run; it does not read them
1070|  * during module initialisation, so the live ES-module bindings keep this dependency safe.
1071|  */
1072| async function requireWorkoutOwner(expectedOwner?: string): Promise<string> {
1073|   if (isAccountTransitioning()) throw new Error('workout_owner_transition');
1074|   const version = getAccountTransitionVersion();
1075|   const owner = await getWorkoutJournalOwner();
1076|   if (isAccountTransitioning() || getAccountTransitionVersion() !== version) throw new Error('workout_owner_transition');
1077|   if (!owner || !APP_USER_ID_RE.test(owner)) throw new Error('workout_owner_unavailable');
1078|   if (expectedOwner !== undefined && owner !== expectedOwner) throw new Error('workout_owner_changed');
1079|   return owner;
1080| }
1081| 
1082| export function addWorkoutSet(s: NewWorkoutSet, expectedOwner?: string): Promise<number> {
1083|   const version = getAccountTransitionVersion();
1084|   return requireWorkoutOwner(expectedOwner).then((owner) => write(async (db) => {
1085|     if (isAccountTransitioning() || getAccountTransitionVersion() !== version) throw new Error('workout_owner_transition');
1086|     const res = await db.runAsync(
1087|       'INSERT INTO workout_sets (owner_app_user_id, date, exercise, set_no, kg, reps, seconds, source, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
1088|       owner,
1089|       s.date,
1090|       s.exercise,
1091|       s.setNo,
1092|       s.kg,
1093|       s.reps,
1094|       s.seconds,
1095|       s.source,
1096|       Date.now(),
1097|     );
1098|     return res.lastInsertRowId;
1099|   }));
1100| }
1101| 
1102| /** Changes the given fields of a set; the others, and its creation time, stay as they are. */
1103| export function updateWorkoutSet(id: number, patch: Partial<NewWorkoutSet>, expectedOwner?: string): Promise<void> {
1104|   const columns: Record<keyof NewWorkoutSet, string> = {
1105|     date: 'date',
1106|     exercise: 'exercise',
1107|     setNo: 'set_no',
1108|     kg: 'kg',
1109|     reps: 'reps',
1110|     seconds: 'seconds',
1111|     source: 'source',
1112|   };
1113|   const keys = (Object.keys(columns) as (keyof NewWorkoutSet)[]).filter((k) => patch[k] !== undefined);
1114|   if (keys.length === 0) return Promise.resolve();
1115|   return requireWorkoutOwner(expectedOwner).then((owner) => write(async (db) => {
1116|     const result = await db.runAsync(
1117|       `UPDATE workout_sets SET ${keys.map((k) => `${columns[k]} = ?`).join(', ')} WHERE id = ? AND owner_app_user_id = ?`,
1118|       ...keys.map((k) => patch[k] as string | number | null),
1119|       id,
1120|       owner,
1121|     );
1122|     if (result.changes !== 1) throw new Error('workout_set_not_owned');
1123|   }));
1124| }
1125| 
1126| export function deleteWorkoutSet(id: number, expectedOwner?: string): Promise<void> {
1127|   return requireWorkoutOwner(expectedOwner).then((owner) => write(async (db) => {
1128|     const result = await db.runAsync('DELETE FROM workout_sets WHERE id = ? AND owner_app_user_id = ?', id, owner);
1129|     if (result.changes !== 1) throw new Error('workout_set_not_owned');
1130|   }));
1131| }
1132| 
1133| /** Every set of an exercise, oldest first (by date, then set number). */
1134| export async function listWorkoutSets(exercise: string): Promise<WorkoutSet[]> {
1135|   const owner = await requireWorkoutOwner();
1136|   const db = await getDb();
1137|   const rows = await db.getAllAsync<WorkoutSetRow>(
1138|     `SELECT ${WORKOUT_SET_COLUMNS} FROM workout_sets WHERE owner_app_user_id = ? AND exercise = ? ORDER BY date, set_no, id`,
1139|     owner,
1140|     exercise,
1141|   );
1142|   return rows.map(toWorkoutSet);
1143| }
1144| 
1145| /** The sets logged on one day, grouped by exercise and in set order. */
1146| export async function listWorkoutSetsForDate(date: string): Promise<WorkoutSet[]> {
1147|   const owner = await requireWorkoutOwner();
1148|   const db = await getDb();
1149|   const rows = await db.getAllAsync<WorkoutSetRow>(
1150|     `SELECT ${WORKOUT_SET_COLUMNS} FROM workout_sets WHERE owner_app_user_id = ? AND date = ? ORDER BY exercise, set_no, id`,
1151|     owner,
1152|     date,
1153|   );
1154|   return rows.map(toWorkoutSet);
1155| }
1156| 
1157| 
1158| /* ---------- sets from before (no owner, or another id of this phone) ---------- */
1159| 
1160| /**
1161|  * Sets with no profile: saved before profiles existed (schema 11), or brought in by a device backup (a restore always
1162|  * inserts sets unowned, src/lib/backup.ts). Reading them needs no verified profile: they belong to none.
1163|  */
1164| export async function listUnownedWorkoutSets(): Promise<WorkoutSet[]> {
1165|   const db = await getDb();
1166|   const rows = await db.getAllAsync<WorkoutSetRow>(
1167|     `SELECT ${WORKOUT_SET_COLUMNS} FROM workout_sets WHERE owner_app_user_id IS NULL ORDER BY date, exercise, set_no, id`,
1168|   );
1169|   return rows.map(toWorkoutSet);
1170| }
1171| 
1172| /**
1173|  * «Series de antes en este teléfono»: every set this phone holds that is not owned by `owner` (the active profile):
1174|  * the unowned ones and the ones saved under any other id this phone had (another account, an earlier identity after a
1175|  * reinstall or a relink). With no owner (`null`) that is every set. Shown read-only; nothing here changes a row: they
1176|  * only move to a profile when the person holding the phone adds them explicitly (`adoptUnownedWorkoutSets`).
1177|  */
1178| export async function listWorkoutSetsNotOwnedBy(owner: string | null): Promise<WorkoutSet[]> {
1179|   const db = await getDb();
1180|   const rows = owner === null
1181|     ? await db.getAllAsync<WorkoutSetRow>(`SELECT ${WORKOUT_SET_COLUMNS} FROM workout_sets ORDER BY date, exercise, set_no, id`)
1182|     : await db.getAllAsync<WorkoutSetRow>(
1183|       `SELECT ${WORKOUT_SET_COLUMNS} FROM workout_sets WHERE owner_app_user_id IS NULL OR owner_app_user_id <> ? ORDER BY date, exercise, set_no, id`,
1184|       owner,
1185|     );
1186|   return rows.map(toWorkoutSet);
1187| }
1188| 
1189| /** Every set of the verified profile `expectedOwner`, in ONE query, oldest first (by date, exercise, set number). */
1190| export async function listOwnWorkoutSets(expectedOwner?: string): Promise<WorkoutSet[]> {
1191|   const owner = await requireWorkoutOwner(expectedOwner);
1192|   const db = await getDb();
1193|   const rows = await db.getAllAsync<WorkoutSetRow>(
1194|     `SELECT ${WORKOUT_SET_COLUMNS} FROM workout_sets WHERE owner_app_user_id = ? ORDER BY date, exercise, set_no, id`,
1195|     owner,
1196|   );
1197|   return rows.map(toWorkoutSet);
1198| }
1199| 
1200| /** SQLite limits the parameters of one statement; long id lists go in pieces. */
1201| const ID_CHUNK = 500;
1202| function idChunks(ids: readonly number[]): number[][] {
1203|   const out: number[][] = [];
1204|   for (let i = 0; i < ids.length; i += ID_CHUNK) out.push(ids.slice(i, i + ID_CHUNK));
1205|   return out;
1206| }
1207| 
1208| async function readAdoptions(db: SQLiteDatabase): Promise<WorkoutSetAdoptions> {
1209|   const row = await db.getFirstAsync<{ value: string }>('SELECT value FROM kv WHERE key = ?', WORKOUT_SET_ADOPTIONS_KV);
1210|   if (!row) return { batches: [] };
1211|   try {
1212|     return sanitizeWorkoutSetAdoptions(JSON.parse(row.value)) ?? { batches: [] };
1213|   } catch {
1214|     return { batches: [] };
1215|   }
1216| }
1217| 
1218| async function writeAdoptions(db: SQLiteDatabase, adoptions: WorkoutSetAdoptions): Promise<void> {
1219|   if (adoptions.batches.length === 0) await db.runAsync('DELETE FROM kv WHERE key = ?', WORKOUT_SET_ADOPTIONS_KV);
1220|   else await db.runAsync(KV_UPSERT, WORKOUT_SET_ADOPTIONS_KV, JSON.stringify(adoptions));
1221| }
1222| 
1223| /**
1224|  * «Añadirlas a mi perfil»: the person holding the phone said these sets are theirs. Moves exactly the given rows that
1225|  * are not already the verified profile `expectedOwner`'s (unowned, or under another id of this phone) to it, in one
1226|  * transaction, and records which ids changed and what owner each had, for «Deshacer». Returns those ids; none when
1227|  * there was nothing left to add (then the record is left as it was). Refuses during an account change.
1228|  */
1229| export async function adoptUnownedWorkoutSets(ids: readonly number[], expectedOwner: string): Promise<number[]> {
1230|   const version = getAccountTransitionVersion();
1231|   const owner = await requireWorkoutOwner(expectedOwner);
1232|   const wanted = [...new Set(ids)].filter((id) => Number.isSafeInteger(id) && id > 0);
1233|   if (wanted.length === 0) return [];
1234|   let adopted: number[] = [];
1235|   await runInTransaction(async (tx) => {
1236|     if (isAccountTransitioning() || getAccountTransitionVersion() !== version) throw new Error('workout_owner_transition');
1237|     const changed: number[] = [];
1238|     const previous: Record<string, string> = {};
1239|     for (const chunk of idChunks(wanted)) {
1240|       const marks = chunk.map(() => '?').join(', ');
1241|       const rows = await tx.getAllAsync<{ id: number; owner: string | null }>(
1242|         `SELECT id, owner_app_user_id AS owner FROM workout_sets
1243|           WHERE (owner_app_user_id IS NULL OR owner_app_user_id <> ?) AND id IN (${marks})`,
1244|         owner,
1245|         ...chunk,
1246|       );
1247|       if (rows.length === 0) continue;
1248|       const found = rows.map((r) => r.id);
1249|       const result = await tx.runAsync(
1250|         `UPDATE workout_sets SET owner_app_user_id = ?
1251|           WHERE (owner_app_user_id IS NULL OR owner_app_user_id <> ?) AND id IN (${found.map(() => '?').join(', ')})`,
1252|         owner,
1253|         owner,
1254|         ...found,
1255|       );
1256|       if (result.changes !== found.length) throw new Error('workout_adoption_conflict');
1257|       for (const r of rows) if (r.owner !== null) previous[String(r.id)] = r.owner;
1258|       changed.push(...found);
1259|     }
1260|     if (changed.length === 0) return;
1261|     const record = await readAdoptions(tx);
1262|     const batch: WorkoutSetAdoptionBatch = { owner, ids: changed.sort((a, b) => a - b), at: Date.now() };
1263|     if (Object.keys(previous).length > 0) batch.previous = previous;
1264|     record.batches.push(batch);
1265|     // The record holds at most MAX_ADOPTION_BATCHES: the oldest go first (their sets simply stay with the profile).
1266|     // Past the limit the whole record would be read as malformed, and every «Deshacer» lost.
1267|     while (record.batches.length > MAX_ADOPTION_BATCHES) record.batches.shift();
1268|     await writeAdoptions(tx, record);
1269|     adopted = changed;
1270|   });
1271|   return adopted;
1272| }
1273| 
1274| /**
1275|  * Undoes the latest adoption of the verified profile `expectedOwner`: exactly the recorded ids go back to the owner each
1276|  * had before (none, or the other id recorded in `previous`), and only those that still belong to that profile. Returns
1277|  * how many sets went back (0 when there is nothing to undo).
1278|  */
1279| export async function undoWorkoutSetAdoption(expectedOwner: string): Promise<number> {
1280|   const version = getAccountTransitionVersion();
1281|   const owner = await requireWorkoutOwner(expectedOwner);
1282|   let restored = 0;
1283|   await runInTransaction(async (tx) => {
1284|     if (isAccountTransitioning() || getAccountTransitionVersion() !== version) throw new Error('workout_owner_transition');
1285|     const record = await readAdoptions(tx);
1286|     let index = -1;
1287|     for (let i = record.batches.length - 1; i >= 0; i--) {
1288|       if (record.batches[i]?.owner === owner) { index = i; break; }
1289|     }
1290|     const [batch] = index < 0 ? [] : record.batches.splice(index, 1);
1291|     if (!batch) return;
1292|     // Grouped by the owner each row had before: null (unowned) or another id.
1293|     const groups = new Map<string | null, number[]>();
1294|     for (const id of batch.ids) {
1295|       const before = batch.previous?.[String(id)] ?? null;
1296|       groups.set(before, [...(groups.get(before) ?? []), id]);
1297|     }
1298|     let changes = 0;
1299|     for (const [before, groupIds] of groups) {
1300|       for (const chunk of idChunks(groupIds)) {
1301|         const result = await tx.runAsync(
1302|           `UPDATE workout_sets SET owner_app_user_id = ? WHERE owner_app_user_id = ? AND id IN (${chunk.map(() => '?').join(', ')})`,
1303|           before,
1304|           owner,
1305|           ...chunk,
1306|         );
1307|         changes += result.changes;
1308|       }
1309|     }
1310|     await writeAdoptions(tx, record);
1311|     restored = changes;
1312|   });
1313|   return restored;
1314| }
1315| 
```

### FILE: src/db/schema.ts (commit 8c092831)
```ts
  1| /**
  2|  * All user data lives in this on-device SQLite database. Migrations run in order and
  3|  * `PRAGMA user_version` records the last one applied — append new migrations, never edit old ones.
  4|  * Kept apart from index.ts (no native imports) so tests can build the same schema on real SQLite.
  5|  */
  6| export const MIGRATIONS: string[] = [
  7|   `
  8|   CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);
  9| 
 10|   CREATE TABLE IF NOT EXISTS entries (
 11|     id INTEGER PRIMARY KEY AUTOINCREMENT,
 12|     date TEXT NOT NULL,
 13|     meal TEXT NOT NULL,
 14|     food_key TEXT NOT NULL,
 15|     name TEXT NOT NULL,
 16|     brand TEXT,
 17|     grams REAL NOT NULL,
 18|     serving_label TEXT NOT NULL,
 19|     quantity REAL NOT NULL,
 20|     kcal REAL NOT NULL,
 21|     protein REAL NOT NULL,
 22|     carbs REAL NOT NULL,
 23|     fat REAL NOT NULL,
 24|     created_at INTEGER NOT NULL
 25|   );
 26|   CREATE INDEX IF NOT EXISTS idx_entries_date ON entries(date);
 27|   CREATE INDEX IF NOT EXISTS idx_entries_food ON entries(food_key, created_at);
 28| 
 29|   CREATE TABLE IF NOT EXISTS custom_foods (
 30|     id INTEGER PRIMARY KEY AUTOINCREMENT,
 31|     name TEXT NOT NULL,
 32|     brand TEXT,
 33|     barcode TEXT,
 34|     serving_label TEXT NOT NULL,
 35|     serving_grams REAL NOT NULL,
 36|     kcal REAL NOT NULL,
 37|     protein REAL NOT NULL,
 38|     carbs REAL NOT NULL,
 39|     fat REAL NOT NULL,
 40|     created_at INTEGER NOT NULL
 41|   );
 42|   CREATE INDEX IF NOT EXISTS idx_custom_barcode ON custom_foods(barcode);
 43| 
 44|   CREATE TABLE IF NOT EXISTS recipes (
 45|     id INTEGER PRIMARY KEY AUTOINCREMENT,
 46|     name TEXT NOT NULL,
 47|     servings REAL NOT NULL,
 48|     created_at INTEGER NOT NULL
 49|   );
 50| 
 51|   CREATE TABLE IF NOT EXISTS recipe_items (
 52|     id INTEGER PRIMARY KEY AUTOINCREMENT,
 53|     recipe_id INTEGER NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
 54|     food_key TEXT NOT NULL,
 55|     name TEXT NOT NULL,
 56|     grams REAL NOT NULL,
 57|     kcal REAL NOT NULL,
 58|     protein REAL NOT NULL,
 59|     carbs REAL NOT NULL,
 60|     fat REAL NOT NULL
 61|   );
 62|   CREATE INDEX IF NOT EXISTS idx_recipe_items ON recipe_items(recipe_id);
 63| 
 64|   CREATE TABLE IF NOT EXISTS favorites (food_key TEXT PRIMARY KEY NOT NULL, created_at INTEGER NOT NULL);
 65| 
 66|   CREATE TABLE IF NOT EXISTS food_cache (food_key TEXT PRIMARY KEY NOT NULL, data TEXT NOT NULL, updated_at INTEGER NOT NULL);
 67| 
 68|   CREATE TABLE IF NOT EXISTS water (date TEXT PRIMARY KEY NOT NULL, ml REAL NOT NULL);
 69| 
 70|   CREATE TABLE IF NOT EXISTS weights (date TEXT PRIMARY KEY NOT NULL, kg REAL NOT NULL, created_at INTEGER NOT NULL);
 71|   `,
 72|   // 2: optional final cooked weight of a recipe (nutrition per 100 g of the dish as eaten).
 73|   `
 74|   ALTER TABLE recipes ADD COLUMN cooked_grams REAL;
 75|   `,
 76|   // 3 (phase 6): saved meals (improvement 14), logged whole in one go, and whether the user says a
 77|   // day's log is complete (used by the weekly summary; no automatic adjustments).
 78|   `
 79|   CREATE TABLE IF NOT EXISTS saved_meals (
 80|     id INTEGER PRIMARY KEY AUTOINCREMENT,
 81|     name TEXT NOT NULL,
 82|     created_at INTEGER NOT NULL
 83|   );
 84| 
 85|   CREATE TABLE IF NOT EXISTS saved_meal_items (
 86|     id INTEGER PRIMARY KEY AUTOINCREMENT,
 87|     saved_meal_id INTEGER NOT NULL REFERENCES saved_meals(id) ON DELETE CASCADE,
 88|     food_key TEXT NOT NULL,
 89|     name TEXT NOT NULL,
 90|     brand TEXT,
 91|     grams REAL NOT NULL,
 92|     serving_label TEXT NOT NULL,
 93|     quantity REAL NOT NULL,
 94|     kcal REAL NOT NULL,
 95|     protein REAL NOT NULL,
 96|     carbs REAL NOT NULL,
 97|     fat REAL NOT NULL
 98|   );
 99|   CREATE INDEX IF NOT EXISTS idx_saved_meal_items ON saved_meal_items(saved_meal_id);
100| 
101|   CREATE TABLE IF NOT EXISTS day_status (
102|     date TEXT PRIMARY KEY NOT NULL,
103|     complete INTEGER NOT NULL,
104|     updated_at INTEGER NOT NULL
105|   );
106|   `,
107|   // 4 (phase 6, Avanzado): body measurements in cm (improvement 5), one per kind and day, and progress
108|   // photos. The photos' files stay on the phone (src/lib/progressPhotos.ts); neither the files nor
109|   // their rows travel in backups.
110|   `
111|   CREATE TABLE IF NOT EXISTS measurements (
112|     id INTEGER PRIMARY KEY AUTOINCREMENT,
113|     date TEXT NOT NULL,
114|     kind TEXT NOT NULL,
115|     cm REAL NOT NULL,
116|     created_at INTEGER NOT NULL,
117|     UNIQUE (date, kind)
118|   );
119| 
120|   CREATE TABLE IF NOT EXISTS progress_photos (
121|     id INTEGER PRIMARY KEY AUTOINCREMENT,
122|     date TEXT NOT NULL,
123|     file TEXT NOT NULL,
124|     created_at INTEGER NOT NULL
125|   );
126|   `,
127|   // 5 (phase 6): household portions the user defines for a food ("1 cucharón de mi casa" = 140 g).
128|   `
129|   CREATE TABLE IF NOT EXISTS custom_portions (
130|     id INTEGER PRIMARY KEY AUTOINCREMENT,
131|     food_key TEXT NOT NULL,
132|     label TEXT NOT NULL,
133|     grams REAL NOT NULL,
134|     created_at INTEGER NOT NULL,
135|     UNIQUE (food_key, label)
136|   );
137|   CREATE INDEX IF NOT EXISTS idx_custom_portions_food ON custom_portions(food_key);
138|   `,
139|   // 6 (new design): fiber, sugars and sodium of what was eaten, when the food has them (improvement
140|   // 31), and photos taken to log later (improvement 28; like progress photos, they stay on the phone
141|   // and are not in backups).
142|   `
143|   ALTER TABLE entries ADD COLUMN fiber REAL;
144|   ALTER TABLE entries ADD COLUMN sugar REAL;
145|   ALTER TABLE entries ADD COLUMN sodium REAL;
146|   ALTER TABLE saved_meal_items ADD COLUMN fiber REAL;
147|   ALTER TABLE saved_meal_items ADD COLUMN sugar REAL;
148|   ALTER TABLE saved_meal_items ADD COLUMN sodium REAL;
149|   CREATE TABLE IF NOT EXISTS pending_photos (
150|     id INTEGER PRIMARY KEY AUTOINCREMENT,
151|     date TEXT NOT NULL,
152|     meal TEXT NOT NULL,
153|     file TEXT NOT NULL,
154|     created_at INTEGER NOT NULL
155|   );
156|   `,
157|   // 7 (Hoy avanzado): intermittent fasts (improvement 11). Times in ms; a running fast has no end yet.
158|   // They travel in backups.
159|   `
160|   CREATE TABLE IF NOT EXISTS fasts (
161|     id INTEGER PRIMARY KEY AUTOINCREMENT,
162|     started_at INTEGER NOT NULL,
163|     ended_at INTEGER,
164|     target_hours REAL NOT NULL,
165|     created_at INTEGER NOT NULL
166|   );
167|   CREATE INDEX IF NOT EXISTS idx_fasts_started ON fasts(started_at);
168|   `,
169|   // 8 (Retos y planes, phase A): purchased services (a guide round or a plan, proposal v2 section 5),
170|   // what the person marked in them (meals, sets, days) and the queue of those marks as events, each
171|   // with its own id, account and epoch (section 7). They stay on the phone and are not in backups: in
172|   // phase B the server keeps them. A meal's mark lists the diary entries «Lo comí» wrote, for undo.
173|   `
174|   CREATE TABLE IF NOT EXISTS plan_services (
175|     id TEXT PRIMARY KEY NOT NULL,
176|     product TEXT NOT NULL,
177|     state TEXT NOT NULL,
178|     template TEXT,
179|     start_date TEXT,
180|     example INTEGER NOT NULL DEFAULT 0,
181|     created_at INTEGER NOT NULL,
182|     updated_at INTEGER NOT NULL
183|   );
184|   CREATE TABLE IF NOT EXISTS plan_marks (
185|     service_id TEXT NOT NULL,
186|     target TEXT NOT NULL,
187|     done INTEGER NOT NULL,
188|     event_id TEXT NOT NULL,
189|     entries TEXT,
190|     updated_at INTEGER NOT NULL,
191|     PRIMARY KEY (service_id, target)
192|   );
193|   CREATE TABLE IF NOT EXISTS plan_events (
194|     id TEXT PRIMARY KEY NOT NULL,
195|     service_id TEXT NOT NULL,
196|     target TEXT NOT NULL,
197|     done INTEGER NOT NULL,
198|     account TEXT,
199|     epoch INTEGER NOT NULL,
200|     created_at INTEGER NOT NULL,
201|     confirmed_at INTEGER
202|   );
203|   CREATE INDEX IF NOT EXISTS idx_plan_events_queue ON plan_events(confirmed_at, created_at);
204|   `,
205|   // 9 (Retos y planes, phase B, docs/FASE_B.md): what the server says about each bought service — its last
206|   // day, epoch, «valid until» with the server time and signature, round and pause — and whose account it is.
207|   // The example of phase A keeps these empty.
208|   `
209|   ALTER TABLE plan_services ADD COLUMN end_date TEXT;
210|   ALTER TABLE plan_services ADD COLUMN epoch INTEGER NOT NULL DEFAULT 0;
211|   ALTER TABLE plan_services ADD COLUMN valid_until INTEGER;
212|   ALTER TABLE plan_services ADD COLUMN server_time INTEGER;
213|   ALTER TABLE plan_services ADD COLUMN signature TEXT;
214|   ALTER TABLE plan_services ADD COLUMN round INTEGER NOT NULL DEFAULT 1;
215|   ALTER TABLE plan_services ADD COLUMN paused_at INTEGER;
216|   ALTER TABLE plan_services ADD COLUMN pauses_used INTEGER NOT NULL DEFAULT 0;
217|   ALTER TABLE plan_services ADD COLUMN account TEXT;
218|   `,
219|   // 10 (registro de series de ejercicio): one row per set of an exercise, with the weight (kg, null for
220|   // bodyweight) and the reps or the seconds. «La vez pasada» and the records are read from here. Travels
221|   // in backups from this version on (BACKUP_TABLES_SINCE).
222|   `
223|   CREATE TABLE IF NOT EXISTS workout_sets (
224|     id INTEGER PRIMARY KEY AUTOINCREMENT,
225|     date TEXT NOT NULL,            -- 'YYYY-MM-DD' local
226|     exercise TEXT NOT NULL,        -- id del ejercicio (p. ej. 'squat')
227|     set_no INTEGER NOT NULL,       -- 1, 2, 3…
228|     kg REAL,                       -- null = sin peso (peso corporal)
229|     reps INTEGER,                  -- null si es por tiempo
230|     seconds INTEGER,               -- null si es por repeticiones
231|     source TEXT NOT NULL,          -- 'free' | 'guide' | 'plan'
232|     created_at INTEGER NOT NULL
233|   );
234|   CREATE INDEX IF NOT EXISTS idx_workout_sets_ex ON workout_sets(exercise, date);
235|   `,
236|   // 11 (series by active app profile): old rows deliberately stay unowned. They remain in the database
237|   // and in backups, but are never silently attributed to whichever account happens to be active later.
238|   `
239|   ALTER TABLE workout_sets ADD COLUMN owner_app_user_id TEXT;
240|   CREATE INDEX IF NOT EXISTS idx_workout_sets_owner_ex
241|     ON workout_sets(owner_app_user_id, exercise, date);
242|   `,
243| ];
244| 
245| export const SCHEMA_VERSION = MIGRATIONS.length;
```

### FILE: src/lib/chartData.ts (commit 9770723f)
```ts
  1| import { addDays, daysBetween } from './dates';
  2| 
  3| /**
  4|  * The data behind the calorie chart in Progreso (redesign of 2 October 2026, PRO01 and PRO02), kept
  5|  * apart from drawing so it can be tested: one bar per day for 7 and 30 days, one per week for 90
  6|  * (said under the chart). A day with nothing logged has no value (null): it is "no record", never a
  7|  * zero and never a fast. Averages count only the days that have a value, and say how many.
  8|  */
  9| 
 10| export type DayKcal = { date: string; kcal: number };
 11| 
 12| export type CalorieBar = {
 13|   /** First day the bar covers ('YYYY-MM-DD'). */
 14|   from: string;
 15|   /** Last day it covers (the same day for daily bars). */
 16|   to: string;
 17|   /** Calories of the day, or the average of the logged days of the week; null without any. */
 18|   value: number | null;
 19|   /** Days with something logged that the value includes (1 or 0 for daily bars). */
 20|   days: number;
 21| };
 22| 
 23| /** Days from `from` to `to` (both included) with their calories; days without a record are null. */
 24| export function dailyBars(from: string, to: string, logged: readonly DayKcal[], only?: ReadonlySet<string>): CalorieBar[] {
 25|   const byDate = new Map(logged.filter((d) => d.kcal > 0 && (!only || only.has(d.date))).map((d) => [d.date, d.kcal]));
 26|   const count = daysBetween(from, to) + 1;
 27|   return Array.from({ length: count }, (_, i) => {
 28|     const date = addDays(from, i);
 29|     const kcal = byDate.get(date);
 30|     return { from: date, to: date, value: kcal ?? null, days: kcal === undefined ? 0 : 1 };
 31|   });
 32| }
 33| 
 34| /**
 35|  * Weeks of 7 days ending on `to` (the first one may be shorter), each with the average of its logged
 36|  * days. Used for 90 days, where a bar a day would be too thin to read or touch.
 37|  */
 38| export function weeklyBars(from: string, to: string, logged: readonly DayKcal[], only?: ReadonlySet<string>): CalorieBar[] {
 39|   const days = dailyBars(from, to, logged, only);
 40|   const out: CalorieBar[] = [];
 41|   for (let end = days.length; end > 0; end -= 7) {
 42|     const week = days.slice(Math.max(0, end - 7), end);
 43|     const withValue = week.filter((d) => d.value !== null);
 44|     const sum = withValue.reduce((s, d) => s + (d.value ?? 0), 0);
 45|     out.unshift({ from: week[0].from, to: week[week.length - 1].to, value: withValue.length ? sum / withValue.length : null, days: withValue.length });
 46|   }
 47|   return out;
 48| }
 49| 
 50| /** Average of the days with a record, with how many there were (null average: none). */
 51| export function averageOfLogged(bars: readonly CalorieBar[]): { value: number | null; days: number } {
 52|   let sum = 0;
 53|   let days = 0;
 54|   for (const b of bars) {
 55|     if (b.value === null) continue;
 56|     sum += b.value * b.days;
 57|     days += b.days;
 58|   }
 59|   return { value: days ? sum / days : null, days };
 60| }
 61| 
 62| /**
 63|  * Round axis ticks from zero up past the highest value and the goal: 0, step, 2·step… with a step of
 64|  * 1, 2 or 5 times a power of ten, aiming at three or four lines.
 65|  */
 66| export function axisTicks(max: number): number[] {
 67|   if (!(max > 0)) return [0];
 68|   const raw = max / 3;
 69|   const power = 10 ** Math.floor(Math.log10(raw));
 70|   const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw) ?? 10 * power;
 71|   const ticks = [0];
 72|   while (ticks[ticks.length - 1] < max) ticks.push(Math.round((ticks[ticks.length - 1] + step) * 1000) / 1000);
 73|   return ticks;
 74| }
 75| 
 76| /**
 77|  * Ticks for a value that doesn't start at zero (weight, measurements): round numbers around the
 78|  * lowest and highest values, at least one unit apart in total, so a flat line sits in the middle
 79|  * instead of filling the chart with noise.
 80|  */
 81| export function rangeTicks(min: number, max: number): number[] {
 82|   if (!Number.isFinite(min) || !Number.isFinite(max)) return [];
 83|   const mid = (min + max) / 2;
 84|   const span = Math.max(max - min, 1);
 85|   const lo = mid - span * 0.6;
 86|   const hi = mid + span * 0.6;
 87|   const raw = (hi - lo) / 3;
 88|   const power = 10 ** Math.floor(Math.log10(raw));
 89|   const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw) ?? 10 * power;
 90|   const first = Math.floor(lo / step) * step;
 91|   const ticks: number[] = [];
 92|   for (let v = first; v < hi + step * 0.999; v += step) ticks.push(Math.round(v * 1000) / 1000);
 93|   return ticks;
 94| }
 95| 
 96| /**
 97|  * True when the period has nothing at all to draw: no logged day and no weight. It looks at the data
 98|  * BEFORE the «Solo completos» filter, so the filter control never disappears with its own result (audit L04).
 99|  */
100| export function hasNoProgressData(days: readonly DayKcal[], weightCount: number): boolean {
101|   return weightCount === 0 && !days.some((d) => d.kcal > 0);
102| }
```

### FILE: src/lib/chartLayout.ts (commit d22b51bd)
```ts
 1| /**
 2|  * Day labels under the weekly weight chart: seven three-letter names share the chart's width, and at 320 dp «Sáb» and «Dom»
 3|  * touch (audit of 29 Nov 2026). The label shrinks a little so neighbours keep a gap, never below 14. Pure, for tests.
 4|  */
 5| 
 6| /** Largest and smallest size (dp) of a day label. */
 7| export const DAY_LABEL_MAX = 16;
 8| export const DAY_LABEL_MIN = 14;
 9| /** Width of a three-letter name in em, with room for an accent and a gap of about half an em. */
10| export const DAY_LABEL_SLOT_EM = 2.3;
11| 
12| /**
13|  * Size of the axis text of the SVG charts: the caption role (`typeSize('caption')`) times the phone's own text size, capped at
14|  * the 1.5 of components/typography.tsx. SVG text does not get the phone's multiplier by itself. Pure, for tests.
15|  */
16| export function axisFontSize(caption: number, fontScale: number): number {
17|   const os = Number.isFinite(fontScale) ? Math.min(1.5, Math.max(1, fontScale)) : 1;
18|   return Math.round(caption * os);
19| }
20| 
21| /**
22|  * Size of a day label for a slot `slot` dp wide, at most `max` (the chart's axis size; DAY_LABEL_MAX by default). Unmeasured or
23|  * bad widths keep the largest size; it never shrinks below DAY_LABEL_MIN, or below `max` when the axis is smaller than that.
24|  */
25| export function dayLabelSize(slot: number, max: number = DAY_LABEL_MAX): number {
26|   if (!Number.isFinite(slot) || slot <= 0) return max;
27|   return Math.max(Math.min(DAY_LABEL_MIN, max), Math.min(max, Math.floor(slot / DAY_LABEL_SLOT_EM)));
28| }
```

### FILE: src/lib/compareRecords.ts (commit 9770723f)
```ts
 1| import type { WorkoutSet } from '../db/repo';
 2| 
 3| /*
 4|  * «Comparar récords»: today's session of one exercise against the one before (or the last session, when today has
 5|  * none). A value a session does not have is «sin registro» (null), never a zero: a difference is only given when
 6|  * both sessions have the value. Pure: the screen gives the sets of one exercise.
 7|  */
 8| 
 9| export type SessionSummary = {
10|   date: string;
11|   sets: number;
12|   /** Heaviest set in kg (sets with weight). */
13|   bestKg: number | null;
14|   /** Repetitions added up (sets that count reps). */
15|   totalReps: number | null;
16|   /** Volume: kg × reps added up over the sets with both. */
17|   volume: number | null;
18|   /** Longest timed set in seconds. */
19|   bestSeconds: number | null;
20| };
21| 
22| export type MetricKey = 'bestKg' | 'totalReps' | 'volume' | 'bestSeconds';
23| export const METRICS: readonly MetricKey[] = ['bestKg', 'totalReps', 'volume', 'bestSeconds'];
24| 
25| export type MetricDiff = { current: number | null; previous: number | null; diff: number | null };
26| 
27| export type Comparison = {
28|   current: SessionSummary | null;
29|   previous: SessionSummary | null;
30|   metrics: Record<MetricKey, MetricDiff>;
31| };
32| 
33| const round1 = (n: number) => Math.round(n * 10) / 10;
34| 
35| /** The summary of one session's sets (all of them on `date`). */
36| export function summarizeSession(sets: WorkoutSet[], date: string): SessionSummary {
37|   const weighted = sets.filter((s) => s.kg !== null && s.kg > 0);
38|   const withReps = sets.filter((s) => s.reps !== null && s.reps > 0);
39|   const both = weighted.filter((s) => s.reps !== null && s.reps > 0);
40|   const timed = sets.filter((s) => s.seconds !== null && s.seconds > 0);
41|   return {
42|     date,
43|     sets: sets.length,
44|     bestKg: weighted.length ? Math.max(...weighted.map((s) => s.kg as number)) : null,
45|     totalReps: withReps.length ? withReps.reduce((sum, s) => sum + (s.reps as number), 0) : null,
46|     volume: both.length ? round1(both.reduce((sum, s) => sum + (s.kg as number) * (s.reps as number), 0)) : null,
47|     bestSeconds: timed.length ? Math.max(...timed.map((s) => s.seconds as number)) : null,
48|   };
49| }
50| 
51| /** The days that have sets, oldest first. */
52| export function sessionDates(sets: WorkoutSet[]): string[] {
53|   return [...new Set(sets.map((s) => s.date))].sort();
54| }
55| 
56| /**
57|  * The two sessions to compare: the one of `today` (or the latest one, when today has none) and the latest one
58|  * before it. Empty when there are no sets at all.
59|  */
60| export function pickSessions(sets: WorkoutSet[], today: string): { current: { date: string; sets: WorkoutSet[] } | null; previousDate: string | null } {
61|   const dates = sessionDates(sets);
62|   if (dates.length === 0) return { current: null, previousDate: null };
63|   const currentDate = dates.includes(today) ? today : dates[dates.length - 1]!;
64|   const previousDate = [...dates].reverse().find((d) => d < currentDate) ?? null;
65|   const day = sets.filter((s) => s.date === currentDate).sort((a, b) => a.setNo - b.setNo || a.id - b.id);
66|   return { current: { date: currentDate, sets: day }, previousDate };
67| }
68| 
69| /** Compares the sessions of one exercise. `sets` are that exercise's sets, in any order. */
70| export function compareRecords(sets: WorkoutSet[], today: string): Comparison {
71|   const picked = pickSessions(sets, today);
72|   const current = picked.current ? summarizeSession(picked.current.sets, picked.current.date) : null;
73|   const previous = picked.previousDate ? summarizeSession(sets.filter((s) => s.date === picked.previousDate), picked.previousDate) : null;
74|   const metrics = {} as Record<MetricKey, MetricDiff>;
75|   for (const key of METRICS) {
76|     const c = current ? current[key] : null;
77|     const p = previous ? previous[key] : null;
78|     metrics[key] = { current: c, previous: p, diff: c !== null && p !== null ? round1(c - p) : null };
79|   }
80|   return { current, previous, metrics };
81| }
```

### FILE: src/lib/consistency.ts (commit 9770723f)
```ts
  1| import { addDays } from './dates';
  2| 
  3| /**
  4|  * «Tu constancia» (phase 7 design; improvement 26, badges): habits the user can see in their own
  5|  * data — days logged, days marked complete, days with the water goal — and badges for keeping them
  6|  * up. Like the streak (src/lib/streak.ts), nothing here rewards eating more or less, losing more
  7|  * weight or making up for a day: only writing things down, finishing the day's log and drinking
  8|  * water. A complete log is about the data, not about how good the diet was.
  9|  */
 10| 
 11| /** Longest run of consecutive days in `days` ('YYYY-MM-DD', any order). */
 12| export function longestRun(days: Iterable<string>): number {
 13|   const set = new Set(days);
 14|   let best = 0;
 15|   for (const day of set) {
 16|     // Only count from the first day of each run.
 17|     if (set.has(addDays(day, -1))) continue;
 18|     let length = 1;
 19|     let next = addDays(day, 1);
 20|     while (set.has(next)) {
 21|       length++;
 22|       next = addDays(next, 1);
 23|     }
 24|     best = Math.max(best, length);
 25|   }
 26|   return best;
 27| }
 28| 
 29| /** Days whose water reached the goal (a goal of 0 or less counts no day). */
 30| export function waterGoalDays(water: readonly { date: string; ml: number }[], goalMl: number): string[] {
 31|   if (!(goalMl > 0)) return [];
 32|   return water.filter((w) => w.ml >= goalMl).map((w) => w.date);
 33| }
 34| 
 35| export type BadgeId =
 36|   | 'streak3'
 37|   | 'streak7'
 38|   | 'streak14'
 39|   | 'streak30'
 40|   | 'streak60'
 41|   | 'streak100'
 42|   | 'firstComplete'
 43|   | 'completeWeek'
 44|   | 'water7';
 45| 
 46| export type Badge = {
 47|   id: BadgeId;
 48|   earned: boolean;
 49|   /** The day it was first earned ('YYYY-MM-DD'), checkable in the diary; null while not earned. */
 50|   earnedOn: string | null;
 51|   /** Days towards it now (for one not earned yet) and how many it needs. */
 52|   progress: number;
 53|   target: number;
 54| };
 55| 
 56| const STREAK_BADGES: [BadgeId, number][] = [
 57|   ['streak3', 3],
 58|   ['streak7', 7],
 59|   ['streak14', 14],
 60|   ['streak30', 30],
 61|   ['streak60', 60],
 62|   ['streak100', 100],
 63| ];
 64| 
 65| /** The first day on which a run of consecutive days in `days` reached `target` days (null: never). */
 66| export function firstRunReaching(days: Iterable<string>, target: number): string | null {
 67|   const sorted = [...new Set(days)].sort();
 68|   let run = 0;
 69|   let prev: string | null = null;
 70|   for (const day of sorted) {
 71|     run = prev !== null && addDays(prev, 1) === day ? run + 1 : 1;
 72|     if (run >= target) return day;
 73|     prev = day;
 74|   }
 75|   return null;
 76| }
 77| 
 78| /** The run of consecutive days that reaches today (or yesterday, while today is still open). */
 79| function currentRun(days: Set<string>, today: string): number {
 80|   let day = days.has(today) ? today : addDays(today, -1);
 81|   let count = 0;
 82|   while (days.has(day)) {
 83|     count++;
 84|     day = addDays(day, -1);
 85|   }
 86|   return count;
 87| }
 88| 
 89| /**
 90|  * Every badge, earned or not. A badge stays earned once its run happened, even if the run later
 91|  * broke; the progress of one not earned yet is the current run.
 92|  */
 93| export function computeBadges(input: { loggedDays: Iterable<string>; completeDays: Iterable<string>; waterDays: Iterable<string>; today: string }): Badge[] {
 94|   const logged = new Set(input.loggedDays);
 95|   const complete = new Set(input.completeDays);
 96|   const water = new Set(input.waterDays);
 97|   const loggedNow = currentRun(logged, input.today);
 98|   const badges: Badge[] = STREAK_BADGES.map(([id, target]) => {
 99|     const earnedOn = firstRunReaching(logged, target);
100|     return { id, earned: earnedOn !== null, earnedOn, progress: Math.min(loggedNow, target), target };
101|   });
102|   const firstComplete = firstRunReaching(complete, 1);
103|   badges.push({ id: 'firstComplete', earned: firstComplete !== null, earnedOn: firstComplete, progress: Math.min(complete.size, 1), target: 1 });
104|   const completeWeek = firstRunReaching(complete, 7);
105|   badges.push({ id: 'completeWeek', earned: completeWeek !== null, earnedOn: completeWeek, progress: Math.min(currentRun(complete, input.today), 7), target: 7 });
106|   const water7 = firstRunReaching(water, 7);
107|   badges.push({ id: 'water7', earned: water7 !== null, earnedOn: water7, progress: Math.min(currentRun(water, input.today), 7), target: 7 });
108|   return badges;
109| }
110| 
111| /**
112|  * The badges to show: every earned one, and of each series not finished only the next one (so a
113|  * new user sees three goals, not nine locked boxes).
114|  */
115| export function visibleBadges(badges: readonly Badge[]): Badge[] {
116|   const nextStreak = badges.find((b) => b.id.startsWith('streak') && !b.earned);
117|   return badges.filter((b) => b.earned || b === nextStreak || (!b.id.startsWith('streak') && !b.earned));
118| }
```

### FILE: src/lib/dates.ts (commit 9770723f)
```ts
 1| /** Local-calendar date helpers. Dates are stored as 'YYYY-MM-DD' in the device's time zone. */
 2| 
 3| const pad = (n: number) => String(n).padStart(2, '0');
 4| 
 5| export function toDateKey(date: Date): string {
 6|   return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
 7| }
 8| 
 9| export function todayKey(now: Date = new Date()): string {
10|   return toDateKey(now);
11| }
12| 
13| /** Parses 'YYYY-MM-DD' as local midnight. */
14| export function fromDateKey(key: string): Date {
15|   const [y = NaN, m = NaN, d = NaN] = key.split('-').map(Number);
16|   return new Date(y, m - 1, d);
17| }
18| 
19| export function addDays(key: string, days: number): string {
20|   const date = fromDateKey(key);
21|   date.setDate(date.getDate() + days);
22|   return toDateKey(date);
23| }
24| 
25| /** Whole days from `a` to `b` (b - a). */
26| export function daysBetween(a: string, b: string): number {
27|   const ms = fromDateKey(b).getTime() - fromDateKey(a).getTime();
28|   return Math.round(ms / 86_400_000);
29| }
30| 
31| /** The `count` date keys ending at `end` (inclusive), oldest first. */
32| export function lastNDays(end: string, count: number): string[] {
33|   return Array.from({ length: count }, (_, i) => addDays(end, i - count + 1));
34| }
35| 
36| export function isValidDateKey(key: string): boolean {
37|   return /^\d{4}-\d{2}-\d{2}$/.test(key) && toDateKey(fromDateKey(key)) === key;
38| }
39| 
40| /**
41|  * A date from a link or a screen parameter: a valid 'YYYY-MM-DD', or today. A bad one is never
42|  * stored (it would make every later backup impossible to restore) nor shown (it would throw).
43|  */
44| export function dateParam(value: unknown, now?: Date): string {
45|   return typeof value === 'string' && isValidDateKey(value) ? value : todayKey(now);
46| }
```

### FILE: src/lib/dayChange.ts (commit 9770723f)
```ts
 1| import { useEffect, useRef } from 'react';
 2| 
 3| import { todayKey } from './dates';
 4| 
 5| /** A small margin after midnight, so the new date is certain when the timer fires. */
 6| const AFTER_MIDNIGHT_MS = 1000;
 7| /** Low-frequency check that also catches clock or time-zone changes the timer can't foresee. */
 8| export const DAY_CHECK_INTERVAL_MS = 5 * 60 * 1000;
 9| 
10| /**
11|  * Milliseconds until the next local midnight. Built from calendar fields (not by adding 24 h), so
12|  * days of 23 or 25 hours around daylight-saving changes are handled.
13|  */
14| export function msUntilNextDay(now: Date = new Date()): number {
15|   const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
16|   return Math.max(0, next.getTime() - now.getTime()) + AFTER_MIDNIGHT_MS;
17| }
18| 
19| /**
20|  * Calls `onDayChange(newKey)` when the local date changes while this is running: a timeout at the
21|  * next midnight plus a check every few minutes. Returns a cleanup function.
22|  * (Coming back from the background is handled separately with useForeground.)
23|  */
24| export function watchDayChange(onDayChange: (key: string) => void): () => void {
25|   let current = todayKey();
26|   let timeout: ReturnType<typeof setTimeout> | null = null;
27|   const check = () => {
28|     const key = todayKey();
29|     if (key !== current) {
30|       current = key;
31|       onDayChange(key);
32|     }
33|   };
34|   const schedule = () => {
35|     timeout = setTimeout(() => {
36|       check();
37|       schedule();
38|     }, msUntilNextDay());
39|   };
40|   schedule();
41|   const interval = setInterval(check, DAY_CHECK_INTERVAL_MS);
42|   return () => {
43|     if (timeout) clearTimeout(timeout);
44|     clearInterval(interval);
45|   };
46| }
47| 
48| /** React hook form of `watchDayChange`; the latest callback is always used. */
49| export function useDayChange(onDayChange: (key: string) => void) {
50|   const callback = useRef(onDayChange);
51|   useEffect(() => {
52|     callback.current = onDayChange;
53|   });
54|   useEffect(() => watchDayChange((key) => callback.current(key)), []);
55| }
```

### FILE: src/lib/diaryNavigation.ts (commit 07612608)
```ts
1| import { dateParam } from './dates';
2| 
3| export const TODAY_ROUTE = '/today' as const;
4| 
5| /** Return to the diary day that received the new entries, never to a malformed date. */
6| export function todayRoute(date: unknown = undefined) {
7|   return { pathname: TODAY_ROUTE, params: { date: dateParam(date) } } as const;
8| }
```

### FILE: src/lib/fasting.ts (commit 9770723f)
```ts
 1| /**
 2|  * Improvement 11 (Avanzado), intermittent fasting: a timer for the fasting window the person chooses
 3|  * (14:10, 16:8, 18:6 or their own hours, from 12 to 20). It only counts time: it never changes the
 4|  * calorie goals, and the screen shows a health notice before the first fast.
 5|  */
 6| 
 7| /** The usual windows, in hours of fasting (14:10, 16:8 and 18:6). */
 8| export const FASTING_PRESETS = [14, 16, 18] as const;
 9| /** The person's own hours: whole hours from 12 to 20. */
10| export const FASTING_HOURS = { min: 12, max: 20 } as const;
11| export const DEFAULT_FASTING_HOURS = 16;
12| /** Bump when the health notice changes, so it is shown (and accepted) again. */
13| export const FASTING_NOTICE_VERSION = 1;
14| /** How far back the start can be moved ("I started earlier"): one day. */
15| export const MAX_START_BACK_MS = 24 * 3600 * 1000;
16| 
17| export type Fast = { id: number; startedAt: number; endedAt: number | null; targetHours: number };
18| 
19| export const isValidFastingHours = (v: unknown): v is number =>
20|   typeof v === 'number' && Number.isInteger(v) && v >= FASTING_HOURS.min && v <= FASTING_HOURS.max;
21| 
22| /** The stored choice, or 16 when it is missing or out of range. */
23| export const sanitizeFastingHours = (v: unknown): number => (isValidFastingHours(v) ? v : DEFAULT_FASTING_HOURS);
24| 
25| /** "16:8": hours of fasting and hours left to eat. */
26| export const windowLabel = (hours: number): string => `${hours}:${24 - hours}`;
27| 
28| export type FastStatus = {
29|   elapsedMs: number;
30|   targetMs: number;
31|   /** Time left to the goal (0 once reached). */
32|   remainingMs: number;
33|   /** 0 to 1 (capped). */
34|   progress: number;
35|   reached: boolean;
36|   /** When the goal is (or was) reached, in ms. */
37|   endsAt: number;
38| };
39| 
40| /** Where a fast stands at `now` (or at its end, if it already ended). */
41| export function fastStatus(fast: Pick<Fast, 'startedAt' | 'endedAt' | 'targetHours'>, now: number): FastStatus {
42|   const until = fast.endedAt ?? now;
43|   const elapsedMs = Math.max(0, until - fast.startedAt);
44|   const targetMs = fast.targetHours * 3600 * 1000;
45|   return {
46|     elapsedMs,
47|     targetMs,
48|     remainingMs: Math.max(0, targetMs - elapsedMs),
49|     progress: targetMs > 0 ? Math.min(1, elapsedMs / targetMs) : 0,
50|     reached: elapsedMs >= targetMs,
51|     endsAt: fast.startedAt + targetMs,
52|   };
53| }
54| 
55| /** Whole hours and minutes of a duration (rounded down to the minute). */
56| export function splitDuration(ms: number): { hours: number; minutes: number } {
57|   const totalMinutes = Math.floor(Math.max(0, ms) / 60000);
58|   return { hours: Math.floor(totalMinutes / 60), minutes: totalMinutes % 60 };
59| }
60| 
61| /**
62|  * A new start time for the running fast ("I started earlier/later"): never in the future, never more
63|  * than a day back and never before the previous fast ended.
64|  */
65| export function clampStart(candidate: number, now: number, previousEnd: number | null): number {
66|   const earliest = Math.max(now - MAX_START_BACK_MS, previousEnd ?? 0);
67|   return Math.min(now, Math.max(earliest, candidate));
68| }
```

### FILE: src/lib/format.ts (commit 25ae1492)
```ts
 1| import { fromDateKey } from './dates';
 2| import type { Locale } from './types';
 3| 
 4| const intlLocale = (locale: Locale) => (locale === 'es' ? 'es-DO' : 'en-US');
 5| 
 6| export function formatNumber(n: number, locale: Locale, decimals = 0): string {
 7|   if (!Number.isFinite(n)) return '–';
 8|   return new Intl.NumberFormat(intlLocale(locale), {
 9|     minimumFractionDigits: 0,
10|     maximumFractionDigits: decimals,
11|   }).format(n);
12| }
13| 
14| /** e.g. "26 sept" / "Sep 26": a day in a range or a badge, short but unambiguous. */
15| export function formatDayMonth(key: string, locale: Locale): string {
16|   return new Intl.DateTimeFormat(intlLocale(locale), { day: 'numeric', month: 'short' }).format(fromDateKey(key));
17| }
18| 
19| /** e.g. "26 de noviembre" / "November 26": the day and the full month name. */
20| export function formatDayMonthLong(key: string, locale: Locale): string {
21|   return new Intl.DateTimeFormat(intlLocale(locale), { day: 'numeric', month: 'long' }).format(fromDateKey(key));
22| }
23| 
24| /** e.g. "Noviembre de 2026" / "November 2026" (the month of a 'YYYY-MM-DD' key). */
25| export function formatMonthYear(key: string, locale: Locale): string {
26|   const s = new Intl.DateTimeFormat(intlLocale(locale), { month: 'long', year: 'numeric' }).format(fromDateKey(key));
27|   return s.charAt(0).toUpperCase() + s.slice(1);
28| }
29| 
30| /** e.g. "lun" / "Mon". */
31| export function formatWeekdayShort(key: string, locale: Locale): string {
32|   return new Intl.DateTimeFormat(intlLocale(locale), { weekday: 'short' }).format(fromDateKey(key)).replace('.', '');
33| }
34| 
35| /** Always with the same decimals («1.0 L», not «1 L»), for amounts shown next to each other. */
36| export function formatFixed(n: number, locale: Locale, decimals: number): string {
37|   if (!Number.isFinite(n)) return '–';
38|   return new Intl.NumberFormat(intlLocale(locale), { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(n);
39| }
40| 
41| /** e.g. "martes, 30 de septiembre" / "Tuesday, September 30". */
42| export function formatDateLong(key: string, locale: Locale): string {
43|   const s = new Intl.DateTimeFormat(intlLocale(locale), { weekday: 'long', day: 'numeric', month: 'long' }).format(
44|     fromDateKey(key),
45|   );
46|   return s.charAt(0).toUpperCase() + s.slice(1);
47| }
48| 
49| /** formatDateLong inside a sentence: «el miércoles, 9 de diciembre» in Spanish (weekdays are not capitalized there). */
50| export function formatDateLongInline(key: string, locale: Locale): string {
51|   const s = formatDateLong(key, locale);
52|   return locale === 'es' ? s.charAt(0).toLowerCase() + s.slice(1) : s;
53| }
54| 
55| /** e.g. "30/09" or "9/30". */
56| export function formatDateShort(key: string, locale: Locale): string {
57|   return new Intl.DateTimeFormat(intlLocale(locale), { day: 'numeric', month: 'numeric' }).format(fromDateKey(key));
58| }
59| 
60| /** e.g. "30/09/2026". */
61| export function formatDateFull(key: string | Date, locale: Locale): string {
62|   const date = typeof key === 'string' ? fromDateKey(key) : key;
63|   return new Intl.DateTimeFormat(intlLocale(locale), { day: '2-digit', month: '2-digit', year: 'numeric' }).format(date);
64| }
65| 
66| export function formatTime(hour: number, minute: number): string {
67|   return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
68| }
69| 
70| /**
71|  * Whole percentages of some shares that add up to exactly 100 (largest remainder): each share is
72|  * rounded down, and the points left go to the largest remainders. Shares of zero stay at zero; all
73|  * zero gives all zero. The rule is written next to every legend that uses it.
74|  */
75| export function percentsTo100(values: readonly number[]): number[] {
76|   const total = values.reduce((s, v) => s + (v > 0 ? v : 0), 0);
77|   if (total <= 0) return values.map(() => 0);
78|   const exact = values.map((v) => ((v > 0 ? v : 0) / total) * 100);
79|   const out = exact.map(Math.floor);
80|   let left = 100 - out.reduce((s, v) => s + v, 0);
81|   const order = exact.map((v, i) => ({ i, v, r: v - Math.floor(v) })).filter(({ v }) => v > 0).sort((a, b) => b.r - a.r || a.i - b.i);
82|   for (const { i, v } of order) {
83|     if (left <= 0) break;
84|     out[i] = Math.floor(v) + 1;
85|     left -= 1;
86|   }
87|   return out;
88| }
```

### FILE: src/lib/goalNotes.ts (commit ae622e38)
```ts
 1| import {
 2|   bmi,
 3|   caloriePlan,
 4|   calculateGoals,
 5|   DEFAULT_MACRO_STYLE,
 6|   hasOwnBodyFat,
 7|   macroPercents,
 8|   MAX_PROTEIN_G,
 9|   proteinCap,
10|   proteinFromLeanMass,
11| } from './nutrition';
12| import type { Profile } from './types';
13| 
14| /**
15|  * The notes that go with calculated goals (points 67, 68, 72 and 73), the same in onboarding, the profile, the
16|  * Simple calculator and Advanced. Pure data: the screen turns each one into ES/EN text (`GoalNotes`).
17|  */
18| export type GoalNote =
19|   /** Losing: the minimum stopped the deficit; `rateKg` is the real weekly pace. */
20|   | { kind: 'floor'; floor: number; rateKg: number }
21|   /** Losing, but the estimated expenditure is already at or under the minimum: no deficit is calculated. */
22|   | { kind: 'noDeficit'; floor: number; maintenance: number }
23|   /** Losing with a BMI under 18.5: no deficit is calculated. */
24|   | { kind: 'underweight'; bmi: number }
25|   /** Maintaining or gaining with a target under the minimum (informative). */
26|   | { kind: 'belowFloor'; floor: number }
27|   /** The Simple calculator lowered the typed weekly pace to its safe maximum. */
28|   | { kind: 'rateCapped'; requestedKg: number; appliedKg: number }
29|   /** Losing at the «Rápido» pace or faster (owner, 7 Dec 2026: not capped, but warned); `overOnePct`: above 1 % of the weight a week. */
30|   | { kind: 'fastPace'; overOnePct: boolean }
31|   /** Protein below 50 % because of the ceiling of 3.75 g per kg of lean mass. */
32|   | { kind: 'proteinCeiling'; protein: number; carbs: number; fat: number }
33|   /** Protein is calculated on the (estimated) lean body mass, not the total weight (owner, 7 Dec 2026). */
34|   | { kind: 'leanMass'; /** The person typed their own body-fat %, so the lean mass is not an estimate. */ own: boolean }
35|   /** Protein at the app's 500 g storage maximum. */
36|   | { kind: 'proteinAppMax'; protein: number; carbs: number; fat: number; grams: number }
37|   /** The high-protein split goes above the official guides. */
38|   | { kind: 'highProtein' }
39|   /** Pregnancy and breastfeeding change needs; the formula does not cover them (informative, no calculation change). */
40|   | { kind: 'pregnancy' };
41| 
42| export type GoalNotesOptions = {
43|   /** False when goals were set by hand: only the notes that do not depend on the calculation are shown. */
44|   calculated?: boolean;
45|   /** Add the high-protein note (screens that do not show it next to the split choice). */
46|   includeHighProtein?: boolean;
47| };
48| 
49| /** The profile's «Rápido» weight-loss pace (kg/week; ProfileForm RATES.lose[2]): from here the app warns (no cap). */
50| export const FAST_PACE_KG = 0.75;
51| 
52| export function goalNotes(profile: Profile, now?: Date, options: GoalNotesOptions = {}): GoalNote[] {
53|   const { calculated = true, includeHighProtein = false } = options;
54|   const notes: GoalNote[] = [];
55|   const highProtein = (profile.macroStyle ?? DEFAULT_MACRO_STYLE) === 'high_protein';
56|   if (calculated) {
57|     const plan = caloriePlan(profile, now);
58|     if (plan.case === 'underweight') notes.push({ kind: 'underweight', bmi: Math.round(bmi(profile) * 10) / 10 });
59|     else if (plan.case === 'no_deficit') notes.push({ kind: 'noDeficit', floor: plan.floor, maintenance: plan.maintenance });
60|     else if (plan.case === 'floor') notes.push({ kind: 'floor', floor: plan.floor, rateKg: plan.actualRateKg });
61|     else if (plan.case === 'below_floor') notes.push({ kind: 'belowFloor', floor: plan.floor });
62|     // The pace the target really gives (the minimum can slow it), so the warning never contradicts the floor note.
63|     if (profile.goal === 'lose' && plan.actualRateKg >= FAST_PACE_KG) {
64|       notes.push({ kind: 'fastPace', overOnePct: plan.actualRateKg > profile.weightKg * 0.01 });
65|     }
66|     const cap = proteinCap(profile, now);
67|     if (cap) {
68|       const percents = macroPercents(calculateGoals(profile, now));
69|       notes.push(
70|         cap === 'app_max'
71|           ? { kind: 'proteinAppMax', ...percents, grams: MAX_PROTEIN_G }
72|           : { kind: 'proteinCeiling', ...percents },
73|       );
74|     }
75|     if (proteinFromLeanMass(profile, now)) notes.push({ kind: 'leanMass', own: hasOwnBodyFat(profile) });
76|   }
77|   if (includeHighProtein && highProtein) notes.push({ kind: 'highProtein' });
78|   if (profile.sex === 'female') notes.push({ kind: 'pregnancy' });
79|   return notes;
80| }
```

### FILE: src/lib/habits.ts (commit 9770723f)
```ts
 1| import { addDays, isValidDateKey } from './dates';
 2| 
 3| /*
 4|  * «Hábitos diarios» (improvement 10 of the 20 for calories and macros): a few yes/no questions each day
 5|  * («comí vegetales», «nada de refresco»). Only a tick per day: no points, no penalty for a missed day.
 6|  * Kept on the phone (kv `habits`, included in the backup) and never sent anywhere.
 7|  */
 8| 
 9| export const HABITS_KV = 'habits';
10| export const HABIT_LIMITS = { habits: 8, nameChars: 40, days: 400 } as const;
11| /** Suggested habits (i18n keys under habits.preset); the person can also write their own. */
12| export const HABIT_PRESETS = ['veg', 'water', 'noSoda', 'steps', 'protein', 'sleep'] as const;
13| 
14| export type Habit = { id: string; name?: string; preset?: (typeof HABIT_PRESETS)[number] };
15| export type HabitsState = { habits: Habit[]; done: Record<string, string[]> };
16| 
17| export const emptyHabits = (): HabitsState => ({ habits: [], done: {} });
18| 
19| export function sanitizeHabits(raw: unknown): HabitsState {
20|   const out = emptyHabits();
21|   if (!raw || typeof raw !== 'object') return out;
22|   const { habits, done } = raw as Record<string, unknown>;
23|   const ids = new Set<string>();
24|   if (Array.isArray(habits)) {
25|     for (const h of habits) {
26|       if (!h || typeof h !== 'object' || out.habits.length >= HABIT_LIMITS.habits) continue;
27|       const { id, name, preset } = h as Record<string, unknown>;
28|       if (typeof id !== 'string' || !id || id.length > 64 || ids.has(id)) continue;
29|       const p = (HABIT_PRESETS as readonly unknown[]).includes(preset) ? (preset as Habit['preset']) : undefined;
30|       const n = typeof name === 'string' ? name.trim().slice(0, HABIT_LIMITS.nameChars) : '';
31|       if (!p && !n) continue;
32|       ids.add(id);
33|       out.habits.push(p ? { id, preset: p } : { id, name: n });
34|     }
35|   }
36|   if (done && typeof done === 'object') {
37|     const days = Object.keys(done).filter(isValidDateKey).sort().reverse().slice(0, HABIT_LIMITS.days);
38|     for (const d of days) {
39|       const list = (done as Record<string, unknown>)[d];
40|       if (!Array.isArray(list)) continue;
41|       const keep = [...new Set(list.filter((x): x is string => typeof x === 'string' && ids.has(x)))];
42|       if (keep.length) out.done[d] = keep;
43|     }
44|   }
45|   return out;
46| }
47| 
48| export function addHabit(s: HabitsState, habit: Habit): HabitsState {
49|   return sanitizeHabits({ ...s, habits: [...s.habits.filter((h) => h.id !== habit.id), habit] });
50| }
51| 
52| export function removeHabit(s: HabitsState, id: string): HabitsState {
53|   return sanitizeHabits({ habits: s.habits.filter((h) => h.id !== id), done: s.done });
54| }
55| 
56| export function toggleHabit(s: HabitsState, id: string, date: string): HabitsState {
57|   if (!s.habits.some((h) => h.id === id) || !isValidDateKey(date)) return s;
58|   const day = s.done[date] ?? [];
59|   const next = day.includes(id) ? day.filter((x) => x !== id) : [...day, id];
60|   const done = { ...s.done };
61|   if (next.length) done[date] = next;
62|   else delete done[date];
63|   return sanitizeHabits({ habits: s.habits, done });
64| }
65| 
66| export const isDone = (s: HabitsState, id: string, date: string) => (s.done[date] ?? []).includes(id);
67| 
68| /** Days in the last 7 (today included) on which the habit was ticked. */
69| export function weekCount(s: HabitsState, id: string, today: string): number {
70|   let n = 0;
71|   for (let i = 0; i < 7; i++) if (isDone(s, id, addDays(today, -i))) n++;
72|   return n;
73| }
```

### FILE: src/lib/hoyLayout.ts (commit 9770723f)
```ts
  1| /**
  2|  * Hoy layout rules from ChatGPT's spec `assets/ui/revision-editorial-2026-11-26/HOY-320-390-AGUA-MOVIMIENTO.md`.
  3|  * Pure helpers so the rules can be tested without rendering.
  4|  */
  5| 
  6| /** Below this window width (dp) «Agua» and «Movimiento» no longer fit side by side. */
  7| export const HOY_STACK_WIDTH = 375;
  8| /** Above this font scale the two cards go one under the other. */
  9| export const HOY_STACK_FONT_SCALE = 1.15;
 10| 
 11| /** True when «Agua» and «Movimiento» must stack in one column: window narrower than 375, or font scale above 1.15. */
 12| export function shouldStackHoyCards(width: number, fontScale: number): boolean {
 13|   const w = Number.isFinite(width) ? width : Infinity;
 14|   const f = Number.isFinite(fontScale) ? fontScale : 1;
 15|   return w < HOY_STACK_WIDTH || f > HOY_STACK_FONT_SCALE;
 16| }
 17| 
 18| /** The three labelled marks of the water scale: 0, half of the real goal, and the goal. */
 19| export function waterScaleMarks(goalMl: number): [number, number, number] {
 20|   const goal = Number.isFinite(goalMl) ? Math.max(0, goalMl) : 0;
 21|   return [0, Math.round(goal / 2), goal];
 22| }
 23| 
 24| /** Smallest size (dp) a «Balance nutricional» label may shrink to so a long word like «Carbohidratos» stays whole. */
 25| export const BALANCE_LABEL_MIN_SIZE = 14;
 26| /** Smallest space (dp) kept between two labels of the water scale. */
 27| export const WATER_SCALE_GAP = 8;
 28| 
 29| /**
 30|  * Size of a label that must not break inside a word: the requested size when its natural one-line width fits the column,
 31|  * otherwise the size scaled down to fit (whole dp), never below `min`. Unmeasured or bad numbers keep the requested size.
 32|  */
 33| export function fitLabelSize(opts: { natural: number; available: number; size: number; min?: number }): number {
 34|   const { natural, available, size } = opts;
 35|   const min = Math.min(opts.min ?? BALANCE_LABEL_MIN_SIZE, size);
 36|   if (!(natural > 0) || !(available > 0) || natural <= available) return size;
 37|   return Math.max(min, Math.floor((size * available) / natural));
 38| }
 39| 
 40| /** True when the balance card's 2 × 2 grid must become one column: enlarged text leaves no room for the longest word. */
 41| export function shouldStackBalance(fontScale: number, textScale: number): boolean {
 42|   const f = Number.isFinite(fontScale) ? fontScale : 1;
 43|   const k = Number.isFinite(textScale) ? textScale : 1;
 44|   return f * k > HOY_STACK_FONT_SCALE;
 45| }
 46| 
 47| /**
 48|  * Plan for the labels of the water scale (0, half, goal) inside a `box`-wide track, from their measured widths `w`.
 49|  * The half label stays centered under its stroke and is shown only when it keeps `gap` from both end labels; otherwise only
 50|  * 0 and the goal are labelled (the strokes stay). Nothing is shown before the sizes are known.
 51|  */
 52| export function waterScalePlan(box: number, w: [number, number, number], gap: number = WATER_SCALE_GAP): { ready: boolean; showHalf: boolean; halfLeft: number } {
 53|   const ready = box > 0 && w.every((x) => x > 0);
 54|   if (!ready) return { ready: false, showHalf: false, halfLeft: 0 };
 55|   const halfLeft = box / 2 - w[1] / 2;
 56|   const showHalf = halfLeft >= w[0] + gap && halfLeft + w[1] + gap <= box - w[2];
 57|   return { ready, showHalf, halfLeft };
 58| }
 59| 
 60| /**
 61|  * Height (dp) of the row that holds the water scale numbers. The numbers are absolutely positioned, so the row does not grow
 62|  * with them: it must be as tall as one line of the enlarged text (system font scale, which multiplies the line height), or the
 63|  * «+250 ml» button below lands on top of them (Android, font scale 2.0, 29 Nov 2026). A scale below 1 never shrinks it.
 64|  */
 65| export function waterScaleRowHeight(lineHeight: number, fontScale: number): number {
 66|   const l = Number.isFinite(lineHeight) && lineHeight > 0 ? lineHeight : 22;
 67|   const f = Number.isFinite(fontScale) && fontScale > 1 ? fontScale : 1;
 68|   return Math.ceil(l * f);
 69| }
 70| 
 71| /** True when the three quick tiles of «Añadir comida» (scan, photo, voice) must go one under the other: enlarged system text. */
 72| export function shouldStackQuickTiles(fontScale: number): boolean {
 73|   const f = Number.isFinite(fontScale) ? fontScale : 1;
 74|   return f > HOY_STACK_FONT_SCALE;
 75| }
 76| 
 77| /**
 78|  * True when the «Nutrición» meal tiles must go one under the other, each as a row with its whole label: the three side-by-side
 79|  * tiles are too narrow for «Desayuno» / «Almuerzo» below 375 dp or with enlarged text (same rule as the Agua / Movimiento cards).
 80|  */
 81| export function shouldStackMeals(width: number, fontScale: number, textScale: number): boolean {
 82|   return shouldStackHoyCards(width, fontScale) || shouldStackBalance(fontScale, textScale);
 83| }
 84| 
 85| /**
 86|  * True when the light «Hoy» header must stop laying its text over the photo: with enlarged system text (font scale above 1.15) the
 87|  * title and «Tu día, a tu ritmo.» no longer fit in the photo's fixed height (Android, font scale 2.0, 29 Nov 2026). The text then
 88|  * goes first in normal flow and the photo is a block under it, so the photo is pushed down and nothing overlaps.
 89|  */
 90| export function shouldStackHoyHero(fontScale: number): boolean {
 91|   const f = Number.isFinite(fontScale) ? fontScale : 1;
 92|   return f > HOY_STACK_FONT_SCALE;
 93| }
 94| 
 95| /** Height (dp) of the photo block when the Hoy header is stacked: the photo keeps its look, the text takes what it needs. */
 96| export const HOY_HERO_STACKED_PHOTO_HEIGHT = 220;
 97| 
 98| /** Key of the day micronutrients title: «de hoy» only on today; any other day uses the chosen day's own label. */
 99| export function microsTitleKey(age: number): 'micros.dayTitle' | 'micros.dayTitleOn' {
100|   return age === 0 ? 'micros.dayTitle' : 'micros.dayTitleOn';
101| }
```

### FILE: src/lib/monthSummary.ts (commit 9770723f)
```ts
 1| import { longestRun, waterGoalDays } from './consistency';
 2| import { isValidDateKey } from './dates';
 3| import type { HabitsState } from './habits';
 4| import type { Win } from './wins';
 5| 
 6| /*
 7|  * «Tu mes» (Progreso): a summary of one calendar month of the person's own diary. It counts days and
 8|  * habits; it never weighs, compares with anyone, or judges. The average of calories is only computed when
 9|  * the person has NOT hidden the numbers («Sin números»), so the caller passes `showNumbers`.
10|  */
11| 
12| export type MonthWindow = { from: string; to: string; /** 'YYYY-MM' */ month: string };
13| 
14| /**
15|  * The month to summarise: the current one, or, in its first three days, the one before (so the end of
16|  * last month can still be looked at). Dates are local 'YYYY-MM-DD' keys.
17|  */
18| export function monthWindow(today: string): MonthWindow {
19|   let year = Number(today.slice(0, 4));
20|   let month = Number(today.slice(5, 7));
21|   const day = Number(today.slice(8, 10));
22|   if (day <= 3) {
23|     month -= 1;
24|     if (month === 0) {
25|       month = 12;
26|       year -= 1;
27|     }
28|   }
29|   const mm = String(month).padStart(2, '0');
30|   const lastDay = new Date(year, month, 0).getDate();
31|   return { from: `${year}-${mm}-01`, to: `${year}-${mm}-${String(lastDay).padStart(2, '0')}`, month: `${year}-${mm}` };
32| }
33| 
34| export type MonthInput = {
35|   window: MonthWindow;
36|   /** Days with at least one food logged (any order). */
37|   loggedDays: readonly string[];
38|   /** Calories of each logged day. */
39|   dailyKcal: readonly { date: string; kcal: number }[];
40|   /** Water drunk per day that has any. */
41|   water: readonly { date: string; ml: number }[];
42|   /** The water goal in ml (0 or less counts no day). */
43|   waterGoalMl: number;
44|   wins: readonly Win[];
45|   habits: HabitsState;
46|   /** False when the person chose «Sin números»: the average of calories is then null. */
47|   showNumbers: boolean;
48| };
49| 
50| export type MonthSummary = {
51|   month: string;
52|   /** Days with food logged in the month. */
53|   daysLogged: number;
54|   /** Longest run of consecutive logged days. */
55|   longestStreak: number;
56|   /** Days whose water reached the goal. */
57|   waterGoalDays: number;
58|   /** «Logros sin báscula» written down in the month. */
59|   wins: number;
60|   /** Habit ticks in the month (one per habit per day). */
61|   habitTicks: number;
62|   /** Average calories of the logged days; null when numbers are hidden or no day has calories. */
63|   avgKcal: number | null;
64| };
65| 
66| const inWindow = (date: string, w: MonthWindow) => isValidDateKey(date) && date >= w.from && date <= w.to;
67| 
68| export function summarizeMonth(input: MonthInput): MonthSummary {
69|   const w = input.window;
70|   const logged = [...new Set(input.loggedDays)].filter((d) => inWindow(d, w));
71|   const kcalDays = input.dailyKcal.filter((d) => inWindow(d.date, w) && Number.isFinite(d.kcal));
72|   const kcalSum = kcalDays.reduce((sum, d) => sum + d.kcal, 0);
73|   const water = input.water.filter((d) => inWindow(d.date, w));
74|   const habitIds = new Set(input.habits.habits.map((h) => h.id));
75|   let habitTicks = 0;
76|   for (const [date, ids] of Object.entries(input.habits.done)) {
77|     if (!inWindow(date, w)) continue;
78|     habitTicks += ids.filter((id) => habitIds.has(id)).length;
79|   }
80|   return {
81|     month: w.month,
82|     daysLogged: logged.length,
83|     longestStreak: longestRun(logged),
84|     waterGoalDays: waterGoalDays(water, input.waterGoalMl).length,
85|     wins: input.wins.filter((x) => inWindow(x.date, w)).length,
86|     habitTicks,
87|     avgKcal: input.showNumbers && kcalDays.length > 0 ? Math.round(kcalSum / kcalDays.length) : null,
88|   };
89| }
```

### FILE: src/lib/periods.ts (commit 9770723f)
```ts
  1| import { addDays, daysBetween, fromDateKey, lastNDays } from './dates';
  2| import type { Goals } from './types';
  3| import type { TrendPoint } from './trend';
  4| 
  5| /**
  6|  * Improvements 6 (weekly summary) and 38 (compare weeks and months): numbers of a period of days,
  7|  * from what is in the diary. Pure functions (no database), so they are tested directly.
  8|  */
  9| 
 10| /** One calendar day: what was eaten and drunk, and whether the user said the day was complete. */
 11| export type DayData = { date: string; kcal: number; protein: number; carbs: number; fat: number; waterMl: number; complete: boolean };
 12| 
 13| /** A logged day "on target": between 80 % and 105 % of the calorie goal (the Progress screen's rule). */
 14| export function isOnTarget(kcal: number, goalKcal: number): boolean {
 15|   return kcal >= goalKcal * 0.8 && kcal <= goalKcal * 1.05;
 16| }
 17| 
 18| /** Protein goal "met" on a day: at least 90 % of it. */
 19| export const PROTEIN_MET_SHARE = 0.9;
 20| 
 21| export type PeriodStats = {
 22|   from: string;
 23|   to: string;
 24|   /** Calendar days in the period. */
 25|   days: number;
 26|   /** Days with something logged. */
 27|   logged: number;
 28|   /** Days the user marked complete. */
 29|   complete: number;
 30|   /** Logged days within the calorie target. */
 31|   onTarget: number;
 32|   /** Logged days that reached the protein goal. */
 33|   proteinDays: number;
 34|   /** Days that reached the water goal. */
 35|   waterDays: number;
 36|   /** Averages over the logged days (null: nothing logged). */
 37|   avg: { kcal: number; protein: number; carbs: number; fat: number } | null;
 38|   /** Average water over days with water (null: none). */
 39|   avgWaterMl: number | null;
 40|   /** Change of the weight trend between the first and last weigh-ins of the period (null: fewer than 2). */
 41|   weightChange: number | null;
 42| };
 43| 
 44| /** Days `from`..`to` with whatever data exists (missing days are zeros). */
 45| export function buildDays(
 46|   from: string,
 47|   to: string,
 48|   totals: readonly { date: string; kcal: number; protein: number; carbs: number; fat: number }[],
 49|   water: readonly { date: string; ml: number }[],
 50|   completeDays: readonly string[],
 51| ): DayData[] {
 52|   const byDate = new Map(totals.map((t) => [t.date, t]));
 53|   const waterBy = new Map(water.map((w) => [w.date, w.ml]));
 54|   const complete = new Set(completeDays);
 55|   const count = daysBetween(from, to) + 1;
 56|   return lastNDays(to, count).map((date) => {
 57|     const t = byDate.get(date);
 58|     return {
 59|       date,
 60|       kcal: t?.kcal ?? 0,
 61|       protein: t?.protein ?? 0,
 62|       carbs: t?.carbs ?? 0,
 63|       fat: t?.fat ?? 0,
 64|       waterMl: waterBy.get(date) ?? 0,
 65|       complete: complete.has(date),
 66|     };
 67|   });
 68| }
 69| 
 70| export function periodStats(days: readonly DayData[], goals: Goals, trend: readonly TrendPoint[]): PeriodStats {
 71|   const from = days[0]?.date ?? '';
 72|   const to = days[days.length - 1]?.date ?? '';
 73|   const logged = days.filter((d) => d.kcal > 0);
 74|   const watered = days.filter((d) => d.waterMl > 0);
 75|   const sum = (key: 'kcal' | 'protein' | 'carbs' | 'fat') => logged.reduce((s, d) => s + d[key], 0);
 76|   const weighIns = trend.filter((p) => p.date >= from && p.date <= to);
 77|   return {
 78|     from,
 79|     to,
 80|     days: days.length,
 81|     logged: logged.length,
 82|     complete: days.filter((d) => d.complete).length,
 83|     onTarget: logged.filter((d) => isOnTarget(d.kcal, goals.kcal)).length,
 84|     proteinDays: goals.protein > 0 ? logged.filter((d) => d.protein >= goals.protein * PROTEIN_MET_SHARE).length : 0,
 85|     waterDays: days.filter((d) => d.waterMl > 0 && d.waterMl >= goals.waterMl).length,
 86|     avg: logged.length
 87|       ? { kcal: sum('kcal') / logged.length, protein: sum('protein') / logged.length, carbs: sum('carbs') / logged.length, fat: sum('fat') / logged.length }
 88|       : null,
 89|     avgWaterMl: watered.length ? watered.reduce((s, d) => s + d.waterMl, 0) / watered.length : null,
 90|     weightChange: weighIns.length >= 2 ? Math.round((weighIns[weighIns.length - 1].trend - weighIns[0].trend) * 100) / 100 : null,
 91|   };
 92| }
 93| 
 94| /** Monday to Sunday of the week before the one containing `today`. */
 95| export function previousWeek(today: string): { from: string; to: string } {
 96|   const day = fromDateKey(today).getDay(); // 0 = Sunday
 97|   const sinceMonday = (day + 6) % 7;
 98|   const thisMonday = addDays(today, -sinceMonday);
 99|   return { from: addDays(thisMonday, -7), to: addDays(thisMonday, -1) };
100| }
101| 
102| /** The last `days` days up to `today`, and the `days` before them (for comparing). */
103| export function rollingPeriods(today: string, days: number): { current: { from: string; to: string }; previous: { from: string; to: string } } {
104|   const currentFrom = addDays(today, -(days - 1));
105|   return {
106|     current: { from: currentFrom, to: today },
107|     previous: { from: addDays(currentFrom, -days), to: addDays(currentFrom, -1) },
108|   };
109| }
110| 
111| /** Things worth celebrating in a week's summary (keys of translations). Never rewards eating more. */
112| export type Achievement = 'allLogged' | 'mostOnTarget' | 'proteinMost' | 'waterMost' | 'allComplete';
113| 
114| export function weeklyAchievements(stats: PeriodStats): Achievement[] {
115|   const out: Achievement[] = [];
116|   const most = Math.ceil(stats.days * 0.7); // 5 of 7
117|   if (stats.days > 0 && stats.logged === stats.days) out.push('allLogged');
118|   if (stats.days > 0 && stats.complete === stats.days) out.push('allComplete');
119|   if (stats.onTarget >= most) out.push('mostOnTarget');
120|   if (stats.proteinDays >= most) out.push('proteinMost');
121|   if (stats.waterDays >= most) out.push('waterMost');
122|   return out;
123| }
124| 
125| /** Difference current − previous of each average, or null when either side has none. */
126| export function compareStats(current: PeriodStats, previous: PeriodStats) {
127|   const diff = (a: number | null | undefined, b: number | null | undefined) => (a == null || b == null ? null : a - b);
128|   return {
129|     kcal: diff(current.avg?.kcal, previous.avg?.kcal),
130|     protein: diff(current.avg?.protein, previous.avg?.protein),
131|     carbs: diff(current.avg?.carbs, previous.avg?.carbs),
132|     fat: diff(current.avg?.fat, previous.avg?.fat),
133|     waterMl: diff(current.avgWaterMl, previous.avgWaterMl),
134|     logged: current.logged - previous.logged,
135|     weightChange: diff(current.weightChange, previous.weightChange),
136|   };
137| }
```

### FILE: src/lib/streak.ts (commit 9770723f)
```ts
  1| import { addDays, isValidDateKey } from './dates';
  2| 
  3| /*
  4|  * Logging streak: consecutive local days (device calendar, 'YYYY-MM-DD') with at least one food
  5|  * logged. It rewards writing things down, never eating more or less: calories and goals don't
  6|  * count, only that the day was logged. Water or weight alone don't make a day count.
  7|  *
  8|  * It is computed from the diary every time (not kept as a counter), so edits of past days, deleted
  9|  * entries and restored backups are always reflected, and recomputing it is idempotent.
 10|  * While today has nothing logged yet, a streak that reached yesterday is still shown: the day is
 11|  * not over.
 12|  */
 13| 
 14| export type Streak = {
 15|   /** Days in the streak (0 = none). */
 16|   days: number;
 17|   /** First day of the streak, or null when there is none. */
 18|   start: string | null;
 19|   loggedToday: boolean;
 20|   /** With protectors on: the single missed days a protector covered, oldest first. */
 21|   protectedDays?: string[];
 22|   /** With protectors on: protectors kept for a future missed day (0 to PROTECTOR_MAX). */
 23|   protectors?: number;
 24| };
 25| 
 26| /**
 27|  * Streak protector (improvement 11 of docs/MEJORAS_COMPETENCIA.md): every PROTECTOR_EVERY logged days in a row earn
 28|  * one, up to PROTECTOR_MAX kept. A protector covers one missed day between two logged days, so a wedding or a trip
 29|  * doesn't erase weeks of logging. Two missed days in a row still end the streak. It is given, never sold, and it
 30|  * is computed from the diary like the streak itself (same answer every time, after edits or a restored backup).
 31|  */
 32| export const PROTECTOR_EVERY = 7;
 33| export const PROTECTOR_MAX = 2;
 34| /** How far back a streak with protectors is followed. */
 35| const PROTECTOR_WINDOW_DAYS = 800;
 36| 
 37| /** The streak with protectors: walks the diary forwards, earning and spending them as the days go. */
 38| export function computeProtectedStreak(loggedDays: Iterable<string>, today: string): Streak {
 39|   const days = new Set([...loggedDays].filter((d) => d <= today));
 40|   const loggedToday = days.has(today);
 41|   let run = 0;
 42|   let earned = 0;
 43|   let bank = 0;
 44|   let start: string | null = null;
 45|   let covered: string[] = [];
 46|   const first = addDays(today, -PROTECTOR_WINDOW_DAYS);
 47|   for (let day = first; day < today; day = addDays(day, 1)) {
 48|     if (days.has(day)) {
 49|       if (run === 0) {
 50|         start = day;
 51|         earned = 0;
 52|         bank = 0;
 53|         covered = [];
 54|       }
 55|       run++;
 56|       earned++;
 57|       if (earned % PROTECTOR_EVERY === 0) bank = Math.min(PROTECTOR_MAX, bank + 1);
 58|       continue;
 59|     }
 60|     // A missed day (today does not count: it isn't over). Covered only between two logged days.
 61|     const next = addDays(day, 1);
 62|     const nextLogged = days.has(next);
 63|     if (run > 0 && bank > 0 && nextLogged) {
 64|       bank--;
 65|       covered.push(day);
 66|       continue;
 67|     }
 68|     run = 0;
 69|     start = null;
 70|     bank = 0;
 71|     covered = [];
 72|   }
 73|   if (loggedToday) {
 74|     if (run === 0) start = today;
 75|     run++;
 76|     earned++;
 77|     if (earned % PROTECTOR_EVERY === 0) bank = Math.min(PROTECTOR_MAX, bank + 1);
 78|   }
 79|   return { days: run, start: run > 0 ? start : null, loggedToday, protectedDays: covered, protectors: run > 0 ? bank : 0 };
 80| }
 81| 
 82| export function computeStreak(loggedDays: Iterable<string>, today: string): Streak {
 83|   const days = new Set(loggedDays);
 84|   const loggedToday = days.has(today);
 85|   let day = loggedToday ? today : addDays(today, -1);
 86|   let count = 0;
 87|   let start: string | null = null;
 88|   while (days.has(day)) {
 89|     count++;
 90|     start = day;
 91|     day = addDays(day, -1);
 92|   }
 93|   return { days: count, start, loggedToday };
 94| }
 95| 
 96| /** Streak lengths that get a celebration. */
 97| export const STREAK_MILESTONES = [3, 7, 14, 30, 60, 100, 180, 365] as const;
 98| 
 99| /** Last milestone celebrated, kept in kv (`streakCelebrated`) so each one is celebrated once. */
100| export type CelebratedMilestone = { start: string; days: number };
101| 
102| /**
103|  * Milestone to celebrate now, if any. Only when today is logged (the celebration answers the
104|  * user's own action), once per milestone of a streak. A streak that grew backwards (a past day
105|  * logged later) or merged with an older one is the same streak: its milestones aren't repeated.
106|  */
107| export function milestoneToCelebrate(streak: Streak, last: CelebratedMilestone | null): number | null {
108|   if (!streak.loggedToday || !streak.start) return null;
109|   const reached = STREAK_MILESTONES.filter((m) => m <= streak.days).at(-1);
110|   if (reached === undefined) return null;
111|   // The celebrated streak started inside the current one: it is the same run of days.
112|   if (last && last.start >= streak.start && last.days >= reached) return null;
113|   return reached;
114| }
115| 
116| export function sanitizeCelebrated(v: unknown): CelebratedMilestone | null {
117|   if (typeof v !== 'object' || v === null) return null;
118|   const o = v as Record<string, unknown>;
119|   if (typeof o.start !== 'string' || !isValidDateKey(o.start)) return null;
120|   if (typeof o.days !== 'number' || !Number.isInteger(o.days) || o.days < 1) return null;
121|   return { start: o.start, days: o.days };
122| }
123| 
124| /** i18n key of the message for a milestone (the first ones have their own words). */
125| export function milestoneMessageKey(days: number): string {
126|   return [3, 7, 14, 30].includes(days) ? `streak.milestone${days}` : 'streak.milestoneOther';
127| }
```

### FILE: src/lib/summary.ts (commit 9770723f)
```ts
 1| import type { DayTotals } from '../db/repo';
 2| import { displayWeight, weightUnit } from './units';
 3| import type { Goals, UnitSystem } from './types';
 4| 
 5| export type SummaryInput = {
 6|   name?: string;
 7|   /** Oldest first, one per day in the period (days without food may be missing). */
 8|   days: DayTotals[];
 9|   periodDays: number;
10|   from: string;
11|   to: string;
12|   goals: Goals;
13|   water: { date: string; ml: number }[];
14|   /** Weights inside the period, oldest first. */
15|   weights: { date: string; kg: number }[];
16|   units: UnitSystem;
17|   /** What the person chose to share (redesign of 2 October 2026, COA02); everything when missing. */
18|   include?: Partial<SummaryInclude>;
19| };
20| 
21| /** The parts of the summary the person can leave out before sending it. */
22| export type SummaryInclude = {
23|   name: boolean;
24|   dates: boolean;
25|   nutrition: boolean;
26|   daysLogged: boolean;
27|   water: boolean;
28|   weight: boolean;
29| };
30| export const SUMMARY_PARTS: (keyof SummaryInclude)[] = ['name', 'dates', 'nutrition', 'daysLogged', 'water', 'weight'];
31| 
32| export type SummaryLabels = {
33|   /** `from` and `to` are missing when the dates are left out. */
34|   title: (name: string | undefined, from: string | undefined, to: string | undefined) => string;
35|   avgCalories: string;
36|   goal: string;
37|   protein: string;
38|   carbs: string;
39|   fat: string;
40|   daysLogged: string;
41|   water: string;
42|   weight: string;
43|   noWeight: string;
44|   footer: string;
45|   formatDate: (key: string) => string;
46|   formatNumber: (n: number, decimals?: number) => string;
47| };
48| 
49| /** WhatsApp-ready text summary for the coach. */
50| export function buildSummary(input: SummaryInput, l: SummaryLabels): string {
51|   const logged = input.days.filter((d) => d.kcal > 0);
52|   const n = logged.length || 1;
53|   const avg = (k: 'kcal' | 'protein' | 'carbs' | 'fat') => logged.reduce((s, d) => s + d[k], 0) / n;
54|   const waterDays = input.water.filter((w) => w.ml > 0);
55|   const avgWater = waterDays.length ? waterDays.reduce((s, w) => s + w.ml, 0) / waterDays.length : 0;
56|   const unit = weightUnit(input.units);
57|   const f = l.formatNumber;
58| 
59|   const inc: SummaryInclude = { name: true, dates: true, nutrition: true, daysLogged: true, water: true, weight: true, ...input.include };
60| 
61|   const lines = [
62|     l.title(inc.name ? input.name : undefined, inc.dates ? l.formatDate(input.from) : undefined, inc.dates ? l.formatDate(input.to) : undefined),
63|     '',
64|   ];
65|   if (inc.nutrition) {
66|     lines.push(
67|       `🔥 ${l.avgCalories}: ${f(avg('kcal'))} kcal (${l.goal} ${f(input.goals.kcal)})`,
68|       `🥩 ${l.protein}: ${f(avg('protein'))} g · 🍚 ${l.carbs}: ${f(avg('carbs'))} g · 🥑 ${l.fat}: ${f(avg('fat'))} g`,
69|     );
70|   }
71|   if (inc.daysLogged) lines.push(`📅 ${l.daysLogged}: ${logged.length}/${input.periodDays}`);
72|   if (inc.water) lines.push(`💧 ${l.water}: ${f(avgWater / 1000, 1)} L`);
73| 
74|   if (!inc.weight) {
75|     // Left out: not even «sin registro».
76|   } else if (input.weights.length > 0) {
77|     const first = input.weights[0];
78|     const last = input.weights[input.weights.length - 1];
79|     const lastW = displayWeight(last.kg, input.units);
80|     let line = `⚖️ ${l.weight}: ${f(lastW, 1)} ${unit}`;
81|     if (input.weights.length > 1) {
82|       const diff = lastW - displayWeight(first.kg, input.units);
83|       const sign = diff > 0 ? '+' : diff < 0 ? '−' : '±';
84|       line += ` (${sign}${f(Math.abs(diff), 1)} ${unit})`;
85|     }
86|     lines.push(line);
87|   } else {
88|     lines.push(`⚖️ ${l.weight}: ${l.noWeight}`);
89|   }
90| 
91|   lines.push('', l.footer);
92|   return lines.join('\n');
93| }
94| 
95| export function whatsappUrl(number: string, text: string): string {
96|   return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
97| }
```

### FILE: src/lib/trend.ts (commit 9770723f)
```ts
 1| import { addDays, daysBetween } from './dates';
 2| 
 3| /**
 4|  * Improvement 1: the weight trend. Day-to-day weight jumps with water, salt, food in the gut… The
 5|  * trend is an exponentially smoothed weight that follows the real direction and hides that noise
 6|  * (it can't tell water from fat: it only smooths). Each weigh-in moves the trend 10 % of the way
 7|  * towards it per day elapsed, so a gap of several days counts for more (like the Hacker's Diet
 8|  * moving average, adapted to irregular weigh-ins).
 9|  */
10| export const TREND_ALPHA = 0.1;
11| /** The weekly rate looks at the trend over this many days… */
12| export const RATE_WINDOW_DAYS = 14;
13| /** …and needs at least this many weigh-ins in that window, spread over at least a week. */
14| export const RATE_MIN_WEIGH_INS = 3;
15| export const RATE_MIN_SPAN_DAYS = 7;
16| /** Below this many kg per week (up or down), the weight counts as stable. */
17| export const STABLE_KG_PER_WEEK = 0.1;
18| 
19| export type TrendPoint = { date: string; kg: number; trend: number };
20| 
21| /**
22|  * Weigh-ins needed before the app shows a trend at all (redesign PES02): with fewer, it shows the
23|  * weigh-ins and says «Aún sin tendencia», never a line or a direction made from one or two points.
24|  */
25| export const MIN_TREND_WEIGH_INS = 3;
26| export const trendShown = (points: readonly unknown[]): boolean => points.length >= MIN_TREND_WEIGH_INS;
27| export type TrendDirection = 'down' | 'up' | 'stable';
28| 
29| /** The trend at each weigh-in, oldest first (`rows` in any order; one per day). */
30| export function weightTrend(rows: readonly { date: string; kg: number }[], alpha = TREND_ALPHA): TrendPoint[] {
31|   const sorted = [...rows].filter((r) => Number.isFinite(r.kg) && r.kg > 0).sort((a, b) => (a.date < b.date ? -1 : 1));
32|   const out: TrendPoint[] = [];
33|   let trend = 0;
34|   let last = '';
35|   for (const r of sorted) {
36|     if (out.length === 0) trend = r.kg;
37|     else {
38|       const days = Math.max(1, daysBetween(last, r.date));
39|       const weight = 1 - (1 - alpha) ** days;
40|       trend += weight * (r.kg - trend);
41|     }
42|     last = r.date;
43|     out.push({ date: r.date, kg: r.kg, trend: Math.round(trend * 100) / 100 });
44|   }
45|   return out;
46| }
47| 
48| /**
49|  * Kilos per week the trend moved over the last RATE_WINDOW_DAYS up to `today` (negative: losing).
50|  * Null when there aren't enough weigh-ins in the window to say.
51|  */
52| export function weeklyRate(points: readonly TrendPoint[], today: string): number | null {
53|   const from = addDays(today, -RATE_WINDOW_DAYS);
54|   const inWindow = points.filter((p) => p.date >= from && p.date <= today);
55|   if (inWindow.length < RATE_MIN_WEIGH_INS) return null;
56|   const first = inWindow[0];
57|   const last = inWindow[inWindow.length - 1];
58|   const span = daysBetween(first.date, last.date);
59|   if (span < RATE_MIN_SPAN_DAYS) return null;
60|   return Math.round(((last.trend - first.trend) / span) * 7 * 100) / 100;
61| }
62| 
63| export function trendDirection(ratePerWeek: number): TrendDirection {
64|   if (ratePerWeek <= -STABLE_KG_PER_WEEK) return 'down';
65|   if (ratePerWeek >= STABLE_KG_PER_WEEK) return 'up';
66|   return 'stable';
67| }
```

### FILE: src/lib/tuDia.ts (commit 09bdb473)
```ts
 1| /**
 2|  * Logic of Hoy «Tu día, de un vistazo» (ChatGPT's module `assets/ui/editorial-premium-v1/hoy-dia/`, approved by Marcos,
 3|  * sala entry 948d89c). Pure helpers so the states and layout rules can be tested without rendering. The calculations are the
 4|  * ones `DaySummaryCard` already had (remaining = goal - eaten, percent = value / goal, «Sin números» ring = meals / 4).
 5|  */
 6| import { HOY_STACK_FONT_SCALE, HOY_STACK_WIDTH } from './hoyLayout';
 7| 
 8| /** data: calories and macros · empty: nothing logged (not a zero record) · words: «Sin números» · wordsEmpty: «Sin números», nothing logged. */
 9| export type TuDiaState = 'data' | 'empty' | 'words' | 'wordsEmpty';
10| 
11| export function tuDiaState(opts: { empty: boolean; hideNumbers: boolean }): TuDiaState {
12|   if (opts.hideNumbers) return opts.empty ? 'wordsEmpty' : 'words';
13|   return opts.empty ? 'empty' : 'data';
14| }
15| 
16| /** Meals that fill the «Sin números» ring. */
17| export const MEALS_FOR_FULL_RING = 4;
18| 
19| const finite = (n: number) => (Number.isFinite(n) ? n : 0);
20| const clamp01 = (n: number) => Math.min(1, Math.max(0, finite(n)));
21| 
22| /** Share of the ring that is drawn, 0 to 1: calories / goal (capped at 100 %), meals / 4 in «Sin números», nothing when empty. */
23| export function ringProgress(state: TuDiaState, input: { kcal: number; goalKcal: number; mealsLogged: number }): number {
24|   switch (state) {
25|     case 'data':
26|       return input.goalKcal > 0 ? clamp01(input.kcal / input.goalKcal) : 0;
27|     case 'words':
28|       return clamp01(input.mealsLogged / MEALS_FOR_FULL_RING);
29|     default:
30|       return 0;
31|   }
32| }
33| 
34| /** What is left of the goal, or how far above it (neutral words, never red). Zero left counts as «left». */
35| export function remainingOf(goalKcal: number, kcal: number): { kind: 'left' | 'above'; amount: number } {
36|   // From the numbers as shown (point 85): «357 registradas · te quedan 1,053 · meta 1,410» always adds up.
37|   const remaining = Math.round(finite(goalKcal)) - Math.round(finite(kcal));
38|   return remaining >= 0 ? { kind: 'left', amount: remaining } : { kind: 'above', amount: -remaining };
39| }
40| 
41| /** Percent of a goal reached (not capped: the text says when it is over). */
42| export function percentOf(value: number, goal: number): number {
43|   return goal > 0 ? Math.round((finite(value) / goal) * 100) : 0;
44| }
45| 
46| /** Share of a macro bar or ring to draw, 0 to 1. */
47| export function shareOf(value: number, goal: number): number {
48|   return goal > 0 ? clamp01(value / goal) : 0;
49| }
50| 
51| export type TuDiaLayout = {
52|   /** 320 wide phones: ring on its own row, goal and what is left side by side under it. */
53|   compact: boolean;
54|   /** Enlarged text: ring, goal and what is left one under the other. */
55|   large: boolean;
56|   /** Ring under the title and the copy under the ring (either of the two above). */
57|   stacked: boolean;
58| };
59| 
60| /**
61|  * Layout rule. The design's CSS only has a `compact` and a `large` switch (URL parameters), so the thresholds are those of the
62|  * rest of Hoy (`hoyLayout.ts`): narrower than 375 dp is compact, a text scale above 1.15 is large.
63|  */
64| export function tuDiaLayout(width: number, textScale: number): TuDiaLayout {
65|   const w = Number.isFinite(width) ? width : Infinity;
66|   const s = Number.isFinite(textScale) ? textScale : 1;
67|   const compact = w < HOY_STACK_WIDTH;
68|   const large = s > HOY_STACK_FONT_SCALE;
69|   return { compact, large, stacked: compact || large };
70| }
71| 
72| /** Size of the ring: 148 at normal text, growing with the text up to 1.3 so the number and its words still fit inside. */
73| export const TUDIA_RING = 148;
74| export function ringSizeFor(textScale: number): number {
75|   const s = Number.isFinite(textScale) ? textScale : 1;
76|   return Math.round(TUDIA_RING * Math.min(Math.max(s, 1), 1.3));
77| }
```

### FILE: src/lib/types.ts (commit d06c0468)
```ts
  1| import type { FoodQuality } from './foodQuality';
  2| 
  3| export type Locale = 'es' | 'en';
  4| 
  5| export type LocalizedText = { es: string; en: string };
  6| 
  7| /** Nutrients. For per-100 g values, liquids use 100 ml ≈ 100 g. */
  8| export type Nutrients = {
  9|   kcal: number;
 10|   protein: number;
 11|   carbs: number;
 12|   fat: number;
 13|   fiber?: number;
 14|   sugar?: number;
 15|   /** Milligrams. */
 16|   sodium?: number;
 17| };
 18| 
 19| export type MacroTotals = Pick<Nutrients, 'kcal' | 'protein' | 'carbs' | 'fat'>;
 20| 
 21| export type FoodCategory =
 22|   | 'dominican'
 23|   | 'latin'
 24|   | 'fruit'
 25|   | 'vegetable'
 26|   | 'protein'
 27|   | 'dairy'
 28|   | 'grain'
 29|   | 'drink'
 30|   | 'snack'
 31|   | 'fat'
 32|   | 'sweet'
 33|   | 'other';
 34| 
 35| /** Entry of the built-in food list (src/data/foods-latam.ts). */
 36| export type LocalFood = {
 37|   /** Stable id, e.g. 'do-mangu'. Never change once published. */
 38|   id: string;
 39|   name: LocalizedText;
 40|   /** Extra search terms (either language, lowercase, accents optional). */
 41|   aliases?: string[];
 42|   category: FoodCategory;
 43|   per100g: Nutrients;
 44|   /** First serving is the default one. */
 45|   servings: { label: LocalizedText; grams: number }[];
 46|   /**
 47|    * Where the values per 100 g come from, when they match an official record:
 48|    * 'usda:<FDC id>' (USDA FoodData Central) or 'cofid:<code>' (UK CoFID 2021). No source means
 49|    * a typical home recipe, pending professional review.
 50|    */
 51|   source?: string;
 52| };
 53| 
 54| /** 'brand': a branded product from USDA Branded Foods (manufacturer's label), found by barcode. */
 55| export type FoodSource = 'local' | 'generic' | 'brand' | 'off' | 'custom' | 'recipe' | 'ai' | 'quick';
 56| 
 57| export type Serving = { label: string; grams: number };
 58| 
 59| /** A food ready to be logged, whatever its origin. */
 60| export type FoodItem = {
 61|   /** `${source}:${id}`, e.g. 'local:do-mangu', 'off:7501055363057', 'custom:12'. */
 62|   key: string;
 63|   source: FoodSource;
 64|   name: string;
 65|   brand?: string;
 66|   barcode?: string;
 67|   imageUrl?: string;
 68|   per100g: Nutrients;
 69|   servings: Serving[];
 70|   /** Macros the source didn't provide (shown as 0 g, with a warning). */
 71|   missing?: MacroKey[];
 72|   /** Official record the values come from (see LocalFood.source and dataSourceLabel). */
 73|   reference?: string;
 74|   /** Food group and nutrients for the traffic light and the Plato Come Feliz (src/lib/foodQuality.ts). */
 75|   quality?: FoodQuality;
 76|   /** Rebuilt from a past diary entry (entryToItem): only a fallback, never cached over the real food. */
 77|   fromEntry?: boolean;
 78| };
 79| 
 80| export type MacroKey = 'protein' | 'carbs' | 'fat';
 81| 
 82| export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';
 83| 
 84| export const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];
 85| 
 86| export type LogEntry = {
 87|   id: number;
 88|   /** Local date, 'YYYY-MM-DD'. */
 89|   date: string;
 90|   meal: MealType;
 91|   foodKey: string;
 92|   name: string;
 93|   brand?: string | null;
 94|   /** Total grams eaten (serving grams × quantity). */
 95|   grams: number;
 96|   servingLabel: string;
 97|   quantity: number;
 98|   kcal: number;
 99|   protein: number;
100|   carbs: number;
101|   fat: number;
102|   /**
103|    * Fiber and sugars (g) and sodium (mg) of what was eaten, when the food has them (schema
104|    * version 6, improvement 31). Null or absent: the food has no value for it (older entries, AI
105|    * estimates, custom foods).
106|    */
107|   fiber?: number | null;
108|   sugar?: number | null;
109|   sodium?: number | null;
110|   createdAt: number;
111| };
112| 
113| export type Tier = 'free' | 'basic' | 'plus' | 'coach';
114| 
115| export type Sex = 'male' | 'female';
116| 
117| export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
118| 
119| export type GoalType = 'lose' | 'maintain' | 'gain';
120| 
121| export type UnitSystem = 'imperial' | 'metric';
122| 
123| /**
124|  * How the calories are split into macros. 'high_protein' (the default, the coach's decision): protein
125|  * at 45–55 % of calories and carbohydrates at 20–26 %; 'balanced': protein by body weight, fat at 27 %
126|  * and carbohydrates the rest.
127|  */
128| export type MacroStyle = 'high_protein' | 'balanced';
129| 
130| /**
131|  * Which tools the app shows (phase 6): 'simple' is the everyday app; 'advanced' adds tools for people
132|  * who want more detail (measurements, progress photos, comparing periods…). The plan decides what is
133|  * paid; the mode only decides what is shown.
134|  */
135| export type AppMode = 'simple' | 'advanced';
136| 
137| /** Body measurements (improvement 5, Avanzado), stored in cm. */
138| export const MEASUREMENT_KINDS = ['waist', 'hip', 'chest', 'arm', 'thigh', 'neck'] as const;
139| export type MeasurementKind = (typeof MEASUREMENT_KINDS)[number];
140| 
141| /** Size of the app's text, on top of the phone's own text size (improvement 29). */
142| export type TextSize = 'small' | 'normal' | 'large' | 'xlarge';
143| 
144| export type Profile = {
145|   name?: string;
146|   sex: Sex;
147|   birthYear: number;
148|   heightCm: number;
149|   weightKg: number;
150|   activity: ActivityLevel;
151|   goal: GoalType;
152|   /** Target change per week in kg (positive number), used for lose/gain. */
153|   weeklyRateKg: number;
154|   units: UnitSystem;
155|   /** Missing in profiles saved before it existed: 'high_protein'. */
156|   macroStyle?: MacroStyle;
157|   /**
158|    * The person's own body-fat percentage, when known. Protein is calculated on lean body mass (weight without fat); without
159|    * this figure the app estimates body fat from BMI, age and sex (`estimatedBodyFatPct`).
160|    */
161|   bodyFatPct?: number;
162| };
163| 
164| export type Goals = {
165|   kcal: number;
166|   protein: number;
167|   carbs: number;
168|   fat: number;
169|   waterMl: number;
170|   /** True when the user edited the numbers by hand. */
171|   custom: boolean;
172| };
```

### FILE: src/lib/undoRetention.ts (commit 44c61d3a)
```ts
 1| import { kvDelete, kvGet } from '../db/repo';
 2| import { deleteAutoBackup } from './files';
 3| 
 4| /*
 5|  * The copy of the data kept right before a restore («Deshacer la restauración», Documents/respaldos/antes-de-restaurar.json)
 6|  * holds the person's whole diary. It was kept forever (security audit of 7 December 2026); now it goes by itself after
 7|  * 30 days, or at once when the person says they no longer need to undo (Ajustes › Tus datos). The kv `lastAutoBackup`
 8|  * holds the ISO time the copy was made and is also what shows «Deshacer la restauración».
 9|  */
10| 
11| export const UNDO_COPY_KV = 'lastAutoBackup';
12| export const UNDO_COPY_RETENTION_DAYS = 30;
13| export const UNDO_COPY_RETENTION_MS = UNDO_COPY_RETENTION_DAYS * 24 * 60 * 60 * 1000;
14| 
15| /** A marker that is not a readable date counts as expired: nothing could ever say how old the copy is. A future date too. */
16| export function undoCopyExpired(marker: unknown, now: number): boolean {
17|   if (typeof marker !== 'string') return true;
18|   const madeAt = Date.parse(marker);
19|   if (!Number.isFinite(madeAt) || madeAt > now) return true;
20|   return now - madeAt >= UNDO_COPY_RETENTION_MS;
21| }
22| 
23| export type UndoRetentionDeps = {
24|   readMarker: () => Promise<unknown>;
25|   clearMarker: () => Promise<void>;
26|   deleteCopy: () => void | Promise<void>;
27| };
28| 
29| const realDeps = (): UndoRetentionDeps => ({
30|   readMarker: () => kvGet<unknown>(UNDO_COPY_KV),
31|   clearMarker: () => kvDelete(UNDO_COPY_KV),
32|   deleteCopy: deleteAutoBackup,
33| });
34| 
35| /**
36|  * Deletes the undo copy and its marker. The file goes first: if it cannot be deleted the marker stays, so the copy is
37|  * still offered and the next start tries again. Throws in that case.
38|  */
39| export async function discardUndoCopy(deps: UndoRetentionDeps = realDeps()): Promise<void> {
40|   await deps.deleteCopy();
41|   await deps.clearMarker();
42| }
43| 
44| /**
45|  * At app start: deletes the undo copy once it is 30 days old (or its marker is missing or unreadable, so it can no
46|  * longer be offered). Returns what happened. Never throws.
47|  */
48| export async function expireUndoCopy(now = Date.now(), deps: UndoRetentionDeps = realDeps()): Promise<'kept' | 'deleted' | 'failed'> {
49|   try {
50|     if (!undoCopyExpired(await deps.readMarker(), now)) return 'kept';
51|     await discardUndoCopy(deps);
52|     return 'deleted';
53|   } catch (error) {
54|     console.warn('Undo copy could not be cleaned up', error);
55|     return 'failed';
56|   }
57| }
```

### FILE: src/lib/validate.ts (commit a3d8680c)
```ts
  1| import { z } from 'zod';
  2| 
  3| import type { ReminderSettings, ReminderTime } from '../store/app';
  4| import type { QuietHours } from './reminderPlan';
  5| import { isValidDateKey } from './dates';
  6| import { FASTING_HOURS } from './fasting';
  7| import { safeProductImageUrl } from './foodPlausibility';
  8| import { calculateGoals, isOwnBodyFatPct } from './nutrition';
  9| import { MEASUREMENT_KINDS } from './types';
 10| import type {
 11|   ActivityLevel,
 12|   AppMode,
 13|   FoodItem,
 14|   FoodSource,
 15|   Goals,
 16|   GoalType,
 17|   MacroStyle,
 18|   Nutrients,
 19|   Profile,
 20|   Serving,
 21|   TextSize,
 22|   Tier,
 23|   UnitSystem,
 24| } from './types';
 25| 
 26| /*
 27|  * Runtime checks for data read from storage or from backup files. TypeScript types don't protect
 28|  * against old versions, hand-edited files or corruption, so every value is checked before use.
 29|  */
 30| 
 31| const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
 32| const num = (v: unknown, min: number, max: number): v is number =>
 33|   typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;
 34| const oneOf = <T extends string>(v: unknown, values: readonly T[]): v is T =>
 35|   typeof v === 'string' && values.includes(v as T);
 36| 
 37| const ACTIVITIES: readonly ActivityLevel[] = ['sedentary', 'light', 'moderate', 'active', 'very_active'];
 38| const GOALS: readonly GoalType[] = ['lose', 'maintain', 'gain'];
 39| const UNITS: readonly UnitSystem[] = ['imperial', 'metric'];
 40| const MACRO_STYLES: readonly MacroStyle[] = ['high_protein', 'balanced'];
 41| const TIERS: readonly Tier[] = ['free', 'basic', 'plus', 'coach'];
 42| 
 43| export const MIN_AGE = 18;
 44| /** Oldest age a stored profile may have (the form asks for 100 at most). */
 45| const MAX_STORED_AGE = 120;
 46| 
 47| export function sanitizeProfile(v: unknown, now: Date = new Date()): Profile | null {
 48|   if (!isObj(v)) return null;
 49|   const year = now.getFullYear();
 50|   if (!oneOf(v.sex, ['male', 'female'] as const)) return null;
 51|   // The form accepts up to 100 years; stored profiles get some slack so they stay valid as years pass.
 52|   if (!num(v.birthYear, year - MAX_STORED_AGE, year - MIN_AGE) || !Number.isInteger(v.birthYear)) return null;
 53|   if (!num(v.heightCm, 100, 250) || !num(v.weightKg, 30, 300)) return null;
 54|   if (!oneOf(v.activity, ACTIVITIES) || !oneOf(v.goal, GOALS) || !oneOf(v.units, UNITS)) return null;
 55|   if (!num(v.weeklyRateKg, 0, 1.5)) return null;
 56|   const name = typeof v.name === 'string' ? v.name.trim().slice(0, 40) : '';
 57|   return {
 58|     ...(name ? { name } : {}),
 59|     sex: v.sex,
 60|     birthYear: v.birthYear,
 61|     heightCm: v.heightCm,
 62|     weightKg: v.weightKg,
 63|     activity: v.activity,
 64|     goal: v.goal,
 65|     weeklyRateKg: v.weeklyRateKg,
 66|     units: v.units,
 67|     ...(oneOf(v.macroStyle, MACRO_STYLES) ? { macroStyle: v.macroStyle } : {}),
 68|     // Optional: profiles and backups made before it existed simply have no figure (protein then uses the estimate).
 69|     ...(isOwnBodyFatPct(v.bodyFatPct) ? { bodyFatPct: v.bodyFatPct } : {}),
 70|   };
 71| }
 72| 
 73| const FOOD_SOURCES: readonly FoodSource[] = ['local', 'generic', 'brand', 'off', 'custom', 'recipe', 'ai', 'quick'];
 74| 
 75| /**
 76|  * A food read back from the food cache (downloaded products, AI results), or null when it isn't a
 77|  * usable food for `key`: the food screen, the scanner and favorites rely on its nutrients and servings.
 78|  */
 79| export function sanitizeFoodItem(v: unknown, key: string): FoodItem | null {
 80|   if (!isObj(v) || v.key !== key || typeof v.name !== 'string' || !v.name.trim() || !oneOf(v.source, FOOD_SOURCES)) return null;
 81|   const n = v.per100g;
 82|   if (!isObj(n) || !num(n.kcal, 0, 1000) || !num(n.protein, 0, 100) || !num(n.carbs, 0, 100) || !num(n.fat, 0, 100)) return null;
 83|   const per100g: Nutrients = { kcal: n.kcal, protein: n.protein, carbs: n.carbs, fat: n.fat };
 84|   if (num(n.fiber, 0, 100)) per100g.fiber = n.fiber;
 85|   if (num(n.sugar, 0, 100)) per100g.sugar = n.sugar;
 86|   if (num(n.sodium, 0, 100_000)) per100g.sodium = n.sodium;
 87|   const servings = (Array.isArray(v.servings) ? v.servings : []).filter(
 88|     (s): s is Serving => isObj(s) && typeof s.label === 'string' && num(s.grams, 0.01, 100_000),
 89|   );
 90|   if (servings.length === 0) return null;
 91|   // A cached product photo is only kept if it is https from Open Food Facts (point 69: no requests to other hosts).
 92|   const item: FoodItem = { ...(v as FoodItem), per100g, servings };
 93|   const imageUrl = safeProductImageUrl(v.imageUrl);
 94|   if (imageUrl) item.imageUrl = imageUrl;
 95|   else delete item.imageUrl;
 96|   return item;
 97| }
 98| 
 99| /**
100|  * Limits of a daily goal. The same ones apply to calculated goals, hand-edited goals and backups,
101|  * so every goal the app accepts can be saved, exported and restored.
102|  */
103| export const GOAL_LIMITS = {
104|   kcal: { min: 800, max: 8000 },
105|   protein: { min: 0, max: 500 },
106|   carbs: { min: 0, max: 1000 },
107|   fat: { min: 0, max: 400 },
108|   waterMl: { min: 500, max: 8000 },
109| } as const;
110| 
111| export type GoalField = keyof typeof GOAL_LIMITS;
112| 
113| /** First goal value outside GOAL_LIMITS, or null when all are valid. */
114| export function goalOutOfRange(g: Record<GoalField, unknown>): GoalField | null {
115|   for (const field of Object.keys(GOAL_LIMITS) as GoalField[]) {
116|     if (!num(g[field], GOAL_LIMITS[field].min, GOAL_LIMITS[field].max)) return field;
117|   }
118|   return null;
119| }
120| 
121| /**
122|  * Goals to save with a changed profile: hand-edited goals stay; otherwise they are recalculated,
123|  * unless the new ones fall outside GOAL_LIMITS (e.g. a weight logged far above the profile's), in
124|  * which case the previous goals stay so every backup can still be restored.
125|  */
126| export function goalsForProfile(profile: Profile, current: Goals | null, now?: Date): Goals {
127|   if (current?.custom) return current;
128|   const calculated = calculateGoals(profile, now);
129|   return goalOutOfRange(calculated) && current ? current : calculated;
130| }
131| 
132| /**
133|  * A profile is only accepted if the goals calculated from it fit GOAL_LIMITS. Otherwise the form
134|  * explains why instead of saving goals that could not be restored later (extreme heights, weights
135|  * or ages). Returns the first field out of range, or null.
136|  */
137| export function calculatedGoalsProblem(profile: Profile, now?: Date): GoalField | null {
138|   return goalOutOfRange(calculateGoals(profile, now));
139| }
140| 
141| export function sanitizeGoals(v: unknown): Goals | null {
142|   if (!isObj(v)) return null;
143|   if (goalOutOfRange(v as Record<GoalField, unknown>)) return null;
144|   const g = v as Record<GoalField, number>;
145|   return {
146|     kcal: g.kcal,
147|     protein: g.protein,
148|     carbs: g.carbs,
149|     fat: g.fat,
150|     waterMl: g.waterMl,
151|     custom: v.custom === true,
152|   };
153| }
154| 
155| function sanitizeTime(v: unknown, fallback: ReminderTime): ReminderTime {
156|   if (!isObj(v)) return fallback;
157|   const hour = num(v.hour, 0, 23) && Number.isInteger(v.hour) ? v.hour : fallback.hour;
158|   const minute = num(v.minute, 0, 59) && Number.isInteger(v.minute) ? v.minute : fallback.minute;
159|   return { enabled: v.enabled === true, hour, minute };
160| }
161| 
162| export function sanitizeReminders(v: unknown, defaults: ReminderSettings): ReminderSettings {
163|   const o = isObj(v) ? v : {};
164|   return {
165|     breakfast: sanitizeTime(o.breakfast, defaults.breakfast),
166|     lunch: sanitizeTime(o.lunch, defaults.lunch),
167|     dinner: sanitizeTime(o.dinner, defaults.dinner),
168|     water: { enabled: isObj(o.water) && o.water.enabled === true, everyHours: isObj(o.water) && o.water.everyHours === 3 ? 3 : 2 },
169|     quiet: sanitizeQuiet(o.quiet, defaults.quiet),
170|     days: sanitizeDays(o.days, defaults.days),
171|     // Saved before the switch existed: on, as for everyone (only an explicit «off» turns it off).
172|     retoTips: o.retoTips !== false,
173|   };
174| }
175| 
176| /** Rest time: whole minutes after midnight, on the quarter hour; the default when anything is off. */
177| function sanitizeQuiet(v: unknown, fallback: QuietHours): QuietHours {
178|   if (!isObj(v)) return fallback;
179|   const ok = (m: unknown): m is number => num(m, 0, 24 * 60 - 1) && Number.isInteger(m) && m % 15 === 0;
180|   return { enabled: v.enabled === true, start: ok(v.start) ? v.start : fallback.start, end: ok(v.end) ? v.end : fallback.end };
181| }
182| 
183| /** Days of the week (0–6), each once and in order; never empty (no days would mean no reminders at all). */
184| function sanitizeDays(v: unknown, fallback: number[]): number[] {
185|   if (!Array.isArray(v)) return fallback;
186|   const days = [...new Set(v.filter((d): d is number => Number.isInteger(d) && d >= 0 && d <= 6))].sort((a, b) => a - b);
187|   return days.length > 0 ? days : fallback;
188| }
189| 
190| export const sanitizeTier = (v: unknown): Tier => (oneOf(v, TIERS) ? v : 'free');
191| 
192| /** A household portion the user defines for a food: its name and its weight. */
193| export const CUSTOM_PORTION_LIMITS = { label: 40, grams: { min: 1, max: 2000 } } as const;
194| 
195| /** A body measurement the app accepts, in cm (improvement 5). */
196| export const MEASUREMENT_LIMITS_CM = { min: 10, max: 300 } as const;
197| 
198| export const sanitizeMode = (v: unknown): AppMode => (v === 'advanced' ? 'advanced' : 'simple');
199| 
200| export const sanitizeTextSize = (v: unknown): TextSize =>
201|   v === 'small' || v === 'large' || v === 'xlarge' ? v : 'normal';
202| 
203| export const sanitizeLanguage = (v: unknown): 'system' | 'es' | 'en' =>
204|   oneOf(v, ['system', 'es', 'en'] as const) ? v : 'system';
205| 
206| export function sanitizeDateTime(v: unknown): string | null {
207|   return typeof v === 'string' && Number.isFinite(Date.parse(v)) ? v : null;
208| }
209| 
210| /* ---------- recipes ---------- */
211| 
212| /**
213|  * The same limits everywhere a recipe is used (editor, drafts, backups, diary): any number of
214|  * servings above 0 (0.5 or 2.5 are fine), and an optional final cooked weight.
215|  */
216| export const RECIPE_LIMITS = {
217|   servings: { min: 0.1, max: 100 },
218|   cookedGrams: { min: 1, max: 50_000 },
219| } as const;
220| 
221| export const isValidServings = (v: unknown): v is number =>
222|   num(v, RECIPE_LIMITS.servings.min, RECIPE_LIMITS.servings.max);
223| 
224| export const isValidCookedGrams = (v: unknown): v is number =>
225|   num(v, RECIPE_LIMITS.cookedGrams.min, RECIPE_LIMITS.cookedGrams.max);
226| 
227| /* ---------- unsaved recipe drafts ---------- */
228| 
229| /** kv keys of unsaved recipe drafts ("recipeDraft:new", "recipeDraft:<id>"). Never exported in backups. */
230| export const RECIPE_DRAFT_KV_PREFIX = 'recipeDraft:';
231| 
232| export type SavedRecipeDraft = {
233|   id: number | null;
234|   name: string;
235|   servings: number;
236|   servingsText: string;
237|   /** What the user typed in "final cooked weight" ('' = not weighed). */
238|   cookedGramsText: string;
239|   items: { foodKey: string; name: string; grams: number; kcal: number; protein: number; carbs: number; fat: number }[];
240|   updatedAt: number;
241| };
242| 
243| const shortText = (v: unknown, max: number): v is string => typeof v === 'string' && v.length <= max;
244| 
245| /** A kept recipe draft, or null if it is missing or damaged (then it is simply not offered). */
246| export function sanitizeRecipeDraft(v: unknown): SavedRecipeDraft | null {
247|   if (!isObj(v) || !Array.isArray(v.items) || v.items.length > 500) return null;
248|   const id = v.id === null || v.id === undefined ? null : v.id;
249|   if (id !== null && !(typeof id === 'number' && Number.isInteger(id) && id > 0)) return null;
250|   if (!shortText(v.name, 200) || !shortText(v.servingsText, 20) || !num(v.servings, 0.01, 1000)) return null;
251|   if (!num(v.updatedAt, 0, Number.MAX_SAFE_INTEGER)) return null;
252|   const items: SavedRecipeDraft['items'] = [];
253|   for (const i of v.items) {
254|     if (!isObj(i) || !shortText(i.foodKey, 200) || !shortText(i.name, 200) || !num(i.grams, 0.01, 100_000)) return null;
255|     if (![i.kcal, i.protein, i.carbs, i.fat].every((n) => num(n, 0, 1_000_000))) return null;
256|     items.push({
257|       foodKey: i.foodKey,
258|       name: i.name,
259|       grams: i.grams,
260|       kcal: i.kcal as number,
261|       protein: i.protein as number,
262|       carbs: i.carbs as number,
263|       fat: i.fat as number,
264|     });
265|   }
266|   const cookedGramsText = shortText(v.cookedGramsText, 20) ? v.cookedGramsText : '';
267|   return { id, name: v.name, servings: v.servings, servingsText: v.servingsText, cookedGramsText, items, updatedAt: v.updatedAt };
268| }
269| 
270| /* ---------- backup rows (backup file format version 1) ---------- */
271| 
272| /*
273|  * Every table and row of a backup is checked with Zod before anything is deleted. Unknown columns
274|  * are dropped; missing tables, bad rows, duplicate keys, orphans or invalid settings reject the
275|  * whole file, so a damaged backup never replaces good data.
276|  */
277| 
278| const MAX_NUMBER = 1e7;
279| 
280| /** Largest value (grams, kcal, macros, micros) a diary entry may hold: the backup accepts exactly up to here. */
281| export const MAX_ENTRY_VALUE = MAX_NUMBER;
282| 
283| /** True when every number is finite, not negative and within what a backup can restore. */
284| export function withinBackupLimit(values: readonly (number | null | undefined)[]): boolean {
285|   return values.every((v) => v == null || (Number.isFinite(v) && v >= 0 && v <= MAX_NUMBER));
286| }
287| 
288| /**
289|  * Most sets of one exercise in one day. set_no counts them from 1, so it is also the largest set number a
290|  * backup may hold; the set log refuses a set past this limit.
291|  */
292| export const MAX_SETS_PER_DAY = 1000;
293| 
294| /**
295|  * Exercise sets from before profiles (schema 11) that the person explicitly added to their profile in «Mis récords»
296|  * («Añadirlas a mi perfil»). Each batch says which profile took exactly which row ids, so «Deshacer» can put exactly
297|  * those rows back as unowned while they still belong to that profile. Kept in kv on this phone, next to the local row
298|  * ids it names: it is neither exported nor imported by a device backup, and a restore (which only adds the file's sets
299|  * as unowned rows) leaves it as it was (src/lib/backup.ts PROFILE_BACKUP_REQUIRED_KV_KEYS).
300|  * `previous` names, for each adopted row that had an owner before (another id of this phone), that exact previous
301|  * owner, so «Deshacer» gives each row back exactly what it had; a row not in it had no owner. Records written before
302|  * `previous` existed have none (all their rows were unowned) and stay valid.
303|  */
304| export const WORKOUT_SET_ADOPTIONS_KV = 'workoutSetAdoptions';
305| export type WorkoutSetAdoptionBatch = { owner: string; ids: number[]; at: number; previous?: Record<string, string> };
306| export type WorkoutSetAdoptions = { batches: WorkoutSetAdoptionBatch[] };
307| const APP_USER_ID = /^cf_[A-Za-z0-9_-]{43}$/;
308| /** The record keeps at most this many batches; adding one past it drops the oldest (src/db/repo.ts). */
309| export const MAX_ADOPTION_BATCHES = 100;
310| const MAX_ADOPTED_IDS = 1_000_000;
311| 
312| /** The adoption record, or null when it is malformed (then it is ignored, never half-trusted). */
313| export function sanitizeWorkoutSetAdoptions(v: unknown): WorkoutSetAdoptions | null {
314|   if (!isObj(v) || !Array.isArray(v.batches) || v.batches.length > MAX_ADOPTION_BATCHES) return null;
315|   const batches: WorkoutSetAdoptionBatch[] = [];
316|   for (const b of v.batches) {
317|     if (!isObj(b) || typeof b.owner !== 'string' || !APP_USER_ID.test(b.owner)) return null;
318|     if (!Array.isArray(b.ids) || b.ids.length === 0 || b.ids.length > MAX_ADOPTED_IDS) return null;
319|     if (!b.ids.every((id) => Number.isSafeInteger(id) && (id as number) > 0)) return null;
320|     if (!Number.isSafeInteger(b.at)) return null;
321|     const ids = [...(b.ids as number[])];
322|     if (b.previous === undefined) {
323|       batches.push({ owner: b.owner, ids, at: b.at as number });
324|       continue;
325|     }
326|     if (!isObj(b.previous)) return null;
327|     const known = new Set(ids.map(String));
328|     const previous: Record<string, string> = {};
329|     for (const [id, value] of Object.entries(b.previous)) {
330|       if (!known.has(id) || typeof value !== 'string' || value.length === 0 || value.length > 200) return null;
331|       previous[id] = value;
332|     }
333|     batches.push({ owner: b.owner, ids, at: b.at as number, previous });
334|   }
335|   return { batches };
336| }
337| 
338| /**
339|  * Limits of the custom-food form: well inside what backups accept (MAX_NUMBER, 1000-character brand and
340|  * barcode), so a food saved by hand can always be restored. A barcode typed in the calories field is
341|  * caught here instead of breaking every later backup.
342|  */
343| export const CUSTOM_FOOD_LIMITS = {
344|   servingGrams: 5000,
345|   /** Smallest serving: with it, kcal per 100 g stays below what a food can hold (see kcalPer100Max). */
346|   servingGramsMin: 0.1,
347|   kcal: 20000,
348|   kcalPer100Max: 1000,
349|   macroGrams: 5000,
350|   nameLength: 200,
351|   servingLabelLength: 60,
352|   brandLength: 100,
353|   barcodeLength: 32,
354| } as const;
355| 
356| export type CustomFoodField = 'servingGrams' | 'kcal' | 'protein' | 'carbs' | 'fat';
357| export type CustomFoodProblem = 'invalid' | 'kcalPer100' | 'macroOverServing' | 'macroSumOverServing';
358| 
359| /**
360|  * What is wrong with the numbers of a custom food, by field (empty when it is fine). Every value that passes
361|  * can be logged in any amount the diary accepts, exported and restored: the limits sit inside the backup's.
362|  */
363| export function customFoodProblems(v: Record<CustomFoodField, number>): Partial<Record<CustomFoodField, CustomFoodProblem>> {
364|   const L = CUSTOM_FOOD_LIMITS;
365|   const out: Partial<Record<CustomFoodField, CustomFoodProblem>> = {};
366|   const max: Record<CustomFoodField, number> = { servingGrams: L.servingGrams, kcal: L.kcal, protein: L.macroGrams, carbs: L.macroGrams, fat: L.macroGrams };
367|   for (const key of Object.keys(max) as CustomFoodField[]) {
368|     const n = v[key];
369|     if (!Number.isFinite(n) || n < 0 || n > max[key] || (key === 'servingGrams' && n < L.servingGramsMin)) out[key] = 'invalid';
370|   }
371|   if (!out.servingGrams) {
372|     const grams = v.servingGrams;
373|     if (!out.kcal && (v.kcal / grams) * 100 > L.kcalPer100Max) out.kcal = 'kcalPer100';
374|     // A serving cannot hold more grams of a nutrient than it weighs.
375|     for (const key of ['protein', 'carbs', 'fat'] as const) if (!out[key] && v[key] > grams) out[key] = 'macroOverServing';
376|     // Nor all three together (point 83, audit C6: 100 + 100 + 100 g in a 100 g serving). 1 % of slack for rounding.
377|     if (!out.protein && !out.carbs && !out.fat && v.protein + v.carbs + v.fat > grams * 1.01 + 0.05) {
378|       for (const key of ['protein', 'carbs', 'fat'] as const) if (v[key] > 0) out[key] = 'macroSumOverServing';
379|     }
380|   }
381|   return out;
382| }
383| 
384| /**
385|  * Calories that do not match the macros (4-4-9) by more than 25 % or 30 kcal (point 83, audit C6: 0 kcal with
386|  * 1700 kcal of macros). Not an error, since labels round and some foods have alcohol or polyols: the form warns and
387|  * asks for a confirmation. Returns the kcal the macros give, or null when they match.
388|  */
389| export function macroEnergyMismatch(v: { kcal: number; protein: number; carbs: number; fat: number }): number | null {
390|   if (![v.kcal, v.protein, v.carbs, v.fat].every(Number.isFinite)) return null;
391|   const expected = v.protein * 4 + v.carbs * 4 + v.fat * 9;
392|   return Math.abs(expected - v.kcal) > Math.max(0.25 * Math.max(v.kcal, expected), 30) ? Math.round(expected) : null;
393| }
394| 
395| /**
396|  * Warnings (never errors) for goals set by hand (point 83, audit C9): calories under the minimum the app uses
397|  * for calculated goals, and macros whose energy is more than 10 % (and 50 kcal) away from the calorie goal.
398|  */
399| export function handGoalsWarnings(
400|   g: { kcal: number; protein: number; carbs: number; fat: number },
401|   floor: number,
402|   /** What the app calculates for the profile: never warn about a goal at or above it (point 67, low expenditure). */
403|   calculatedKcal: number | null = null,
404| ): { belowFloor: boolean; macroKcal: number | null } {
405|   const macroKcal = g.protein * 4 + g.carbs * 4 + g.fat * 9;
406|   const off = Number.isFinite(macroKcal) && Number.isFinite(g.kcal) && g.kcal > 0 && Math.abs(macroKcal - g.kcal) > Math.max(0.1 * g.kcal, 50);
407|   const below = Number.isFinite(g.kcal) && g.kcal > 0 && g.kcal < floor && !(calculatedKcal !== null && g.kcal >= calculatedKcal);
408|   return { belowFloor: below, macroKcal: off ? Math.round(macroKcal) : null };
409| }
410| 
411| const zInt = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
412| const zNum = z.number().finite().min(0).max(MAX_NUMBER);
413| const zText = z.string().max(100_000);
414| const zShortTextOrNull = z
415|   .string()
416|   .max(1000)
417|   .nullish()
418|   .transform((v) => v ?? null);
419| const zDate = z.string().refine(isValidDateKey);
420| /** Fiber, sugars (g) or sodium (mg) of an entry: absent in backups before schema version 6. */
421| const zMicro = (max: number) =>
422|   z
423|     .number()
424|     .finite()
425|     .min(0)
426|     .max(max)
427|     .nullish()
428|     .transform((v) => v ?? null);
429| // The same bound as grams and kcal: any entry the app can save can be restored (audit, 3 October 2026).
430| const MICROS = { fiber: zMicro(MAX_NUMBER), sugar: zMicro(MAX_NUMBER), sodium: zMicro(MAX_NUMBER) };
431| 
432| /** Row schema of each table restored from a backup. Their keys are the columns written to SQLite. */
433| export const BACKUP_TABLE_SCHEMAS = {
434|   kv: z.object({ key: zText, value: zText }),
435|   entries: z.object({
436|     id: zInt,
437|     date: zDate,
438|     meal: z.enum(['breakfast', 'lunch', 'dinner', 'snack']),
439|     food_key: zText,
440|     name: zText,
441|     brand: zShortTextOrNull,
442|     grams: zNum,
443|     serving_label: zText,
444|     quantity: zNum.refine((v) => v > 0),
445|     kcal: zNum,
446|     protein: zNum,
447|     carbs: zNum,
448|     fat: zNum,
449|     ...MICROS,
450|     created_at: zInt,
451|   }),
452|   custom_foods: z.object({
453|     id: zInt,
454|     name: zText,
455|     brand: zShortTextOrNull,
456|     barcode: zShortTextOrNull,
457|     serving_label: zText,
458|     serving_grams: zNum.refine((v) => v > 0),
459|     kcal: zNum,
460|     protein: zNum,
461|     carbs: zNum,
462|     fat: zNum,
463|     created_at: zInt,
464|   }),
465|   recipes: z.object({
466|     id: zInt,
467|     name: zText,
468|     servings: zNum.refine(isValidServings),
469|     // Absent in backups from before the cooked weight existed (schema version 1).
470|     cooked_grams: z
471|       .number()
472|       .finite()
473|       .min(RECIPE_LIMITS.cookedGrams.min)
474|       .max(RECIPE_LIMITS.cookedGrams.max)
475|       .nullish()
476|       .transform((v) => v ?? null),
477|     created_at: zInt,
478|   }),
479|   recipe_items: z.object({
480|     id: zInt,
481|     recipe_id: zInt,
482|     food_key: zText,
483|     name: zText,
484|     grams: zNum,
485|     kcal: zNum,
486|     protein: zNum,
487|     carbs: zNum,
488|     fat: zNum,
489|   }),
490|   favorites: z.object({ food_key: zText, created_at: zInt }),
491|   water: z.object({ date: zDate, ml: zNum }),
492|   weights: z.object({ date: zDate, kg: z.number().finite().min(20).max(400), created_at: zInt }),
493|   // Schema version 3 (phase 6).
494|   saved_meals: z.object({ id: zInt, name: zText, created_at: zInt }),
495|   saved_meal_items: z.object({
496|     id: zInt,
497|     saved_meal_id: zInt,
498|     food_key: zText,
499|     name: zText,
500|     brand: zShortTextOrNull,
501|     grams: zNum,
502|     serving_label: zText,
503|     quantity: zNum.refine((v) => v > 0),
504|     kcal: zNum,
505|     protein: zNum,
506|     carbs: zNum,
507|     fat: zNum,
508|     ...MICROS,
509|   }),
510|   day_status: z.object({ date: zDate, complete: z.union([z.literal(0), z.literal(1)]), updated_at: zInt }),
511|   // Schema version 4 (phase 6). Progress photos don't travel in backups (their files stay on the phone).
512|   measurements: z.object({
513|     id: zInt,
514|     date: zDate,
515|     kind: z.enum(MEASUREMENT_KINDS),
516|     cm: z.number().finite().min(MEASUREMENT_LIMITS_CM.min).max(MEASUREMENT_LIMITS_CM.max),
517|     created_at: zInt,
518|   }),
519|   // Schema version 5 (phase 6): the user's household portions.
520|   custom_portions: z.object({
521|     id: zInt,
522|     food_key: zText,
523|     label: z.string().min(1).max(CUSTOM_PORTION_LIMITS.label),
524|     grams: z.number().finite().min(CUSTOM_PORTION_LIMITS.grams.min).max(CUSTOM_PORTION_LIMITS.grams.max),
525|     created_at: zInt,
526|   }),
527|   // Schema version 7 (Hoy avanzado): intermittent fasts.
528|   fasts: z.object({
529|     id: zInt,
530|     started_at: zInt,
531|     ended_at: zInt.nullish().transform((v) => v ?? null),
532|     target_hours: z.number().int().min(FASTING_HOURS.min).max(FASTING_HOURS.max),
533|     created_at: zInt,
534|   }),
535|   // Schema version 10 (registro de series): the sets of each exercise, with their weight and reps or time.
536|   workout_sets: z.object({
537|     id: zInt,
538|     // Missing in backups before schema 11. Preserve those rows as explicitly unowned; never infer an owner.
539|     owner_app_user_id: z.string().regex(APP_USER_ID).nullable().optional().transform((v) => v ?? null),
540|     date: zDate,
541|     exercise: z.string().min(1).max(80),
542|     set_no: z.number().int().min(1).max(MAX_SETS_PER_DAY),
543|     kg: z.number().finite().min(0).max(1000).nullish().transform((v) => v ?? null),
544|     reps: z.number().int().min(0).max(1000).nullish().transform((v) => v ?? null),
545|     seconds: z.number().int().min(0).max(36000).nullish().transform((v) => v ?? null),
546|     source: z.enum(['free', 'guide', 'plan']),
547|     created_at: zInt,
548|   }),
549| } as const;
550| 
551| export type BackupTable = keyof typeof BACKUP_TABLE_SCHEMAS;
552| 
553| /** Tables of a backup, in insert order (parents before children). */
554| export const BACKUP_TABLES = Object.keys(BACKUP_TABLE_SCHEMAS) as BackupTable[];
555| 
556| /** Columns of each table, taken from the schemas (never from the file). */
557| export const BACKUP_COLUMNS = Object.fromEntries(
558|   BACKUP_TABLES.map((t) => [t, Object.keys(BACKUP_TABLE_SCHEMAS[t].shape)]),
559| ) as Record<BackupTable, string[]>;
560| 
561| /** Primary key of each table (must match the SQLite schema in src/db/schema.ts). */
562| export const BACKUP_PRIMARY_KEYS: Record<BackupTable, string> = {
563|   kv: 'key',
564|   entries: 'id',
565|   custom_foods: 'id',
566|   recipes: 'id',
567|   recipe_items: 'id',
568|   favorites: 'food_key',
569|   water: 'date',
570|   weights: 'date',
571|   saved_meals: 'id',
572|   saved_meal_items: 'id',
573|   day_status: 'date',
574|   measurements: 'id',
575|   custom_portions: 'id',
576|   fasts: 'id',
577|   workout_sets: 'id',
578| };
579| 
580| /**
581|  * Tables added after the first backup format: a backup from an older schema version doesn't have
582|  * them, and restores them as empty. From the version that adds them on, they must be in the file.
583|  */
584| export const BACKUP_TABLES_SINCE: Partial<Record<BackupTable, number>> = {
585|   saved_meals: 3,
586|   saved_meal_items: 3,
587|   day_status: 3,
588|   measurements: 4,
589|   custom_portions: 5,
590|   fasts: 7,
591|   workout_sets: 10,
592| };
593| 
594| /**
595|  * The kv keys a backup may bring back (security audit of 7 December 2026: an explicit allowlist, no longer a denylist).
596|  * Every key the app itself writes and that is not device-only (src/lib/backup.ts DEVICE_ONLY_KV) or handled apart
597|  * (the old routines `routines`, the personal stores and the adoption records, which inspectBackup separates before this
598|  * check). Anything else in a file is ignored and counted (`ignored.kv_unknown_keys`), never written to this phone, so a
599|  * file cannot plant a setting the app did not ask for. A new setting must be added here to travel in backups
600|  * (src/lib/__tests__/backupKvAllowlist.test.ts scans the source for the keys the app writes and fails for one that is in no list).
601|  */
602| export const BACKUP_KV_KEYS: ReadonlySet<string> = new Set([
603|   'profile',
604|   'goals',
605|   'language',
606|   'reminders',
607|   'celebrations',
608|   'appMode',
609|   'textSize',
610|   'showBadges',
611|   'proteinSplit',
612|   'showFoodLight',
613|   'showCoachTip',
614|   'startTab',
615|   'hideNumbers',
616|   'weighFrequency',
617|   'appearance',
618|   'reduceMotion',
619|   'ideasSort',
620|   'fastingHours',
621|   'fastingNotice',
622|   'targetWeightKg',
623|   'weeklyReview',
624|   'weeklyReviewDay',
625|   'streakCelebrated',
626|   'nonScaleWins',
627|   'habits',
628|   'muscleNames',
629|   'guideShowMacros',
630|   // The challenge Marcos published: checked again against his key on every load (guideTemplateRuntime.ts).
631|   'guideTemplate',
632|   'coachShareInclude',
633|   'coachMessageDismissed',
634|   // The old routines list: the restore merges it (legacyRoutines.ts).
635|   'routines',
636| ]);
637| 
638| /** Keys one per profile, with the profile's id after the prefix (exercise favourites, workout schedule, «Mis suplementos»). */
639| export const BACKUP_KV_KEY_PATTERNS: readonly RegExp[] = [
640|   /^sw15\.exerciseFavorites\.v1:[A-Za-z0-9_-]{1,100}$/,
641|   /^sw15\.workoutSchedule\.v1\.[A-Za-z0-9_-]{1,100}$/,
642|   // «Mis suplementos» (point 44): the list and reminder of one profile. Health data: it travels only in the person's own backup file.
643|   /^suppTaking\.v1:[A-Za-z0-9_-]{1,100}$/,
644| ];
645| 
646| export const isBackupKvKey = (key: unknown): key is string =>
647|   typeof key === 'string' && (BACKUP_KV_KEYS.has(key) || BACKUP_KV_KEY_PATTERNS.some((pattern) => pattern.test(key)));
648| 
649| /**
650|  * Tables that older backups may contain but that are not restored: `food_cache` only holds product
651|  * data downloaded from Open Food Facts, which the app downloads again when needed. The exception is
652|  * the data of a favourite food that only the cache holds (`favoriteFoodRows`).
653|  */
654| export const IGNORED_BACKUP_TABLES = ['food_cache'] as const;
655| 
656| /** A cached food is a few kilobytes; a longer one in a backup is not taken. */
657| const MAX_CACHED_FOOD_CHARS = 50_000;
658| 
659| /** Foods that live in the app (local, generic) or in the backup's own tables (custom foods, recipes). */
660| const OWN_FOOD_KEY = /^(local|gen|custom|recipe):/;
661| 
662| /**
663|  * The cached data of the favourite foods that only the cache holds (a product downloaded from the
664|  * internet, a food read by the AI), so the favourite still shows after restoring on another phone
665|  * (A6, 5 October 2026). Only a favourite in the same file whose data passes the check the app makes
666|  * when it reads the cache (`sanitizeFoodItem`) is kept; the rest of the cache is not restored.
667|  */
668| function favoriteFoodRows(list: unknown, favoriteKeys: ReadonlySet<string>): Record<string, unknown>[] {
669|   if (!Array.isArray(list)) return [];
670|   const rows = new Map<string, Record<string, unknown>>();
671|   for (const row of list) {
672|     if (!isObj(row) || typeof row.food_key !== 'string' || typeof row.data !== 'string' || row.data.length > MAX_CACHED_FOOD_CHARS) continue;
673|     const key = row.food_key;
674|     if (!favoriteKeys.has(key) || OWN_FOOD_KEY.test(key) || rows.has(key)) continue;
675|     let food: FoodItem | null = null;
676|     try {
677|       food = sanitizeFoodItem(JSON.parse(row.data), key);
678|     } catch {
679|       food = null;
680|     }
681|     if (food) rows.set(key, { food_key: key, data: JSON.stringify(food), updated_at: Number.isInteger(row.updated_at) ? row.updated_at : 0 });
682|   }
683|   return [...rows.values()];
684| }
685| 
686| export type BackupCheck =
687|   | {
688|       ok: true;
689|       rows: Record<BackupTable, Record<string, unknown>[]>;
690|       counts: Record<BackupTable, number>;
691|       /** Rows of ignored tables that were in the file (not restored). */
692|       ignored: Record<string, number>;
693|       /** The cached data of favourite foods to put back in the food cache (`favoriteFoodRows`). */
694|       favoriteFoods: Record<string, unknown>[];
695|     }
696|   | { ok: false; reason: string };
697| 
698| /**
699|  * `isKnownNotRestored`: kv keys a file may carry that were never meant to be restored (device-only settings, drafts):
700|  * left out silently. Every other key outside the allowlist is left out and counted in `ignored.kv_unknown_keys`.
701|  */
702| export function checkBackupTables(
703|   tables: unknown,
704|   schemaVersion = Number.MAX_SAFE_INTEGER,
705|   isKnownNotRestored: (key: string) => boolean = () => false,
706| ): BackupCheck {
707|   if (!isObj(tables)) return { ok: false, reason: 'tables' };
708|   let unknownKvKeys = 0;
709|   const rows = {} as Record<BackupTable, Record<string, unknown>[]>;
710|   const counts = {} as Record<BackupTable, number>;
711|   for (const table of BACKUP_TABLES) {
712|     const since = BACKUP_TABLES_SINCE[table];
713|     const list = tables[table] === undefined && since !== undefined && schemaVersion < since ? [] : tables[table];
714|     if (!Array.isArray(list)) return { ok: false, reason: `${table}: missing` };
715|     const clean: Record<string, unknown>[] = [];
716|     for (let i = 0; i < list.length; i++) {
717|       const parsed = BACKUP_TABLE_SCHEMAS[table].safeParse(list[i]);
718|       if (!parsed.success) {
719|         const col = parsed.error.issues[0]?.path[0];
720|         return { ok: false, reason: col === undefined ? `${table}[${i}]` : `${table}[${i}].${String(col)}` };
721|       }
722|       const kvKey = table === 'kv' ? (parsed.data as { key: string }).key : null;
723|       if (kvKey !== null && !isBackupKvKey(kvKey)) {
724|         if (!isKnownNotRestored(kvKey)) unknownKvKeys++;
725|         continue;
726|       }
727|       clean.push(parsed.data);
728|     }
729|     rows[table] = clean;
730|     counts[table] = clean.length;
731|   }
732| 
733|   // Each row's primary key must be unique: the restore inserts rows and would fail halfway.
734|   for (const table of BACKUP_TABLES) {
735|     const key = BACKUP_PRIMARY_KEYS[table];
736|     const seen = new Set(rows[table].map((r) => r[key]));
737|     if (seen.size !== rows[table].length) return { ok: false, reason: `${table}: duplicate ${key}` };
738|   }
739| 
740|   const recipeIds = new Set(rows.recipes.map((r) => r.id));
741|   if (rows.recipe_items.some((i) => !recipeIds.has(i.recipe_id))) return { ok: false, reason: 'recipe_items: recipe_id' };
742|   // One portion per food and name (the table's UNIQUE (food_key, label)).
743|   const portions = new Set(rows.custom_portions.map((p) => `${String(p.food_key)}|${String(p.label)}`));
744|   if (portions.size !== rows.custom_portions.length) return { ok: false, reason: 'custom_portions: duplicate food and name' };
745|   // One measurement per kind and day (the table's UNIQUE (date, kind)).
746|   const measured = new Set(rows.measurements.map((m) => `${String(m.date)}|${String(m.kind)}`));
747|   if (measured.size !== rows.measurements.length) return { ok: false, reason: 'measurements: duplicate date and kind' };
748|   // A fast ends after it starts, and only one can be running.
749|   if (rows.fasts.some((f) => f.ended_at !== null && (f.ended_at as number) < (f.started_at as number))) {
750|     return { ok: false, reason: 'fasts: ended_at' };
751|   }
752|   if (rows.fasts.filter((f) => f.ended_at === null).length > 1) return { ok: false, reason: 'fasts: more than one running' };
753|   const savedMealIds = new Set(rows.saved_meals.map((r) => r.id));
754|   if (rows.saved_meal_items.some((i) => !savedMealIds.has(i.saved_meal_id))) {
755|     return { ok: false, reason: 'saved_meal_items: saved_meal_id' };
756|   }
757|   // Favorites of a custom food or recipe that isn't in the file point at nothing: left out (src/db/integrity.ts).
758|   const customIds = new Set(rows.custom_foods.map((r) => r.id));
759|   const dangling = (key: unknown) => {
760|     const m = /^(custom|recipe):(\d+)$/.exec(String(key));
761|     return !!m && !(m[1] === 'custom' ? customIds : recipeIds).has(Number(m[2]));
762|   };
763|   const danglingFavorites = rows.favorites.filter((f) => dangling(f.food_key)).length;
764|   if (danglingFavorites > 0) {
765|     rows.favorites = rows.favorites.filter((f) => !dangling(f.food_key));
766|     counts.favorites = rows.favorites.length;
767|   }
768|   // Likewise the user's portions of a custom food or recipe that isn't in the file.
769|   const danglingPortions = rows.custom_portions.filter((p) => dangling(p.food_key)).length;
770|   if (danglingPortions > 0) {
771|     rows.custom_portions = rows.custom_portions.filter((p) => !dangling(p.food_key));
772|     counts.custom_portions = rows.custom_portions.length;
773|   }
774| 
775|   // Settings stored as JSON must still be valid.
776|   for (const kv of rows.kv) {
777|     let value: unknown;
778|     try {
779|       value = JSON.parse(kv.value as string);
780|     } catch {
781|       return { ok: false, reason: `kv.${String(kv.key)}` };
782|     }
783|     if (kv.key === 'profile' && !sanitizeProfile(value)) return { ok: false, reason: 'kv.profile' };
784|     if (kv.key === 'goals' && !sanitizeGoals(value)) return { ok: false, reason: 'kv.goals' };
785|     if (kv.key === WORKOUT_SET_ADOPTIONS_KV && !sanitizeWorkoutSetAdoptions(value)) return { ok: false, reason: `kv.${WORKOUT_SET_ADOPTIONS_KV}` };
786|   }
787| 
788|   const favoriteFoods = favoriteFoodRows(tables.food_cache, new Set(rows.favorites.map((f) => String(f.food_key))));
789|   const ignored: Record<string, number> = {};
790|   for (const table of IGNORED_BACKUP_TABLES) {
791|     const list = tables[table];
792|     const skipped = Array.isArray(list) ? list.length - (table === 'food_cache' ? favoriteFoods.length : 0) : 0;
793|     if (skipped > 0) ignored[table] = skipped;
794|   }
795|   if (unknownKvKeys > 0) ignored.kv_unknown_keys = unknownKvKeys;
796|   if (danglingFavorites > 0) ignored.favorites = danglingFavorites;
797|   if (danglingPortions > 0) ignored.custom_portions = danglingPortions;
798|   return { ok: true, rows, counts, ignored, favoriteFoods };
799| }
```

### FILE: src/lib/weeklyReview.ts (commit d06c0468)
```ts
  1| import { addDays, daysBetween, fromDateKey } from './dates';
  2| import { bmr, goalsForCalories, isUnderweight, KCAL_PER_KG, MIN_KCAL } from './nutrition';
  3| import { weeklyRate, type TrendPoint } from './trend';
  4| import type { Goals, Profile } from './types';
  5| 
  6| /**
  7|  * Improvements 2, 3 and 4 (Avanzado): the estimated expenditure, the weekly review and the estimated
  8|  * date. Decisions of the owner (2 October 2026):
  9|  *   - the expenditure is shown only with 2 weeks of data: at least 10 logged days and 4 weigh-ins that
 10|  *     are at least 7 days apart (audit L02: a few weigh-ins in a row are not a trend);
 11|  *   - the weekly review proposes at most 150 kcal of change; the person accepts it, keeps their goal,
 12|  *     pauses the review or undoes it. Nothing changes a goal by itself;
 13|  *   - the date to reach the goal weight is a range of months, only while the weight moves towards it;
 14|  *   - each person picks the review day (Monday by default).
 15|  * Pure functions (no database), tested directly.
 16|  */
 17| 
 18| /** Days of data looked at (ending yesterday: today isn't finished). */
 19| export const WINDOW_DAYS = 14;
 20| export const MIN_LOGGED_DAYS = 10;
 21| export const MIN_WEIGH_INS = 4;
 22| /**
 23|  * The weigh-ins must also be spread out: from the first to the last at least this many days apart (so they
 24|  * fall in two different weeks). Four weigh-ins in three days say nothing about a weekly trend.
 25|  */
 26| export const MIN_WEIGH_SPAN_DAYS = 7;
 27| /** Largest change of the calorie goal a review proposes. */
 28| export const MAX_CHANGE_KCAL = 150;
 29| /** Smaller differences aren't worth a change. */
 30| export const MIN_CHANGE_KCAL = 50;
 31| /**
 32|  * The review never proposes eating less when the person ate, on average, under the minimum (1200 or
 33|  * 1500 kcal) or under 70 % of their goal: either meals are missing from the diary or they are already
 34|  * eating very little. Nor when the estimated expenditure is under the resting metabolism (Mifflin–St
 35|  * Jeor): nobody burns less than that in a day, so meals are missing and the estimate is too low. It
 36|  * says so instead.
 37|  */
 38| export const LOW_INTAKE_SHARE = 0.7;
 39| /** An estimate outside this range means the data doesn't add up (something isn't being logged). */
 40| export const PLAUSIBLE_KCAL = { min: 1000, max: 6000 } as const;
 41| /** The date is a range: the current pace up to 25 % faster or slower. */
 42| export const PACE_SPREAD = 0.25;
 43| /** No date beyond two years. */
 44| export const MAX_WEEKS = 104;
 45| export const DEFAULT_REVIEW_DAY = 1; // Monday (0 = Sunday, like Date.getDay)
 46| export const TARGET_WEIGHT_KG = { min: 30, max: 300 } as const;
 47| 
 48| export type DayIntake = { date: string; kcal: number };
 49| 
 50| export type Expenditure =
 51|   | {
 52|       ok: true;
 53|       /** Estimated daily expenditure, rounded to 10 kcal. */
 54|       kcal: number;
 55|       avgIntake: number;
 56|       /** Days whose intake was used (complete days when there are enough, else logged days). */
 57|       days: number;
 58|       usedComplete: boolean;
 59|       /** Trend change per week in the window (kg; negative = losing). */
 60|       kgPerWeek: number;
 61|     }
 62|   | {
 63|       ok: false;
 64|       reason: 'data' | 'implausible';
 65|       logged: number;
 66|       weighIns: number;
 67|       /** Days from the first to the last weigh-in of the window (0 with fewer than two). */
 68|       spanDays: number;
 69|     };
 70| 
 71| /** The 14 days the estimate looks at: from 14 days ago to yesterday. */
 72| export function reviewWindow(today: string): { from: string; to: string } {
 73|   return { from: addDays(today, -WINDOW_DAYS), to: addDays(today, -1) };
 74| }
 75| 
 76| /**
 77|  * Estimated expenditure = average intake − (trend change in kg per day × 7700). Days marked complete
 78|  * are used when there are at least 10 (they are the most reliable); otherwise every logged day.
 79|  */
 80| export function estimateExpenditure(input: {
 81|   today: string;
 82|   intake: readonly DayIntake[];
 83|   completeDays: readonly string[];
 84|   trend: readonly TrendPoint[];
 85| }): Expenditure {
 86|   const { from, to } = reviewWindow(input.today);
 87|   const inWindow = (d: string) => d >= from && d <= to;
 88|   const logged = input.intake.filter((d) => inWindow(d.date) && d.kcal > 0);
 89|   const complete = new Set(input.completeDays.filter(inWindow));
 90|   const weighIns = input.trend.filter((p) => inWindow(p.date));
 91|   const spanDays = weighIns.length >= 2 ? daysBetween(weighIns[0].date, weighIns[weighIns.length - 1].date) : 0;
 92|   if (logged.length < MIN_LOGGED_DAYS || weighIns.length < MIN_WEIGH_INS || spanDays < MIN_WEIGH_SPAN_DAYS) {
 93|     return { ok: false, reason: 'data', logged: logged.length, weighIns: weighIns.length, spanDays };
 94|   }
 95|   const completeLogged = logged.filter((d) => complete.has(d.date));
 96|   const usedComplete = completeLogged.length >= MIN_LOGGED_DAYS;
 97|   const used = usedComplete ? completeLogged : logged;
 98|   const avgIntake = used.reduce((s, d) => s + d.kcal, 0) / used.length;
 99|   const first = weighIns[0];
100|   const last = weighIns[weighIns.length - 1];
101|   const span = Math.max(1, spanDays);
102|   const kgPerDay = (last.trend - first.trend) / span;
103|   const kcal = Math.round((avgIntake - kgPerDay * KCAL_PER_KG) / 10) * 10;
104|   if (kcal < PLAUSIBLE_KCAL.min || kcal > PLAUSIBLE_KCAL.max) {
105|     return { ok: false, reason: 'implausible', logged: logged.length, weighIns: weighIns.length, spanDays };
106|   }
107|   return { ok: true, kcal, avgIntake: Math.round(avgIntake), days: used.length, usedComplete, kgPerWeek: Math.round(kgPerDay * 7 * 100) / 100 };
108| }
109| 
110| export type Proposal =
111|   | { kind: 'keep'; target: number }
112|   | { kind: 'lowIntake'; target: number }
113|   | { kind: 'belowResting'; target: number; restingKcal: number }
114|   | { kind: 'change'; target: number; goals: Goals; delta: number; capped: boolean };
115| 
116| /**
117|  * What the review proposes for the calorie goal: the estimated expenditure minus (or plus) what the
118|  * person's weekly pace needs, never below the minimum when losing, and at most 150 kcal away from
119|  * the current goal. Goals calculated by the app keep the profile's split; goals set by hand (or by
120|  * the coach) keep their protein and fat, and only the carbohydrates move (the fat only if there are
121|  * no carbohydrates left).
122|  */
123| export function proposeGoals(input: { expenditureKcal: number; avgIntake: number; profile: Profile; goals: Goals; now?: Date }): Proposal {
124|   const { expenditureKcal, avgIntake, profile, goals } = input;
125|   const dailyDelta = (profile.weeklyRateKg * KCAL_PER_KG) / 7;
126|   let target = expenditureKcal;
127|   // The minimum only shortens a deficit: losing never proposes more than the expenditure (point 67).
128|   // With a BMI under 18.5 no deficit is proposed either (point 68).
129|   if (profile.goal === 'lose' && isUnderweight(profile)) target = expenditureKcal;
130|   else if (profile.goal === 'lose') target = Math.min(expenditureKcal, Math.max(expenditureKcal - dailyDelta, MIN_KCAL[profile.sex]));
131|   else if (profile.goal === 'gain') target = expenditureKcal + dailyDelta;
132|   target = Math.round(target / 10) * 10;
133| 
134|   const wanted = target - goals.kcal;
135|   if (Math.abs(wanted) < MIN_CHANGE_KCAL) return { kind: 'keep', target };
136|   if (wanted < 0 && avgIntake < Math.max(MIN_KCAL[profile.sex], goals.kcal * LOW_INTAKE_SHARE)) return { kind: 'lowIntake', target };
137|   const restingKcal = Math.round(bmr(profile, input.now) / 10) * 10;
138|   if (wanted < 0 && expenditureKcal < restingKcal) return { kind: 'belowResting', target, restingKcal };
139|   const delta = Math.max(-MAX_CHANGE_KCAL, Math.min(MAX_CHANGE_KCAL, wanted));
140|   let kcal = goals.kcal + delta;
141|   // Never propose going under the minimum when losing (a goal already under it isn't lowered further).
142|   if (profile.goal === 'lose' && delta < 0) kcal = Math.max(kcal, Math.min(goals.kcal, MIN_KCAL[profile.sex]));
143|   const realDelta = kcal - goals.kcal;
144|   if (Math.abs(realDelta) < MIN_CHANGE_KCAL) return { kind: 'keep', target };
145| 
146|   let next: Goals;
147|   if (goals.custom) {
148|     let carbs = goals.carbs + realDelta / 4;
149|     let fat = goals.fat;
150|     if (carbs < 0) {
151|       fat = Math.max(0, fat + (carbs * 4) / 9);
152|       carbs = 0;
153|     }
154|     next = { ...goals, kcal, carbs: Math.round(carbs), fat: Math.round(fat) };
155|   } else {
156|     next = { ...goalsForCalories(kcal, profile, input.now), waterMl: goals.waterMl, custom: false };
157|   }
158|   return { kind: 'change', target, goals: next, delta: realDelta, capped: realDelta !== wanted };
159| }
160| 
161| /** The review day of the week `today` is in: the latest review weekday on or before today. */
162| export function reviewWeekKey(today: string, reviewDay: number): string {
163|   const day = fromDateKey(today).getDay();
164|   return addDays(today, -((day - reviewDay + 7) % 7));
165| }
166| 
167| export const sanitizeReviewDay = (v: unknown): number =>
168|   typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 6 ? v : DEFAULT_REVIEW_DAY;
169| 
170| export const sanitizeTargetWeight = (v: unknown): number | null =>
171|   typeof v === 'number' && Number.isFinite(v) && v >= TARGET_WEIGHT_KG.min && v <= TARGET_WEIGHT_KG.max ? v : null;
172| 
173| /** What the person did with a week's review (kv 'weeklyReview'). */
174| export type ReviewState = {
175|   /** The review day of the last week reviewed. */
176|   week: string | null;
177|   /** Goals before the last accepted change (to undo it). */
178|   previous: Goals | null;
179|   paused: boolean;
180| };
181| 
182| export function sanitizeReviewState(v: unknown, sanitizeGoals: (g: unknown) => Goals | null): ReviewState {
183|   const o = v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
184|   return {
185|     week: typeof o.week === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(o.week) ? o.week : null,
186|     previous: sanitizeGoals(o.previous),
187|     paused: o.paused === true,
188|   };
189| }
190| 
191| /** The review state after accepting a change: remembers the goals it replaced, so it can be undone. */
192| export const acceptedState = (state: ReviewState, week: string, previous: Goals): ReviewState => ({ ...state, week, previous });
193| /** The review state after undoing the accepted change. */
194| export const undoneState = (state: ReviewState): ReviewState => ({ ...state, previous: null });
195| /**
196|  * Whether the goal card is shown. Besides when there is a proposal, it stays while this week's accepted
197|  * change can still be undone: Deshacer must not depend on the data that produced the proposal.
198|  */
199| export const showGoalCard = (hasProposal: boolean, state: ReviewState, doneThisWeek: boolean): boolean =>
200|   hasProposal || (doneThisWeek && state.previous !== null);
201| 
202| /** True when this week's review hasn't been done yet (and the review isn't paused). */
203| export const reviewDue = (state: ReviewState, today: string, reviewDay: number): boolean =>
204|   !state.paused && state.week !== reviewWeekKey(today, reviewDay);
205| 
206| export type GoalDate =
207|   | { ok: true; earliest: string; latest: string; kgLeft: number }
208|   | { ok: false; reason: 'no_target' | 'no_rate' | 'reached' | 'away' | 'too_far' };
209| 
210| /**
211|  * When the goal weight would be reached at the pace of the last two weeks, as a range (the pace up to
212|  * 25 % faster or slower). Only while the trend moves towards the goal weight.
213|  */
214| export function estimateGoalDate(input: { today: string; trend: readonly TrendPoint[]; targetKg: number | null }): GoalDate {
215|   const { today, targetKg } = input;
216|   // The same cut for the whole series: a weigh-in dated after today (imported, clock change) is not used for
217|   // the rate nor for the current weight (audit L07).
218|   const trend = input.trend.filter((p) => p.date <= today);
219|   if (targetKg === null) return { ok: false, reason: 'no_target' };
220|   const rate = weeklyRate(trend, today);
221|   const current = trend[trend.length - 1]?.trend;
222|   if (rate === null || current === undefined) return { ok: false, reason: 'no_rate' };
223|   const kgLeft = targetKg - current;
224|   if (Math.abs(kgLeft) < 0.3) return { ok: false, reason: 'reached' };
225|   if (Math.abs(rate) < 0.1 || Math.sign(rate) !== Math.sign(kgLeft)) return { ok: false, reason: 'away' };
226|   const weeks = kgLeft / rate;
227|   const fast = weeks / (1 + PACE_SPREAD);
228|   const slow = weeks / (1 - PACE_SPREAD);
229|   if (slow > MAX_WEEKS) return { ok: false, reason: 'too_far' };
230|   const at = (w: number) => addDays(today, Math.round(w * 7));
231|   return { ok: true, earliest: at(fast), latest: at(slow), kgLeft: Math.round(kgLeft * 10) / 10 };
232| }
```

