# Come Feliz — paquete 13-resto-app-b: Resto de la app (navegación, tema, UI compartida)

Candidato: `wt/cand18` (65185ba7). Parte 2 de 2 de esta área.
Formato: cada archivo va tras `### FILE: <ruta> (commit <sha del último cambio>)` y lleva numeración `  N| código`. Cita siempre `archivo:línea`. Si algo no está aquí, di «no está en el paquete».

Archivos de este paquete:
- src/lib/startupLink.ts
- src/lib/tabLayout.ts
- src/lib/textFit.ts
- src/lib/useNow.ts
- src/lib/visuals.ts
- src/lib/webA11y.ts
- src/lib/webAlert.ts
- src/lib/webLayout.ts
- src/theme/galaxy.ts
- src/theme/index.ts
- src/theme/loadFonts.ts
- src/theme/loadFonts.web.ts

---

### FILE: src/lib/startupLink.ts (commit 210a476d)
```ts
 1| /**
 2|  * A link opened while the app is still starting (QA 40 D1: `comefeliz-qa:///workout-exercise?id=…` right after launch left
 3|  * the app on Inicio). Two things drop it during boot: the root layout renders no navigator until the diary is loaded, and
 4|  * the root Stack is re-keyed once the session identity resolves (`rootNavigatorKey`), which resets it to `index`.
 5|  *
 6|  * `src/app/+native-intent.ts` notes every incoming link here until the root layout calls `takeStartupLink()` once the
 7|  * navigator is mounted with its final key; the layout then opens the held path (only if the screen is not already there).
 8|  * After that point links are left to expo-router as usual. Nothing here blocks or rewrites the link itself.
 9|  */
10| let settled = false;
11| let pending: string | null = null;
12| 
13| /** The app's own link schemes (app.config.ts: store/dev and QA). Any other URL (a dev-client launch, an OAuth redirect) is not held. */
14| const OWN_SCHEMES = new Set(['comefeliz', 'comefeliz-qa']);
15| 
16| /** The in-app path of one of the app's own deep links (`comefeliz-qa:///path?q`, `comefeliz://path?q`) or a plain `/path`; null otherwise or for the root. */
17| export function inAppPath(url: string): string | null {
18|   if (typeof url !== 'string' || !url.trim()) return null;
19|   let rest: string;
20|   const scheme = /^([a-z][a-z0-9+.-]*):(.*)$/i.exec(url);
21|   if (scheme) {
22|     if (!OWN_SCHEMES.has(scheme[1].toLowerCase()) || !scheme[2].startsWith('//')) return null;
23|     rest = scheme[2].slice(2);
24|   } else if (url.startsWith('/')) {
25|     rest = url;
26|   } else {
27|     return null;
28|   }
29|   rest = rest.replace(/#.*$/, '');
30|   if (!rest.startsWith('/')) rest = `/${rest}`;
31|   rest = rest.replace(/^\/{2,}/, '/');
32|   const path = rest.split('?')[0];
33|   if (path === '/' || path === '') return null;
34|   return rest;
35| }
36| 
37| /** Called for every incoming link (initial and later). Holds the latest one only while the app is starting. */
38| export function noteStartupLink(url: string): void {
39|   if (settled) return;
40|   const path = inAppPath(url);
41|   if (path) pending = path;
42| }
43| 
44| /** The navigator is mounted for good: returns the held path (once) and stops holding new links. */
45| export function takeStartupLink(): string | null {
46|   settled = true;
47|   const path = pending;
48|   pending = null;
49|   return path;
50| }
51| 
52| /** Whether `href` already points at the screen `pathname` shows (query ignored), so the replay never pushes it twice. */
53| export function samePath(href: string, pathname: string): boolean {
54|   const strip = (p: string) => (p.split('?')[0].replace(/\/+$/, '') || '/');
55|   return strip(href) === strip(pathname);
56| }
57| 
58| /** Tests only. */
59| export function resetStartupLinkForTests(): void {
60|   settled = false;
61|   pending = null;
62| }
```

### FILE: src/lib/tabLayout.ts (commit 9770723f)
```ts
 1| /**
 2|  * Tab bar spacing rules (audit A, 28 Nov 2026): at 320 «Progreso» and «Registrar» nearly touched. The bar now sizes each item
 3|  * to its own label and keeps a real gap between item boxes. When large text would not fit, the label size comes down toward
 4|  * a floor (never below 16) and, only as a last resort, the gap narrows to a minimum. Pure helpers so the rules can be tested.
 5|  */
 6| 
 7| /** Smallest label size (dp): the approved size, never shrunk below it. */
 8| export const TAB_LABEL_MIN_SIZE = 16;
 9| /** Real space reserved between two item boxes. */
10| export const TAB_ITEM_GAP = 8;
11| /** Narrowest gap used when even the smallest label size leaves no room for the full gap. */
12| export const TAB_ITEM_MIN_GAP = 2;
13| /** Least space kept between the first and last item and the screen edge. */
14| export const TAB_BAR_EDGE = 6;
15| /** Touch target: an item is never narrower than this. */
16| export const TAB_ITEM_MIN_WIDTH = 48;
17| 
18| /** Largest system font scale the tab labels follow (`maxFontSizeMultiplier` of the label in EdTabBar). */
19| export const TAB_MAX_FONT_MULTIPLIER = 1.5;
20| 
21| /**
22|  * Smallest label size to set. The floor of 16 is on the size as drawn (size × the system's font scale, up to the cap): at font
23|  * scale 2.0 labels are drawn at 1.5 ×, so the size may come down to 11 (drawn 16.5) to keep the gap between items.
24|  */
25| export function tabLabelFloor(fontScale: number, floor: number = TAB_LABEL_MIN_SIZE): number {
26|   const m = Number.isFinite(fontScale) ? Math.min(Math.max(fontScale, 1), TAB_MAX_FONT_MULTIPLIER) : 1;
27|   return Math.ceil(floor / m);
28| }
29| 
30| /** Width of a letter of a tab label in em, with margin (measured: «Registrar» 3.9 em for 9 letters = 0.43). */
31| export const TAB_LETTER_EM = 0.5;
32| 
33| /** Width in em of a label that has not been measured yet, so the bar never starts (or stays) wider than the screen. */
34| export function estimateLabelEm(title: string): number {
35|   return Math.max(1, Array.from(title).length * TAB_LETTER_EM);
36| }
37| 
38| export type TabLayout = { size: number; gap: number; fits: boolean };
39| 
40| /** Width of each item at a label size: the label plus nothing, but never below the touch target. */
41| export function tabItemWidths(em: number[], size: number, minWidth = TAB_ITEM_MIN_WIDTH): number[] {
42|   return em.map((e) => Math.max(minWidth, Math.ceil(e * size) + 1));
43| }
44| 
45| /**
46|  * The label size and the gap for a bar. `em` is each label's width in em (measured width / the size it was drawn at);
47|  * `available` is the bar width minus its side padding. Largest size not above `requested` for which the items and the full
48|  * gap fit (`em` as drawn, i.e. including the system font scale; `fontScale` only lowers the floor, see `tabLabelFloor`); below `minSize` the gap narrows instead. With nothing measured yet it keeps the requested size.
49|  */
50| export function fitTabLayout(opts: { em: number[]; available: number; requested: number; minSize?: number; fontScale?: number; gap?: number; minGap?: number; minWidth?: number }): TabLayout {
51|   const { em, available, requested } = opts;
52|   const minSize = Math.min(opts.minSize ?? tabLabelFloor(opts.fontScale ?? 1), requested);
53|   const gap = opts.gap ?? TAB_ITEM_GAP;
54|   const minGap = opts.minGap ?? TAB_ITEM_MIN_GAP;
55|   const minWidth = opts.minWidth ?? TAB_ITEM_MIN_WIDTH;
56|   if (em.length === 0 || em.some((e) => !Number.isFinite(e) || e <= 0) || !Number.isFinite(available) || available <= 0) {
57|     return { size: requested, gap, fits: true };
58|   }
59|   const gaps = em.length - 1;
60|   const total = (size: number) => tabItemWidths(em, size, minWidth).reduce((a, b) => a + b, 0);
61|   for (let size = Math.floor(requested); size >= minSize; size--) {
62|     if (total(size) + gaps * gap <= available) return { size, gap, fits: true };
63|   }
64|   const room = gaps > 0 ? Math.floor((available - total(minSize)) / gaps) : gap;
65|   const tight = Math.max(minGap, Math.min(gap, room));
66|   return { size: minSize, gap: tight, fits: total(minSize) + gaps * tight <= available };
67| }
```

### FILE: src/lib/textFit.ts (commit 9770723f)
```ts
 1| /**
 2|  * A label that must never break inside a word (audit of 28 Nov 2026: «Carbohidrat/os» at 390). When the longest word of the
 3|  * label is wider than its box, the font shrinks just enough for that word to fit; otherwise it stays as designed.
 4|  * Pure so it can be tested without rendering.
 5|  */
 6| import { longestWord } from './headerLayout';
 7| 
 8| /**
 9|  * Width of a lowercase letter of the body face in em, with margin. Measured on the web at 16 px (28 Nov 2026):
10|  * «Carbohidrato» regular 93 dp for 12 letters (0.48 em), «Carbohidrat» semibold 88 dp for 11 (0.50 em).
11|  */
12| export const BODY_LOWER_EM = 0.52;
13| 
14| /**
15|  * Font size so that the longest word of `text` fits `width` dp. `scale` is the phone's font scale, which multiplies the size
16|  * when it is drawn. Never bigger than `size`; with no measured width yet (0) it is `size`.
17|  */
18| export function fitWordSize(text: string, size: number, width: number, scale = 1, em = BODY_LOWER_EM): number {
19|   const letters = longestWord(text);
20|   const s = Number.isFinite(scale) && scale > 0 ? scale : 1;
21|   if (!(width > 0) || letters === 0) return size;
22|   return Math.min(size, width / (letters * em * s));
23| }
```

### FILE: src/lib/useNow.ts (commit 9770723f)
```ts
 1| import { useEffect, useState } from 'react';
 2| 
 3| /**
 4|  * The current time, refreshed every `intervalMs` while `running` (and right away whenever `resetKey`
 5|  * changes, e.g. a new fast). Nothing ticks while it isn't running.
 6|  */
 7| export function useNow(intervalMs: number, running: boolean, resetKey?: unknown): number {
 8|   const [now, setNow] = useState(() => Date.now());
 9|   useEffect(() => {
10|     const tick = () => setNow(Date.now());
11|     const first = setTimeout(tick, 0);
12|     if (!running) return () => clearTimeout(first);
13|     const id = setInterval(tick, intervalMs);
14|     return () => {
15|       clearTimeout(first);
16|       clearInterval(id);
17|     };
18|   }, [intervalMs, running, resetKey]);
19|   return now;
20| }
```

### FILE: src/lib/visuals.ts (commit 9770723f)
```ts
 1| /* Pure geometry and ranges of the animated components (testable without React Native). */
 2| 
 3| /** Slider range for an estimated portion: from 5 g up to three times the estimate. */
 4| export function portionRange(estimateGrams: number): { min: number; max: number } {
 5|   const max = Math.max(50, Math.ceil((Math.max(estimateGrams, 0) * 3) / 5) * 5);
 6|   return { min: 5, max };
 7| }
 8| 
 9| /** Size of the water tank on the Today screen. */
10| export const TANK_W = 44;
11| export const TANK_H = 60;
12| 
13| /** Surface of the water: a sine wave around height `y`, closed along the bottom of the tank. */
14| export function wavePath(y: number, amplitude: number, phase: number, width = TANK_W, height = TANK_H): string {
15|   const points: string[] = [];
16|   for (let x = 0; x <= width; x += 4) {
17|     const wy = y + amplitude * Math.sin((x / width) * Math.PI * 3 + phase);
18|     points.push(`${x === 0 ? 'M' : 'L'}${x},${wy.toFixed(2)}`);
19|   }
20|   return `${points.join(' ')} L${width},${height} L0,${height} Z`;
21| }
```

### FILE: src/lib/webA11y.ts (commit 9770723f)
```ts
 1| import { Platform } from 'react-native';
 2| 
 3| /**
 4|  * react-native-web 0.21 does not turn `accessibilityState.selected` into any ARIA attribute on a button, so a
 5|  * filter or tab-like button that only says «selected» announces nothing on the web. A toggle button states its
 6|  * on/off with `aria-pressed` instead. Spread the result next to `accessibilityState`; on the phone it adds nothing.
 7|  */
 8| export function webPressed(pressed: boolean): { 'aria-pressed'?: boolean } {
 9|   return Platform.OS === 'web' ? { 'aria-pressed': pressed } : {};
10| }
```

### FILE: src/lib/webAlert.ts (commit 9770723f)
```ts
 1| import { Alert, type AlertButton, Platform } from 'react-native';
 2| 
 3| type Dialogs = {
 4|   alert: (text: string) => void;
 5|   confirm: (text: string) => boolean;
 6|   /** Runs the chosen button's handler after the dialog closes, as on a phone. */
 7|   later: (run: () => void) => void;
 8| };
 9| 
10| /**
11|  * On the web, React Native's `Alert.alert` does nothing, so every confirmation (delete, restore,
12|  * leave without saving) would silently do nothing. This maps it to the browser's own dialogs: a
13|  * message with no choice is `alert`; a choice is one `confirm` per action («Aceptar» runs it), and
14|  * the cancel button's handler runs when none was chosen.
15|  */
16| export function browserAlert(dialogs: Dialogs) {
17|   return (title: string, message?: string, buttons?: AlertButton[]) => {
18|     const text = message ? `${title}\n\n${message}` : title;
19|     const list = buttons ?? [];
20|     const cancel = list.find((b) => b.style === 'cancel');
21|     const actions = list.filter((b) => b !== cancel);
22|     const run = (button: AlertButton | undefined) => {
23|       const onPress = button?.onPress;
24|       if (onPress) dialogs.later(() => onPress());
25|     };
26|     if (actions.length === 0 || (actions.length === 1 && !cancel)) {
27|       dialogs.alert(text);
28|       run(actions[0] ?? cancel);
29|       return;
30|     }
31|     if (actions.length === 1) {
32|       run(dialogs.confirm(text) ? actions[0] : cancel);
33|       return;
34|     }
35|     run(actions.find((action) => dialogs.confirm(`${text}\n\n${action.text ?? ''}`)) ?? cancel);
36|   };
37| }
38| 
39| /** Called once at startup; does nothing outside the browser. */
40| export function installWebAlert() {
41|   if (Platform.OS !== 'web' || typeof window === 'undefined') return;
42|   Alert.alert = browserAlert({
43|     alert: (text) => window.alert(text),
44|     confirm: (text) => window.confirm(text),
45|     later: (run) => setTimeout(run, 0),
46|   });
47| }
```

### FILE: src/lib/webLayout.ts (commit 9770723f)
```ts
 1| import { Platform } from 'react-native';
 2| 
 3| import { CONTENT_MAX_WIDTH } from '../theme';
 4| 
 5| /**
 6|  * Side padding that keeps the tab bar's buttons inside the readable column when the app runs in a wide
 7|  * browser window. Phones and the native apps get 0: the bar keeps its full width there.
 8|  */
 9| export function tabBarSidePadding(width: number, platform: string = Platform.OS): number {
10|   if (platform !== 'web') return 0;
11|   return Math.max(0, Math.floor((width - CONTENT_MAX_WIDTH) / 2));
12| }
13| 
14| /**
15|  * The browser's file storage (where the web version keeps the diary) lets one tab at a time open the database.
16|  * A second tab fails at start with this error: it gets its own message instead of a generic «algo salió mal».
17|  */
18| export function isStorageBusyError(e: unknown): boolean {
19|   const text = e instanceof Error ? `${e.name} ${e.message}` : String(e ?? '');
20|   return /NoModificationAllowedError|createSyncAccessHandle|Access Handles cannot be created/i.test(text);
21| }
22| 
23| /** Colour of the browser's address bar: the app's forest green in light mode, its deep forest in dark mode. */
24| export function webThemeColor(scheme: string | null | undefined): string {
25|   return scheme === 'dark' ? '#10201B' : '#183E33';
26| }
```

### FILE: src/theme/galaxy.ts (commit 9770723f)
```ts
 1| import { Appearance } from 'react-native';
 2| 
 3| import { resolveScheme } from '../lib/appearance';
 4| import { getAppearance, palettes, type Colors } from './index';
 5| 
 6| /**
 7|  * «Retos y planes» used to have its own dark violet theme (the «galaxia»). On 25 November 2026 it was
 8|  * removed (docs/PLAN_REDISENO_AUDITORIA.md, phase 1): the area now wears the app's own tokens
 9|  * (src/theme/index.ts), light and dark. This module keeps the names the area's components already use
10|  * (`galaxy.card`, `ACCENTS.food`...) but every value is read from the app palette of the phone's
11|  * current scheme each time it is used, so no screen of the area has a color of its own.
12|  * Text pairs are the app's own and are measured in src/theme/__tests__/contrast.test.ts.
13|  */
14| const current = (): Colors => (resolveScheme(getAppearance(), Appearance.getColorScheme()) === 'dark' ? palettes.dark : palettes.light);
15| 
16| /** The area's names for the app's tokens. Getters: they follow the scheme at the moment of use. */
17| export const galaxy = {
18|   get bg() {
19|     return current().background;
20|   },
21|   get card() {
22|     return current().surface;
23|   },
24|   /** Secondary buttons, unselected chips, inputs. */
25|   get raised() {
26|     return current().surfaceAlt;
27|   },
28|   get border() {
29|     return current().border;
30|   },
31|   get text() {
32|     return current().text;
33|   },
34|   get textMuted() {
35|     return current().textMuted;
36|   },
37|   /** Meaning of the colors: food, exercise, health/water/progress, motivation. */
38|   get food() {
39|     return current().primary;
40|   },
41|   get move() {
42|     return current().success;
43|   },
44|   get moveText() {
45|     return current().success;
46|   },
47|   get health() {
48|     return current().water;
49|   },
50|   get healthText() {
51|     return current().water;
52|   },
53|   get gold() {
54|     return current().warningText;
55|   },
56|   get button() {
57|     return current().primary;
58|   },
59|   get onButton() {
60|     return current().onPrimary;
61|   },
62|   /** A chosen option (Secado/Aumento, a portion): the primary action color, with its own text color. */
63|   get chosen() {
64|     return current().primary;
65|   },
66| };
67| 
68| export type GalaxyAccent = 'food' | 'move' | 'health' | 'gold';
69| 
70| type Accent = { line: string; soft: string; text: string };
71| 
72| function accent(pick: (c: Colors) => { line: string; soft: string }): Accent {
73|   return {
74|     get line() {
75|       return pick(current()).line;
76|     },
77|     get soft() {
78|       return pick(current()).soft;
79|     },
80|     get text() {
81|       return current().text;
82|     },
83|   };
84| }
85| 
86| /** Each accent: its line color, a soft background and a text color readable on that background. */
87| export const ACCENTS: Record<GalaxyAccent, Accent> = {
88|   food: accent((c) => ({ line: c.primary, soft: c.primarySoft })),
89|   move: accent((c) => ({ line: c.success, soft: c.surfaceAlt })),
90|   health: accent((c) => ({ line: c.water, soft: c.waterSoft })),
91|   gold: accent((c) => ({ line: c.warningText, soft: c.surfaceAlt })),
92| };
93| 
94| /** Cards 20, controls 16 (the plan's corners). */
95| export const galaxyRadius = { card: 20, control: 16 } as const;
```

### FILE: src/theme/index.ts (commit b81cd5c0)
```ts
  1| import { useSyncExternalStore } from 'react';
  2| import { Appearance, NativeModules, Platform, TurboModuleRegistry, useColorScheme, type TextStyle } from 'react-native';
  3| 
  4| import { resolveScheme, type AppearanceSetting, type Scheme } from '../lib/appearance';
  5| 
  6| export type Colors = {
  7|   background: string;
  8|   surface: string;
  9|   surfaceAlt: string;
 10|   border: string;
 11|   text: string;
 12|   textMuted: string;
 13|   primary: string;
 14|   onPrimary: string;
 15|   primarySoft: string;
 16|   success: string;
 17|   danger: string;
 18|   warning: string;
 19|   /** Warning color for text (the plain warning color is too light for text on white). */
 20|   warningText: string;
 21|   protein: string;
 22|   carbs: string;
 23|   fat: string;
 24|   /** Carbohydrate and fat colors for text (names, small labels): the bar colors are only 3:1 on white (point 87, AA 4.5:1). */
 25|   carbsText: string;
 26|   fatText: string;
 27|   water: string;
 28|   /** Background of the water row. */
 29|   waterSoft: string;
 30|   track: string;
 31|   /** A dark (in dark mode, light) panel that stands out, with its text colors. */
 32|   inverse: string;
 33|   onInverse: string;
 34|   onInverseMuted: string;
 35|   /** The brand's deep green (2 October 2026 redesign): ring arcs, dark cards, chosen chips. */
 36|   brand: string;
 37|   /** Visible border of input fields (3:1 against the field and the page). */
 38|   controlBorder: string;
 39|   /** Traffic light dots (always next to their words) and the Plato Come Feliz parts. */
 40|   lightGreen: string;
 41|   lightYellow: string;
 42|   lightOrange: string;
 43|   lightRed: string;
 44|   plateVeg: string;
 45|   plateOther: string;
 46|   /** The plan's accent (25 Nov 2026): bars and highlights; mint in dark mode. */
 47|   accent: string;
 48|   /**
 49|    * Editorial screens (ChatGPT's approved dark designs of 26 Nov 2026, measured by Claude from the PNGs in
 50|    * docs/DISENO_PANTALLAS_MEDIDAS.md, pending ChatGPT's confirmation). In light mode they map to the current palette
 51|    * (the light designs are still pending).
 52|    */
 53|   edBackground: string;
 54|   edCard: string;
 55|   /** Tiles inside a card (meal tiles, coach cards) and the tab bar. */
 56|   edTile: string;
 57|   edTabBar: string;
 58|   edBorder: string;
 59|   /** Mint button / bar and its text. */
 60|   edMint: string;
 61|   edOnMint: string;
 62|   /** Peach (terracotta in light) button and its text. */
 63|   edPeach: string;
 64|   edOnPeach: string;
 65|   /** Cream panel («Plan de hoy», search field, coach chat card) and its ink / secondary ink. */
 66|   edCream: string;
 67|   edOnCream: string;
 68|   edOnCreamMuted: string;
 69|   /** Secondary text on editorial cards (v2 spec, 26 Nov 2026) and the fill under the chart / behind the coach initial. */
 70|   edMuted: string;
 71|   edChart: string;
 72|   /** Small pill («Próximamente», «Ejemplo») and its text. */
 73|   edPill: string;
 74|   edOnPill: string;
 75| };
 76| 
 77| /*
 78|  * Redesign of 2 October 2026 (owner's package «Paquete_Rediseno_Come_Feliz_Claude», tokens.json):
 79|  * canvas, deep green and terracotta, sage and peach support surfaces. Every text pair was measured at
 80|  * 4.5:1 or more and every bar, ring and field border at 3:1 or more, in light and dark
 81|  * (docs/AUDITORIA.md, «Rediseño»). Macros differ in lightness as well as hue: dark green protein,
 82|  * terracotta carbohydrates, light gold fat.
 83|  */
 84| const light: Colors = {
 85|   background: '#F7F5F1',
 86|   surface: '#FFFFFF',
 87|   surfaceAlt: '#EFEAE3',
 88|   border: '#DED6C9',
 89|   text: '#183E33',
 90|   textMuted: '#4F5F57',
 91|   primary: '#B74426',
 92|   onPrimary: '#F7F5F1',
 93|   primarySoft: '#FBECE3',
 94|   success: '#2E6A4F',
 95|   danger: '#9C2C2C',
 96|   warning: '#E67700',
 97|   warningText: '#8C621F',
 98|   protein: '#2E6A4F',
 99|   carbs: '#C0582F',
100|   fat: '#A87B0C',
101|   carbsText: '#9E4422',
102|   fatText: '#7E5C08',
103|   water: '#2F6690',
104|   waterSoft: '#E8F0F5',
105|   track: '#E8ECE8',
106|   inverse: '#183E33',
107|   onInverse: '#FFFFFF',
108|   onInverseMuted: '#C8D9CF',
109|   brand: '#183E33',
110|   controlBorder: '#7A8B83',
111|   lightGreen: '#2F7D46',
112|   lightYellow: '#B8860B',
113|   lightOrange: '#D9480F',
114|   lightRed: '#C92A2A',
115|   plateVeg: '#5E8C31',
116|   plateOther: '#8A8F86',
117|   accent: '#2E6F5B',
118|   // Light editorial palette (ChatGPT's approved light screens of 26 Nov 2026, measured by Claude from
119|   // assets/ui/revision-editorial-2026-11-26/aprobados/0X-*-claro.png): warm page, card almost the page's tone with a fine
120|   // border, deep green controls (buttons, switches, bars), terracotta action, pale terracotta pills.
121|   edBackground: '#F7F5F1',
122|   // v2 (aprobados/APROBACION-TIPO-NAV-V2.md, tipo-nav-v2/ESPECIFICACION.md): card, border and secondary text of the table.
123|   edCard: '#FFFCF7',
124|   edTile: '#EAE5DE',
125|   edTabBar: '#FFFCF7',
126|   edBorder: '#D7CCBD',
127|   edMuted: '#52675C',
128|   edChart: '#E8EDE5',
129|   edMint: '#1D4B3E',
130|   edOnMint: '#FFFFFF',
131|   edPeach: '#B74426',
132|   edOnPeach: '#FFFFFF',
133|   edCream: '#FBECE3',
134|   edOnCream: '#183E33',
135|   edOnCreamMuted: '#4F5F57',
136|   edPill: '#EBD2C6',
137|   edOnPill: '#9A3B1F',
138| };
139| 
140| // Same meanings in dark mode, now the forest green of ChatGPT's proposal (25 November 2026,
141| // assets/ui/estilo/tokens-oscuro-propuesta.json; owner's decision): page, card, ink, secondary text, brand,
142| // green, terracotta and control border are its values (every text pair 4.5:1 or more, borders 3:1 or more).
143| // 25 November 2026 (docs/PLAN_REDISENO_AUDITORIA.md): surfaceAlt, border, onPrimary (#10201B on #FFB39F) and the
144| // mint accent follow the plan; #B74426 is never text on a dark surface (3.1:1).
145| const dark: Colors = {
146|   background: '#10201B',
147|   surface: '#192C25',
148|   surfaceAlt: '#20362D',
149|   border: '#2A4036',
150|   text: '#F7F5F1',
151|   textMuted: '#BACCC1',
152|   primary: '#FFB39F',
153|   onPrimary: '#10201B',
154|   primarySoft: '#3B231A',
155|   success: '#92D3B0',
156|   danger: '#FF8A80',
157|   warning: '#FFC078',
158|   warningText: '#E3B565',
159|   protein: '#92D3B0',
160|   carbs: '#F0A07A',
161|   fat: '#E3C25B',
162|   carbsText: '#F0A07A',
163|   fatText: '#E3C25B',
164|   water: '#8CB4D0',
165|   waterSoft: '#1B2A33',
166|   track: '#2A3631',
167|   inverse: '#21503F',
168|   onInverse: '#FFFFFF',
169|   onInverseMuted: '#C9DCD2',
170|   brand: '#A9D6C1',
171|   controlBorder: '#82998D',
172|   lightGreen: '#7FD18F',
173|   lightYellow: '#F2C94C',
174|   lightOrange: '#FFA94D',
175|   lightRed: '#FF8787',
176|   plateVeg: '#B5D98A',
177|   plateOther: '#7D8479',
178|   accent: '#A9D6C1',
179|   // ChatGPT's ficha editorial 390 (assets/ui/FICHA-EDITORIAL-390.md) fixes page, card, mint and action colors; tile, tab bar,
180|   // border and cream panel are not in the ficha, so they keep the values measured earlier (docs/DISENO_PANTALLAS_MEDIDAS.md).
181|   edBackground: '#10201B',
182|   edCard: '#192C25',
183|   edTile: '#1B362A',
184|   edTabBar: '#192C25',
185|   edBorder: '#63776A',
186|   edMuted: '#C9D8CE',
187|   edChart: '#294536',
188|   edMint: '#A9D6C1',
189|   edOnMint: '#10201B',
190|   edPeach: '#FFB39F',
191|   edOnPeach: '#10201B',
192|   edCream: '#F5E0D0',
193|   edOnCream: '#183E33',
194|   edOnCreamMuted: '#4F5F57',
195|   edPill: '#FFB39F',
196|   edOnPill: '#10201B',
197| };
198| 
199| export const palettes = { light, dark };
200| 
201| /** True in light appearance: the editorial screens have their own approved light layouts. */
202| export function useIsLight(): boolean {
203|   return useScheme() === 'light';
204| }
205| 
206| export function useColors(): Colors {
207|   return useScheme() === 'dark' ? dark : light;
208| }
209| 
210| /** The person's «Apariencia» choice (the store applies it, like the text size). `system` follows the phone. */
211| let appearance: AppearanceSetting = 'system';
212| const appearanceListeners = new Set<() => void>();
213| 
214| export function applyAppearance(next: AppearanceSetting): void {
215|   if (next === appearance) return;
216|   appearance = next;
217|   appearanceListeners.forEach((listener) => listener());
218| }
219| 
220| export const getAppearance = (): AppearanceSetting => appearance;
221| 
222| const subscribeAppearance = (listener: () => void) => {
223|   appearanceListeners.add(listener);
224|   return () => {
225|     appearanceListeners.delete(listener);
226|   };
227| };
228| 
229| /**
230|  * The phone's scheme read straight from the native module, for Android's first frame (QA 41: in dark mode the app showed
231|  * one frame in the light theme while the splash faded). React Native caches the first `Appearance.getColorScheme()`; the
232|  * root layout reads it while the bundle loads, before the activity is attached, and on the ZTE that answer is «light» until
233|  * the next appearance event. `syncSystemScheme()` runs just before the diary is marked ready (the splash still covers the
234|  * screen) and re-reads the native value, so the first frame that is shown already has the right theme. Later appearance
235|  * events replace it, as before. `null` means «nothing read yet»: React Native's own value is used.
236|  */
237| type NativeSchemeReader = { getColorScheme?: () => string | null | undefined };
238| let freshSystem: 'light' | 'dark' | null = null;
239| const systemListeners = new Set<() => void>();
240| const setFreshSystem = (next: 'light' | 'dark' | null) => {
241|   if (next === freshSystem) return;
242|   freshSystem = next;
243|   systemListeners.forEach((listener) => listener());
244| };
245| const getFreshSystem = () => freshSystem;
246| const subscribeFreshSystem = (listener: () => void) => {
247|   systemListeners.add(listener);
248|   return () => {
249|     systemListeners.delete(listener);
250|   };
251| };
252| 
253| /** Reads the phone's scheme from the native module, bypassing React Native's cached first answer. */
254| export function readNativeSystemScheme(): 'light' | 'dark' | null {
255|   try {
256|     const native = (TurboModuleRegistry?.get?.('Appearance') ?? NativeModules?.Appearance) as NativeSchemeReader | null | undefined;
257|     const value = native?.getColorScheme?.();
258|     return value === 'dark' || value === 'light' ? value : null;
259|   } catch {
260|     return null;
261|   }
262| }
263| 
264| let listeningToAppearance = false;
265| /** Android only: refresh the phone's scheme before the first visible frame (and keep following later changes). */
266| export function syncSystemScheme(read: () => 'light' | 'dark' | null = readNativeSystemScheme): void {
267|   if (Platform.OS !== 'android') return;
268|   if (!listeningToAppearance) {
269|     listeningToAppearance = true;
270|     Appearance.addChangeListener(({ colorScheme }) => setFreshSystem(colorScheme === 'dark' || colorScheme === 'light' ? colorScheme : null));
271|   }
272|   const value = read();
273|   if (value) setFreshSystem(value);
274| }
275| 
276| /** Tests only. */
277| export function resetSystemSchemeForTests(): void {
278|   setFreshSystem(null);
279| }
280| 
281| /** The scheme the app draws: the chosen appearance, or the phone's. */
282| export function useScheme(): Scheme {
283|   const reported = useColorScheme();
284|   const fresh = useSyncExternalStore(subscribeFreshSystem, getFreshSystem, getFreshSystem);
285|   const setting = useSyncExternalStore(subscribeAppearance, getAppearance, getAppearance);
286|   return resolveScheme(setting, fresh ?? reported);
287| }
288| 
289| export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
290| 
291| /** Side padding of a screen: 20, or 16 on the narrowest phones (320 wide). */
292| export const screenPadding = (width: number) => (width < 360 ? 16 : 20);
293| 
294| /** Content stops growing here on tablets and computers; wider, it is centered. */
295| export const CONTENT_MAX_WIDTH = 720;
296| 
297| /**
298|  * Density of the working screens (owner, Dec 2026: «el espacio más pequeño… que ocupe menos espacio las áreas», «que se vea más
299|  * cosas en el celular»). Screens opt in (`Screen dense`, `EdScreen dense`); touch targets stay at TOUCH (48 / 52).
300|  */
301| export const DENSITY = {
302|   /** Between the sections of a screen (was 22-24). */
303|   section: 14,
304|   /** Between the cards of a list (was 10-16). */
305|   item: 8,
306|   /** Padding inside a card (was 20). */
307|   cardPad: 14,
308|   /** A navigation card with icon and title (was 76): icon beside the title instead of above it. */
309|   card: 60,
310|   /** Under the title of a screen header (was 6). */
311|   header: 4,
312|   /** Top padding of a screen (was 20). */
313|   top: 12,
314|   /** Bottom padding of a scrolling screen (was 64; 32 on editorial screens). */
315|   bottom: 32,
316| } as const;
317| 
318| /** Laptops, tablets and the web from this width: a wider column and two columns for lists of cards. */
319| export const WIDE_MIN_WIDTH = 768;
320| /** The column of a card-list screen on a wide window (forms and reading text keep CONTENT_MAX_WIDTH). */
321| export const WIDE_CONTENT_MAX_WIDTH = 1080;
322| export const isWide = (width: number) => width >= WIDE_MIN_WIDTH;
323| 
324| /** Minimum sizes of touch targets (plan, 25 Nov 2026): buttons 52, rows, chips and hit areas 48. */
325| export const TOUCH = { button: 52, target: 48 } as const;
326| 
327| /** Controls 12, cards 20, sheets 24 (tokens.json). */
328| export const radius = { sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, pill: 999 };
329| 
330| /** Editorial screens (ficha editorial 390): card 20, photo 24, field 14, primary button 16, chip 12. */
331| export const ED_RADIUS = { card: 20, photo: 24, field: 14, button: 16, chip: 12 } as const;
332| 
333| /**
334|  * The app's body font (ChatGPT's typography spec, 26 Nov 2026): IBM Plex Sans, SIL Open Font License 1.1
335|  * (assets/fonts/OFL-IBMPlexSans.txt). It is the official variable font (weights 100-700), embedded on
336|  * Android and iOS by the expo-font plugin (app.config.ts) and loaded on the web by
337|  * src/theme/loadFonts.web.ts. Android names the family in its font XML; iOS reads it from the file.
338|  */
339| export const FONT_FAMILY = Platform.select({
340|   android: 'IBMPlexSans',
341|   ios: 'IBM Plex Sans',
342|   default: "'IBM Plex Sans', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
343| });
344| 
345| /** The serif of the share card's headline (board 4): DM Serif Display, regular only. */
346| export const FONT_SERIF = Platform.select({
347|   android: 'DMSerifDisplay',
348|   ios: 'DM Serif Display',
349|   default: "'DM Serif Display', Georgia, 'Times New Roman', serif",
350| });
351| 
352| /**
353|  * The display serif of the editorial titles («Hoy», «Agua», «Tu comida de hoy»): Source Serif 4 (SIL OFL 1.1,
354|  * assets/fonts/OFL-SourceSerif4.txt), the official variable font. One token, `font.display`.
355|  */
356| export const DISPLAY_FONT = Platform.select({
357|   ios: 'Source Serif 4',
358|   android: 'SourceSerif4',
359|   default: "'Source Serif 4', Georgia, 'Times New Roman', serif",
360| }) as string;
361| 
362| /**
363|  * The app's text size setting (improvement 29), on top of the phone's own text size, as factors of «Normal»
364|  * (docs/LEVANTAMIENTO-TIPOGRAFIA.md §3.3, owner's approval Dec 2026). Body text after rounding: 13 / 14 / 17 / 19, as before.
365|  * Each role has a floor (caption 12, body 13, subtitle 14), so «Pequeña» never draws text under 12.
366|  */
367| export const TEXT_SCALES = { small: 0.93, normal: 1, large: 1.2, xlarge: 1.35 } as const;
368| 
369| /**
370|  * The bottom bar keeps the label sizes it had before the Dec 2026 density change (owner: do not change the bar): its `tab`
371|  * type follows the previous scales (body 14 / 16 / 18 / 21), not TEXT_SCALES. Only EdTabBar reads `edType('tab')`.
372|  */
373| const TAB_SCALES: Record<keyof typeof TEXT_SCALES, number> = { small: 14 / 16, normal: 1, large: 18 / 16, xlarge: 21 / 16 };
374| let textSize: keyof typeof TEXT_SCALES = 'normal';
375| 
376| /**
377|  * Type scale of the five editorial screens, from ChatGPT's ficha editorial 390 (assets/ui/FICHA-EDITORIAL-390.md): size and line
378|  * height at text size 1x. Serif = Source Serif 4, sans = IBM Plex Sans. Read it with `edType`, which follows the text size setting.
379|  */
380| export const ED_TYPE = {
381|   /*
382|    * ChatGPT's editorial premium V1 (assets/ui/editorial-premium-v1/README.md, approved by Marcos 28 Nov 2026): the sizes, line
383|    * heights and tracking below are the README table. Its weights 650 (brand, titles, metric, button) and 630 (card title) do not
384|    * exist in React Native, which takes steps of 100: 650 is mapped to '700' and 630 to '600', the nearest step. ChatGPT may
385|    * change that mapping. Native weights are not verified on a phone.
386|    */
387|   /** Screen title: Source Serif 4, 51/49, 650 (here 700). */
388|   screenTitle: { serif: true, weight: '700', size: 51, line: 49, track: -0.045 },
389|   sectionTitle: { serif: true, weight: '600', size: 28, line: 33, track: -0.02 },
390|   /** Card title: Source Serif 4, 24-26/26 (25 here), 630 (here 600). */
391|   cardTitle: { serif: true, weight: '600', size: 25, line: 26, track: -0.025 },
392|   /** Brand «COME FELIZ»: Source Serif 4, 25/25, 650 (here 700), tracking -0.035em. */
393|   brand: { serif: true, weight: '700', size: 25, line: 25, track: -0.035 },
394|   /** Small capitals above a title («PESO ACTUAL», v2): sans 650 16, +0.04em. */
395|   overline: { serif: false, weight: '700', size: 16, line: 20, track: 0.04 },
396|   /** Metric of a card («750 / 2,000 ml»): IBM Plex Sans 17/21, 650 (here 700), tabular figures. */
397|   metric: { serif: false, weight: '700', size: 17, line: 21, tnum: true, track: -0.025 },
398|   dataMain: { serif: false, weight: '700', size: 34, line: 40, tnum: true, track: -0.045 },
399|   dataSecondary: { serif: false, weight: '600', size: 24, line: 30, tnum: true },
400|   /** Body: IBM Plex Sans 17/23. */
401|   body: { serif: false, weight: '400', size: 17, line: 23 },
402|   label: { serif: false, weight: '500', size: 16, line: 22 },
403|   button: { serif: false, weight: '600', size: 16, line: 22 },
404|   tab: { serif: false, weight: '500', size: 16, line: 20, track: -0.03 },
405|   note: { serif: false, weight: '400', size: 16, line: 22 },
406| } as const;
407| 
408| export type EdTypeKey = keyof typeof ED_TYPE;
409| 
410| /** The role each editorial step now draws with (docs/LEVANTAMIENTO-TIPOGRAFIA.md §3.2). `brand` and `tab` keep their own sizes. */
411| export const ED_ROLE: Record<Exclude<EdTypeKey, 'brand' | 'tab'>, TypeRole> = {
412|   screenTitle: 'h1',
413|   sectionTitle: 'h2',
414|   cardTitle: 'title',
415|   overline: 'overline',
416|   metric: 'numSm',
417|   dataMain: 'numLg',
418|   dataSecondary: 'numMd',
419|   body: 'body',
420|   label: 'label',
421|   button: 'button',
422|   note: 'body',
423| };
424| 
425| /** «COME FELIZ» is a logo: 22 at «Normal», following the body size (one factor for the whole app, not 0.875 and 0.9). */
426| const BRAND_NORMAL = 22;
427| 
428| /**
429|  * Text style of one editorial step, scaled with the app's text size setting (and the phone's own). Every step except the brand
430|  * and the bottom bar's `tab` is a role of `type`, so the editorial screens and the rest of the app share one scale.
431|  */
432| export function edType(key: EdTypeKey, opts?: { wide?: boolean }): TextStyle {
433|   if (key === 'tab' || key === 'brand') {
434|     const t = ED_TYPE[key];
435|     // The bar keeps its pre-density sizes (TAB_SCALES); the brand follows the body size.
436|     const k = key === 'tab' ? TAB_SCALES[textSize] : (BRAND_NORMAL / t.size) * (Number(type.body.fontSize) / NORMAL_BODY);
437|     const fontSize = Math.round(t.size * k);
438|     return {
439|       fontFamily: t.serif ? DISPLAY_FONT : FONT_FAMILY,
440|       fontWeight: t.weight,
441|       fontSize,
442|       lineHeight: Math.round(t.line * k),
443|       letterSpacing: Math.round(t.size * k * t.track * 100) / 100,
444|     };
445|   }
446|   if (key !== 'screenTitle') return { ...type[ED_ROLE[key]] };
447|   const style = titleType('h1', !!opts?.wide);
448|   const size = Number(style.fontSize);
449|   return {
450|     ...style,
451|     // Android clips the descender of a line shorter than its glyphs even with the padding below («g» of «Registrar comida»,
452|     // phone tests 30 Nov), so there the title gets a line of 1.18 × its size; web and iOS keep the role's line.
453|     ...(Platform.OS === 'android' ? { lineHeight: Math.round(size * 1.18) } : null),
454|     // A title line shorter than its glyphs clips the descender of «Hoy» on the web when the title is clamped to some lines.
455|     // Padding below the line keeps it whole, and the same negative margin leaves the layout where it was.
456|     paddingBottom: Math.round(size * 0.16),
457|     marginBottom: -Math.round(size * 0.16),
458|   };
459| }
460| 
461| /**
462|  * Typographic roles (docs/LEVANTAMIENTO-TIPOGRAFIA.md §3.2, approved by the owner in Dec 2026 with the smaller titles). One table
463|  * replaces the loose `font.*` keys, the `ED_TYPE` steps and the fixed sizes: each screen asks for a role (`type.body`, `type.h1`).
464|  * Sizes and line heights are at «Normal»; TEXT_SCALES multiplies them, never below the role's floor, and the line height keeps
465|  * the role's proportion. The phone's own text size enlarges them on top, up to the role's cap (components/typography.tsx).
466|  */
467| export type TypeRole =
468|   | 'display'
469|   | 'h1'
470|   | 'h2'
471|   | 'title'
472|   | 'subtitle'
473|   | 'body'
474|   | 'bodyStrong'
475|   | 'bodySmall'
476|   | 'label'
477|   | 'caption'
478|   | 'overline'
479|   | 'button'
480|   | 'numLg'
481|   | 'numMd'
482|   | 'numSm';
483| 
484| type RoleSpec = {
485|   size: number;
486|   line: number;
487|   weight: TextStyle['fontWeight'];
488|   /** Smallest size at any text size setting. */
489|   floor?: number;
490|   /** Tracking in em (React Native takes dp: size × em). */
491|   track?: number;
492|   serif?: boolean;
493|   tnum?: boolean;
494|   upper?: boolean;
495| };
496| 
497| export const TYPE_ROLES: Record<TypeRole, RoleSpec> = {
498|   // Weights (§3.1.4): 700 only for h1, display and large numbers; 600 for emphasis; 400 for running text.
499|   display: { size: 42, line: 44, weight: '700', track: -0.02, tnum: true },
500|   h1: { size: 35, line: 38, weight: '700', track: -0.02, serif: true },
501|   h2: { size: 24, line: 28, weight: '600', track: -0.01, serif: true },
502|   title: { size: 20, line: 25, weight: '600', track: -0.01, serif: true },
503|   subtitle: { size: 16, line: 22, weight: '600', floor: 14 },
504|   body: { size: 14, line: 20, weight: '400', floor: 13 },
505|   bodyStrong: { size: 14, line: 20, weight: '600', floor: 13 },
506|   bodySmall: { size: 13, line: 18, weight: '400', track: 0.005, floor: 12 },
507|   label: { size: 13, line: 18, weight: '600', track: 0.005, floor: 12 },
508|   caption: { size: 12, line: 16, weight: '400', track: 0.01, floor: 12 },
509|   overline: { size: 12, line: 16, weight: '700', track: 0.08, upper: true, floor: 12 },
510|   button: { size: 14, line: 20, weight: '600', floor: 13 },
511|   numLg: { size: 29, line: 34, weight: '700', track: -0.02, tnum: true },
512|   numMd: { size: 20, line: 24, weight: '600', track: -0.01, tnum: true },
513|   numSm: { size: 14, line: 18, weight: '600', tnum: true, floor: 13 },
514| };
515| 
516| /** Laptop and tablet (isWide): the body stays the same; only h1 and display go one step up (§3.2). */
517| const WIDE_ROLES: Partial<Record<TypeRole, Pick<RoleSpec, 'size' | 'line'>>> = {
518|   h1: { size: 42, line: 44 },
519|   display: { size: 50, line: 52 },
520| };
521| 
522| /** The token each role replaced in the migration (phases 0-2); `font.*` and `edType` are now aliases of these roles. */
523| export const TYPE_ALIASES: Record<TypeRole, string> = {
524|   display: 'fixed 48 / font.hero + 20',
525|   h1: "edType('screenTitle')",
526|   h2: "edType('sectionTitle'), font.page",
527|   title: "edType('cardTitle'), font.title",
528|   subtitle: 'font.large',
529|   body: "font.body, edType('body' | 'note')",
530|   bodyStrong: 'font.body + 600',
531|   bodySmall: 'font.small',
532|   label: "edType('label'), font.small + 1",
533|   caption: 'font.meta, chart axes',
534|   overline: "edType('overline')",
535|   button: "edType('button')",
536|   numLg: "edType('dataMain'), font.hero, fixed 38",
537|   numMd: "edType('dataSecondary')",
538|   numSm: "edType('metric')",
539| };
540| 
541| /** Largest phone text size multiplier per role: 1.5 for body, labels and captions; 1.25 for h1, display, overline and num-lg. */
542| export const TYPE_MAX_MULTIPLIER: Record<TypeRole, number> = {
543|   display: 1.25,
544|   h1: 1.25,
545|   h2: 1.5,
546|   title: 1.5,
547|   subtitle: 1.5,
548|   body: 1.5,
549|   bodyStrong: 1.5,
550|   bodySmall: 1.5,
551|   label: 1.5,
552|   caption: 1.5,
553|   overline: 1.25,
554|   button: 1.5,
555|   numLg: 1.25,
556|   numMd: 1.5,
557|   numSm: 1.5,
558| };
559| 
560| const roleStyle = (role: TypeRole, k: number, wide = false): TextStyle => {
561|   const r = { ...TYPE_ROLES[role], ...(wide ? WIDE_ROLES[role] : null) };
562|   const fontSize = Math.max(r.floor ?? 0, Math.round(r.size * k));
563|   return {
564|     fontFamily: r.serif ? DISPLAY_FONT : FONT_FAMILY,
565|     fontWeight: r.weight,
566|     fontSize,
567|     lineHeight: Math.round((r.line * fontSize) / r.size),
568|     ...(r.track ? { letterSpacing: Math.round(fontSize * r.track * 100) / 100 } : null),
569|     ...(r.tnum ? { fontVariant: ['tabular-nums'] as TextStyle['fontVariant'] } : null),
570|     ...(r.upper ? { textTransform: 'uppercase' as const } : null),
571|   };
572| };
573| 
574| const scaledType = (k: number) =>
575|   Object.fromEntries((Object.keys(TYPE_ROLES) as TypeRole[]).map((role) => [role, roleStyle(role, k)])) as Record<TypeRole, TextStyle>;
576| 
577| /** Text style of each role at the current text size; read when a component renders, updated in place by `applyTextSize`. */
578| export const type: Record<TypeRole, TextStyle> = scaledType(TEXT_SCALES.normal);
579| 
580| /** Body size at «Normal»: sizes that are not roles (the brand) follow the body's ratio to it. */
581| const NORMAL_BODY = TYPE_ROLES.body.size;
582| 
583| /** Font size of a role at the current text size, as a number (for SVG text and size arithmetic). */
584| export const typeSize = (role: TypeRole): number => Number(type[role].fontSize);
585| 
586| /** h1 or display for the window: one step up on a wide window (laptop, tablet, web), as on the phone otherwise. */
587| export function titleType(role: 'h1' | 'display', wide: boolean): TextStyle {
588|   return wide ? roleStyle(role, TEXT_SCALES[textSize], true) : { ...type[role] };
589| }
590| 
591| /**
592|  * Longest line of running text (§3.6): 32 em, about 65-70 characters of IBM Plex Sans. For paragraphs (ficha, help, chat), not
593|  * for lists or forms; on a phone the column is narrower than this, so it only acts on wide windows.
594|  */
595| export const READING_MAX_EM = 32;
596| export const readingWidth = (fontSize: number): number => Math.round(fontSize * READING_MAX_EM);
597| 
598| /** The role behind each `font.*` key: the screens that still read `font.small` draw the body-small role, and so on. */
599| const FONT_ROLE = { meta: 'caption', small: 'bodySmall', body: 'body', large: 'subtitle', title: 'title', page: 'h2', hero: 'numLg' } as const satisfies Record<string, TypeRole>;
600| 
601| const scaledFont = () =>
602|   Object.fromEntries(Object.entries(FONT_ROLE).map(([key, role]) => [key, typeSize(role)])) as Record<keyof typeof FONT_ROLE, number>;
603| 
604| /** `font.*` sizes at «Normal» (the old 1x base no longer exists: TEXT_SCALES are factors of Normal). */
605| export const BASE_FONT = scaledFont();
606| 
607| /**
608|  * Font sizes, read when each component renders. They start at «Normal» (so a screen drawn before the store applies the
609|  * setting already has the Normal sizes); `applyTextSize` changes them in place; the root layout then remounts the navigator
610|  * so every screen renders with the new sizes. Each key is an alias of a role (FONT_ROLE).
611|  */
612| export const font = { ...scaledFont(), display: DISPLAY_FONT };
613| 
614| export function applyTextSize(size: keyof typeof TEXT_SCALES): void {
615|   textSize = size in TEXT_SCALES ? size : 'normal';
616|   Object.assign(type, scaledType(TEXT_SCALES[textSize]));
617|   Object.assign(font, scaledFont());
618| }
```

### FILE: src/theme/loadFonts.ts (commit 9770723f)
```ts
1| /** On Android and iOS the font is embedded in the app (expo-font plugin in app.config.ts): nothing to load. */
2| export function loadAppFonts(): void {}
```

### FILE: src/theme/loadFonts.web.ts (commit 9770723f)
```ts
 1| import { Asset } from 'expo-asset';
 2| 
 3| /**
 4|  * On the web the families are the official variable fonts (IBM Plex Sans in its upright and its real italic face) (SIL OFL 1.1, assets/fonts/OFL-*.txt),
 5|  * declared with a weight range so any `fontWeight` picks the right instance.
 6|  */
 7| const SANS = require('../../assets/fonts/IBMPlexSans-Variable.ttf');
 8| const SANS_ITALIC = require('../../assets/fonts/IBMPlexSans-Italic-Variable.ttf');
 9| const SERIF = require('../../assets/fonts/SourceSerif4-Variable.ttf');
10| const SHARE_SERIF = require('../../assets/fonts/DMSerifDisplay-Regular.ttf');
11| 
12| let done = false;
13| 
14| const face = (family: string, weight: string, file: number, style: 'normal' | 'italic' = 'normal') =>
15|   `@font-face{font-family:'${family}';font-style:${style};font-weight:${weight};font-display:swap;src:url('${Asset.fromModule(file).uri}') format('truetype');}`;
16| 
17| export function loadAppFonts(): void {
18|   if (done || typeof document === 'undefined') return;
19|   done = true;
20|   const css = [face('IBM Plex Sans', '100 700', SANS), face('IBM Plex Sans', '100 700', SANS_ITALIC, 'italic'), face('Source Serif 4', '200 900', SERIF), face('DM Serif Display', '400', SHARE_SERIF)].join('\n');
21|   const style = document.createElement('style');
22|   style.setAttribute('data-app-fonts', '');
23|   style.textContent = css;
24|   document.head.appendChild(style);
25| }
```

## Pruebas existentes (solo nombres, sin contenido)
- src/__tests__/approvedObjects.test.ts
- src/__tests__/brandAndServiciosV3.test.ts
- src/__tests__/d1Bienvenida.test.ts
- src/__tests__/maestroFlows.test.ts
- src/__tests__/paqueteUnico.test.ts
- src/__tests__/screens/addCombos.test.tsx
- src/__tests__/screens/addScroll.test.tsx
- src/__tests__/screens/chatRetry.test.tsx
- src/__tests__/screens/chatRetryView.test.tsx
- src/__tests__/screens/coachLegacyTier.test.tsx
- src/__tests__/screens/diagnosticsPolicy.test.tsx
- src/__tests__/screens/doubleTapSave.test.tsx
- src/__tests__/screens/eligibilityConfirming.test.tsx
- src/__tests__/screens/exerciseUnavailable.test.tsx
- src/__tests__/screens/flujos.test.tsx
- src/__tests__/screens/foodPortions.test.tsx
- src/__tests__/screens/guideRestTimer.test.tsx
- src/__tests__/screens/homeCompact.test.tsx
- src/__tests__/screens/homeCompactApprovedUx.test.tsx
- src/__tests__/screens/i18nKeys.test.ts
- src/__tests__/screens/intakeLoadError.test.tsx
- src/__tests__/screens/libraryEmpty.test.tsx
- src/__tests__/screens/libraryEmptySettings.test.tsx
- src/__tests__/screens/lineChartA11yValues.test.tsx
- src/__tests__/screens/loadErrors.test.tsx
- src/__tests__/screens/loadErrorsFoodsPlans.test.tsx
- src/__tests__/screens/macrosLocks.test.tsx
- src/__tests__/screens/myPlanOff.test.tsx
- src/__tests__/screens/myPlanRun.test.tsx
- src/__tests__/screens/myPlanVersions.test.tsx
- src/__tests__/screens/mySupplements.test.tsx
- src/__tests__/screens/newPhone.test.tsx
- src/__tests__/screens/noTestsInRouter.test.ts
- src/__tests__/screens/onboardingStart.test.tsx
- src/__tests__/screens/photoLoadError.test.tsx
- src/__tests__/screens/planLines.test.tsx
- src/__tests__/screens/recordsLegacySets.test.tsx
- src/__tests__/screens/recordsSimpleEditing.test.tsx
- src/__tests__/screens/redeemNewStructure.test.tsx
- src/__tests__/screens/remindersRetoTips.test.tsx
- src/__tests__/screens/renewalFormAgain.test.tsx
- src/__tests__/screens/routineActive.test.tsx
- src/__tests__/screens/routineExerciseAdd.test.tsx
- src/__tests__/screens/routineRest.test.tsx
- src/__tests__/screens/routinesLegacy.test.tsx
- src/__tests__/screens/setLogKeyboard.test.tsx
- src/__tests__/screens/setLogOwnership.test.tsx
- src/__tests__/screens/settingsDeviceData.test.tsx
- src/__tests__/screens/settingsWipe.test.tsx
- src/__tests__/screens/storeBuildPreviewOff.test.tsx
- src/__tests__/screens/storeBuildSelling.test.tsx
- src/__tests__/screens/sw15Integration.test.tsx
- src/__tests__/screens/todayDiaryFirst.test.tsx
- src/__tests__/screens/todayReto.test.tsx
- src/__tests__/screens/trainingInProgress.test.tsx
- src/__tests__/screens/trainingSimpleApprovedUx.test.tsx
- src/components/__tests__/GlobalBottomNav.test.tsx
- src/components/__tests__/a11yAuditFixes.test.tsx
- src/components/__tests__/a11yPoint87.test.tsx
- src/components/__tests__/a11yPressables.test.ts
- src/components/__tests__/a11yRound2.test.tsx
- src/components/__tests__/areaHeaderA11y.test.tsx
- src/components/__tests__/chatOffHours.test.tsx
- src/components/__tests__/chatPdfView.test.tsx
- src/components/__tests__/edButton.test.tsx
- src/components/__tests__/edTabBarLargeText.test.tsx
- src/components/__tests__/editorialA11y.test.tsx
- src/components/__tests__/exerciseMediaUnified.test.tsx
- src/components/__tests__/foodArtFallback.test.tsx
- src/components/__tests__/libraryPdfQaButton.test.tsx
- src/components/__tests__/logoCEntrance.test.tsx
- src/components/__tests__/macrosLockNoStore.test.ts
- src/components/__tests__/plansBannerA11y.test.tsx
- src/components/__tests__/plansWelcomeD1.test.tsx
- src/components/__tests__/profileBodyFat.test.tsx
- src/components/__tests__/regLayout.test.tsx
- src/components/__tests__/screenImage.test.tsx
- src/components/__tests__/sw15MapLabels.test.ts
- src/components/__tests__/topInsetCover.test.tsx
- src/components/__tests__/tuDiaCard.test.tsx
- src/components/__tests__/typography.test.tsx
- src/components/__tests__/typographyCap.test.ts
- src/data/foods-latam.test.ts
- src/i18n/__tests__/noSixteenWeeks.test.ts
- src/i18n/__tests__/translations.test.ts
- src/i18n/__tests__/untranslated.test.ts
- src/lib/__tests__/CheckInDraft.screen.test.tsx
- src/lib/__tests__/CheckInPhotos.screen.test.tsx
- src/lib/__tests__/CheckInScreen.test.tsx
- src/lib/__tests__/accessibility.test.ts
- src/lib/__tests__/aiReport.test.ts
- src/lib/__tests__/api.coverage.test.ts
- src/lib/__tests__/appearance.test.ts
- src/lib/__tests__/appearanceStore.test.ts
- src/lib/__tests__/audit-fixes.test.ts
- src/lib/__tests__/auditDataFixes.test.ts
- src/lib/__tests__/auditScreens.test.ts
- src/lib/__tests__/backup.sqlite.test.ts
- src/lib/__tests__/backupExclusionNative.coverage.test.ts
- src/lib/__tests__/backupKvAllowlist.test.ts
- src/lib/__tests__/backupOldVersions.sqlite.test.ts
- src/lib/__tests__/bodyFatRows.test.ts
- src/lib/__tests__/bottomTabs.test.ts
- src/lib/__tests__/brandText.test.ts
- src/lib/__tests__/centralFuses.test.ts
- src/lib/__tests__/credits.coverage.test.ts
- src/lib/__tests__/diagnostics.coverage.test.ts
- src/lib/__tests__/dominicanSearch.test.ts
- src/lib/__tests__/e2e.test.ts
- src/lib/__tests__/easConfig.test.ts
- src/lib/__tests__/espaldaV21.test.ts
- src/lib/__tests__/exercisesEsEn.test.ts
- src/lib/__tests__/fasting.sqlite.test.ts
- src/lib/__tests__/files.coverage.test.ts
- src/lib/__tests__/foodEnergyCatalog.test.ts
- src/lib/__tests__/foodLimits.test.ts
- src/lib/__tests__/foodQualityReason.test.ts
- src/lib/__tests__/foods.coverage.test.ts
- src/lib/__tests__/format.coverage.test.ts
- src/lib/__tests__/formatPercent.test.ts
- src/lib/__tests__/genericFoodsV21.test.ts
- src/lib/__tests__/glossaryTerms.test.ts
- src/lib/__tests__/guide.sqlite.test.ts
- src/lib/__tests__/guideTemplateRuntime.coverage.test.ts
- src/lib/__tests__/guideTemplateSync.coverage.test.ts
- src/lib/__tests__/headerLayout.test.ts
- src/lib/__tests__/keyboardReveal.test.ts
- src/lib/__tests__/legacyRoutines.sqlite.test.ts
- src/lib/__tests__/legacyWorkoutSets.sqlite.test.ts
- src/lib/__tests__/libraryPdfPackaging.test.js
- src/lib/__tests__/loadGuard.test.ts
- src/lib/__tests__/logic.test.ts
- src/lib/__tests__/lowMemoryRelief.test.ts
- src/lib/__tests__/macrosQaBuild.test.ts
- src/lib/__tests__/macrosSafety.test.ts
- src/lib/__tests__/meals.coverage.test.ts
- src/lib/__tests__/meals.sqlite.test.ts
- src/lib/__tests__/micros.sqlite.test.ts
- src/lib/__tests__/muscleLibrary.test.ts
- src/lib/__tests__/navigationShell.test.ts
- src/lib/__tests__/noMedicalClaims.test.ts
- src/lib/__tests__/offPlausibility.test.ts
- src/lib/__tests__/openfoodfactsNetwork.test.ts
- src/lib/__tests__/ownExerciseMedia.test.ts
- src/lib/__tests__/pendingPhotos.coverage.test.ts
- src/lib/__tests__/pendingPhotos.test.ts
- src/lib/__tests__/pendingServerDelete.test.ts
- src/lib/__tests__/phase5-ui.test.ts
- src/lib/__tests__/phoneBackup.test.ts
- src/lib/__tests__/planRoutineImport.sqlite.test.ts
- src/lib/__tests__/planSync.sqlite.test.ts
- src/lib/__tests__/planSyncRunner.coverage.test.ts
- src/lib/__tests__/plansDecisions.test.ts
- src/lib/__tests__/plansSigningKeyScript.test.ts
- src/lib/__tests__/plateDraftStore.test.ts
- src/lib/__tests__/portions.sqlite.test.ts
- src/lib/__tests__/previewNotesOnlyInPreview.test.ts
- src/lib/__tests__/progress.sqlite.test.ts
- src/lib/__tests__/purchases.coverage.test.ts
- src/lib/__tests__/qaIsolation.test.ts
- src/lib/__tests__/registrarIcons.test.ts
- src/lib/__tests__/renewalDue.test.tsx
- src/lib/__tests__/reviewDemoPlan.test.ts
- src/lib/__tests__/screenFreeze.test.ts
- src/lib/__tests__/secureApiUrl.test.ts
- src/lib/__tests__/semaforo16bReport.test.ts
- src/lib/__tests__/semaforoExport.test.ts
- src/lib/__tests__/sourceDisplayName.test.ts
- src/lib/__tests__/sqlite-integrity.test.ts
- src/lib/__tests__/startupLink.test.ts
- src/lib/__tests__/startupPlans.test.tsx
- src/lib/__tests__/storeDocsCatalog.test.ts
- src/lib/__tests__/storeStubs.test.ts
- src/lib/__tests__/stress-app.test.ts
- src/lib/__tests__/supplementAkaEn.test.ts
- src/lib/__tests__/supplementAuditRules.test.ts
- src/lib/__tests__/supplementConsistency.test.ts
- src/lib/__tests__/supplementLinks.test.ts
- src/lib/__tests__/supplementPerUse.test.ts
- src/lib/__tests__/supplementPhotoRights.test.ts
- src/lib/__tests__/supplementWords.test.ts
- src/lib/__tests__/tabLayout.test.ts
- src/lib/__tests__/textFit.test.ts
- src/lib/__tests__/twoCoaches.test.ts
- src/lib/__tests__/webLayout.test.ts
- src/lib/__tests__/workoutAccountBoundary.sqlite.test.ts
- src/lib/__tests__/workoutSetLimits.test.ts
- src/lib/__tests__/workoutSets.sqlite.test.ts
- src/testSupport/sqliteDb.ts
- src/theme/__tests__/contrast.test.ts
- src/theme/__tests__/edType.test.ts
- src/theme/__tests__/italicFont.test.ts
- src/theme/__tests__/systemScheme.test.tsx
- src/theme/__tests__/typeRoles.test.ts

