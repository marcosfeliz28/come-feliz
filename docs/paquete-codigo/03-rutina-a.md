# Come Feliz — paquete 03-rutina-a: Rutina, ejercicios, mapa corporal y registros de medios

Candidato: `wt/cand18` (65185ba7). Parte 1 de 2 de esta área.
Formato: cada archivo va tras `### FILE: <ruta> (commit <sha del último cambio>)` y lleva numeración `  N| código`. Cita siempre `archivo:línea`. Si algo no está aquí, di «no está en el paquete».

Archivos de este paquete:
- src/app/(tabs)/training.tsx
- src/app/exercise.tsx
- src/app/exercises.tsx
- src/app/routine-edit.tsx
- src/app/routine-run.tsx
- src/app/routines.tsx
- src/app/training-in-progress.tsx
- src/app/workout-agenda.tsx
- src/app/workout-exercise.tsx
- src/app/workout-library.tsx
- src/app/workout-map.tsx
- src/app/workout-tools.tsx
- src/app/workout.tsx
- src/components/Atlas3D.tsx
- src/components/BodyMap.tsx
- src/components/ExerciseDemo.tsx
- src/components/ExerciseImage.tsx
- src/components/ExerciseThumb.tsx
- src/components/LegacyRoutinesCard.tsx
- src/components/LibraryPdfQaButton.tsx
- src/components/OwnExerciseMedia.tsx
- src/components/SetLog.tsx
- src/components/Sw15BodyMap.tsx
- src/components/Sw15ExerciseLibraryRow.tsx
- src/components/Sw15ExerciseMedia.tsx
- src/components/TrainingRunBridgeLauncher.tsx
- src/components/ZoneCards.tsx
- src/components/zoneDetailEditorial.tsx
- src/data/espaldaV21Thumbs.ts
- src/data/exerciseImages.ts

---

### FILE: src/app/(tabs)/training.tsx (commit b81cd5c0)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { router, type Href } from 'expo-router';
  3| import { useTranslation } from 'react-i18next';
  4| import { Pressable, View, useWindowDimensions } from 'react-native';
  5| 
  6| import { HIGGSFIELD_OBJECTS, TANDA3_OBJECTS } from '../../components/approvedObjects';
  7| import { ListRow, ServiceHeading } from '../../components/coachServicesEditorial';
  8| import { DisplayText, ED, EdBrand, EdScreen } from '../../components/editorial';
  9| import { Text } from '../../components/typography';
 10| import { BRAND, FEATURES } from '../../config';
 11| import { currentLocale } from '../../i18n';
 12| import { libraryAvailable, libraryExercises } from '../../lib/exerciseLibrary';
 13| import { useAdvanced } from '../../store/app';
 14| import { DENSITY, font, isWide, useColors } from '../../theme';
 15| 
 16| type Tile = { key: string; href: Href; icon: keyof typeof Ionicons.glyphMap };
 17| 
 18| const tileKey = 'areas.training.explore.tiles.';
 19| const stepKey = 'areas.training.explore.steps.';
 20| const logDestination = { key: 'log', href: { pathname: '/workout-library', params: { intent: 'log' } }, icon: 'create-outline' } as const satisfies Tile;
 21| 
 22| const routineDestination = { key: 'routines', href: '/routines', icon: 'list-outline' } as const satisfies Tile;
 23| const exerciseDestination = { key: 'exercises', href: '/workout-library', icon: 'barbell-outline' } as const satisfies Tile;
 24| const mapDestination = { key: 'map', href: '/workout-map', icon: 'body-outline' } as const satisfies Tile;
 25| const recordsDestination = { key: 'records', href: '/records', icon: 'trophy-outline' } as const satisfies Tile;
 26| 
 27| const destinations: readonly Tile[] = [
 28|   routineDestination,
 29|   exerciseDestination,
 30|   mapDestination,
 31|   { key: 'create', href: '/routine-edit', icon: 'add-outline' },
 32|   logDestination,
 33|   recordsDestination,
 34|   { key: 'agenda', href: '/workout-agenda', icon: 'calendar-outline' },
 35|   { key: 'progress', href: '/progress', icon: 'analytics-outline' },
 36|   { key: 'tools', href: '/workout-tools', icon: 'construct-outline' },
 37| ];
 38| 
 39| export default function TrainingScreen() {
 40|   const { t } = useTranslation();
 41|   const c = useColors();
 42|   const advanced = useAdvanced();
 43|   const es = currentLocale() === 'es';
 44|   const { width, fontScale } = useWindowDimensions();
 45|   // With the icon beside the title, a narrow phone (under 360) with text above Normal takes one column so «ejercicios» never breaks.
 46|   const largeType = fontScale > 1.4 || font.body >= 22 || (width < 360 && font.body * Math.max(1, fontScale) > 16);
 47|   const columns = width >= 320 && !largeType ? 2 : 1;
 48|   // Laptop, tablet, web (768 dp and wider): the advanced grid takes three columns, the simple one puts its cards in pairs.
 49|   const wide = isWide(width);
 50|   const coach = BRAND.coachName.split(' ')[0];
 51|   const steps = [
 52|     { key: 'routines', href: '/routines' } as const,
 53|     { key: 'agenda', href: '/workout-agenda' } as const,
 54|     logDestination,
 55|     { key: 'records', href: '/records' } as const,
 56|   ];
 57| 
 58|   const renderTile = (tile: Tile, priority = false, fullWidth = false) => {
 59|     const logging = tile.key === 'log';
 60|     const title = !advanced && tile.key === 'routines'
 61|       ? (es ? 'Mis rutinas' : 'My routines')
 62|       : !advanced && tile.key === 'exercises'
 63|         ? (es ? 'Lista de ejercicios' : 'Exercise list')
 64|         : t(tileKey + tile.key);
 65|     const hint = logging ? t(stepKey + 'log') : undefined;
 66| 
 67|     return (
 68|       <Pressable
 69|         key={tile.key}
 70|         accessibilityRole="button"
 71|         accessibilityLabel={title}
 72|         accessibilityHint={hint}
 73|         onPress={() => router.push(tile.href)}
 74|         style={({ pressed }) => ({
 75|           width: wide ? (advanced ? '31%' : '48%') : fullWidth || priority || columns === 1 ? '100%' : '47%',
 76|           // Density (owner, Dec 2026): the icon sits beside the title, so a card is 60 instead of 76 (48 for the plain ones).
 77|           flexGrow: 1, minHeight: priority || advanced ? DENSITY.card : 48,
 78|           borderWidth: 1, borderRadius: ED.cardRadius,
 79|           borderColor: priority ? c.primary : c.border, backgroundColor: c.edCard,
 80|           paddingHorizontal: 12, paddingVertical: 8, gap: 10, flexDirection: 'row', alignItems: 'center', opacity: pressed ? 0.7 : 1,
 81|         })}
 82|       >
 83|         <Ionicons name={tile.icon} size={20} color={c.primary} accessible={false} importantForAccessibility="no" />
 84|         <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
 85|           <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{title}</Text>
 86|           {hint && <Text style={{ color: c.text, fontSize: font.body }}>{hint}</Text>}
 87|         </View>
 88|       </Pressable>
 89|     );
 90|   };
 91| 
 92|   return (
 93|     <EdScreen dense wide>
 94|       <EdBrand look="split" />
 95|       <View style={{ paddingHorizontal: ED.margin, paddingTop: DENSITY.item, gap: DENSITY.section }}>
 96|         <ServiceHeading eyebrow={t('areas.training.eyebrow')} title={t('areas.training.explore.title')} subtitle={t('areas.training.explore.subtitle')} />
 97|         {advanced ? (
 98|           <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: DENSITY.item }}>
 99|             {destinations.map((tile) => renderTile(tile))}
100|           </View>
101|         ) : wide ? (
102|           <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: DENSITY.item }}>
103|             {renderTile(routineDestination, true)}
104|             {renderTile(mapDestination)}
105|             {renderTile(exerciseDestination)}
106|             {renderTile(logDestination)}
107|             {renderTile(recordsDestination)}
108|           </View>
109|         ) : (
110|           <View style={{ gap: DENSITY.item + 2 }}>
111|             {renderTile(routineDestination, true)}
112|             <View style={{ gap: 6 }}>
113|               <DisplayText accessibilityRole="header" style={{ color: c.text, fontSize: font.body }}>
114|                 {es ? 'Explorar' : 'Explore'}
115|               </DisplayText>
116|               <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: DENSITY.item }}>
117|                 {renderTile(mapDestination)}
118|                 {renderTile(exerciseDestination)}
119|               </View>
120|             </View>
121|             {renderTile(logDestination, false, true)}
122|             {renderTile(recordsDestination, false, true)}
123|           </View>
124|         )}
125|         {advanced && <View style={{ gap: 6 }}>
126|           <DisplayText accessibilityRole="header" style={{ color: c.text, fontSize: font.title }}>{t('areas.training.explore.guide')}</DisplayText>
127|           {steps.map((tile, index) => (
128|             <ListRow key={tile.key} first={index === 0} icon="planes"
129|               title={String(index + 1) + '. ' + t(tileKey + tile.key)}
130|               text={t(stepKey + tile.key)}
131|               end="arrow" onPress={() => router.push(tile.href)} />
132|           ))}
133|         </View>}
134|         <View>
135|           <ListRow
136|             icon="mensajes" photo={HIGGSFIELD_OBJECTS.workout} title={t('areas.training.coachTitle', { coach })}
137|             text={t(FEATURES.chat ? 'areas.training.coachText' : 'areas.training.coachSoon', { coach })}
138|             end="arrow" onPress={() => (FEATURES.chat ? router.push('/my-plan') : router.navigate('/plans'))}
139|           />
140|           {advanced && FEATURES.plansPreview && libraryAvailable() && (
141|             <ListRow first={false} icon="planes" photo={TANDA3_OBJECTS.inv28.row} title={t('plans.library.title')}
142|               text={t('plans.library.card', { count: libraryExercises().length })} end="arrow" onPress={() => router.push('/exercises')} />
143|           )}
144|         </View>
145|       </View>
146|     </EdScreen>
147|   );
148| }
```

### FILE: src/app/exercise.tsx (commit 33b50202)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
  3| import { useCallback, useState } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { Pressable, useWindowDimensions, View } from 'react-native';
  6| 
  7| import { ExerciseDemo, useDemoSlot } from '../components/ExerciseDemo';
  8| import { exerciseDrawings, ExerciseImage, libraryPoster, muscleImage, RepdbCredit } from '../components/ExerciseImage';
  9| import { GBody, GButton, GCard, GEyebrow, GPill, GTitle, GalaxyScreen } from '../components/Galaxy';
 10| import { Text } from '../components/typography';
 11| import { FEATURES } from '../config';
 12| import { currentLocale } from '../i18n';
 13| import { libraryExercise } from '../lib/exerciseLibrary';
 14| import { DEFAULT_CHARACTER, guideVideo, isCharacter } from '../lib/exerciseVideos';
 15| import { exercise } from '../lib/guideExample';
 16| import { useReducedMotion } from '../lib/motion';
 17| import { ownExercise } from '../lib/ownExercises';
 18| import { font, screenPadding, spacing } from '../theme';
 19| import { ACCENTS, galaxy } from '../theme/galaxy';
 20| import { ScreenImage } from '../components/ScreenImage';
 21| 
 22| /**
 23|  * One exercise (owner's requests of 4 October 2026): RepDB's drawing doing it, start and end taking
 24|  * turns in a loop, the muscles it works, the steps and tips. Opened from the guide (`guide`: the
 25|  * guide's exercise, with `rx`, what the routine asks) or from the library (`id`). With «reduce
 26|  * motion» it does not start by itself; the person can still play it. It stops when the screen is left.
 27|  */
 28| export default function ExerciseScreen() {
 29|   const { t } = useTranslation();
 30|   const locale = currentLocale();
 31|   const params = useLocalSearchParams<{ id?: string; guide?: string; rx?: string; character?: string; easier?: string }>();
 32|   const fromGuide = typeof params.guide === 'string' ? exercise(params.guide) : undefined;
 33|   // From the guide: the video of the character and version the card showed (the easier version only
 34|   // where the guide names one).
 35|   const easier = params.easier === '1' && fromGuide?.easierLibrary !== undefined;
 36|   const character = isCharacter(params.character) ? params.character : DEFAULT_CHARACTER;
 37|   const video = fromGuide ? guideVideo(fromGuide.id, character, easier) : null;
 38|   const item = libraryExercise((easier ? fromGuide?.easierLibrary : fromGuide?.library) ?? (typeof params.id === 'string' ? params.id : ''));
 39|   const demo = useDemoSlot();
 40|   const reduced = useReducedMotion();
 41|   const [choice, setChoice] = useState<boolean | null>(null);
 42|   const [focused, setFocused] = useState(true);
 43|   const { width } = useWindowDimensions();
 44| 
 45|   useFocusEffect(
 46|     useCallback(() => {
 47|       setFocused(true);
 48|       return () => setFocused(false);
 49|     }, []),
 50|   );
 51| 
 52|   // Never a blank screen (QA 35: the QA build has plans off and no RepDB): say why, and offer the app's own exercise
 53|   // page when the same movement exists there.
 54|   if (!FEATURES.plansPreview || !item) {
 55|     const own = ownExercise(fromGuide?.id ?? (typeof params.id === 'string' ? params.id : ''));
 56|     return (
 57|       <GalaxyScreen>
 58|         <GBody muted>{t(FEATURES.plansPreview ? 'plans.exercise.missing' : 'plans.exercise.plansOff')}</GBody>
 59|         {own && (
 60|           <GButton
 61|             variant="secondary"
 62|             icon="barbell-outline"
 63|             title={t('plans.exercise.openOwn', { exercise: own.name[locale] })}
 64|             onPress={() => router.replace({ pathname: '/workout-exercise', params: { id: own.id } })}
 65|           />
 66|         )}
 67|       </GalaxyScreen>
 68|     );
 69|   }
 70| 
 71|   // With a video, the video shows the movement and RepDB's drawings stay out; with the owner's own poster, the poster replaces them.
 72|   const twoFrames = !video && !libraryPoster(item.id) && exerciseDrawings(item.id).length > 1;
 73|   const playing = twoFrames && focused && (choice ?? !reduced);
 74|   const guideName = fromGuide?.name[locale];
 75|   const name = guideName ? (easier ? t('plans.demo.easierName', { exercise: guideName }) : guideName) : item.name[locale];
 76|   const inner = width - screenPadding(width) * 2 - spacing.lg * 2;
 77|   const big = Math.min(inner, 360);
 78|   const small = Math.min((inner - spacing.md) / 2 - spacing.lg, 160);
 79|   const toggle = () => setChoice(!playing);
 80|   const rx = typeof params.rx === 'string' && params.rx.length > 0 ? params.rx : null;
 81|   const label = (group: string, key: string) => t(`plans.library.${group}.${key}`, { defaultValue: key.replace(/_/g, ' ') });
 82|   const mapped = item.primary.filter((m) => muscleImage(m));
 83| 
 84|   return (
 85|     <GalaxyScreen>
 86|       <View style={{ gap: spacing.xs }}>
 87|         <GEyebrow color={galaxy.moveText}>{t('plans.exercise.eyebrow')}</GEyebrow>
 88|         <GTitle>{name}</GTitle>
 89|         {fromGuide && item.name[locale].toLowerCase() !== name.toLowerCase() && <GBody muted size={font.small}>{item.name[locale]}</GBody>}
 90|       </View>
 91|       <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
 92|         {rx && <GPill accent="move" icon="repeat-outline" label={rx} />}
 93|         <GPill accent="health" icon="barbell-outline" label={label('equipment', item.equipment)} />
 94|         <GPill accent="gold" icon="speedometer-outline" label={label('levels', item.level)} />
 95|         {item.unilateral && <GPill accent="food" icon="swap-horizontal-outline" label={t('plans.library.unilateral')} />}
 96|       </View>
 97| 
 98|       {video ? (
 99|         <GCard accent="move">
100|           <ExerciseDemo media={video} label={name} active={demo.active === 'page'} onPlay={() => demo.play('page')} onStop={demo.stop} />
101|           <GBody muted size={font.small}>
102|             {t('plans.demo.note')}
103|           </GBody>
104|         </GCard>
105|       ) : (
106|         <GCard accent="move" style={{ alignItems: 'center' }}>
107|           {twoFrames ? (
108|             <Pressable
109|               onPress={toggle}
110|               accessibilityRole="button"
111|               accessibilityLabel={t(playing ? 'plans.exercise.pauseLabel' : 'plans.exercise.playLabel', { exercise: name })}
112|               style={{ alignItems: 'center', justifyContent: 'center' }}
113|             >
114|               <ExerciseImage id={item.id} size={big} playing={playing} radius={20} />
115|               {!playing && (
116|                 <View style={{ position: 'absolute', width: 64, height: 64, borderRadius: 32, backgroundColor: galaxy.button, alignItems: 'center', justifyContent: 'center', opacity: 0.92 }}>
117|                   <Ionicons name="play" size={30} color={galaxy.onButton} style={{ marginLeft: 4 }} accessibilityElementsHidden importantForAccessibility="no" />
118|                 </View>
119|               )}
120|             </Pressable>
121|           ) : (
122|             <ExerciseImage id={item.id} size={big} radius={20} />
123|           )}
124|           {twoFrames && (
125|             <GButton variant="secondary" small icon={playing ? 'pause' : 'play'} title={t(playing ? 'plans.exercise.pause' : 'plans.exercise.play')} onPress={toggle} />
126|           )}
127|           {twoFrames && reduced && <GBody muted size={font.small}>{t('plans.exercise.reducedNote')}</GBody>}
128|         </GCard>
129|       )}
130| 
131|       {twoFrames && (
132|         <View style={{ flexDirection: 'row', gap: spacing.md }}>
133|           {([0, 1] as const).map((frame) => (
134|             <GCard key={frame} style={{ flex: 1, alignItems: 'center', gap: spacing.sm }}>
135|               <ExerciseImage id={item.id} size={small} frame={frame} />
136|               <Text style={{ color: galaxy.text, fontSize: font.small, fontWeight: '600' }}>{t(frame === 0 ? 'plans.exercise.start' : 'plans.exercise.end')}</Text>
137|             </GCard>
138|           ))}
139|         </View>
140|       )}
141| 
142|       <GCard>
143|         <Text accessibilityRole="header" style={{ color: galaxy.text, fontSize: font.large, fontWeight: '600' }}>
144|           {t('plans.exercise.muscles')}
145|         </Text>
146|         {mapped.length > 0 && (
147|           <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
148|             {mapped.map((m) => (
149|               <View key={m} style={{ width: 96, alignItems: 'center', gap: 4 }}>
150|                 <ScreenImage resizeMethod="resize" source={muscleImage(m)} style={{ width: 88, height: 88 }} resizeMode="contain" accessible={false} />
151|                 <Text style={{ color: galaxy.text, fontSize: font.small, fontWeight: '600', textAlign: 'center' }}>{label('muscles', m)}</Text>
152|               </View>
153|             ))}
154|           </View>
155|         )}
156|         {item.primary.length > mapped.length && (
157|           <GBody>{item.primary.filter((m) => !muscleImage(m)).map((m) => label('muscles', m)).join(', ')}</GBody>
158|         )}
159|         {item.secondary.length > 0 && (
160|           <GBody muted size={font.small}>
161|             {t('plans.exercise.alsoWorks', { list: item.secondary.map((m) => label('muscles', m)).join(', ') })}
162|           </GBody>
163|         )}
164|       </GCard>
165| 
166|       <GCard>
167|         <Text accessibilityRole="header" style={{ color: galaxy.text, fontSize: font.large, fontWeight: '600' }}>
168|           {t('plans.exercise.how')}
169|         </Text>
170|         {item.steps[locale].map((step, i) => (
171|           <View key={i} style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' }}>
172|             <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: ACCENTS.move.soft, alignItems: 'center', justifyContent: 'center' }}>
173|               <Text style={{ color: ACCENTS.move.text, fontSize: font.small, fontWeight: '600' }}>{i + 1}</Text>
174|             </View>
175|             <Text style={{ flex: 1, color: galaxy.text, fontSize: font.body, lineHeight: Math.round(font.body * 1.4) }}>{step}</Text>
176|           </View>
177|         ))}
178|       </GCard>
179| 
180|       {item.tips[locale].length > 0 && (
181|         <GCard>
182|           <Text accessibilityRole="header" style={{ color: galaxy.text, fontSize: font.large, fontWeight: '600' }}>
183|             {t('plans.exercise.tips')}
184|           </Text>
185|           {item.tips[locale].map((tip, i) => (
186|             <View key={i} style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' }}>
187|               <Ionicons name="bulb-outline" size={20} color={galaxy.gold} style={{ marginTop: 1 }} accessibilityElementsHidden importantForAccessibility="no" />
188|               <Text style={{ flex: 1, color: galaxy.text, fontSize: font.body, lineHeight: Math.round(font.body * 1.4) }}>{tip}</Text>
189|             </View>
190|           ))}
191|         </GCard>
192|       )}
193| 
194|       <GPill accent="food" icon="hand-left-outline" label={t('plans.guide.painStop')} />
195|       <GBody muted size={font.small}>
196|         {t('plans.exercise.note')}
197|       </GBody>
198|       <RepdbCredit />
199|     </GalaxyScreen>
200|   );
201| }
```

### FILE: src/app/exercises.tsx (commit b81cd5c0)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { router } from 'expo-router';
  3| import { useMemo, useState } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { Pressable, ScrollView, TextInput, View } from 'react-native';
  6| 
  7| import { ExerciseImage, libraryPoster, RepdbCredit } from '../components/ExerciseImage';
  8| import { GBody, GButton, GChip, GEyebrow, GTitle, GalaxyScreen } from '../components/Galaxy';
  9| import { Text } from '../components/typography';
 10| import { FEATURES } from '../config';
 11| import { currentLocale } from '../i18n';
 12| import { GEAR, gearOf, libraryAvailable, libraryExercises, searchLibrary, ZONES, type Gear, type LibraryExercise, type Zone } from '../lib/exerciseLibrary';
 13| import { font, spacing } from '../theme';
 14| import { galaxy, galaxyRadius } from '../theme/galaxy';
 15| 
 16| /** Rows shown at a time: the list grows with «show more», so a phone never draws 609 at once. */
 17| const PAGE = 30;
 18| 
 19| /**
 20|  * The exercise library (owner's request, 4 October 2026: «todos los ejercicios»): the 609 exercises of
 21|  * the RepDB free tier, searched by name in Spanish or English and filtered by zone and equipment.
 22|  * Each one opens its page with the drawing, muscles and steps.
 23|  */
 24| export default function ExercisesScreen() {
 25|   const { t } = useTranslation();
 26|   const locale = currentLocale();
 27|   const [query, setQuery] = useState('');
 28|   const [zone, setZone] = useState<Zone | null>(null);
 29|   const [gear, setGear] = useState<Gear | null>(null);
 30|   const [shown, setShown] = useState(PAGE);
 31|   const found = useMemo(() => searchLibrary(query, { zone, gear, locale }), [query, zone, gear, locale]);
 32| 
 33|   if (!FEATURES.plansPreview) return null;
 34| 
 35|   // No content shipped (store build): say so, instead of «0 ejercicios» and a search-result message, and no RepDB credit.
 36|   if (!libraryAvailable()) {
 37|     return (
 38|       <GalaxyScreen>
 39|         <View style={{ gap: spacing.sm }}>
 40|           <GEyebrow color={galaxy.moveText}>{t('plans.library.eyebrow')}</GEyebrow>
 41|           <GTitle>{t('plans.library.title')}</GTitle>
 42|           <GBody muted>{t('plans.library.unavailable')}</GBody>
 43|         </View>
 44|       </GalaxyScreen>
 45|     );
 46|   }
 47| 
 48|   const total = libraryExercises().length;
 49|   const reset = (apply: () => void) => {
 50|     apply();
 51|     setShown(PAGE);
 52|   };
 53|   const filtered = query.trim() !== '' || zone !== null || gear !== null;
 54| 
 55|   return (
 56|     <GalaxyScreen>
 57|       <View style={{ gap: spacing.sm }}>
 58|         <GEyebrow color={galaxy.moveText}>{t('plans.library.eyebrow')}</GEyebrow>
 59|         <GTitle>{t('plans.library.title')}</GTitle>
 60|         <GBody muted>{t('plans.library.subtitle', { count: total })}</GBody>
 61|       </View>
 62| 
 63|       <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 52, paddingHorizontal: spacing.md, borderRadius: galaxyRadius.control, borderWidth: 1, borderColor: galaxy.border, backgroundColor: galaxy.raised }}>
 64|         <Ionicons name="search" size={20} color={galaxy.textMuted} accessibilityElementsHidden importantForAccessibility="no" />
 65|         <TextInput
 66|           value={query}
 67|           onChangeText={(text) => reset(() => setQuery(text))}
 68|           placeholder={t('plans.library.search')}
 69|           placeholderTextColor={galaxy.textMuted}
 70|           accessibilityLabel={t('plans.library.search')}
 71|           autoCorrect={false}
 72|           autoCapitalize="none"
 73|           returnKeyType="search"
 74|           style={{ flex: 1, minHeight: 44, color: galaxy.text, fontSize: font.body, paddingVertical: spacing.sm }}
 75|         />
 76|         {query !== '' && (
 77|           <Pressable onPress={() => reset(() => setQuery(''))} accessibilityRole="button" accessibilityLabel={t('plans.library.clearSearch')} hitSlop={10} style={{ minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}>
 78|             <Ionicons name="close-circle" size={20} color={galaxy.textMuted} accessibilityElementsHidden importantForAccessibility="no" />
 79|           </Pressable>
 80|         )}
 81|       </View>
 82| 
 83|       <ChipRow
 84|         title={t('plans.library.zoneTitle')}
 85|         options={ZONES}
 86|         value={zone}
 87|         label={(z) => t(`plans.library.zones.${z}`)}
 88|         onChange={(z) => reset(() => setZone(z))}
 89|         allLabel={t('plans.library.all')}
 90|       />
 91|       <ChipRow
 92|         title={t('plans.library.gearTitle')}
 93|         options={GEAR}
 94|         value={gear}
 95|         label={(g) => t(`plans.library.gear.${g}`)}
 96|         onChange={(g) => reset(() => setGear(g))}
 97|         allLabel={t('plans.library.all')}
 98|       />
 99| 
100|       <Text accessibilityLiveRegion="polite" style={{ color: galaxy.textMuted, fontSize: font.meta }}>
101|         {t('plans.library.count', { count: found.length })}
102|       </Text>
103| 
104|       {found.length === 0 ? (
105|         <View style={{ gap: spacing.md, alignItems: 'flex-start' }}>
106|           <GBody>{t('plans.library.empty')}</GBody>
107|           {filtered && <GButton variant="secondary" small icon="refresh" title={t('plans.library.clearAll')} onPress={() => reset(() => (setQuery(''), setZone(null), setGear(null)))} />}
108|         </View>
109|       ) : (
110|         <View style={{ gap: spacing.sm }}>
111|           {found.slice(0, shown).map((e) => (
112|             <ExerciseRow key={e.id} item={e} />
113|           ))}
114|         </View>
115|       )}
116|       {found.length > shown && (
117|         <GButton variant="secondary" icon="chevron-down" title={t('plans.library.more', { count: Math.min(PAGE, found.length - shown), left: found.length - shown })} onPress={() => setShown(shown + PAGE)} />
118|       )}
119| 
120|       <GBody muted size={font.small}>
121|         {t('plans.library.note')}
122|       </GBody>
123|       <RepdbCredit />
124|     </GalaxyScreen>
125|   );
126| }
127| 
128| /** One filter: «All» and each option, on a line that scrolls sideways. */
129| function ChipRow<T extends string>({
130|   title,
131|   options,
132|   value,
133|   label,
134|   onChange,
135|   allLabel,
136| }: {
137|   title: string;
138|   options: readonly T[];
139|   value: T | null;
140|   label: (option: T) => string;
141|   onChange: (option: T | null) => void;
142|   allLabel: string;
143| }) {
144|   return (
145|     <View style={{ gap: spacing.xs }}>
146|       <Text accessibilityRole="header" style={{ color: galaxy.text, fontSize: font.small, fontWeight: '600' }}>
147|         {title}
148|       </Text>
149|       <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm, paddingRight: spacing.md }}>
150|         <GChip label={allLabel} selected={value === null} onPress={() => onChange(null)} accessibilityLabel={`${title}: ${allLabel}`} />
151|         {options.map((option) => (
152|           <GChip key={option} label={label(option)} selected={value === option} onPress={() => onChange(value === option ? null : option)} accessibilityLabel={`${title}: ${label(option)}`} />
153|         ))}
154|       </ScrollView>
155|     </View>
156|   );
157| }
158| 
159| function ExerciseRow({ item }: { item: LibraryExercise }) {
160|   const { t } = useTranslation();
161|   const locale = currentLocale();
162|   const name = item.name[locale];
163|   const meta = [t(`plans.library.gear.${gearOf(item)}`), t(`plans.library.levels.${item.level}`, { defaultValue: item.level })].join(' · ');
164|   return (
165|     <Pressable
166|       onPress={() => router.push({ pathname: '/exercise', params: { id: item.id } })}
167|       accessibilityRole="button"
168|       accessibilityLabel={`${name}. ${meta}`}
169|       style={({ pressed }) => ({
170|         flexDirection: 'row',
171|         alignItems: 'center',
172|         gap: spacing.md,
173|         padding: spacing.sm,
174|         borderRadius: galaxyRadius.control,
175|         borderWidth: 1,
176|         borderColor: galaxy.border,
177|         backgroundColor: galaxy.card,
178|         opacity: pressed ? 0.8 : 1,
179|       })}
180|     >
181|       <ExerciseImage id={item.id} size={libraryPoster(item.id) ? 96 : 64} radius={12} />
182|       <View style={{ flex: 1, gap: 2 }}>
183|         <Text style={{ color: galaxy.text, fontSize: font.body, fontWeight: '600' }}>{name}</Text>
184|         <Text style={{ color: galaxy.textMuted, fontSize: font.meta }}>{meta}</Text>
185|       </View>
186|       <Ionicons name="chevron-forward" size={20} color={galaxy.textMuted} accessibilityElementsHidden importantForAccessibility="no" />
187|     </Pressable>
188|   );
189| }
```

### FILE: src/app/routine-edit.tsx (commit b81cd5c0)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { router, Stack, useLocalSearchParams } from 'expo-router';
  3| import { useCallback, useEffect, useRef, useState } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { Alert, View } from 'react-native';
  6| 
  7| import { ExerciseThumb } from '../components/ExerciseThumb';
  8| import { Text } from '../components/typography';
  9| import { Button, Card, EmptyState, ErrorNote, Field, IconButton, ListRow, Loading, PageHeader, Screen, SectionTitle, Small } from '../components/ui';
 10| import { currentLocale } from '../i18n';
 11| import { exerciseThumb } from '../lib/exerciseThumb';
 12| import { loadKeepingData } from '../lib/loadGuard';
 13| import { canonicalOwnId, ownExercise, searchOwn } from '../lib/ownExercises';
 14| import { openPersonalRoutineUiSession, savePersonalRoutineUiSession, type PersonalRoutineUiSession } from '../lib/personalRoutineUi';
 15| import { draftProblem, addRoutine, moveItem, ROUTINE_LIMITS, type Routine, type RoutineDraft, type RoutineItem, updateRoutine } from '../lib/routines';
 16| import { newRoutineId } from '../lib/routineStore';
 17| import { timedUnit } from '../lib/workoutDisplay';
 18| import { useApp } from '../store/app';
 19| import { font, spacing, useColors } from '../theme';
 20| 
 21| /**
 22|  * One item as typed: the numbers stay text until the routine is saved, so a half-typed value is shown, not lost.
 23|  * `key` is the item's own id (stable while the list is reordered). `timed` is kept from the stored item: an exercise
 24|  * that left the library can't be looked up, so its kind (seconds or reps) must not change when the routine is saved.
 25|  */
 26| type Draft = { key: string; exercise: string; setsText: string; valueText: string; timed: boolean };
 27| 
 28| const isTimed = (exercise: string) => timedUnit(exercise) !== null;
 29| 
 30| const toDraft = (item: RoutineItem): Draft => ({
 31|   key: newRoutineId(),
 32|   exercise: item.exercise,
 33|   setsText: String(item.sets),
 34|   valueText: String(item.seconds ?? item.reps ?? ''),
 35|   timed: item.seconds !== undefined,
 36| });
 37| 
 38| /** A new item: 3 sets of 10 reps, or 30 seconds for a timed exercise. The person changes them. */
 39| const newDraft = (exercise: string): Draft => ({
 40|   key: newRoutineId(),
 41|   exercise,
 42|   setsText: '3',
 43|   valueText: isTimed(exercise) ? '30' : '10',
 44|   timed: isTimed(exercise),
 45| });
 46| 
 47| /** Empty text is «not set» (undefined); anything else that is not a whole number is NaN, which the check refuses. */
 48| const whole = (text: string): number | undefined => {
 49|   const raw = text.trim();
 50|   if (raw === '') return undefined;
 51|   return /^\d+$/.test(raw) ? Number(raw) : Number.NaN;
 52| };
 53| 
 54| const toItem = (d: Draft): RoutineItem => {
 55|   const sets = whole(d.setsText) ?? Number.NaN;
 56|   const value = whole(d.valueText);
 57|   const base: RoutineItem = { exercise: d.exercise, sets };
 58|   if (value === undefined) return base;
 59|   return d.timed ? { ...base, seconds: value } : { ...base, reps: value };
 60| };
 61| 
 62| /**
 63|  * Editor of one routine («Nueva rutina» or «Editar»): the name, the exercises in order (with sets and reps or seconds,
 64|  * moved up and down, or removed) and the library to add more. `add` puts an exercise in it when the screen opens.
 65|  * An exercise that is no longer in the library is shown as «no disponible», with its notice and a button to remove
 66|  * it: it stays in the routine until the person removes it.
 67|  */
 68| export default function RoutineEditScreen() {
 69|   const { t } = useTranslation();
 70|   const c = useColors();
 71|   const locale = currentLocale();
 72|   const touchData = useApp((s) => s.touchData);
 73|   const params = useLocalSearchParams<{ id?: string; add?: string }>();
 74|   const id = typeof params.id === 'string' ? params.id : null;
 75|   const addId = typeof params.add === 'string' ? params.add : null;
 76| 
 77|   const [routines, setRoutines] = useState<Routine[] | null>(null);
 78|   const [session, setSession] = useState<PersonalRoutineUiSession | null>(null);
 79|   const [notFound, setNotFound] = useState(false);
 80|   const [name, setName] = useState('');
 81|   const [drafts, setDrafts] = useState<Draft[]>([]);
 82|   const [addNotice, setAddNotice] = useState<'duplicate' | 'full' | null>(null);
 83|   const [query, setQuery] = useState('');
 84|   const [errorKey, setErrorKey] = useState<string | null>(null);
 85|   const [saving, setSaving] = useState(false);
 86|   /** The profile changed while editing: the draft stays visible and is saved only once the same profile is back. */
 87|   const [ownerChanged, setOwnerChanged] = useState(false);
 88| 
 89|   /** Reading the routines failed (not «it does not exist»): only the note is shown, never a blank form to save over it. */
 90|   const [loadError, setLoadError] = useState(false);
 91|   const alive = useRef(true);
 92|   const load = useCallback(() => {
 93|     void loadKeepingData(
 94|       openPersonalRoutineUiSession,
 95|       (opened) => {
 96|         const list = opened.routines;
 97|         setSession(opened);
 98|         const current = id ? list.find((r) => r.id === id) : undefined;
 99|         if (id && !current) {
100|           setNotFound(true);
101|           return;
102|         }
103|         setRoutines(list);
104|         setName(current?.name ?? '');
105|         const existing = (current?.items ?? []).map(toDraft);
106|         const selected = addId ? ownExercise(addId) : undefined;
107|         const canonical = selected ? canonicalOwnId(selected.id) : null;
108|         const alreadyThere = canonical !== null && existing.some((item) => ownExercise(item.exercise) && canonicalOwnId(item.exercise) === canonical);
109|         const fullForAdd = canonical !== null && existing.length >= ROUTINE_LIMITS.items;
110|         setAddNotice(alreadyThere ? 'duplicate' : fullForAdd ? 'full' : null);
111|         setDrafts(canonical && !alreadyThere && !fullForAdd ? [...existing, newDraft(canonical)] : existing);
112|       },
113|       setLoadError,
114|       () => alive.current,
115|     );
116|   }, [id, addId]);
117|   useEffect(() => {
118|     alive.current = true;
119|     load();
120|     return () => {
121|       alive.current = false;
122|     };
123|   }, [load]);
124| 
125|   if (loadError) {
126|     return (
127|       <Screen dense>
128|         <Stack.Screen options={{ title: '' }} />
129|         <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />
130|       </Screen>
131|     );
132|   }
133| 
134|   if (notFound) {
135|     return (
136|       <Screen dense>
137|         <Stack.Screen options={{ title: '' }} />
138|         <EmptyState icon="list-outline" text={t('routines.notFound')} />
139|       </Screen>
140|     );
141|   }
142|   if (!routines || !session) return <Loading />;
143| 
144|   const items = drafts.length;
145|   const full = items >= ROUTINE_LIMITS.items;
146|   const update = (key: string, patch: Partial<Draft>) => setDrafts((list) => list.map((d) => (d.key === key ? { ...d, ...patch } : d)));
147|   const removeItem = (key: string) => setDrafts((list) => list.filter((d) => d.key !== key));
148|   const addExercise = (exercise: string) => {
149|     if (full) {
150|       setErrorKey('routines.itemsFull');
151|       return;
152|     }
153|     setErrorKey(null);
154|     setDrafts((list) => [...list, newDraft(exercise)]);
155|   };
156| 
157|   /** The list after saving this draft into `list`: null when a new routine no longer fits, 'missing' when the edited one is gone. */
158|   const nextFor = (list: Routine[], draft: RoutineDraft, now: number): Routine[] | null | 'missing' => {
159|     if (id) return list.some((r) => r.id === id) ? updateRoutine(list, id, draft, now) : 'missing';
160|     // A new routine past the limit is refused with the same message as the list shows.
161|     if (list.length >= ROUTINE_LIMITS.routines) return null;
162|     return addRoutine(list, draft, { id: newRoutineId(), now });
163|   };
164| 
165|   const save = async () => {
166|     if (saving) return;
167|     const draft: RoutineDraft = { name, items: drafts.map(toItem) };
168|     const problem = draftProblem(draft);
169|     if (problem) {
170|       setErrorKey(`routines.problem.${problem}`);
171|       return;
172|     }
173|     let list = routines;
174|     let current = session;
175|     if (ownerChanged) {
176|       // After an account change the draft stays on screen, but it is only saved once the same profile is back.
177|       let fresh: PersonalRoutineUiSession | null = null;
178|       try {
179|         fresh = await openPersonalRoutineUiSession();
180|       } catch (reopenError) {
181|         console.warn('Routines not reopened', reopenError);
182|       }
183|       if (!alive.current) return;
184|       if (!fresh || fresh.ownerAppUserId !== session.ownerAppUserId) {
185|         setErrorKey('routines.ownerChangedDraft');
186|         return;
187|       }
188|       setOwnerChanged(false);
189|       setSession(fresh);
190|       setRoutines(fresh.routines);
191|       list = fresh.routines;
192|       current = fresh;
193|     }
194|     const first = nextFor(list, draft, Date.now());
195|     if (first === null || first === 'missing') {
196|       setErrorKey(first === null ? 'routines.problem.full' : 'routines.editedGone');
197|       return;
198|     }
199|     setSaving(true);
200|     try {
201|       try {
202|         await savePersonalRoutineUiSession(current, first);
203|       } catch (error) {
204|         console.warn('Routine not saved', error);
205|         // The permit may be stale (an account change since the editor opened): open the list again, keeping the draft.
206|         let fresh: PersonalRoutineUiSession | null = null;
207|         try {
208|           fresh = await openPersonalRoutineUiSession();
209|         } catch (reopenError) {
210|           console.warn('Routines not reopened', reopenError);
211|         }
212|         if (!alive.current) return;
213|         if (!fresh) {
214|           Alert.alert(t('routines.saveError'));
215|           return;
216|         }
217|         if (fresh.ownerAppUserId !== current.ownerAppUserId) {
218|           setOwnerChanged(true);
219|           setErrorKey('routines.ownerChangedDraft');
220|           return;
221|         }
222|         setSession(fresh);
223|         setRoutines(fresh.routines);
224|         const retry = nextFor(fresh.routines, draft, Date.now());
225|         if (retry === null || retry === 'missing') {
226|           setErrorKey(retry === null ? 'routines.problem.full' : 'routines.editedGone');
227|           return;
228|         }
229|         try {
230|           await savePersonalRoutineUiSession(fresh, retry);
231|         } catch (retryError) {
232|           console.warn('Routine not saved after reopening', retryError);
233|           if (alive.current) Alert.alert(t('routines.saveError'));
234|           return;
235|         }
236|       }
237|       touchData();
238|       router.back();
239|     } finally {
240|       if (alive.current) setSaving(false);
241|     }
242|   };
243| 
244|   const results = searchOwn(query, { locale });
245| 
246|   return (
247|     <Screen dense>
248|       <Stack.Screen options={{ title: '' }} />
249|       <PageHeader eyebrow={t('routines.eyebrow')} title={id ? t('routines.editTitle') : t('routines.newTitle')} />
250| 
251|       <Card style={{ gap: spacing.md }}>
252|         <Field
253|           label={t('routines.nameLabel')}
254|           value={name}
255|           onChangeText={setName}
256|           placeholder={t('routines.namePlaceholder')}
257|           maxLength={ROUTINE_LIMITS.nameChars}
258|         />
259|       </Card>
260| 
261|       <Card style={{ gap: spacing.sm }}>
262|         <SectionTitle>{t('routines.items')}</SectionTitle>
263|         {addNotice && (
264|           <Text accessibilityLiveRegion="polite" style={{ color: c.text, fontSize: font.small }}>
265|             {addNotice === 'duplicate'
266|               ? t('routines.alreadyInRoutine')
267|               : t('routines.itemsFull')}
268|           </Text>
269|         )}
270|         {drafts.length === 0 && <Small>{t('routines.noItems')}</Small>}
271|         {drafts.map((d, i) => {
272|           const exercise = ownExercise(d.exercise);
273|           const available = exercise !== undefined;
274|           const label = exercise ? exercise.name[locale] : t('routines.unavailableName');
275|           const timed = d.timed;
276|           return (
277|             <View key={d.key} style={{ gap: spacing.sm, padding: spacing.sm + 2, borderRadius: 12, backgroundColor: c.surfaceAlt }}>
278|               <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
279|                 <ExerciseThumb id={d.exercise} />
280|                 <Text style={{ flex: 1, color: c.text, fontSize: font.body, fontWeight: '600' }}>{`${i + 1}. ${label}`}</Text>
281|               </View>
282|               {available ? (
283|                 <View style={{ flexDirection: 'row', gap: spacing.md }}>
284|                   <Field
285|                     containerStyle={{ flex: 1 }}
286|                     label={t('routines.setsLabel')}
287|                     accessibilityLabel={t('routines.setsA11y', { name: label })}
288|                     value={d.setsText}
289|                     onChangeText={(v) => update(d.key, { setsText: v })}
290|                     keyboardType="number-pad"
291|                     inputMode="numeric"
292|                   />
293|                   <Field
294|                     containerStyle={{ flex: 1 }}
295|                     label={timed ? t('routines.secondsLabel') : t('routines.repsLabel')}
296|                     accessibilityLabel={t(timed ? 'routines.secondsA11y' : 'routines.repsA11y', { name: label })}
297|                     value={d.valueText}
298|                     onChangeText={(v) => update(d.key, { valueText: v })}
299|                     keyboardType="number-pad"
300|                     inputMode="numeric"
301|                   />
302|                 </View>
303|               ) : (
304|                 <View style={{ gap: spacing.sm }}>
305|                   <Text accessibilityRole="text" style={{ color: c.danger, fontSize: font.small, fontWeight: '600' }}>
306|                     {t('routines.unavailable')}
307|                   </Text>
308|                   <Button
309|                     small
310|                     variant="secondary"
311|                     title={t('routines.removeUnavailable')}
312|                     icon="trash-outline"
313|                     accessibilityLabel={t('routines.removeUnavailableA11y', { name: label })}
314|                     onPress={() => removeItem(d.key)}
315|                   />
316|                 </View>
317|               )}
318|               <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm }}>
319|                 <IconButton icon="arrow-up-outline" label={t('routines.up', { name: label })} disabled={i === 0} onPress={() => setDrafts((list) => moveItem(list, i, i - 1))} />
320|                 <IconButton
321|                   icon="arrow-down-outline"
322|                   label={t('routines.down', { name: label })}
323|                   disabled={i === drafts.length - 1}
324|                   onPress={() => setDrafts((list) => moveItem(list, i, i + 1))}
325|                 />
326|                 {available && <IconButton icon="trash-outline" label={t('routines.remove', { name: label })} onPress={() => removeItem(d.key)} />}
327|               </View>
328|             </View>
329|           );
330|         })}
331|       </Card>
332| 
333|       <Card style={{ gap: spacing.sm }}>
334|         <SectionTitle>{t('routines.addTitle')}</SectionTitle>
335|         <Field
336|           value={query}
337|           onChangeText={setQuery}
338|           placeholder={t('routines.searchPlaceholder')}
339|           accessibilityLabel={t('routines.searchLabel')}
340|           icon="search-outline"
341|           autoCapitalize="none"
342|           autoCorrect={false}
343|         />
344|         {results.length === 0 ? (
345|           <Small>{t('routines.noResults')}</Small>
346|         ) : (
347|           <View style={{ paddingVertical: spacing.xs }}>
348|             {results.map((e) => (
349|               <ListRow
350|                 key={e.id}
351|                 icon="add-circle-outline"
352|                 image={exerciseThumb(e.id)}
353|                 right={<Ionicons name="add-circle-outline" size={24} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />}
354|                 title={e.name[locale]}
355|                 subtitle={t(`workout.zone.${e.zone}`)}
356|                 onPress={() => addExercise(e.id)}
357|               />
358|             ))}
359|           </View>
360|         )}
361|       </Card>
362| 
363|       {errorKey !== null && (
364|         <Text accessibilityLiveRegion="polite" style={{ color: c.danger, fontSize: font.small, fontWeight: '600' }}>
365|           {t(errorKey)}
366|         </Text>
367|       )}
368|       <Button title={t('routines.save')} icon="checkmark-outline" disabled={saving} onPress={() => void save()} />
369|       <Small>{t('routines.privacy')}</Small>
370|     </Screen>
371|   );
372| }
```

### FILE: src/app/routine-run.tsx (commit ec41999d)
```tsx
  1| import * as Haptics from 'expo-haptics';
  2| import { router, Stack, useLocalSearchParams } from 'expo-router';
  3| import { useCallback, useEffect, useRef, useState } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { AccessibilityInfo, AppState, useWindowDimensions, View } from 'react-native';
  6| 
  7| import { ExerciseThumb } from '../components/ExerciseThumb';
  8| import { OwnExerciseMedia } from '../components/OwnExerciseMedia';
  9| import { SetLog } from '../components/SetLog';
 10| import { TrainingRunBridgeLauncher } from '../components/TrainingRunBridgeLauncher';
 11| import { Text } from '../components/typography';
 12| import { Button, Card, EmptyState, ErrorNote, Loading, PageHeader, Screen, SectionTitle, Small } from '../components/ui';
 13| import { listWorkoutSetsForDate, type WorkoutSet } from '../db/repo';
 14| import { isAccountIdentityEpochCurrent } from '../lib/accountIdentityEpoch';
 15| import { getActiveAppUserId } from '../lib/accountState';
 16| import { currentLocale } from '../i18n';
 17| import { loadKeepingData } from '../lib/loadGuard';
 18| import { applyReminders, reminderTexts } from '../lib/notifications';
 19| import { clearRoutineRun, loadRoutineRun, saveRoutineRun, setRestClockShowing } from '../lib/restTimer';
 20| import { canonicalOwnId, ownExercise } from '../lib/ownExercises';
 21| import { readPersonalRoutinesForUi } from '../lib/personalRoutineUi';
 22| import { availableItems, type Routine, type RoutineItem, unavailableItems } from '../lib/routines';
 23| import { useAccountEpochVersion } from '../lib/useAccountEpochVersion';
 24| import { useApp } from '../store/app';
 25| import { font, spacing, useColors } from '../theme';
 26| 
 27| /** What the person records in one routine: the records beaten, with the exercise they belong to. */
 28| type RunRecord = { name: string; text: string };
 29| 
 30| /** The target of an item in words: «3 series de 10 reps», «2 series de 30 s», «3 series». */
 31| function TargetLine({ item }: { item: RoutineItem }) {
 32|   const { t } = useTranslation();
 33|   const count = item.sets;
 34|   if (item.seconds !== undefined) return <>{t('routines.run.targetWith', { count, value: t('workout.timeSeconds', { n: item.seconds }) })}</>;
 35|   if (item.reps !== undefined) return <>{t('routines.run.targetWith', { count, value: t('workout.reps', { count: item.reps }) })}</>;
 36|   return <>{t('routines.run.targetSets', { count })}</>;
 37| }
 38| 
 39| /**
 40|  * «Empezar» a routine: its exercises in order. On each one, the last session and the set log (SetLog, the same as
 41|  * «Entrenar», with source `free`). An exercise that is no longer in the library is skipped, with a notice. At the end,
 42|  * the sets logged in this run (since it started) and the records beaten in it.
 43|  */
 44| export default function RoutineRunScreen() {
 45|   const version = useAccountEpochVersion();
 46|   return version === null ? <Loading /> : <RoutineRunForAccount key={version} version={version} />;
 47| }
 48| 
 49| function RoutineRunForAccount({ version }: { version: number }) {
 50|   const { width } = useWindowDimensions();
 51|   const { t } = useTranslation();
 52|   const c = useColors();
 53|   const locale = currentLocale();
 54|   const params = useLocalSearchParams<{ id?: string }>();
 55|   const id = typeof params.id === 'string' ? params.id : '';
 56| 
 57|   const [routine, setRoutine] = useState<Routine | null | undefined>(undefined);
 58|   const [index, setIndex] = useState(0);
 59|   const [records, setRecords] = useState<RunRecord[]>([]);
 60|   const [finished, setFinished] = useState(false);
 61|   const [daySets, setDaySets] = useState<WorkoutSet[] | null>(null);
 62|   // Only successful SetLog writes from this mounted run are part of its summary.
 63|   const runSets = useRef(new Map<number, { step: number; date: string }>());
 64|   const [summaryStepById, setSummaryStepById] = useState<ReadonlyMap<number, number>>(() => new Map());
 65|   const [techniqueOpen, setTechniqueOpen] = useState(false);
 66|   const [restUntil, setRestUntil] = useState<number | null>(null);
 67|   const runCopy = {
 68|     open: t('trainingCopy.techniqueOpen'),
 69|     close: t('trainingCopy.techniqueClose'),
 70|     saved: t('trainingCopy.setsLogged'),
 71|     rest: t('trainingCopy.rest'),
 72|     skip: t('trainingCopy.skipRest'),
 73|     more: t('trainingCopy.extendRest'),
 74|     ended: t('trainingCopy.restDone'),
 75|   };
 76|   /** Reading the routine failed (not «it does not exist»): the note offers to try again. */
 77|   const [loadError, setLoadError] = useState(false);
 78|   const alive = useRef(true);
 79|   const load = useCallback(() => {
 80|     void loadKeepingData(readPersonalRoutinesForUi, (list) => setRoutine(list.find((r) => r.id === id) ?? null), setLoadError, () => alive.current && isAccountIdentityEpochCurrent({ version }));
 81|   }, [id, version]);
 82|   useEffect(() => {
 83|     alive.current = true;
 84|     load();
 85|     return () => {
 86|       alive.current = false;
 87|     };
 88|   }, [load]);
 89| 
 90|   // L2-05: where the run is (the exercise and the end of the rest) is kept on this phone, so closing the app and opening it
 91|   // again comes back to the same set and the same end of the rest (src/lib/restTimer.ts). While a rest is ahead the reminder
 92|   // planning adds its notice; changing the rest plans again, so «Saltar» cancels it.
 93|   const runOwner = useRef<string | null | undefined>(undefined);
 94|   const [runReady, setRunReady] = useState(false);
 95|   const routineId = routine?.id ?? null;
 96|   const stepCount = routine ? availableItems(routine.items).length : 0;
 97|   useEffect(() => {
 98|     if (!routineId || runReady) return;
 99|     let active = true;
100|     (async () => {
101|       const owner = await Promise.resolve()
102|         .then(() => getActiveAppUserId())
103|         .catch(() => null);
104|       const run = await loadRoutineRun(owner, routineId, Date.now());
105|       if (!active || !alive.current || !isAccountIdentityEpochCurrent({ version })) return;
106|       runOwner.current = owner;
107|       if (run) {
108|         setIndex(Math.min(run.index, Math.max(0, stepCount - 1)));
109|         // The sets saved before closing count again here and in the summary.
110|         for (const set of run.sets) runSets.current.set(set.id, { step: set.step, date: set.date });
111|         setSummaryStepById(new Map(run.sets.map((set) => [set.id, set.step])));
112|         // A rest already over is not brought back (sanitizeRoutineRun): reopening late never vibrates.
113|         if (run.restUntil !== null) setRestUntil(run.restUntil);
114|       }
115|       setRunReady(true);
116|     })();
117|     return () => {
118|       active = false;
119|     };
120|   }, [routineId, stepCount, runReady, version]);
121|   const replanned = useRef<number | null | undefined>(undefined);
122|   useEffect(() => {
123|     if (!runReady || !routineId || runOwner.current === undefined) return;
124|     const replan = () => {
125|       if (replanned.current === (finished ? null : restUntil)) return;
126|       replanned.current = finished ? null : restUntil;
127|       void applyReminders(useApp.getState().reminders, reminderTexts(t)).catch(() => undefined);
128|     };
129|     if (finished) {
130|       void clearRoutineRun().then(replan);
131|       return;
132|     }
133|     const sets = [...runSets.current].map(([id, set]) => ({ id, step: set.step, date: set.date }));
134|     void saveRoutineRun({ owner: runOwner.current, routineId, index, restUntil, at: Date.now(), sets }).then(replan);
135|   }, [runReady, routineId, index, restUntil, finished, summaryStepById, t]);
136| 
137|   // The day's sets for the summary, read when the run ends. A failed read is not «0 sets done».
138|   const [setsError, setSetsError] = useState(false);
139|   const loadSets = useCallback(() => {
140|     const tracked = new Map(runSets.current);
141|     void loadKeepingData(async () => {
142|       const dates = [...new Set([...tracked.values()].map((set) => set.date))];
143|       const rows = (await Promise.all(dates.map((date) => listWorkoutSetsForDate(date)))).flat();
144|       return rows.filter((set) => tracked.get(set.id)?.date === set.date);
145|     }, setDaySets, setSetsError, () => alive.current && isAccountIdentityEpochCurrent({ version }));
146|   }, [version]);
147|   useEffect(() => {
148|     if (finished) loadSets();
149|   }, [finished, loadSets]);
150| 
151|   if (loadError && routine === undefined) {
152|     return (
153|       <Screen dense>
154|         <Stack.Screen options={{ title: '' }} />
155|         <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />
156|       </Screen>
157|     );
158|   }
159|   if (routine === undefined) return <Loading />;
160|   if (routine === null) {
161|     return (
162|       <Screen dense>
163|         <Stack.Screen options={{ title: '' }} />
164|         <EmptyState icon="list-outline" text={t('routines.notFound')} />
165|       </Screen>
166|     );
167|   }
168| 
169|   // The exercises that can be done now, in order; the others are skipped with a notice.
170|   const steps = availableItems(routine.items);
171|   const skipped = unavailableItems(routine.items).length;
172|   const skippedNotice = skipped > 0 ? <Small>{t('routines.run.skipped', { count: skipped })}</Small> : null;
173| 
174|   if (finished) {
175|     return (
176|       <Screen dense>
177|         <Stack.Screen options={{ title: '' }} />
178|         <PageHeader eyebrow={t('routines.run.eyebrow')} title={t('routines.run.doneTitle')} subtitle={t('routines.run.doneIntro', { name: routine.name })} />
179| 
180|         <Card style={{ gap: spacing.sm }}>
181|           <SectionTitle>{t('routines.run.setsToday')}</SectionTitle>
182|           {setsError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={loadSets} />}
183|           {!setsError && steps.map((item, i) => {
184|             const name = ownExercise(item.exercise)?.name[locale] ?? item.exercise;
185|             const done = (daySets ?? []).filter((set) => summaryStepById.get(set.id) === i).length;
186|             return (
187|               <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
188|                 <ExerciseThumb id={item.exercise} />
189|                 <Text style={{ flex: 1, color: c.text, fontSize: font.body }}>{`${name}: ${t('routines.run.doneOf', { done, total: item.sets })}`}</Text>
190|               </View>
191|             );
192|           })}
193|           {skippedNotice}
194|         </Card>
195| 
196|         <Card style={{ gap: spacing.sm }}>
197|           <SectionTitle>{t('workout.recordTitle')}</SectionTitle>
198|           {records.length === 0 ? (
199|             <Small>{t('routines.run.noRecords')}</Small>
200|           ) : (
201|             records.map((r, i) => (
202|               <Text key={i} style={{ color: c.text, fontSize: font.body }}>{`• ${r.name}: ${r.text}`}</Text>
203|             ))
204|           )}
205|         </Card>
206| 
207|         <Button title={t('routines.run.back')} variant="secondary" icon="list-outline" onPress={() => router.replace('/routines')} />
208|       </Screen>
209|     );
210|   }
211| 
212|   const item = steps[index];
213|   const exercise = item ? ownExercise(item.exercise) : undefined;
214|   if (!item || !exercise) {
215|     return (
216|       <Screen dense>
217|         <Stack.Screen options={{ title: '' }} />
218|         <PageHeader eyebrow={t('routines.run.eyebrow')} title={routine.name} />
219|         <EmptyState icon="list-outline" text={t('routines.run.allUnavailable')} />
220|         {skippedNotice}
221|         <Button title={t('routines.run.back')} variant="secondary" icon="list-outline" onPress={() => router.replace('/routines')} />
222|       </Screen>
223|     );
224|   }
225| 
226|   const last = index === steps.length - 1;
227|   const savedHere = [...summaryStepById.values()].filter((step) => step === index).length;
228| 
229|   return (
230|     <Screen dense keyboardReveal contentStyle={width < 360 ? { gap: spacing.md } : undefined}>
231|       <Stack.Screen options={{ title: '' }} />
232|       <PageHeader
233|         eyebrow={t('routines.run.step', { n: index + 1, total: steps.length })}
234|         title={exercise.name[locale]}
235|         subtitle={routine.name}
236|       />
237|       <TrainingRunBridgeLauncher es={locale === 'es'} />
238|       {skippedNotice}
239| 
240|       <Card style={{ backgroundColor: c.surfaceAlt, borderLeftWidth: 4, borderLeftColor: c.brand }}>
241|         <Text style={{ color: c.text, fontSize: font.large, fontWeight: '600' }}>
242|           <TargetLine item={item} />
243|         </Text>
244|       </Card>
245| 
246|       <Small>{`${runCopy.saved}: ${savedHere} / ${item.sets}`}</Small>
247|       {restUntil !== null && <RoutineRestClock restUntil={restUntil} labels={runCopy}
248|         onExtend={() => setRestUntil((until) => until === null ? null : Math.max(Date.now(), until) + 15000)}
249|         onSkip={() => setRestUntil(null)} />}
250| 
251|       <Button title={techniqueOpen ? runCopy.close : runCopy.open} variant="secondary" icon="information-circle-outline"
252|         onPress={() => setTechniqueOpen((open) => !open)} />
253|       {techniqueOpen && (
254|         <>
255|           <OwnExerciseMedia key={`media-${index}-${item.exercise}`} id={exercise.id} label={exercise.name[locale]} />
256|           <Button title={t('areas.training.explore.details')} variant="secondary" icon="information-circle-outline"
257|             onPress={() => router.push({ pathname: '/workout-exercise', params: { id: canonicalOwnId(exercise.id), source: 'free', exerciseIds: [...new Set(steps.map((step) => canonicalOwnId(step.exercise)))].join(',') } })} />
258|         </>
259|       )}
260| 
261|       <SetLog
262|         key={`${index}-${item.exercise}`}
263|         exercise={exercise}
264|         source="free"
265|         onSaved={({ id: savedId, date, records: won }) => {
266|           if (!alive.current || !isAccountIdentityEpochCurrent({ version }) || runSets.current.has(savedId)) return;
267|           runSets.current.set(savedId, { step: index, date });
268|           setSummaryStepById((ids) => new Map(ids).set(savedId, index));
269|           setRestUntil(Date.now() + 60000);
270|           if (won.length) setRecords((list) => [...list, ...won.map((text) => ({ name: exercise.name[locale], text }))]);
271|         }}
272|         onDeleted={({ id: deletedId }) => {
273|           if (!alive.current || !isAccountIdentityEpochCurrent({ version }) || !runSets.current.delete(deletedId)) return;
274|           setSummaryStepById((ids) => {
275|             if (!ids.has(deletedId)) return ids;
276|             const next = new Map(ids);
277|             next.delete(deletedId);
278|             return next;
279|           });
280|         }}
281|       />
282| 
283|       <View style={{ flexDirection: 'row', gap: spacing.md }}>
284|         <View style={{ flex: 1 }}>
285|           <Button title={t('routines.run.prev')} variant="secondary" icon="arrow-back-outline" disabled={index === 0} onPress={() => { setTechniqueOpen(false); setRestUntil(null); setIndex((i) => i - 1); }} />
286|         </View>
287|         <View style={{ flex: 1 }}>
288|           <Button
289|             title={last ? t('routines.run.finish') : t('routines.run.next')}
290|             icon={last ? 'checkmark-outline' : 'arrow-forward-outline'}
291|             onPress={() => {
292|               setTechniqueOpen(false);
293|               setRestUntil(null);
294|               if (last) setFinished(true);
295|               else setIndex((i) => i + 1);
296|             }}
297|           />
298|         </View>
299|       </View>
300|     </Screen>
301|   );
302| }
303| 
304| /** A zero reached later than this (the app was in the background) is not vibrated: the notice already told the person. */
305| const REST_VIBRATE_WINDOW_MS = 2000;
306| /** How long past 0 the clock still counts as showing, for the notice delivered at that moment (src/lib/notifications.ts). */
307| const REST_NOTICE_GRACE_MS = 5000;
308| 
309| /** Only this subtree redraws on the second boundary, never the series editor. */
310| function RoutineRestClock({ restUntil, labels, onExtend, onSkip }: {
311|   restUntil: number;
312|   labels: { rest: string; more: string; skip: string; ended: string };
313|   onExtend: () => void;
314|   onSkip: () => void;
315| }) {
316|   const c = useColors();
317|   const [now, setNow] = useState(() => Date.now());
318|   const restSeconds = Math.max(0, Math.ceil((restUntil - now) / 1000));
319|   const restDoneLabel = useRef(labels.ended);
320|   useEffect(() => { restDoneLabel.current = labels.ended; }, [labels.ended]);
321|   const announcedDeadline = useRef<number | null>(null);
322|   useEffect(() => {
323|     let timer: ReturnType<typeof setTimeout> | undefined;
324|     const stop = () => { if (timer !== undefined) clearTimeout(timer); };
325|     let grace: ReturnType<typeof setTimeout> | undefined;
326|     const tick = () => {
327|       const current = Date.now();
328|       setNow(current);
329|       const left = restUntil - current;
330|       // The flag stays up a little past 0, when the notice is delivered, so it shows no banner over the clock's own signal.
331|       setRestClockShowing(left > -REST_NOTICE_GRACE_MS);
332|       if (left <= 0 && left > -REST_NOTICE_GRACE_MS && grace === undefined) grace = setTimeout(() => setRestClockShowing(false), REST_NOTICE_GRACE_MS + left);
333|       if (left > 0) {
334|         timer = setTimeout(tick, left % 1000 || 1000);
335|       } else if (announcedDeadline.current !== restUntil) {
336|         announcedDeadline.current = restUntil;
337|         AccessibilityInfo.announceForAccessibility(restDoneLabel.current);
338|         // L2-05: one vibration at 0, only when 0 is reached now (not when coming back long after: the notice already went).
339|         if (current - restUntil < REST_VIBRATE_WINDOW_MS) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
340|       }
341|     };
342|     const subscription = AppState.addEventListener('change', (state) => {
343|       stop();
344|       if (state === 'active') tick();
345|     });
346|     if (AppState.currentState === 'active' || AppState.currentState == null) tick();
347|     return () => { stop(); if (grace !== undefined) clearTimeout(grace); subscription.remove(); setRestClockShowing(false); };
348|   }, [restUntil]);
349| 
350| 
351|   if (restSeconds === 0) return null;
352|   return (
353|     <Card style={{ gap: spacing.sm }}>
354|       <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.large, fontWeight: '600' }}>
355|         {`${labels.rest} · ${Math.floor(restSeconds / 60)}:${String(restSeconds % 60).padStart(2, '0')}`}
356|       </Text>
357|       <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
358|         <Button title="+15 s" accessibilityLabel={labels.more} variant="secondary"
359|           onPress={onExtend} />
360|         <Button title={labels.skip} variant="secondary" onPress={onSkip} />
361|       </View>
362|     </Card>
363|   );
364| }
```

### FILE: src/app/routines.tsx (commit b81cd5c0)
```tsx
  1| import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
  2| import { useCallback, useState } from 'react';
  3| import { useTranslation } from 'react-i18next';
  4| import { Alert, View } from 'react-native';
  5| 
  6| import { ExerciseThumb } from '../components/ExerciseThumb';
  7| import { LegacyRoutinesCard } from '../components/LegacyRoutinesCard';
  8| import { Text } from '../components/typography';
  9| import { Button, Card, Chip, Columns, EmptyState, ErrorNote, IconButton, ListRow, Loading, PageHeader, Screen, Segmented, Small } from '../components/ui';
 10| import { FEATURES } from '../config';
 11| import { currentLocale } from '../i18n';
 12| import { exerciseThumb } from '../lib/exerciseThumb';
 13| import { ownExercise } from '../lib/ownExercises';
 14| import { openPersonalRoutineUiSession, personalRoutineOwnerSource, savePersonalRoutineUiSession, type PersonalRoutineUiSession } from '../lib/personalRoutineUi';
 15| import { duplicateRoutine, removeRoutine, ROUTINE_LIMITS, type Routine, unavailableItems } from '../lib/routines';
 16| import { newRoutineId } from '../lib/routineStore';
 17| import { commonRoutineExerciseLevel, routineCategories, ROUTINE_TYPES, type RoutineType } from '../lib/sw15RoutineHistory';
 18| import { useApp } from '../store/app';
 19| import { font, spacing, useColors } from '../theme';
 20| 
 21| /**
 22|  * «Mis rutinas»: the list of the person's routines. Start one («Empezar»), edit, duplicate or delete it. Opened from
 23|  * «Añadir a una rutina» (with `add`), it only picks the routine the exercise goes into. The routines from before (kv
 24|  * `routines` and other ids' stores) are shown apart, read-only, until the person adds them
 25|  * (components/LegacyRoutinesCard.tsx), also when the profile's own list could not be opened.
 26|  */
 27| export default function RoutinesScreen() {
 28|   const { t } = useTranslation();
 29|   const c = useColors();
 30|   const locale = currentLocale();
 31|   const advanced = useApp((s) => s.mode === 'advanced');
 32|   const [scope, setScope] = useState<'mine' | 'all'>('mine');
 33|   const [type, setType] = useState<RoutineType | null>(null);
 34|   const typeLabel: Record<RoutineType, string> = {
 35|     strength: t('trainingCopy.strength'),
 36|     cardio: t('trainingCopy.cardio'),
 37|     stretch: t('trainingCopy.stretch'),
 38|     plyometric: t('trainingCopy.plyometric'),
 39|   };
 40|   const touchData = useApp((s) => s.touchData);
 41|   const params = useLocalSearchParams<{ add?: string }>();
 42|   const addId = typeof params.add === 'string' ? params.add : null;
 43|   const addExercise = addId ? ownExercise(addId) : undefined;
 44|   const [routines, setRoutines] = useState<Routine[] | null>(null);
 45|   const [session, setSession] = useState<PersonalRoutineUiSession | null>(null);
 46|   const [failed, setFailed] = useState(false);
 47|   /** When the list could not be opened: the active id, if any, so «Rutinas de antes» can still be listed read-only. */
 48|   const [fallbackOwner, setFallbackOwner] = useState<string | null>(null);
 49| 
 50|   const load = useCallback(() => {
 51|     return openPersonalRoutineUiSession()
 52|       .then((opened) => {
 53|         setSession(opened);
 54|         setRoutines(opened.routines);
 55|         setFailed(false);
 56|       })
 57|       .catch(async (error) => {
 58|         console.warn('Routines not loaded', error);
 59|         let owner: string | null = null;
 60|         try {
 61|           owner = await personalRoutineOwnerSource.current();
 62|         } catch {
 63|           owner = null;
 64|         }
 65|         setSession(null);
 66|         setFallbackOwner(owner);
 67|         setFailed(true);
 68|       });
 69|   }, []);
 70| 
 71|   useFocusEffect(
 72|     useCallback(() => {
 73|       void load();
 74|     }, [load]),
 75|   );
 76| 
 77|   if (failed) {
 78|     // The error is shown, and the routines from before are still listed (read-only, no button without a session).
 79|     return (
 80|       <Screen dense>
 81|         <Stack.Screen options={{ title: '' }} />
 82|         <PageHeader eyebrow={t('routines.eyebrow')} title={t('routines.title')} />
 83|         <ErrorNote text={t('common.error')} onRetry={() => void load()} retryLabel={t('common.retry')} />
 84|         {!addExercise && <LegacyRoutinesCard key={`failed:${fallbackOwner ?? ''}`} session={null} owner={fallbackOwner} onChanged={() => void load()} />}
 85|       </Screen>
 86|     );
 87|   }
 88|   if (!routines) return <Loading />;
 89| 
 90|   const full = routines.length >= ROUTINE_LIMITS.routines;
 91| 
 92|   const save = async (next: Routine[]) => {
 93|     if (!session) return;
 94|     setRoutines(next);
 95|     try {
 96|       await savePersonalRoutineUiSession(session, next);
 97|       touchData();
 98|     } catch (error) {
 99|       console.warn('Routines not saved', error);
100|       Alert.alert(t('routines.saveError'));
101|       void load();
102|     }
103|   };
104| 
105|   const duplicate = (r: Routine) => {
106|     void save(duplicateRoutine(routines, r.id, { newId: newRoutineId(), now: Date.now(), suffix: t('routines.copySuffix') }));
107|   };
108| 
109|   const remove = (r: Routine) =>
110|     Alert.alert(t('routines.deleteConfirm'), r.name, [
111|       { text: t('common.cancel'), style: 'cancel' },
112|       { text: t('common.delete'), style: 'destructive', onPress: () => void save(removeRoutine(routines, r.id)) },
113|     ]);
114| 
115|   const summary = (r: Routine) => t('routines.summary', { count: r.items.length });
116|   const visible = !advanced || type === null ? routines : routines.filter((routine) => routineCategories(routine).includes(type));
117|   const levels = {
118|     principiante: t('trainingCopy.beginner'),
119|     intermedio: t('trainingCopy.intermediate'),
120|     avanzado: t('trainingCopy.advanced'),
121|   };
122| 
123|   return (
124|     <Screen dense wide>
125|       <Stack.Screen options={{ title: '' }} />
126|       <PageHeader
127|         eyebrow={t('routines.eyebrow')}
128|         title={t('routines.title')}
129|         subtitle={addExercise ? t('routines.addIntro', { name: addExercise.name[locale] }) : t('routines.intro')}
130|       />
131| 
132|       {/* «Crear rutina» first, above the list, in every mode (approved; QA encargo 32, step 2). */}
133|       {addExercise ? (
134|         <Button
135|           title={t('routines.newWith')}
136|           variant="secondary"
137|           icon="add"
138|           disabled={full}
139|           onPress={() => router.push({ pathname: '/routine-edit', params: { add: addExercise.id } })}
140|         />
141|       ) : (
142|         <Button title={t('routines.new')} icon="add" disabled={full} onPress={() => router.push('/routine-edit')} />
143|       )}
144|       {full && <Small>{t('routines.full', { max: ROUTINE_LIMITS.routines })}</Small>}
145| 
146|       {!addExercise && (
147|         <>
148|           <Segmented
149|             value={scope}
150|             onChange={setScope}
151|             options={[
152|               { value: 'mine', label: t('trainingCopy.mine') },
153|               { value: 'all', label: t('trainingCopy.all') },
154|             ]}
155|           />
156|           {scope === 'all' && (
157|             FEATURES.chat ? (
158|               <Button title={t('myPlan.title')} icon="list-outline" variant="secondary" onPress={() => router.push('/my-plan')} />
159|             ) : (
160|               <Small>{t('trainingCopy.availableOnDevice')}</Small>
161|             )
162|           )}
163|           {advanced && routines.length > 0 && (
164|             <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
165|               <Chip label={t('trainingCopy.allTypes')} selected={type === null} onPress={() => setType(null)} />
166|               {ROUTINE_TYPES.map((key) => (
167|                 <Chip key={key} label={typeLabel[key]} selected={type === key} onPress={() => setType(key)} />
168|               ))}
169|             </View>
170|           )}
171|         </>
172|       )}
173| 
174|       {!addExercise && session && (
175|         <LegacyRoutinesCard key={session.ownerAppUserId} session={session} owner={session.ownerAppUserId} onChanged={() => { touchData(); void load(); }} />
176|       )}
177| 
178|       {routines.length === 0 ? (
179|         <EmptyState icon="list-outline" text={t('routines.empty')} />
180|       ) : addExercise ? (
181|         <Card style={{ paddingVertical: spacing.xs }}>
182|           {routines.map((r) => (
183|             <ListRow
184|               key={r.id}
185|               icon="list-outline"
186|               image={r.items[0] && exerciseThumb(r.items[0].exercise)}
187|               title={r.name}
188|               subtitle={summary(r)}
189|               chevron
190|               onPress={() => router.push({ pathname: '/routine-edit', params: { id: r.id, add: addExercise.id } })}
191|             />
192|           ))}
193|         </Card>
194|       ) : visible.length === 0 ? (
195|         <EmptyState icon="list-outline" text={t('trainingCopy.noType')} />
196|       ) : (
197|         // One column on phones, two from 768 dp (laptop, tablet, web).
198|         <Columns>{visible.map((r) => {
199|           const categories = routineCategories(r).map((category) => typeLabel[category]);
200|           const level = commonRoutineExerciseLevel(r);
201|           const metadata = [...categories, ...(level ? [(t('trainingCopy.exerciseLevel')) + ': ' + levels[level]] : [])];
202|           return (
203|             <Card key={r.id} style={{ borderLeftWidth: 4, borderLeftColor: c.brand, gap: spacing.sm }}>
204|               <View style={{ gap: 2 }}>
205|                 <Text style={{ color: c.text, fontSize: font.large, fontWeight: '600' }}>{r.name}</Text>
206|                 <Small>{summary(r)}</Small>
207|                 {metadata.length > 0 && <Small>{metadata.join(' · ')}</Small>}
208|                 {unavailableItems(r.items).length > 0 && (
209|                   <Text accessibilityRole="text" style={{ color: c.danger, fontSize: font.small, fontWeight: '600' }}>
210|                     {t('routines.unavailableCount', { count: unavailableItems(r.items).length })}
211|                   </Text>
212|                 )}
213|               </View>
214|               <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
215|                 {r.items.map((item, i) => (
216|                   <ExerciseThumb key={i} id={item.exercise} size={40} />
217|                 ))}
218|               </View>
219|               <Button title={t('routines.start')} icon="play-outline" onPress={() => router.push({ pathname: '/routine-run', params: { id: r.id } })} />
220|               <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.sm }}>
221|                 <Button small variant="secondary" title={t('routines.edit')} icon="create-outline" onPress={() => router.push({ pathname: '/routine-edit', params: { id: r.id } })} />
222|                 <Button small variant="secondary" title={t('routines.duplicate')} icon="copy-outline" disabled={full} onPress={() => duplicate(r)} />
223|                 <IconButton icon="trash-outline" label={t('routines.deleteA11y', { name: r.name })} onPress={() => remove(r)} />
224|               </View>
225|             </Card>
226|           );
227|         })}</Columns>
228|       )}
229| 
230|       <Small>{t('routines.privacy')}</Small>
231|     </Screen>
232|   );
233| }
```

### FILE: src/app/training-in-progress.tsx (commit ecbc5c3d)
```tsx
 1| import { router, Stack, useLocalSearchParams, useNavigation, useRoute } from 'expo-router';
 2| import { useEffect, useRef, useState } from 'react';
 3| 
 4| import { Button, PageHeader, Screen } from '../components/ui';
 5| import { currentLocale } from '../i18n';
 6| import { getAccountTransitionVersion, getActiveAppUserId, isAccountTransitioning, subscribeAccountTransition } from '../lib/accountState';
 7| import { verifyTrainingBridge } from '../lib/trainingRunBridge';
 8| 
 9| export default function TrainingInProgressScreen() {
10|   const es = currentLocale() === 'es';
11|   const navigation = useNavigation();
12|   const key = useRoute().key;
13|   const ticketValue = useLocalSearchParams<{ ticket?: string }>().ticket;
14|   const ticket = typeof ticketValue === 'string' ? ticketValue : '';
15|   const [ready, setReady] = useState(false);
16|   const changingRoute = useRef(false);
17| 
18|   useEffect(() => {
19|     if (!navigation || !key || !ticket) return;
20|     let mounted = true;
21|     let check = 0;
22|     const refresh = async () => {
23|       const request = ++check;
24|       setReady(false);
25|       if (isAccountTransitioning()) return;
26|       const epoch = getAccountTransitionVersion();
27|       const owner = await getActiveAppUserId().catch(() => null);
28|       if (!mounted || request !== check || !owner || isAccountTransitioning() || epoch !== getAccountTransitionVersion()) return;
29|       const state = navigation.getState();
30|       setReady(!!state && verifyTrainingBridge(state, key, ticket, owner, epoch, true));
31|     };
32|     void refresh();
33|     const onFocus = navigation.addListener('focus', () => { changingRoute.current = false; void refresh(); });
34|     const onBlur = navigation.addListener('blur', () => { check++; setReady(false); });
35|     const account = subscribeAccountTransition(() => { void refresh(); });
36|     return () => { mounted = false; onFocus(); onBlur(); account(); };
37|   }, [navigation, key, ticket]);
38| 
39|   const fallback = () => router.dismissTo('/(tabs)/training');
40|   const changeRoute = async (action: 'continue' | 'log') => {
41|     if (!navigation || !key || changingRoute.current) return;
42|     changingRoute.current = true;
43|     const epoch = getAccountTransitionVersion();
44|     const owner = await getActiveAppUserId().catch(() => null);
45|     const state = navigation.getState();
46|     // Ignore stale presses after another route has already covered this bridge.
47|     if (!state || state.routes[state.index]?.key !== key) { changingRoute.current = false; return; }
48|     if (!owner || isAccountTransitioning() || epoch !== getAccountTransitionVersion() ||
49|       !verifyTrainingBridge(state, key, ticket, owner, epoch)) return fallback();
50|     if (action === 'continue') navigation.goBack();
51|     else router.push({ pathname: '/workout-library', params: { intent: 'log' } });
52|   };
53| 
54|   return (
55|     <Screen>
56|       <Stack.Screen options={{ title: '' }} />
57|       <PageHeader title={es ? 'Entrenar' : 'Train'} />
58|       {ready ? (
59|         <Button title={es ? 'Continuar rutina' : 'Continue routine'} icon="play-outline" onPress={() => { void changeRoute('continue'); }} />
60|       ) : (
61|         <Button title={es ? 'Ir a Entrenar' : 'Go to Train'} onPress={fallback} />
62|       )}
63|       {ready && (
64|         <Button variant="secondary" title={es ? 'Registrar aparte' : 'Log separately'} icon="create-outline"
65|           onPress={() => { void changeRoute('log'); }} />
66|       )}
67|     </Screen>
68|   );
69| }
```

### FILE: src/app/workout-agenda.tsx (commit b81cd5c0)
```tsx
  1| import { Redirect, router, Stack, useFocusEffect } from 'expo-router';
  2| import { useCallback, useRef, useState } from 'react';
  3| import { useTranslation } from 'react-i18next';
  4| import { Pressable, View } from 'react-native';
  5| 
  6| import { Text } from '../components/typography';
  7| import { Button, Card, ErrorNote, Loading, PageHeader, Screen, SectionTitle, Small } from '../components/ui';
  8| import { currentLocale } from '../i18n';
  9| import { getActiveAppUserId, subscribeLinkedAccount } from '../lib/accountState';
 10| import { addDays, fromDateKey, todayKey } from '../lib/dates';
 11| import { readPersonalRoutinesForUi } from '../lib/personalRoutineUi';
 12| import type { Routine } from '../lib/routines';
 13| import { readSw15Agenda, writeSw15AgendaDay, type Agenda } from '../lib/sw15Agenda';
 14| import { useAdvanced } from '../store/app';
 15| import { font, spacing, useColors } from '../theme';
 16| 
 17| const ns = 'areas.training.agenda.';
 18| type Data = { owner: string | null; entries: Agenda; routines: Routine[] };
 19| 
 20| export default function WorkoutAgenda() {
 21|   return useAdvanced() ? <AgendaContent /> : <Redirect href="/training" />;
 22| }
 23| 
 24| function AgendaContent() {
 25|   const { t } = useTranslation();
 26|   const c = useColors();
 27|   const now = todayKey();
 28|   const [day, setDay] = useState(now);
 29|   const [offset, setOffset] = useState(0);
 30|   const [data, setData] = useState<Data | null>(null);
 31|   const [failed, setFailed] = useState(false);
 32|   const [busy, setBusy] = useState(false);
 33|   const seq = useRef(0);
 34|   const saving = useRef(false);
 35| 
 36|   const load = useCallback(() => {
 37|     const ticket = ++seq.current;
 38|     setFailed(false);
 39|     void (async () => {
 40|       try {
 41|         const owner = await getActiveAppUserId();
 42|         const [entries, routines] = await Promise.all([owner ? readSw15Agenda(owner) : Promise.resolve({}), readPersonalRoutinesForUi()]);
 43|         if (ticket === seq.current && await getActiveAppUserId() === owner) setData({ owner, entries, routines });
 44|       } catch {
 45|         if (ticket === seq.current) setFailed(true);
 46|       }
 47|     })();
 48|   }, []);
 49| 
 50|   useFocusEffect(useCallback(() => {
 51|     load();
 52|     const unwatch = subscribeLinkedAccount(() => { setData(null); load(); });
 53|     return () => { ++seq.current; unwatch(); };
 54|   }, [load]));
 55| 
 56|   async function change(id: string | null) {
 57|     const owner = data?.owner;
 58|     if (!owner || saving.current || (id !== null && !data.routines.some((r) => r.id === id))) return;
 59|     const ticket = seq.current;
 60|     saving.current = true;
 61|     setBusy(true);
 62|     setFailed(false);
 63|     try {
 64|       const entries = await writeSw15AgendaDay(owner, day, id);
 65|       if (ticket === seq.current) setData((current) => current?.owner === owner ? { ...current, entries } : current);
 66|     } catch {
 67|       if (ticket === seq.current) setFailed(true);
 68|     } finally {
 69|       saving.current = false;
 70|       setBusy(false);
 71|     }
 72|   }
 73| 
 74|   if (!data && !failed) return <Loading />;
 75|   const days = Array.from({ length: 7 }, (_, i) => addDays(now, offset + i));
 76|   const selected = data?.entries[day];
 77|   const current = data?.routines.find((routine) => routine.id === selected);
 78|   const titleFor = (value: string) => new Intl.DateTimeFormat(currentLocale(), { weekday: 'long', day: 'numeric', month: 'short' }).format(fromDateKey(value));
 79|   const move = (delta: number) => {
 80|     const next = offset + delta;
 81|     setOffset(next);
 82|     setDay(addDays(now, next));
 83|   };
 84| 
 85|   return (
 86|     <Screen>
 87|       <Stack.Screen options={{ title: '' }} />
 88|       <PageHeader title={t(ns + 'title')} subtitle={t(ns + 'subtitle')} />
 89|       {failed && <ErrorNote text={t('common.error')} retryLabel={t('common.retry')} onRetry={load} />}
 90|       {data && !data.owner && <Small>{t(ns + 'localOnly')}</Small>}
 91|       <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
 92|         <Button title={t(ns + 'previous')} variant="secondary" onPress={() => move(-7)} disabled={offset <= -28 || busy} />
 93|         <Button title={t(ns + 'next')} variant="secondary" onPress={() => move(7)} disabled={offset >= 56 || busy} />
 94|       </View>
 95|       <View style={{ gap: spacing.sm }}>
 96|         {days.map((value) => {
 97|           const planned = data?.entries[value];
 98|           const routine = data?.routines.find((r) => r.id === planned);
 99|           const label = (value === now ? t(ns + 'today') + ' · ' : '') + titleFor(value);
100|           return <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: value === day }}
101|             onPress={() => setDay(value)} style={{ minHeight: 50, borderColor: value === day ? c.primary : c.border, borderWidth: value === day ? 2 : 1, borderRadius: 12, padding: 12, backgroundColor: c.edCard }}>
102|             <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{value === day ? '✓ ' : ''}{label}</Text>
103|             <Small>{routine?.name ?? t(ns + (planned ? 'unavailable' : 'noRoutine'))}</Small>
104|           </Pressable>;
105|         })}
106|       </View>
107|       {data?.owner && <Card>
108|         <SectionTitle>{t(ns + 'choose')}</SectionTitle>
109|         <Small>{titleFor(day)}</Small>
110|         {data.routines.length === 0 && <><Small>{t(ns + 'empty')}</Small><Button title={t(ns + 'create')} onPress={() => router.push('/routines')} /></>}
111|         {data.routines.map((r) => (
112|           <Button key={r.id} title={r.id === selected ? '✓ ' + r.name : r.name} variant={r.id === selected ? 'primary' : 'secondary'} disabled={busy} onPress={() => void change(r.id)} />
113|         ))}
114|         {!!selected && <Button title={t(ns + 'remove')} variant="secondary" disabled={busy} onPress={() => void change(null)} />}
115|         {day === now && current && <Button title={t(ns + 'start')} disabled={busy} onPress={() => router.push({ pathname: '/routine-run', params: { id: current.id } })} />}
116|       </Card>}
117|     </Screen>
118|   );
119| }
```

### FILE: src/app/workout-exercise.tsx (commit b5d285eb)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
  3| import { useCallback, useRef, useState } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { Pressable, View } from 'react-native';
  6| 
  7| import { SetLog } from '../components/SetLog';
  8| import { Sw15ExerciseMedia } from '../components/Sw15ExerciseMedia';
  9| import { Text } from '../components/typography';
 10| import { Button, Card, Columns, EmptyState, PageHeader, Screen, SectionTitle, Small } from '../components/ui';
 11| import { SW15_DISCIPLINES, sw15Region } from '../data/sw15Atlas';
 12| import { type WorkoutSource } from '../db/repo';
 13| import { currentLocale } from '../i18n';
 14| import { getActiveAppUserId, subscribeLinkedAccount } from '../lib/accountState';
 15| import { ownExercise, ownTexts, type OwnExercise } from '../lib/ownExercises';
 16| import { resolveSw15ExerciseNeighbors, SW15_LEVELS, sw15ExerciseEditorial, sw15ExerciseId } from '../lib/sw15ExerciseDetail';
 17| import { readSw15ExerciseFavorites, setSw15ExerciseFavorite } from '../lib/sw15ExerciseDetailFavorites';
 18| import { DENSITY, font, spacing, useColors } from '../theme';
 19| 
 20| const SOURCES: WorkoutSource[] = ['free', 'guide', 'plan'];
 21| const COPY = {
 22|   es: {
 23|     back: 'Atrás', previous: 'Ejercicio anterior', next: 'Ejercicio siguiente', level: 'Dificultad',
 24|     map: 'Ver mapa corporal', tips: 'Consejos', breathing: 'Respiración', log: 'Registrar', closeLog: 'Cerrar registro',
 25|     addFavorite: 'Añadir a favoritos', removeFavorite: 'Quitar de favoritos', favoriteError: 'No se pudo actualizar el favorito.',
 26|     favoriteUnavailable: 'Favoritos disponibles cuando el perfil tiene una identidad activa.',
 27|     tipsMissing: 'Todavía no hay consejos específicos para este ejercicio.',
 28|   },
 29|   en: {
 30|     back: 'Back', previous: 'Previous exercise', next: 'Next exercise', level: 'Difficulty',
 31|     map: 'View body map', tips: 'Tips', breathing: 'Breathing', log: 'Log', closeLog: 'Close log',
 32|     addFavorite: 'Add to favorites', removeFavorite: 'Remove from favorites', favoriteError: 'Could not update the favorite.',
 33|     favoriteUnavailable: 'Favorites are available when your profile has an active identity.',
 34|     tipsMissing: 'There are no exercise-specific tips yet.',
 35|   },
 36| } as const;
 37| 
 38| type FavoriteState = { owner: string | null; ids: string[]; pending: boolean; error: boolean };
 39| const LOADING_FAVORITES: FavoriteState = { owner: null, ids: [], pending: true, error: false };
 40| 
 41| function useExerciseFavorite() {
 42|   const [state, setState] = useState<FavoriteState>(LOADING_FAVORITES);
 43|   const generation = useRef(0);
 44|   const writing = useRef(false);
 45| 
 46|   useFocusEffect(useCallback(() => {
 47|     const refresh = () => {
 48|       const request = ++generation.current;
 49|       setState(LOADING_FAVORITES);
 50|       getActiveAppUserId()
 51|         .then(async (owner) => {
 52|           const ids = owner ? await readSw15ExerciseFavorites(owner) : [];
 53|           if (request === generation.current && (!owner || await getActiveAppUserId() === owner) && request === generation.current) {
 54|             setState({ owner, ids, pending: false, error: false });
 55|           }
 56|         })
 57|         .catch(() => {
 58|           if (request === generation.current) setState({ owner: null, ids: [], pending: false, error: true });
 59|         });
 60|     };
 61|     const unsubscribe = subscribeLinkedAccount(refresh);
 62|     refresh();
 63|     return () => {
 64|       generation.current += 1;
 65|       unsubscribe();
 66|     };
 67|   }, []));
 68| 
 69|   const toggle = (id: string) => {
 70|     if (!state.owner || state.pending || writing.current) return;
 71|     const owner = state.owner;
 72|     const request = generation.current;
 73|     writing.current = true;
 74|     setState((old) => ({ ...old, pending: true, error: false }));
 75|     setSw15ExerciseFavorite(id, !state.ids.includes(id), owner)
 76|       .then(async (ids) => {
 77|         const current = await getActiveAppUserId();
 78|         if (request === generation.current && current === owner) setState({ owner, ids, pending: false, error: false });
 79|       })
 80|       .catch(() => {
 81|         if (request === generation.current) setState((old) => ({ ...old, pending: false, error: true }));
 82|       })
 83|       .finally(() => { writing.current = false; });
 84|   };
 85| 
 86|   return { state, toggle };
 87| }
 88| 
 89| export default function WorkoutExerciseScreen() {
 90|   const { t } = useTranslation();
 91|   const locale = currentLocale();
 92|   const copy = COPY[locale];
 93|   const params = useLocalSearchParams<{ id?: string; source?: string; exerciseIds?: string; context?: string; intent?: string; side?: string; zone?: string; discipline?: string }>();
 94|   const logging = params.intent === 'log';
 95|   const id = sw15ExerciseId(params.id);
 96|   const exercise = id ? ownExercise(id) : undefined;
 97|   const source: WorkoutSource = SOURCES.find((s) => s === params.source) ?? 'free';
 98|   const neighbors = resolveSw15ExerciseNeighbors(id, params.exerciseIds);
 99|   const side = params.side === 'front' || params.side === 'back' ? params.side : null;
100|   const zone = side ? sw15Region(side, params.zone) : undefined;
101|   const discipline = SW15_DISCIPLINES.find((option) => option === params.discipline);
102|   const origin = params.context === 'map' && side && zone && discipline ? { side, zone: zone.id, discipline } : null;
103| 
104|   const openNeighbor = (next: string | null) => {
105|     if (!next || next === id) return;
106|     // Keep a single detail entry in the stack; native Back returns to the original list.
107|     const mapContext = origin ? { context: 'map', ...origin } : {};
108|     router.replace({ pathname: '/workout-exercise', params: { ...mapContext, ...(logging ? { intent: 'log' } : {}), id: next, source, exerciseIds: neighbors.ids.join(',') } });
109|   };
110| 
111|   const openMap = () => {
112|     if (origin) router.navigate({ pathname: '/workout-map', params: origin });
113|     else router.push('/workout-map');
114|   };
115| 
116|   return (
117|     <Screen dense keyboardReveal>
118|       <Stack.Screen options={{ title: '', headerBackTitle: copy.back }} />
119|       {exercise ? (
120|         <ExerciseDetail key={exercise.id + (logging ? ':log' : '')} exercise={exercise} initiallyShowLog={logging} source={source} neighbors={neighbors} openNeighbor={openNeighbor} openMap={openMap} />
121|       ) : (
122|         <EmptyState icon="barbell-outline" text={t('workout.notFound')} />
123|       )}
124|     </Screen>
125|   );
126| }
127| 
128| function ExerciseDetail({
129|   exercise, source, neighbors, openNeighbor, openMap, initiallyShowLog,
130| }: {
131|   exercise: OwnExercise;
132|   initiallyShowLog: boolean;
133|   source: WorkoutSource;
134|   neighbors: ReturnType<typeof resolveSw15ExerciseNeighbors>;
135|   openNeighbor: (next: string | null) => void;
136|   openMap: () => void;
137| }) {
138|   const { t } = useTranslation();
139|   const c = useColors();
140|   const locale = currentLocale();
141|   const copy = COPY[locale];
142|   const [showLog, setShowLog] = useState(initiallyShowLog);
143|   const { state: favorites, toggle } = useExerciseFavorite();
144|   const isFavorite = favorites.ids.includes(exercise.id);
145|   const favoriteLabel = isFavorite ? copy.removeFavorite : copy.addFavorite;
146|   const texts = ownTexts(exercise, locale);
147|   const editorial = sw15ExerciseEditorial(exercise.id);
148|   const level = SW15_LEVELS[exercise.level];
149|   const tags = [t(`workout.gear.${exercise.gear}`), ...editorial.tags.map((tag) => tag[locale])];
150| 
151|   const logButton = (
152|     <Pressable
153|       accessibilityRole="button"
154|       accessibilityLabel={showLog ? copy.closeLog : copy.log}
155|       accessibilityState={{ expanded: showLog }}
156|       onPress={() => setShowLog((open) => !open)}
157|       style={({ pressed }) => ({
158|         minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm,
159|         paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: 12,
160|         backgroundColor: c.primary, opacity: pressed ? 0.86 : 1,
161|       })}
162|     >
163|       <Ionicons name={showLog ? 'chevron-up-outline' : 'create-outline'} color={c.onPrimary} size={22} accessible={false} importantForAccessibility="no" />
164|       <Text style={{ color: c.onPrimary, fontSize: font.body, fontWeight: '600', flexShrink: 1 }}>{showLog ? copy.closeLog : copy.log}</Text>
165|     </Pressable>
166|   );
167| 
168|   return (
169|     <>
170|       <View style={{ gap: spacing.sm }}>
171|         <PageHeader eyebrow={t(`workout.zone.${exercise.zone}`)} title={exercise.name[locale]} />
172|         {initiallyShowLog && <View style={{ gap: spacing.sm }}>
173|           {logButton}
174|           {showLog && <SetLog exercise={exercise} source={source} />}
175|         </View>}
176|         {neighbors.ids.length > 1 && (
177|           <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
178|             <Button title={copy.previous} variant="secondary" icon="chevron-back-outline" disabled={!neighbors.previous} onPress={() => openNeighbor(neighbors.previous)} />
179|             <Button title={copy.next} variant="secondary" icon="chevron-forward-outline" disabled={!neighbors.next} onPress={() => openNeighbor(neighbors.next)} />
180|           </View>
181|         )}
182|         <View accessible accessibilityLabel={`${copy.level}: ${level.label[locale]}`} style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm }}>
183|           <View accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ flexDirection: 'row', gap: 4 }}>
184|             {[1, 2, 3].map((box) => <View key={box} style={{ width: 15, height: 15, borderRadius: 3, borderWidth: 1, borderColor: c.controlBorder, backgroundColor: box <= level.boxes ? c.primary : c.surface }} />)}
185|           </View>
186|           <Small>{`${copy.level}: ${level.label[locale]}`}</Small>
187|         </View>
188|         <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
189|           {tags.map((tag) => (
190|             <View key={tag} style={{ borderWidth: 1, borderColor: c.border, borderRadius: 20, backgroundColor: c.surfaceAlt, paddingHorizontal: spacing.md, paddingVertical: spacing.xs }}>
191|               <Small>{tag}</Small>
192|             </View>
193|           ))}
194|         </View>
195|       </View>
196| 
197|       <Button title={copy.map} variant="secondary" icon="map-outline" onPress={openMap} />
198| 
199|       <Sw15ExerciseMedia id={exercise.id} label={exercise.name[locale]} locale={locale} />
200| 
201|       {/* Steps, tips and breathing: one column on phones, two from 768 dp (laptop, tablet, web). */}
202|       <Columns gap={DENSITY.section}>
203|       <Card style={{ borderTopWidth: 4, borderTopColor: c.brand, gap: spacing.sm }}>
204|         <SectionTitle>{t('workout.steps')}</SectionTitle>
205|         {texts.steps.map((step, i) => (
206|           <View key={i} style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' }}>
207|             <View style={{ minWidth: 34, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: 8, backgroundColor: c.primarySoft, alignItems: 'center' }}>
208|               <Text style={{ color: c.primary, fontWeight: '600', fontSize: font.body }}>{i + 1}</Text>
209|             </View>
210|             <Text style={{ color: c.text, fontSize: font.body, lineHeight: font.body * 1.5, flex: 1 }}>{step}</Text>
211|           </View>
212|         ))}
213|       </Card>
214| 
215|       <Card style={{ backgroundColor: c.primarySoft, gap: spacing.sm }}>
216|         <SectionTitle>{copy.tips}</SectionTitle>
217|         {texts.mistakes.length > 0 && (
218|           <View style={{ gap: spacing.xs }}>
219|             <Small>{t('workout.mistakes')}</Small>
220|             {texts.mistakes.map((mistake, i) => (
221|               <Text key={i} style={{ color: c.text, fontSize: font.body }}>{`• ${mistake}`}</Text>
222|             ))}
223|           </View>
224|         )}
225|         {texts.easier && (
226|           <View style={{ gap: spacing.xs }}>
227|             <Small>{t('workout.easierTitle')}</Small>
228|             <Text style={{ color: c.text, fontSize: font.body }}>{texts.easier}</Text>
229|           </View>
230|         )}
231|         {texts.harder && (
232|           <View style={{ gap: spacing.xs }}>
233|             <Small>{t('workout.harderTitle')}</Small>
234|             <Text style={{ color: c.text, fontSize: font.body }}>{texts.harder}</Text>
235|           </View>
236|         )}
237|         {!texts.mistakes.length && !texts.easier && !texts.harder && <Small>{copy.tipsMissing}</Small>}
238|       </Card>
239| 
240|       <Card style={{ gap: spacing.sm }}>
241|         <SectionTitle>{copy.breathing}</SectionTitle>
242|         <Text style={{ color: c.text, fontSize: font.body, lineHeight: font.body * 1.45 }}>{editorial.breathing[locale]}</Text>
243|       </Card>
244|       </Columns>
245| 
246|       <View style={{ gap: spacing.sm }}>
247|         <Pressable
248|           accessibilityRole="button"
249|           accessibilityLabel={favoriteLabel}
250|           accessibilityState={{ selected: isFavorite, disabled: !favorites.owner || favorites.pending, busy: favorites.pending }}
251|           disabled={!favorites.owner || favorites.pending}
252|           onPress={() => toggle(exercise.id)}
253|           style={({ pressed }) => ({
254|             minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
255|             paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderWidth: 1, borderColor: c.controlBorder,
256|             borderRadius: 12, backgroundColor: pressed || isFavorite ? c.primarySoft : c.surface,
257|           })}
258|         >
259|           <Ionicons name={isFavorite ? 'star' : 'star-outline'} color={c.primary} size={21} accessible={false} importantForAccessibility="no" />
260|           <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600', flexShrink: 1 }}>{favoriteLabel}</Text>
261|         </Pressable>
262|         {favorites.error ? <Small>{copy.favoriteError}</Small> : !favorites.owner && !favorites.pending && <Small>{copy.favoriteUnavailable}</Small>}
263|         {!initiallyShowLog && logButton}
264|       </View>
265| 
266|       {!initiallyShowLog && showLog && <SetLog exercise={exercise} source={source} />}
267| 
268|       <Button
269|         title={t('workout.addToRoutine')}
270|         variant="secondary"
271|         icon="list-outline"
272|         onPress={() => router.push({ pathname: '/routines', params: { add: exercise.id } })}
273|       />
274|       <Small>{t('workout.privacy')}</Small>
275|     </>
276|   );
277| }
```

### FILE: src/app/workout-library.tsx (commit b81cd5c0)
```tsx
  1| import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
  2| import { useCallback, useMemo, useRef, useState } from 'react';
  3| import { useTranslation } from 'react-i18next';
  4| import { Modal, ScrollView, View } from 'react-native';
  5| 
  6| import { Sw15ExerciseLibraryRow } from '../components/Sw15ExerciseLibraryRow';
  7| import { Text } from '../components/typography';
  8| import { Button, Chip, EmptyState, Field, PageHeader, Screen, SectionTitle, Small } from '../components/ui';
  9| import { currentLocale } from '../i18n';
 10| import { OWN_GEAR, OWN_LEVELS, type OwnGear } from '../lib/ownExercises';
 11| import { readSw15ExerciseFavorites } from '../lib/sw15ExerciseDetailFavorites';
 12| import {
 13|   groupSw15Library,
 14|   searchSw15Library,
 15|   SW15_EMPTY_LIBRARY_FILTERS,
 16|   sw15LibraryDetailParams,
 17|   type Sw15LibraryFilters,
 18|   type Sw15LibraryMode,
 19| } from '../lib/sw15Library';
 20| import { useApp } from '../store/app';
 21| import { radius, spacing, type, useColors } from '../theme';
 22| 
 23| const gearTranslationKeys = {
 24|   ninguno: 'workout.gear.ninguno',
 25|   mancuerna: 'workout.gear.mancuerna',
 26|   barra: 'workout.gear.barra',
 27|   maquina: 'workout.gear.maquina',
 28|   banda: 'workout.gear.banda',
 29|   banco: 'workout.gear.banco',
 30|   polea: 'workout.gear.polea',
 31|   kettlebell: 'workout.gear.kettlebell',
 32| } as const satisfies Record<OwnGear, string>;
 33| 
 34| const labels = {
 35|   es: {
 36|     title: 'Biblioteca de ejercicios',
 37|     subtitle: 'Explora los movimientos de Come Feliz.',
 38|     search: 'Buscar',
 39|     searchPlaceholder: 'Nombre del ejercicio o músculo',
 40|     favorites: 'Favoritos',
 41|     map: 'Mapa corporal',
 42|     filters: 'Filtrar',
 43|     activeFilters: 'filtros activos',
 44|     gear: 'Equipo',
 45|     level: 'Dificultad',
 46|     all: 'Todos',
 47|     clear: 'Limpiar',
 48|     apply: 'Aplicar',
 49|     close: 'Cerrar',
 50|     back: 'Atrás',
 51|     noResults: 'No hay ejercicios que coincidan con esta búsqueda.',
 52|     noFavorites: 'Aún no hay favoritos. Marca la estrella en una ficha para guardarla aquí.',
 53|     favoritesError: 'No pude cargar tus favoritos. Vuelve a intentarlo.',
 54|     loading: 'Cargando favoritos…',
 55|     retry: 'Reintentar',
 56|     levels: { principiante: 'Principiante', intermedio: 'Intermedio', avanzado: 'Avanzado' },
 57|     open: 'Abrir ficha de',
 58|     singular: 'ejercicio',
 59|     plural: 'ejercicios',
 60|   },
 61|   en: {
 62|     title: 'Exercise library',
 63|     subtitle: 'Explore Come Feliz movements.',
 64|     search: 'Search',
 65|     searchPlaceholder: 'Exercise name or muscle',
 66|     favorites: 'Favorites',
 67|     map: 'Body map',
 68|     filters: 'Filter',
 69|     activeFilters: 'active filters',
 70|     gear: 'Equipment',
 71|     level: 'Difficulty',
 72|     all: 'All',
 73|     clear: 'Clear',
 74|     apply: 'Apply',
 75|     close: 'Close',
 76|     back: 'Back',
 77|     noResults: 'No exercises match this search.',
 78|     noFavorites: 'No favorites yet. Star an exercise to save it here.',
 79|     favoritesError: 'Your favorites could not be loaded. Try again.',
 80|     loading: 'Loading favorites…',
 81|     retry: 'Try again',
 82|     levels: { principiante: 'Beginner', intermedio: 'Intermediate', avanzado: 'Advanced' },
 83|     open: 'Open exercise details for',
 84|     singular: 'exercise',
 85|     plural: 'exercises',
 86|   },
 87| } as const;
 88| 
 89| export default function WorkoutLibraryScreen() {
 90|   const { t } = useTranslation();
 91|   const locale = currentLocale();
 92|   const copy = labels[locale];
 93|   const logging = useLocalSearchParams<{ intent?: string }>().intent === 'log';
 94|   const title = logging ? t('areas.training.explore.tiles.log') : copy.title;
 95|   const c = useColors();
 96|   const advanced = useApp((state) => state.mode === 'advanced');
 97|   const profile = useApp((state) => state.profile);
 98|   const [mode, setMode] = useState<Sw15LibraryMode>('search');
 99|   const [query, setQuery] = useState('');
100|   const [filters, setFilters] = useState<Sw15LibraryFilters>(SW15_EMPTY_LIBRARY_FILTERS);
101|   const [draft, setDraft] = useState<Sw15LibraryFilters | null>(null);
102|   const favoriteGeneration = useRef(0);
103|   const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
104|   const [favoriteState, setFavoriteState] = useState<'loading' | 'ok' | 'error'>('loading');
105| 
106|   const loadFavorites = useCallback(() => {
107|     const generation = ++favoriteGeneration.current;
108|     setFavoriteIds([]);
109|     setFavoriteState('loading');
110|     void readSw15ExerciseFavorites().then((ids) => {
111|       if (generation !== favoriteGeneration.current) return;
112|       setFavoriteIds(ids);
113|       setFavoriteState('ok');
114|     }).catch(() => {
115|       if (generation === favoriteGeneration.current) setFavoriteState('error');
116|     });
117|   }, []);
118| 
119|   useFocusEffect(useCallback(() => {
120|     if (profile && mode === 'favorites') loadFavorites();
121|     else {
122|       setFavoriteIds([]);
123|       setFavoriteState('loading');
124|     }
125|     return () => { ++favoriteGeneration.current; };
126|   }, [profile, mode, loadFavorites]));
127| 
128|   const entries = useMemo(() => searchSw15Library({
129|     query: mode === 'search' ? query : '',
130|     locale,
131|     mode,
132|     favorites: favoriteIds,
133|     filters,
134|     advanced,
135|   }), [advanced, favoriteIds, filters, locale, mode, query]);
136|   const groups = useMemo(() => groupSw15Library(entries, locale), [entries, locale]);
137|   const activeCount = Number(filters.gear !== null) + Number(filters.level !== null);
138|   const close = () => setDraft(null);
139|   const openFilter = () => setDraft({ ...filters });
140|   const back = () => {
141|     if (router.canGoBack()) router.back();
142|     else router.replace('/(tabs)/training');
143|   };
144| 
145|   const favoritePending = mode === 'favorites' && favoriteState !== 'ok';
146|   return (
147|     <>
148|       <Stack.Screen options={{ title, headerShown: false }} />
149|       <Screen contentStyle={{ gap: spacing.lg }}>
150|         <View style={{ alignItems: 'flex-start' }}>
151|           <Button title={copy.back} icon="arrow-back" variant="secondary" onPress={back} />
152|         </View>
153|         <PageHeader title={title} subtitle={logging ? t('areas.training.explore.logChoose') : copy.subtitle} />
154|         <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
155|           <Chip label={copy.favorites} icon="star-outline" selected={mode === 'favorites'} onPress={() => setMode('favorites')} />
156|           {!logging && <Chip label={copy.map} icon="body-outline" selected={false} onPress={() => router.push('/workout-map')} />}
157|           <Chip label={copy.search} icon="search-outline" selected={mode === 'search'} onPress={() => setMode('search')} />
158|         </View>
159|         {mode === 'search' && (
160|           <Field
161|             label={copy.search}
162|             accessibilityLabel={copy.searchPlaceholder}
163|             placeholder={copy.searchPlaceholder}
164|             value={query}
165|             onChangeText={setQuery}
166|             icon="search-outline"
167|             returnKeyType="search"
168|             autoCapitalize="none"
169|             autoCorrect={false}
170|           />
171|         )}
172|         <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.md }}>
173|           {!favoritePending && (
174|             <Text accessibilityLiveRegion="polite" style={{ color: c.textMuted }}>
175|               {entries.length} {entries.length === 1 ? copy.singular : copy.plural}
176|             </Text>
177|           )}
178|           {advanced && (
179|             <Chip
180|               label={activeCount ? copy.filters + ' · ' + activeCount : copy.filters}
181|               accessibilityLabel={activeCount ? copy.filters + ', ' + activeCount + ' ' + copy.activeFilters : copy.filters}
182|               selected={activeCount > 0}
183|               icon="options-outline"
184|               onPress={openFilter}
185|             />
186|           )}
187|         </View>
188|         {favoritePending && (
189|           <View style={{ gap: spacing.sm, alignItems: 'flex-start' }}>
190|             <Small>{favoriteState === 'loading' ? copy.loading : copy.favoritesError}</Small>
191|             {favoriteState === 'error' && <Button title={copy.retry} variant="secondary" onPress={loadFavorites} />}
192|           </View>
193|         )}
194|         {!favoritePending && entries.length === 0 && (
195|           <EmptyState
196|             icon={mode === 'favorites' ? 'star-outline' : 'search-outline'}
197|             text={mode === 'favorites' && favoriteIds.length === 0 ? copy.noFavorites : copy.noResults}
198|           />
199|         )}
200|         {!favoritePending && groups.map(({ letter, entries: group }) => (
201|           <View key={letter}>
202|             <Text accessibilityRole="header" style={{ color: c.primary, ...type.subtitle, fontWeight: '600', marginBottom: spacing.xs }}>{letter}</Text>
203|             {group.map((exercise) => (
204|               <Sw15ExerciseLibraryRow
205|                 key={exercise.id}
206|                 exercise={exercise}
207|                 name={exercise.name[locale]}
208|                 details={t(gearTranslationKeys[exercise.gear]) + ' · ' + copy.levels[exercise.level]}
209|                 openLabel={logging ? t('areas.training.explore.logExercise', { exercise: exercise.name[locale] }) : copy.open + ' ' + exercise.name[locale]}
210|                 onPress={() => router.push({ pathname: '/workout-exercise', params: { ...sw15LibraryDetailParams(entries, exercise.id), ...(logging ? { intent: 'log' } : {}) } })}
211|               />
212|             ))}
213|           </View>
214|         ))}
215|       </Screen>
216|       {advanced && draft && (
217|         <Modal visible animationType="none" transparent onRequestClose={close}>
218|           <View
219|             style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg, backgroundColor: '#00000099' }}
220|             accessibilityViewIsModal
221|             onAccessibilityEscape={close}
222|           >
223|             <View style={{ width: '100%', maxWidth: 560, maxHeight: '85%', borderRadius: radius.lg, backgroundColor: c.surface, padding: spacing.lg }}>
224|               <ScrollView contentContainerStyle={{ gap: spacing.md }} keyboardShouldPersistTaps="handled">
225|                 <SectionTitle>{copy.filters}</SectionTitle>
226|                 <Text accessibilityRole="header">{copy.gear}</Text>
227|                 <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
228|                   <Chip label={copy.all} accessibilityLabel={copy.gear + ': ' + copy.all} selected={draft.gear === null} onPress={() => setDraft({ ...draft, gear: null })} />
229|                   {OWN_GEAR.map((gear) => <Chip key={gear} label={t(gearTranslationKeys[gear])} selected={draft.gear === gear} onPress={() => setDraft({ ...draft, gear })} />)}
230|                 </View>
231|                 <Text accessibilityRole="header">{copy.level}</Text>
232|                 <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
233|                   <Chip label={copy.all} accessibilityLabel={copy.level + ': ' + copy.all} selected={draft.level === null} onPress={() => setDraft({ ...draft, level: null })} />
234|                   {OWN_LEVELS.map((level) => <Chip key={level} label={copy.levels[level]} selected={draft.level === level} onPress={() => setDraft({ ...draft, level })} />)}
235|                 </View>
236|                 <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
237|                   <Button title={copy.clear} variant="secondary" onPress={() => setDraft(SW15_EMPTY_LIBRARY_FILTERS)} />
238|                   <Button title={copy.close} variant="secondary" onPress={close} />
239|                   <Button title={copy.apply} onPress={() => { setFilters(draft); close(); }} />
240|                 </View>
241|               </ScrollView>
242|             </View>
243|           </View>
244|         </Modal>
245|       )}
246|     </>
247|   );
248| }
```

### FILE: src/app/workout-map.tsx (commit b81cd5c0)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { router, Stack, useLocalSearchParams } from 'expo-router';
  3| import { useEffect, useMemo, useRef, useState } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { AccessibilityInfo, findNodeHandle, Platform, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
  6| import { useSafeAreaInsets } from 'react-native-safe-area-context';
  7| 
  8| import { Sw15BodyMap } from '../components/Sw15BodyMap';
  9| import { Text } from '../components/typography';
 10| import {
 11|   SW15_APPROXIMATE,
 12|   SW15_DISCIPLINES,
 13|   sw15ActiveRegions,
 14|   sw15Discipline,
 15|   sw15Region,
 16|   sw15RegionExercises,
 17|   type Sw15Discipline,
 18|   type Sw15Side,
 19| } from '../data/sw15Atlas';
 20| import { currentLocale } from '../i18n';
 21| import { canonicalOwnId } from '../lib/ownExercises';
 22| import { DENSITY, font, isWide, useColors, WIDE_CONTENT_MAX_WIDTH } from '../theme';
 23| 
 24| const COPY = {
 25|   es: {
 26|     title: 'Mapa corporal', back: 'Atrás', views: 'Vista del atlas', front: 'Frente', rear: 'Espalda',
 27|     discipline: 'Filtrar por disciplina', all: 'Todas', strength: 'Pesas', cardio: 'Cardio', stretch: 'Estiramiento', plyometric: 'Pliometría',
 28|     followsBack: 'Esta región se muestra en la vista de espalda.',
 29|     hint: 'Selecciona una región en la figura o en la lista.', areas: 'Zonas musculares',
 30|     related: 'Ejercicios directos', approximate: 'Zona orientativa; el dibujo no aísla este músculo.',
 31|     noHits: 'Todavía no hay ejercicios verificados para esta zona y filtro.', select: 'Elige una zona para ver sus ejercicios.',
 32|     viewResults: 'Ver ejercicios directos',
 33|     resultCount: (count: number) => count + (count === 1 ? ' ejercicio directo' : ' ejercicios directos'),
 34|   },
 35|   en: {
 36|     title: 'Body map', back: 'Back', views: 'Atlas view', front: 'Front', rear: 'Rear',
 37|     discipline: 'Filter by type', all: 'All', strength: 'Weights', cardio: 'Cardio', stretch: 'Stretching', plyometric: 'Plyometrics',
 38|     followsBack: 'This region is shown in the rear view.',
 39|     hint: 'Select an area on the image or in the list.', areas: 'Muscle areas',
 40|     related: 'Targeted exercises', approximate: 'Approximate area; the artwork does not isolate this muscle.',
 41|     noHits: 'There are no verified exercises for this area and filter yet.', select: 'Choose an area to see its exercises.',
 42|     viewResults: 'See targeted exercises',
 43|     resultCount: (count: number) => count + (count === 1 ? ' targeted exercise' : ' targeted exercises'),
 44|   },
 45| } as const;
 46| 
 47| function Option({ title, selected, onPress }: { title: string; selected: boolean; onPress: () => void }) {
 48|   const c = useColors();
 49|   return (
 50|     <Pressable
 51|       accessibilityRole="button"
 52|       accessibilityState={{ selected }}
 53|       onPress={onPress}
 54|       style={({ pressed }) => ({
 55|         minHeight: 48, minWidth: 64, justifyContent: 'center', alignItems: 'center',
 56|         borderWidth: 1, borderColor: selected ? c.edMint : c.controlBorder, borderRadius: 14,
 57|         paddingVertical: 8, paddingHorizontal: 12, backgroundColor: selected ? c.edMint : c.edCard,
 58|         opacity: pressed ? 0.72 : 1,
 59|       })}
 60|     >
 61|       <Text style={{ color: selected ? c.edOnMint : c.text, fontSize: font.body, fontWeight: selected ? '600' : '500', textAlign: 'center' }}>
 62|         {title}
 63|       </Text>
 64|     </Pressable>
 65|   );
 66| }
 67| 
 68| export default function WorkoutMapScreen() {
 69|   const params = useLocalSearchParams<{ side?: string; zone?: string; discipline?: string }>();
 70|   const requestedSide = params.side === 'back' ? 'back' : 'front';
 71|   const initialRegion = sw15Region(requestedSide, params.zone);
 72|   const side = initialRegion?.redirect === 'back' ? 'back' : requestedSide;
 73|   const region = initialRegion?.id;
 74|   const discipline = sw15Discipline(params.discipline);
 75|   return <MapContent key={JSON.stringify([side, region, discipline])} initialSide={side} initialId={region} initialDiscipline={discipline} />;
 76| }
 77| 
 78| function MapContent({ initialSide, initialId, initialDiscipline }: { initialSide: Sw15Side; initialId?: string; initialDiscipline: Sw15Discipline }) {
 79|   useTranslation(); // Subscribe to language changes without discarding the selected side, zone or filter.
 80|   const c = useColors();
 81|   const locale = currentLocale();
 82|   const w = COPY[locale];
 83|   const { width } = useWindowDimensions();
 84|   const scroll = useRef<ScrollView>(null);
 85|   const listY = useRef<number | undefined>(undefined);
 86|   const resultsHeading = useRef<View>(null);
 87|   const [focusRequest, setFocusRequest] = useState<{ zone: string }>();
 88|   const [side, setSide] = useState(initialSide);
 89|   const [discipline, setDiscipline] = useState(initialDiscipline);
 90|   const [id, setId] = useState(initialId);
 91|   const insets = useSafeAreaInsets();
 92| 
 93|   const region = sw15Region(side, id);
 94|   const exercises = useMemo(() => {
 95|     if (!region) return [];
 96|     const unique = new Map<string, ReturnType<typeof sw15RegionExercises>[number]>();
 97|     for (const exercise of sw15RegionExercises(region.id, discipline, locale)) {
 98|       const key = canonicalOwnId(exercise.id);
 99|       if (!unique.has(key)) unique.set(key, exercise);
100|     }
101|     return [...unique.values()];
102|   }, [discipline, locale, region]);
103|   const exerciseIds = exercises.map((item) => canonicalOwnId(item.id)).join(',');
104|   const chooseSide = (value: Sw15Side, zone?: string) => {
105|     if (value === side && !zone) return;
106|     setFocusRequest(undefined);
107|     setSide(value);
108|     setId(zone);
109|   };
110|   // The request is tied to an explicit activation, never to render/deep-link/Back itself.
111|   // Schedule after commitment: the Sóleo referral replaces the front list and its focused row.
112|   const regionId = region?.id;
113|   useEffect(() => {
114|     if (!focusRequest || focusRequest.zone !== regionId) return;
115|     const frame = requestAnimationFrame(() => {
116|       const heading = resultsHeading.current;
117|       if (listY.current !== undefined) scroll.current?.scrollTo({ y: listY.current, animated: false });
118|       if (!heading) return;
119|       if (Platform.OS === 'web') {
120|         heading.focus?.();
121|       } else {
122|         const tag = findNodeHandle(heading);
123|         if (tag != null) AccessibilityInfo.setAccessibilityFocus(tag);
124|       }
125|     });
126|     return () => cancelAnimationFrame(frame);
127|   }, [focusRequest, regionId]);
128|   const showResults = () => { if (regionId) setFocusRequest({ zone: regionId }); };
129|   const back = () => {
130|     if (router.canGoBack()) router.back();
131|     else router.replace('/workout');
132|   };
133|   // Density (owner, Dec 2026): sections padded 10 (was 12) with 6 between their parts (was 8).
134|   const section = { borderWidth: 1, borderColor: c.edBorder, borderRadius: 18, backgroundColor: c.edCard, padding: 10, gap: 6 } as const;
135|   const heading = { color: c.text, fontWeight: '600', fontSize: font.large } as const;
136|   // Laptop, tablet, web: filters and figure on the left, the muscle areas on the right; the results stay a direct child of the
137|   // scroll content (below both), so `listY` from onLayout is still the scroll offset the focus request needs.
138|   const wide = isWide(width);
139| 
140|   return (
141|     <ScrollView
142|       ref={scroll}
143|       style={{ backgroundColor: c.edBackground }}
144|       contentContainerStyle={{ width: '100%', maxWidth: wide ? WIDE_CONTENT_MAX_WIDTH : 640, alignSelf: 'center', paddingHorizontal: width < 350 ? 16 : 20, paddingTop: insets.top + 4, paddingBottom: DENSITY.bottom + insets.bottom, gap: DENSITY.section - 2 }}
145|     >
146|       <Stack.Screen options={{ headerShown: false }} />
147|       <View style={{ gap: 2 }}>
148|         <Pressable
149|           accessibilityRole="button"
150|           accessibilityLabel={w.back}
151|           onPress={back}
152|           style={{ minHeight: 48, minWidth: 48, flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' }}
153|         >
154|           <Ionicons name="chevron-back" size={22} color={c.edMint} accessible={false} importantForAccessibility="no" />
155|           <Text style={{ color: c.edMint, fontSize: font.body, fontWeight: '600' }}>{w.back}</Text>
156|         </Pressable>
157|         <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.page, fontWeight: '600', fontFamily: font.display }}>{w.title}</Text>
158|         <Text style={{ color: c.edMuted, fontSize: font.body }}>{w.hint}</Text>
159|       </View>
160| 
161|       <View style={wide ? { flexDirection: 'row', gap: DENSITY.section, alignItems: 'flex-start' } : { gap: DENSITY.section - 2 }}>
162|       <View style={wide ? { flex: 1, minWidth: 0, gap: DENSITY.section - 2 } : { gap: DENSITY.section - 2 }}>
163|       <View style={{ gap: 6 }}>
164|         <Text accessibilityRole="header" style={heading}>{w.discipline}</Text>
165|         <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
166|           {SW15_DISCIPLINES.map((value) => (
167|             <Option key={value} title={w[value]} selected={discipline === value} onPress={() => setDiscipline(value)} />
168|           ))}
169|         </View>
170|       </View>
171|       <View style={{ gap: 6 }}>
172|         <Text accessibilityRole="header" style={heading}>{w.views}</Text>
173|         <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
174|           <Option title={w.front} selected={side === 'front'} onPress={() => chooseSide('front')} />
175|           <Option title={w.rear} selected={side === 'back'} onPress={() => chooseSide('back')} />
176|         </View>
177|       </View>
178|       <View style={section}>
179|         <Sw15BodyMap side={side} selected={region} onSelect={(selected) => { setId(selected.id); setFocusRequest({ zone: selected.id }); }} />
180|         {region && (
181|           <Pressable accessibilityRole="button" onPress={showResults} style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: 8 }}>
182|             <Text style={{ color: c.edMint, fontSize: font.body, fontWeight: '600', textAlign: 'center' }}>
183|               {region[locale]} · {w.viewResults}
184|             </Text>
185|           </Pressable>
186|         )}
187|       </View>
188|       </View>
189|       <View style={[section, wide ? { flex: 1, minWidth: 0 } : null]}>
190|         <Text accessibilityRole="header" style={heading}>{w.areas}</Text>
191|         {sw15ActiveRegions(side).map((area) => (
192|           <Pressable
193|             key={area.id}
194|             accessibilityRole="button"
195|             accessibilityLabel={area[locale]}
196|             accessibilityState={{ selected: area.id === id }}
197|             accessibilityHint={area.redirect === 'back' ? w.followsBack : undefined}
198|             onPress={() => {
199|               if (area.redirect === 'back') {
200|                 chooseSide('back', area.id);
201|                 setFocusRequest({ zone: area.id });
202|                 return;
203|               }
204|               setId(area.id);
205|               setFocusRequest({ zone: area.id });
206|             }}
207|             style={({ pressed }) => ({
208|               minHeight: 48, justifyContent: 'center', paddingVertical: 6, paddingHorizontal: 10,
209|               borderBottomColor: c.edBorder, borderBottomWidth: 1,
210|               backgroundColor: area.id === id ? c.edCream : pressed ? c.edTile : 'transparent',
211|             })}
212|           >
213|             <Text style={{ color: area.id === id ? c.edOnCream : c.text, fontSize: font.body, fontWeight: area.id === id ? '600' : '500' }}>
214|               {area[locale]}{area.redirect === 'back' ? '  ↪' : ''}{area.id === id ? '  ✓' : ''}
215|             </Text>
216|           </Pressable>
217|         ))}
218|       </View>
219|       </View>
220|       <View onLayout={(event) => { listY.current = event.nativeEvent.layout.y; }} style={section}>
221|         <View
222|           ref={resultsHeading}
223|           testID="sw15-results-heading"
224|           accessible
225|           accessibilityRole="header"
226|           accessibilityLabel={w.related + (region ? ' · ' + region[locale] : '')}
227|           {...(Platform.OS === 'web' ? { tabIndex: -1 as const } : {})}
228|         >
229|           <Text accessible={false} style={heading}>{w.related}{region ? ' · ' + region[locale] : ''}</Text>
230|         </View>
231|         {region && (
232|           <Text testID="sw15-results-count" accessibilityLiveRegion="polite" style={{ color: c.edMint, fontSize: font.body, fontWeight: '600' }}>
233|             {w.resultCount(exercises.length)}
234|           </Text>
235|         )}
236|         {region && SW15_APPROXIMATE.some((key) => key === region.id) && (
237|           <Text style={{ color: c.edMuted, fontSize: font.body }}>{w.approximate}</Text>
238|         )}
239|         {exercises.length === 0 && (
240|           <Text accessibilityLiveRegion={region ? undefined : 'polite'} style={{ color: c.edMuted, fontSize: font.body }}>{region ? w.noHits : w.select}</Text>
241|         )}
242|         {exercises.map((exercise) => (
243|           <Pressable
244|             key={exercise.id}
245|             accessibilityRole="button"
246|             accessibilityLabel={exercise.name[locale]}
247|             onPress={() => router.push({
248|               pathname: '/workout-exercise',
249|               params: { id: canonicalOwnId(exercise.id), source: 'free', context: 'map', side, zone: region?.id ?? '', discipline, exerciseIds },
250|             })}
251|             style={({ pressed }) => ({
252|               minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, paddingVertical: 6,
253|               borderBottomColor: c.edBorder, borderBottomWidth: 1, backgroundColor: pressed ? c.edTile : 'transparent',
254|             })}
255|           >
256|             <Text style={{ color: c.text, fontSize: font.body, flex: 1 }}>{exercise.name[locale]}</Text>
257|             <Ionicons name="chevron-forward" size={20} color={c.edMint} accessible={false} importantForAccessibility="no" />
258|           </Pressable>
259|         ))}
260|       </View>
261|     </ScrollView>
262|   );
263| }
```

### FILE: src/app/workout-tools.tsx (commit 2f524ee5)
```tsx
 1| import { Redirect, router, Stack } from 'expo-router';
 2| import { useTranslation } from 'react-i18next';
 3| 
 4| import { Button, PageHeader, Screen } from '../components/ui';
 5| import { useAdvanced } from '../store/app';
 6| 
 7| export default function WorkoutTools() {
 8|   const { t } = useTranslation();
 9|   const advanced = useAdvanced();
10|   const prefix = 'areas.training.tools.';
11|   if (!advanced) return <Redirect href="/training" />;
12|   return (
13|     <Screen>
14|       <Stack.Screen options={{ title: '' }} />
15|       <PageHeader title={t(prefix + 'title')} subtitle={t(prefix + 'subtitle')} />
16|       <Button title={t(prefix + 'compare')} onPress={() => router.push('/records-compare')} />
17|       <Button title={t(prefix + 'records')} variant="secondary" onPress={() => router.push('/records')} />
18|       <Button title={t(prefix + 'progress')} variant="secondary" onPress={() => router.navigate('/progress')} />
19|     </Screen>
20|   );
21| }
```

### FILE: src/app/workout.tsx (commit a9b073ec)
```tsx
  1| import { router, Stack } from 'expo-router';
  2| import { useEffect, useMemo, useState } from 'react';
  3| import { useTranslation } from 'react-i18next';
  4| import { Platform, View, useWindowDimensions } from 'react-native';
  5| 
  6| import { Atlas3D } from '../components/Atlas3D';
  7| import { BackPhotoRow } from '../components/BackPhotoRow';
  8| import { ZoneDetailScreen } from '../components/zoneDetailEditorial';
  9| import { ZoneCards } from '../components/ZoneCards';
 10| import { BodyMap, type BodySide, ZONES_BY_SIDE } from '../components/BodyMap';
 11| import { HIGGSFIELD_EMPTY } from '../components/approvedObjects';
 12| import { Button, Card, Chip, EmptyState, Field, ListRow, PageHeader, Screen, SectionTitle, Segmented, Small } from '../components/ui';
 13| import { kvGet, kvSet } from '../db/repo';
 14| import { FEATURES } from '../config';
 15| import { ESPALDA_V21_THUMBS } from '../data/espaldaV21Thumbs';
 16| import { currentLocale } from '../i18n';
 17| import { exerciseThumb } from '../lib/exerciseThumb';
 18| import { MUSCLE_INFO } from '../lib/muscles';
 19| import { filterOwnList, OWN_GEAR, type OwnGear, ownExercises } from '../lib/ownExercises';
 20| import { DETAIL_FOR_CARD, detailForMuscle, exercisesForZone, TRAINING_ZONES, type TrainingZone } from '../lib/trainingZones';
 21| import {
 22|   backToZones,
 23|   changeNames,
 24|   changeSide,
 25|   exploreCatalog,
 26|   initialSelection,
 27|   MUSCLE_NAMES_KV,
 28|   muscleChoices,
 29|   type MuscleNames,
 30|   sanitizeMuscleNames,
 31|   type Selection,
 32|   selectionResults,
 33|   selectMuscle,
 34|   selectZone,
 35| } from '../lib/workoutSelection';
 36| import { spacing, useColors } from '../theme';
 37| 
 38| /**
 39|  * «Entrenar» (free exercise log): choose a body area or search, then open an exercise to log its sets.
 40|  * Free for everyone: the exercise library and the set log are not part of the plans.
 41|  * Two ways to name the areas (kv `muscleNames`, owner's decision): simple zones (default), or the 13 muscles by
 42|  * their technical names, listed under the map for the side shown.
 43|  */
 44| export default function WorkoutScreen() {
 45|   const { t } = useTranslation();
 46|   const locale = currentLocale();
 47|   const { width } = useWindowDimensions();
 48|   const c = useColors();
 49|   const [side, setSide] = useState<BodySide>('front');
 50|   // The 3D atlas is mounted only where it can be shown; if it fails later, it turns this off (the 2D map).
 51|   const [atlasOk, setAtlasOk] = useState(() => FEATURES.atlas3d && Platform.OS !== 'web');
 52|   const [selection, setSelection] = useState<Selection>(initialSelection('zones'));
 53|   const [gear, setGear] = useState<OwnGear | null>(null);
 54|   const [query, setQuery] = useState('');
 55|   // Photo cards by body zone are the main view; the body map («Ver por músculo») stays one tap away.
 56|   const [view, setView] = useState<'zones' | 'muscle'>('zones');
 57|   const [card, setCard] = useState<TrainingZone | null>(null);
 58|   const searching = query.trim().length > 0;
 59|   // Entrenar V2.1: the direct Espalda card lists its exercises as one-column photo rows (every id that has an approved photo).
 60|   const photoList = view === 'zones' && card === 'back' && !searching;
 61|   const showGrid = view === 'zones' && !card && !searching;
 62| 
 63|   // The choice of names is kept on the phone: read once here.
 64|   useEffect(() => {
 65|     kvGet<unknown>(MUSCLE_NAMES_KV)
 66|       .then((raw) => setSelection((s) => changeNames(s, sanitizeMuscleNames(raw))))
 67|       .catch(() => {});
 68|   }, []);
 69| 
 70|   const { exercises: mapExercises, muscleEmpty: mapEmpty } = useMemo(
 71|     () => selectionResults(ownExercises(), selection, { query, gear, locale }),
 72|     [selection, query, gear, locale],
 73|   );
 74|   const zoneCounts = useMemo(() => {
 75|     const all = ownExercises();
 76|     return Object.fromEntries(TRAINING_ZONES.map((z) => [z, exercisesForZone(all, z).length])) as Record<TrainingZone, number>;
 77|   }, []);
 78|   // What the list shows: the search over the whole library, a photo card's zone, or the body map's choice.
 79|   const exercises = useMemo(() => {
 80|     if (searching) return filterOwnList(ownExercises(), { query, gear, locale });
 81|     if (view === 'zones' && card)
 82|       return filterOwnList(exercisesForZone(ownExercises(), card), {
 83|         query: '',
 84|         gear,
 85|         locale,
 86|       });
 87|     return mapExercises;
 88|   }, [searching, view, card, query, gear, locale, mapExercises]);
 89|   const muscleEmpty = !searching && view === 'muscle' && mapEmpty;
 90| 
 91|   const changeMode = (next: MuscleNames) => {
 92|     setSelection((s) => changeNames(s, next));
 93|     kvSet(MUSCLE_NAMES_KV, next).catch(() => {});
 94|   };
 95| 
 96|   // A zone or muscle picked on one side can't stay selected after switching to the other side's list.
 97|   const changeSideTo = (next: BodySide) => {
 98|     setSide(next);
 99|     setSelection((s) => changeSide(s, next));
100|   };
101| 
102|   // Approved designs 12 to 17: these zones have their own editorial detail screen (a photo card of the same zone, or a muscle
103|   // picked in «Ver por músculo»); the rest (Cuádriceps, Espalda baja, Brazos...) keep this one until theirs are approved.
104|   const detail =
105|     searching
106|       ? null
107|       : view === 'zones'
108|         ? card
109|           ? (DETAIL_FOR_CARD[card] ?? null)
110|           : null
111|         : selection.names === 'muscles'
112|           ? detailForMuscle(selection.muscle)
113|           : null;
114|   if (detail) {
115|     return (
116|       <>
117|         <Stack.Screen options={{ title: '', headerShown: false }} />
118|         <ZoneDetailScreen
119|           zone={detail}
120|           onBack={() => (view === 'zones' ? setCard(null) : setSelection(backToZones))}
121|           onBrowseCatalog={() => {
122|             // The full list: no zone, muscle, equipment or search. It is the muscle view's own list, so stay there.
123|             setSelection(exploreCatalog);
124|             setGear(null);
125|             setQuery('');
126|             setCard(null);
127|             setView('muscle');
128|           }}
129|         />
130|       </>
131|     );
132|   }
133| 
134|   return (
135|     <Screen dense>
136|       <Stack.Screen options={{ title: '' }} />
137|       <PageHeader eyebrow={t('workout.eyebrow')} title={t('workout.title')} subtitle={t('workout.intro')} />
138| 
139|       <Field
140|         value={query}
141|         onChangeText={setQuery}
142|         placeholder={t('workout.searchPlaceholder')}
143|         accessibilityLabel={t('workout.searchLabel')}
144|         icon="search-outline"
145|         autoCapitalize="none"
146|         autoCorrect={false}
147|       />
148| 
149|       {/* SW-1: the approved 2D HD sheets and their touch zones live in the shared SW-15 map.
150|           This is a separate entry point; the rotating 3D atlas and its original fallback stay intact. */}
151|       {!searching && (
152|         <Button
153|           title={locale === 'en' ? 'HD muscle map (2D)' : 'Mapa muscular HD (2D)'}
154|           variant="secondary"
155|           icon="body-outline"
156|           onPress={() => router.push({ pathname: '/workout-map', params: { side } })}
157|         />
158|       )}
159| 
160|       {showGrid && <ZoneCards counts={zoneCounts} onSelect={setCard} />}
161| 
162|       {view === 'zones' && card && !searching && (
163|         <View style={{ gap: spacing.md }}>
164|           <Button title={t('workout.allZones')} variant="secondary" icon="chevron-back" onPress={() => setCard(null)} />
165|           <SectionTitle>{t('workout.zoneTitle', { zone: t(`workout.zone.${card}`) })}</SectionTitle>
166|         </View>
167|       )}
168| 
169|       {!searching && (
170|         <Button
171|           title={view === 'zones' ? t('workout.viewByMuscle') : t('workout.viewByZones')}
172|           variant="secondary"
173|           icon={view === 'zones' ? 'body-outline' : 'grid-outline'}
174|           onPress={() => {
175|             setView(view === 'zones' ? 'muscle' : 'zones');
176|             setCard(null);
177|           }}
178|         />
179|       )}
180| 
181|       {view === 'muscle' && !searching && (
182|         <Card
183|           style={{
184|             borderTopWidth: 4,
185|             borderTopColor: c.primary,
186|             paddingVertical: spacing.lg,
187|             gap: spacing.md,
188|           }}
189|         >
190|           <Segmented<BodySide>
191|             value={side}
192|             onChange={changeSideTo}
193|             options={[
194|               { value: 'front', label: t('workout.side.front') },
195|               { value: 'back', label: t('workout.side.back') },
196|             ]}
197|           />
198|           <Segmented<MuscleNames>
199|             value={selection.names}
200|             onChange={changeMode}
201|             options={[
202|               { value: 'zones', label: t('workout.names.zones') },
203|               { value: 'muscles', label: t('workout.names.muscles') },
204|             ]}
205|           />
206|           {/* The rotating 3D atlas when it is available (owner's decision); otherwise, or if it fails, the 2D map. */}
207|           {atlasOk ? (
208|             <>
209|               <Atlas3D
210|                 side={side}
211|                 selected={selection.muscle}
212|                 lang={locale}
213|                 onSelect={(m) =>
214|                   setSelection((s) => ({
215|                     ...s,
216|                     names: 'muscles',
217|                     zone: MUSCLE_INFO[m].zone,
218|                     muscle: m,
219|                   }))
220|                 }
221|                 onUnavailable={() => setAtlasOk(false)}
222|               />
223|               {/* With the 3D on, the same choice is always listed under it, for screen readers (the 3D view is not read). */}
224|               {selection.names === 'zones' && (
225|                 <View
226|                   style={{
227|                     flexDirection: 'row',
228|                     flexWrap: 'wrap',
229|                     gap: spacing.sm,
230|                   }}
231|                 >
232|                   {ZONES_BY_SIDE[side].map((zone) => (
233|                     <Chip
234|                       key={zone}
235|                       label={t(`workout.zone.${zone}`)}
236|                       accessibilityLabel={t(`workout.zone.${zone}`)}
237|                       selected={selection.zone === zone}
238|                       icon={selection.zone === zone ? 'checkmark' : undefined}
239|                       onPress={() => setSelection((s) => selectZone(s, s.zone === zone ? null : zone))}
240|                     />
241|                   ))}
242|                 </View>
243|               )}
244|             </>
245|           ) : (
246|             <BodyMap side={side} selected={selection.zone} onSelect={(zone) => setSelection((s) => selectZone(s, zone))} />
247|           )}
248|         </Card>
249|       )}
250| 
251|       {view === 'muscle' && !searching && selection.names === 'muscles' && (
252|         <Card style={{ gap: spacing.md }}>
253|           <SectionTitle>{t('workout.musclesTitle')}</SectionTitle>
254|           <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
255|             {muscleChoices(side, selection.zone).map((m) => (
256|               <Chip
257|                 key={m}
258|                 label={MUSCLE_INFO[m].technical[locale]}
259|                 accessibilityLabel={MUSCLE_INFO[m].technical[locale]}
260|                 selected={selection.muscle === m}
261|                 icon={selection.muscle === m ? 'checkmark' : undefined}
262|                 onPress={() => setSelection((s) => selectMuscle(s, m))}
263|               />
264|             ))}
265|           </View>
266|         </Card>
267|       )}
268| 
269|       {!showGrid && (
270|         <Card style={{ gap: spacing.md }}>
271|           <SectionTitle>{t('workout.equipment')}</SectionTitle>
272|           <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
273|             <Chip
274|               label={t('workout.allGear')}
275|               accessibilityLabel={t('workout.allGear')}
276|               selected={gear === null}
277|               icon={gear === null ? 'checkmark' : undefined}
278|               onPress={() => setGear(null)}
279|             />
280|             {OWN_GEAR.map((g) => (
281|               <Chip
282|                 key={g}
283|                 label={t(`workout.gear.${g}`)}
284|                 accessibilityLabel={t(`workout.gear.${g}`)}
285|                 selected={gear === g}
286|                 icon={gear === g ? 'checkmark' : undefined}
287|                 onPress={() => setGear(g)}
288|               />
289|             ))}
290|           </View>
291|         </Card>
292|       )}
293| 
294|       {showGrid ? null : muscleEmpty ? (
295|         <EmptyState icon="barbell-outline" object={HIGGSFIELD_EMPTY.workout} text={t('workout.muscleEmpty')} />
296|       ) : exercises.length === 0 ? (
297|         <EmptyState icon="search-outline" text={t('workout.noResults')} />
298|       ) : (
299|         <Card style={photoList ? { padding: 0, overflow: 'hidden' } : { paddingVertical: spacing.xs }}>
300|           {exercises.map((e, i) =>
301|             photoList && ESPALDA_V21_THUMBS[e.id] ? (
302|               <BackPhotoRow key={e.id} exercise={e} locale={locale} first={i === 0} compact={width <= 340} />
303|             ) : (
304|             // The Espalda photo card has no padding; a plain row there (an approved SW-15 pair) gets the photo rows' inset.
305|             <View key={e.id} style={photoList ? { paddingHorizontal: width <= 340 ? 10 : 13 } : undefined}>
306|             <ListRow
307|               icon="barbell-outline"
308|               image={exerciseThumb(e.id)}
309|               title={e.name[locale]}
310|               subtitle={t('workout.rowMeta', {
311|                 zone: t(`workout.zone.${e.zone}`),
312|                 gear: t(`workout.gear.${e.gear}`),
313|               })}
314|               chevron
315|               onPress={() =>
316|                 router.push({
317|                   pathname: '/workout-exercise',
318|                   params: { id: e.id },
319|                 })
320|               }
321|             />
322|             </View>
323|             ),
324|           )}
325|         </Card>
326|       )}
327| 
328|       <Button title={t('workout.myRecords')} variant="secondary" icon="trophy-outline" onPress={() => router.push('/records')} />
329|       <Button title={t('workout.myRoutines')} variant="secondary" icon="list-outline" onPress={() => router.push('/routines')} />
330|       <Small>{t('workout.soon')}</Small>
331|     </Screen>
332|   );
333| }
```

### FILE: src/components/Atlas3D.tsx (commit 9770723f)
```tsx
  1| import { Asset } from 'expo-asset';
  2| import { useCallback, useEffect, useRef, useState } from 'react';
  3| import { Platform, View } from 'react-native';
  4| import { WebView, type WebViewMessageEvent } from 'react-native-webview';
  5| 
  6| import { FEATURES } from '../config';
  7| import { atlasCommandScript, parseAtlasEvent } from '../lib/atlasBridge';
  8| import type { Muscle } from '../lib/muscles';
  9| 
 10| /*
 11|  * The rotating 3D muscle atlas (owner's decision, 24 November 2026). The page itself is built by ChatGPT
 12|  * (assets/atlas/atlas.html, contract in docs/INSTRUCTIVO_CHATGPT_PAQUETE_G.md); this component only hosts it: no
 13|  * network, no navigation away, and every message checked (src/lib/atlasBridge.ts). When 3D is off, on the web, or the
 14|  * page says the phone has no WebGL, it calls onUnavailable and the screen shows the 2D map instead.
 15|  */
 16| 
 17| const ATLAS = require('../../assets/atlas/atlas.html');
 18| 
 19| /** How long the page may take to say «ready» (or «no3d») before the screen falls back to the 2D map. */
 20| export const ATLAS_LOAD_TIMEOUT_MS = 8000;
 21| 
 22| type Props = {
 23|   side: 'front' | 'back';
 24|   selected: Muscle | null;
 25|   lang: 'es' | 'en';
 26|   onSelect: (muscle: Muscle) => void;
 27|   onUnavailable: () => void;
 28|   height?: number;
 29| };
 30| 
 31| export function Atlas3D({ side, selected, lang, onSelect, onUnavailable, height = 420 }: Props) {
 32|   const web = useRef<WebView>(null);
 33|   const [uri, setUri] = useState<string | null>(null);
 34|   const [ready, setReady] = useState(false);
 35|   const unavailable = !FEATURES.atlas3d || Platform.OS === 'web';
 36|   const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
 37| 
 38|   // The latest callback, so the timer never calls a stale one.
 39|   const unavailableRef = useRef(onUnavailable);
 40|   useEffect(() => {
 41|     unavailableRef.current = onUnavailable;
 42|   });
 43| 
 44|   const clearTimer = useCallback(() => {
 45|     if (timer.current !== null) clearTimeout(timer.current);
 46|     timer.current = null;
 47|   }, []);
 48| 
 49|   // Starts (or restarts) the wait for the page: no «ready» and no «no3d» in time means the 2D map.
 50|   const armTimer = useCallback(() => {
 51|     clearTimer();
 52|     timer.current = setTimeout(() => {
 53|       timer.current = null;
 54|       unavailableRef.current();
 55|     }, ATLAS_LOAD_TIMEOUT_MS);
 56|   }, [clearTimer]);
 57| 
 58|   useEffect(() => {
 59|     if (unavailable) {
 60|       onUnavailable();
 61|       return;
 62|     }
 63|     let alive = true;
 64|     Asset.fromModule(ATLAS)
 65|       .downloadAsync()
 66|       .then((a) => alive && setUri(a.localUri ?? a.uri))
 67|       .catch(() => alive && onUnavailable());
 68|     return () => {
 69|       alive = false;
 70|       clearTimer();
 71|     };
 72|     // eslint-disable-next-line react-hooks/exhaustive-deps -- once
 73|   }, []);
 74| 
 75|   // The wait starts when the page is about to load.
 76|   useEffect(() => {
 77|     if (uri) armTimer();
 78|   }, [uri, armTimer]);
 79| 
 80|   // Keep the page in step with the screen (language, side and the muscle picked from the list).
 81|   useEffect(() => {
 82|     if (!ready) return;
 83|     web.current?.injectJavaScript(atlasCommandScript({ type: 'lang', lang }));
 84|     web.current?.injectJavaScript(atlasCommandScript({ type: 'side', side }));
 85|     web.current?.injectJavaScript(atlasCommandScript({ type: 'select', muscle: selected }));
 86|   }, [ready, lang, side, selected]);
 87| 
 88|   if (unavailable || !uri) return null;
 89| 
 90|   const onMessage = (e: WebViewMessageEvent) => {
 91|     const ev = parseAtlasEvent(e.nativeEvent.data);
 92|     if (!ev) return;
 93|     if (ev.type === 'ready') {
 94|       clearTimer();
 95|       setReady(true);
 96|     } else if (ev.type === 'no3d') {
 97|       clearTimer();
 98|       onUnavailable();
 99|     } else onSelect(ev.muscle);
100|   };
101| 
102|   // Any failure of the page itself means the 2D map: a bad response, a crashed renderer or a dead web process.
103|   const fallBack = () => {
104|     clearTimer();
105|     onUnavailable();
106|   };
107| 
108|   return (
109|     <View style={{ height, borderRadius: 16, overflow: 'hidden' }} accessible={false} importantForAccessibility="no-hide-descendants">
110|       <WebView
111|         ref={web}
112|         source={{ uri }}
113|         originWhitelist={['file://*']}
114|         onMessage={onMessage}
115|         // Only the local page: any other address is refused.
116|         onShouldStartLoadWithRequest={(req) => req.url.startsWith('file://')}
117|         setSupportMultipleWindows={false}
118|         allowFileAccess
119|         allowingReadAccessToURL={uri}
120|         incognito
121|         cacheEnabled={false}
122|         javaScriptCanOpenWindowsAutomatically={false}
123|         onLoadStart={() => {
124|           // A new load (first or after a reload) must say «ready» again.
125|           setReady(false);
126|           armTimer();
127|         }}
128|         onError={fallBack}
129|         onHttpError={fallBack}
130|         onRenderProcessGone={fallBack}
131|         onContentProcessDidTerminate={fallBack}
132|         style={{ backgroundColor: 'transparent' }}
133|       />
134|     </View>
135|   );
136| }
```

### FILE: src/components/BodyMap.tsx (commit b81cd5c0)
```tsx
  1| import { useTranslation } from 'react-i18next';
  2| import { Pressable, View } from 'react-native';
  3| import Svg, { Ellipse, G, Path } from 'react-native-svg';
  4| 
  5| import { decorativeSvgProps } from '../lib/decorativeSvg';
  6| import type { OwnZone } from '../lib/ownExercises';
  7| import { webPressed } from '../lib/webA11y';
  8| import { type, useColors } from '../theme';
  9| import { Text } from './typography';
 10| 
 11| /*
 12|  * Original, schematic artwork for the native 2D map. Touch paths keep the existing eight zone IDs.
 13|  * The separate controls expose the same choices to keyboard and assistive technology.
 14|  */
 15| export type BodySide = 'front' | 'back';
 16| 
 17| type Shape = { zone: OwnZone; d: string };
 18| 
 19| const FRONT: Shape[] = [
 20|   { zone: 'shoulders', d: 'M78 83 Q63 74 50 90 Q44 98 46 112 Q55 113 63 123 Q67 101 78 83Z M122 83 Q137 74 150 90 Q156 98 154 112 Q145 113 137 123 Q133 101 122 83Z' },
 21|   { zone: 'chest', d: 'M99 89 Q87 84 77 85 Q70 92 66 111 Q74 127 97 120Z M101 89 Q113 84 123 85 Q130 92 134 111 Q126 127 103 120Z' },
 22|   { zone: 'arms', d: 'M46 114 Q54 115 62 126 Q58 151 53 158 Q52 183 43 207 L35 204 Q35 172 40 154Z M154 114 Q146 115 138 126 Q142 151 147 158 Q148 183 157 207 L165 204 Q165 172 160 154Z' },
 23|   { zone: 'core', d: 'M67 116 Q75 130 96 123 L100 129 L104 123 Q125 130 133 116 Q132 144 125 171 L122 190 Q100 197 78 190 L75 171 Q68 144 67 116Z' },
 24|   { zone: 'legs', d: 'M75 210 Q85 217 97 213 L96 265 Q96 284 90 305 L78 305 Q72 277 71 250Z M125 210 Q115 217 103 213 L104 265 Q104 284 110 305 L122 305 Q128 277 129 250Z' },
 25|   { zone: 'calves', d: 'M78 320 L90 320 Q96 345 91 362 L87 389 L77 389 Q73 354 76 331Z M122 320 L110 320 Q104 345 109 362 L113 389 L123 389 Q127 354 124 331Z' },
 26| ];
 27| 
 28| const BACK: Shape[] = [
 29|   FRONT[0],
 30|   { zone: 'back', d: 'M77 85 Q91 87 100 79 Q109 87 123 85 Q132 96 134 119 Q129 144 123 170 L121 190 Q100 197 79 190 L77 170 Q71 144 66 119 Q68 96 77 85Z' },
 31|   FRONT[2],
 32|   { zone: 'glutes', d: 'M75 194 Q87 197 98 193 L98 219 Q86 229 73 217Z M125 194 Q113 197 102 193 L102 219 Q114 229 127 217Z' },
 33|   { zone: 'legs', d: 'M73 221 Q87 230 97 223 L96 265 Q96 284 90 305 L78 305 Q72 277 71 250Z M127 221 Q113 230 103 223 L104 265 Q104 284 110 305 L122 305 Q128 277 129 250Z' },
 34|   FRONT[5],
 35| ];
 36| 
 37| export const ZONES_BY_SIDE: Record<BodySide, OwnZone[]> = {
 38|   front: ['chest', 'shoulders', 'arms', 'core', 'legs', 'calves'],
 39|   back: ['back', 'shoulders', 'arms', 'glutes', 'legs', 'calves'],
 40| };
 41| 
 42| /** A window of the 200 × 440 drawing, to show only part of the body (e.g. the torso). */
 43| export type BodyCrop = { x: number; y: number; w: number; h: number };
 44| 
 45| export function BodyMap({
 46|   side,
 47|   selected,
 48|   onSelect,
 49|   width = 200,
 50|   crop,
 51|   showControls = true,
 52| }: {
 53|   side: BodySide;
 54|   selected: OwnZone | null;
 55|   onSelect?: (zone: OwnZone | null) => void;
 56|   width?: number;
 57|   crop?: BodyCrop;
 58|   /** The zone buttons under the drawing (default). Off for a small decorative view whose parent names the zone. */
 59|   showControls?: boolean;
 60| }) {
 61|   const { t } = useTranslation();
 62|   const c = useColors();
 63|   const shapes = side === 'front' ? FRONT : BACK;
 64|   const fill = (zone: OwnZone) => (zone === selected ? c.primary : c.border);
 65|   const pick = (zone: OwnZone) => onSelect?.(zone === selected ? null : zone);
 66|   const box = crop ?? { x: 0, y: 0, w: 200, h: 440 };
 67|   return (
 68|     <View style={{ alignItems: 'center', gap: 8 }}>
 69|       <Svg width={width} height={(width * box.h) / box.w} viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} {...decorativeSvgProps}>
 70|         <G fill={c.track} stroke={c.controlBorder} strokeWidth={1.5}>
 71|           <Ellipse cx={100} cy={47} rx={20} ry={27} />
 72|           <Path d="M89 66 L84 77 Q59 75 49 88 Q43 99 42 120 L38 148 Q33 175 32 206 L34 221 L41 221 L46 205 L59 163 L66 134 L70 155 L73 179 L70 214 Q67 239 70 259 L75 307 L72 339 L75 391 L69 412 Q75 420 88 414 L94 389 L97 348 L100 270 L103 348 L106 389 L112 414 Q125 420 131 412 L125 391 L128 339 L125 307 L130 259 Q133 239 130 214 L127 179 L130 155 L134 134 L141 163 L154 205 L159 221 L166 221 L168 206 Q167 175 162 148 L158 120 Q157 99 151 88 Q141 75 116 77 L111 66Z" />
 73|         </G>
 74|         {shapes.map((shape) => (
 75|           <Path key={shape.zone} d={shape.d} fill={fill(shape.zone)}
 76|             stroke={shape.zone === selected ? c.onPrimary : c.controlBorder} strokeWidth={1.2}
 77|             onPress={() => pick(shape.zone)} />
 78|         ))}
 79|         <Path d={side === 'front' ? 'M100 134 L100 186 M83 145H97 M103 145H117 M84 160H97 M103 160H116' : 'M100 90L100 187 M100 107L81 101 M100 107L119 101 M100 137L82 126 M100 137L118 126'}
 80|           fill="none" stroke={c.controlBorder} strokeWidth={1.1} pointerEvents="none" />
 81|       </Svg>
 82|       {/* The same choice as buttons: screen readers, and anyone who can't aim at a shape. */}
 83|       {showControls && <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
 84|         {ZONES_BY_SIDE[side].map((zone) => (
 85|           <Pressable
 86|             key={zone}
 87|             onPress={() => pick(zone)}
 88|             accessibilityRole="button"
 89|             accessibilityState={{ selected: zone === selected }}
 90|             {...webPressed(zone === selected)}
 91|             accessibilityLabel={t(`workout.zone.${zone}`)}
 92|             style={{ minHeight: 48, minWidth: 48, maxWidth: '100%', paddingVertical: 6, paddingHorizontal: 14, justifyContent: 'center', borderRadius: 999, borderWidth: 1.5, borderColor: zone === selected ? c.primary : c.border, backgroundColor: zone === selected ? c.primarySoft : c.surface }}
 93|           >
 94|             <Text style={{ color: zone === selected ? c.primary : c.text, ...type.button, fontWeight: '600' }}>{zone === selected ? '✓ ' : ''}{t(`workout.zone.${zone}`)}</Text>
 95|           </Pressable>
 96|         ))}
 97|       </View>}
 98|     </View>
 99|   );
100| }
```

### FILE: src/components/ExerciseDemo.tsx (commit 33b50202)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { useEvent } from 'expo';
  3| import { useFocusEffect } from 'expo-router';
  4| import { useVideoPlayer, VideoView } from 'expo-video';
  5| import { useCallback, useEffect, useState, type ReactNode } from 'react';
  6| import { useTranslation } from 'react-i18next';
  7| import { AppState, Pressable, View } from 'react-native';
  8| 
  9| import type { ExerciseMedia } from '../lib/exerciseVideos';
 10| import { useReducedMotion } from '../lib/motion';
 11| import { font, spacing } from '../theme';
 12| import { galaxy, galaxyRadius } from '../theme/galaxy';
 13| import { Text } from './typography';
 14| import { ScreenImage } from './ScreenImage';
 15| 
 16| /** Background of the demonstration area: the videos' own dark. */
 17| const DEMO_BG = '#10201B';
 18| /** Without a first frame by then, the demo counts as failed: no endless loading. */
 19| const FIRST_FRAME_TIMEOUT_MS = 10000;
 20| 
 21| /**
 22|  * Which demonstration may play on a screen: one at a time. Starting another stops the first (its
 23|  * player is released when its card stops showing it). Everything stops when the screen loses focus or
 24|  * «reduce motion» is switched on, and nothing starts again by itself.
 25|  */
 26| export function useDemoSlot() {
 27|   const [active, setActive] = useState<string | null>(null);
 28|   const reduced = useReducedMotion();
 29|   useFocusEffect(
 30|     useCallback(() => {
 31|       return () => setActive(null);
 32|     }, []),
 33|   );
 34|   // Stop at the moment «reduce motion» turns on (state adjusted while rendering, not in an effect).
 35|   const [wasReduced, setWasReduced] = useState(reduced);
 36|   if (reduced !== wasReduced) {
 37|     setWasReduced(reduced);
 38|     if (reduced) setActive(null);
 39|   }
 40|   const play = useCallback((key: string) => setActive(key), []);
 41|   const stop = useCallback(() => setActive(null), []);
 42|   return { active, play, stop };
 43| }
 44| 
 45| /**
 46|  * An exercise's demonstration (owner's request, 4 October 2026): a 16:9 area that shows the still
 47|  * first and plays the video, muted and in a loop, only when the person asks; the controls sit under
 48|  * it so they never cover hands or feet. Only the active demo mounts a player. It is a demonstration,
 49|  * not a counter: it never marks sets or the day.
 50|  */
 51| export function ExerciseDemo({ media, label, active, onPlay, onStop }: { media: ExerciseMedia; label: string; active: boolean; onPlay: () => void; onStop: () => void }) {
 52|   const { t } = useTranslation();
 53|   if (active) return <DemoPlayer media={media} label={label} onStop={onStop} />;
 54|   return (
 55|     <View style={{ gap: spacing.sm }}>
 56|       <DemoBox>
 57|         <Poster media={media} />
 58|         {/* The big play mark is a shortcut for the finger; screen readers get the button below. */}
 59|         <Pressable
 60|           onPress={onPlay}
 61|           accessible={false}
 62|           importantForAccessibility="no-hide-descendants"
 63|           accessibilityElementsHidden
 64|           style={({ pressed }) => ({ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.85 : 1 })}
 65|         >
 66|           <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: galaxy.button, alignItems: 'center', justifyContent: 'center', opacity: 0.94 }}>
 67|             <Ionicons name="play" size={30} color={galaxy.onButton} style={{ marginLeft: 4 }} />
 68|           </View>
 69|         </Pressable>
 70|       </DemoBox>
 71|       <ControlButton icon="play" title={t('plans.demo.play')} label={t('plans.demo.playLabel', { exercise: label })} onPress={onPlay} />
 72|     </View>
 73|   );
 74| }
 75| 
 76| function DemoBox({ children }: { children: ReactNode }) {
 77|   return <View style={{ width: '100%', aspectRatio: 16 / 9, borderRadius: galaxyRadius.control, overflow: 'hidden', backgroundColor: DEMO_BG, borderWidth: 1, borderColor: galaxy.border }}>{children}</View>;
 78| }
 79| 
 80| function Poster({ media }: { media: ExerciseMedia }) {
 81|   return <ScreenImage resizeMethod="resize" source={media.poster} resizeMode="contain" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }} accessible={false} />;
 82| }
 83| 
 84| /** Mounted only for the active demo; «Retry» mounts a fresh player. */
 85| function DemoPlayer({ media, label, onStop }: { media: ExerciseMedia; label: string; onStop: () => void }) {
 86|   const [attempt, setAttempt] = useState(0);
 87|   return <DemoPlayerAttempt key={attempt} media={media} label={label} onStop={onStop} onRetry={() => setAttempt((n) => n + 1)} />;
 88| }
 89| 
 90| /** `useVideoPlayer` releases its player when this unmounts. */
 91| function DemoPlayerAttempt({ media, label, onStop, onRetry }: { media: ExerciseMedia; label: string; onStop: () => void; onRetry: () => void }) {
 92|   const { t } = useTranslation();
 93|   const player = useVideoPlayer(media.video, (p) => {
 94|     p.loop = true;
 95|     p.muted = true;
 96|     p.staysActiveInBackground = false;
 97|     p.showNowPlayingNotification = false;
 98|   });
 99|   const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });
100|   const { status } = useEvent(player, 'statusChange', { status: player.status });
101|   const [firstFrame, setFirstFrame] = useState(false);
102|   const [timedOut, setTimedOut] = useState(false);
103|   const failed = status === 'error' || timedOut;
104| 
105|   // The person asked for it: start once the view is on screen (on the web the player has no video
106|   // element before that, so starting in the setup above would do nothing there).
107|   useEffect(() => {
108|     player.play();
109|   }, [player]);
110| 
111|   // Leaving the app pauses; coming back waits for the person.
112|   useEffect(() => {
113|     const sub = AppState.addEventListener('change', (state) => {
114|       if (state !== 'active') player.pause();
115|     });
116|     return () => sub.remove();
117|   }, [player]);
118| 
119|   useEffect(() => {
120|     if (firstFrame) return;
121|     const timer = setTimeout(() => setTimedOut(true), FIRST_FRAME_TIMEOUT_MS);
122|     return () => clearTimeout(timer);
123|   }, [firstFrame]);
124| 
125|   const toggle = () => (isPlaying ? player.pause() : player.play());
126|   const restart = () => {
127|     player.replay();
128|     player.play();
129|   };
130|   const stateText = t(!firstFrame ? 'plans.demo.loading' : isPlaying ? 'plans.demo.playing' : 'plans.demo.paused');
131| 
132|   return (
133|     <View style={{ gap: spacing.sm }}>
134|       <DemoBox>
135|         {!failed && (
136|           <VideoView
137|             player={player}
138|             contentFit="contain"
139|             nativeControls={false}
140|             allowsPictureInPicture={false}
141|             fullscreenOptions={{ enable: false }}
142|             onFirstFrameRender={() => setFirstFrame(true)}
143|             accessible={false}
144|             style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
145|           />
146|         )}
147|         {(!firstFrame || failed) && <Poster media={media} />}
148|       </DemoBox>
149|       {failed ? (
150|         <View style={{ gap: spacing.sm }}>
151|           <Text accessibilityLiveRegion="polite" style={{ color: galaxy.text, fontSize: font.small, lineHeight: Math.round(font.small * 1.4) }}>
152|             {t('plans.demo.error')}
153|           </Text>
154|           <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
155|             <ControlButton icon="refresh" title={t('plans.demo.retry')} label={t('plans.demo.retryLabel', { exercise: label })} onPress={onRetry} />
156|             <ControlButton icon="image-outline" title={t('plans.demo.still')} label={t('plans.demo.stillLabel', { exercise: label })} onPress={onStop} />
157|           </View>
158|         </View>
159|       ) : (
160|         <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, alignItems: 'center' }}>
161|           <ControlButton
162|             icon={isPlaying ? 'pause' : 'play'}
163|             title={t(isPlaying ? 'plans.demo.pause' : 'plans.demo.resume')}
164|             label={t(isPlaying ? 'plans.demo.pauseLabel' : 'plans.demo.resumeLabel', { exercise: label })}
165|             onPress={toggle}
166|           />
167|           <ControlButton icon="play-skip-back" title={t('plans.demo.restart')} label={t('plans.demo.restartLabel', { exercise: label })} onPress={restart} />
168|           <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
169|             <Ionicons name={isPlaying ? 'radio-button-on' : 'pause-circle-outline'} size={16} color={galaxy.textMuted} accessibilityElementsHidden importantForAccessibility="no" />
170|             <Text accessibilityLiveRegion="polite" style={{ color: galaxy.textMuted, fontSize: font.meta }}>
171|               {stateText}
172|             </Text>
173|           </View>
174|         </View>
175|       )}
176|     </View>
177|   );
178| }
179| 
180| /** A control of at least 48 × 48, with its text beside the icon (the state is not told by color alone). */
181| function ControlButton({ icon, title, label, onPress }: { icon: keyof typeof Ionicons.glyphMap; title: string; label: string; onPress: () => void }) {
182|   return (
183|     <Pressable
184|       onPress={onPress}
185|       accessibilityRole="button"
186|       accessibilityLabel={label}
187|       style={({ pressed }) => ({
188|         flexDirection: 'row',
189|         alignItems: 'center',
190|         alignSelf: 'flex-start',
191|         gap: 6,
192|         minHeight: 48,
193|         minWidth: 48,
194|         paddingHorizontal: spacing.md,
195|         borderRadius: galaxyRadius.control,
196|         borderWidth: 1,
197|         borderColor: galaxy.border,
198|         backgroundColor: galaxy.raised,
199|         opacity: pressed ? 0.8 : 1,
200|       })}
201|     >
202|       <Ionicons name={icon} size={18} color={galaxy.text} />
203|       <Text style={{ color: galaxy.text, fontSize: font.small, fontWeight: '600' }}>{title}</Text>
204|     </Pressable>
205|   );
206| }
```

### FILE: src/components/ExerciseImage.tsx (commit 33b50202)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { useEffect, useState } from 'react';
  3| import { Animated, Easing, Pressable, View, type ImageSourcePropType } from 'react-native';
  4| 
  5| import { REPDB_CREDIT, REPDB_URL } from '../lib/exerciseLibrary';
  6| import { openPage } from '../lib/links';
  7| import { NATIVE_DRIVER } from '../lib/motion';
  8| import { font } from '../theme';
  9| import { galaxy } from '../theme/galaxy';
 10| import { Text } from './typography';
 11| import { ScreenImage } from './ScreenImage';
 12| 
 13| /** The drawings' own light background, so the frame and the drawing meet without a seam. */
 14| export const DRAWING_BG = '#D8F0FC';
 15| 
 16| type Drawings = { EXERCISE_IMAGES: Record<string, readonly ImageSourcePropType[]>; MUSCLE_IMAGES: Record<string, ImageSourcePropType> };
 17| let drawings: Drawings | null = null;
 18| 
 19| /** Loaded the first time a drawing is shown, not when the app starts (there are more than a thousand). */
 20| function load(): Drawings {
 21|   // eslint-disable-next-line @typescript-eslint/no-require-imports
 22|   if (!drawings) drawings = require('../data/exerciseImages') as Drawings;
 23|   return drawings;
 24| }
 25| 
 26| /** An exercise's drawings: start and end of the movement, or a single one. */
 27| export function exerciseDrawings(id: string): readonly ImageSourcePropType[] {
 28|   return load().EXERCISE_IMAGES[id] ?? [];
 29| }
 30| 
 31| /** A muscle's map (the muscle in orange on a grey body, transparent background), if RepDB has one. */
 32| export function muscleImage(muscle: string): ImageSourcePropType | undefined {
 33|   return load().MUSCLE_IMAGES[muscle];
 34| }
 35| 
 36| /** The owner's own poster for a Library entry that one shows exactly (src/data/libraryPosters.ts), or undefined (the drawing stays). */
 37| export function libraryPoster(id: string): ImageSourcePropType | undefined {
 38|   // eslint-disable-next-line @typescript-eslint/no-require-imports
 39|   return (require('../data/libraryPosters') as { LIBRARY_POSTERS: Record<string, ImageSourcePropType> }).LIBRARY_POSTERS[id];
 40| }
 41| 
 42| const POSTER_RATIO = 16 / 9;
 43| const HOLD_MS = 800;
 44| const FADE_MS = 240;
 45| 
 46| /**
 47|  * An exercise of the library drawn by RepDB (owner's request, 4 October 2026: something better than
 48|  * the little figures). `playing`: start and end take turns in a loop, as in the exercise; otherwise it
 49|  * shows one drawing, `frame` 0 the start, 1 the end (the default). Decorative: the screen around it
 50|  * says what it shows.
 51|  */
 52| export function ExerciseImage({ id, size, playing = false, frame = 1, radius = 16 }: { id: string; size: number; playing?: boolean; frame?: 0 | 1; radius?: number }) {
 53|   const poster = libraryPoster(id);
 54|   const frames = exerciseDrawings(id);
 55|   const moving = playing && frames.length > 1;
 56|   const [fade] = useState(() => new Animated.Value(0));
 57| 
 58|   useEffect(() => {
 59|     fade.setValue(0);
 60|     if (!moving) return;
 61|     const step = (toValue: number) => Animated.timing(fade, { toValue, duration: FADE_MS, easing: Easing.inOut(Easing.quad), useNativeDriver: NATIVE_DRIVER });
 62|     const loop = Animated.loop(Animated.sequence([Animated.delay(HOLD_MS), step(1), Animated.delay(HOLD_MS), step(0)]));
 63|     loop.start();
 64|     return () => loop.stop();
 65|   }, [moving, fade]);
 66| 
 67|   const box = { width: size, height: size };
 68|   if (poster) {
 69|     // The whole 16:9 frame, no crop of head, feet or equipment. Android needs height: 'auto' with aspectRatio.
 70|     return (
 71|       <View style={{ width: size, borderRadius: radius, overflow: 'hidden', backgroundColor: DRAWING_BG }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
 72|         <ScreenImage resizeMethod="resize" source={poster} resizeMode="contain" accessible={false} style={{ width: '100%', height: 'auto', aspectRatio: POSTER_RATIO }} />
 73|       </View>
 74|     );
 75|   }
 76|   return (
 77|     <View
 78|       style={{ ...box, borderRadius: radius, overflow: 'hidden', backgroundColor: DRAWING_BG, alignItems: 'center', justifyContent: 'center' }}
 79|       accessibilityElementsHidden
 80|       importantForAccessibility="no-hide-descendants"
 81|     >
 82|       {frames.length === 0 ? (
 83|         <Ionicons name="body-outline" size={size * 0.45} color={galaxy.card} />
 84|       ) : moving ? (
 85|         <>
 86|           <ScreenImage resizeMethod="resize" source={frames[0]} style={box} accessible={false} />
 87|           <Animated.Image source={frames[1]} style={{ ...box, position: 'absolute', opacity: fade }} accessible={false} />
 88|         </>
 89|       ) : (
 90|         <ScreenImage resizeMethod="resize" source={frames[Math.min(frame, frames.length - 1)]} style={box} accessible={false} />
 91|       )}
 92|     </View>
 93|   );
 94| }
 95| 
 96| /** The credit RepDB's licence asks for, visible and linked (word for word, in both languages). */
 97| export function RepdbCredit() {
 98|   return (
 99|     <Pressable onPress={() => void openPage(REPDB_URL)} accessibilityRole="link" hitSlop={8} style={{ alignSelf: 'center', minHeight: 48, justifyContent: 'center' }}>
100|       <Text style={{ color: galaxy.textMuted, fontSize: font.meta, textDecorationLine: 'underline' }}>{REPDB_CREDIT}</Text>
101|     </Pressable>
102|   );
103| }
```

### FILE: src/components/ExerciseThumb.tsx (commit 33b50202)
```tsx
1| import { exerciseThumb } from '../lib/exerciseThumb';
2| import { ScreenImage } from './ScreenImage';
3| 
4| /** A decorative thumbnail of an exercise (the name next to it names it); nothing if it has no picture. */
5| export function ExerciseThumb({ id, size = 56 }: { id: string; size?: number }) {
6|   const source = exerciseThumb(id);
7|   if (!source) return null;
8|   return <ScreenImage resizeMethod="resize" source={source} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: size, height: size, borderRadius: 12 }} />;
9| }
```

### FILE: src/components/LegacyRoutinesCard.tsx (commit b81cd5c0)
```tsx
  1| import { useEffect, useState } from 'react';
  2| import { useTranslation } from 'react-i18next';
  3| import { View } from 'react-native';
  4| 
  5| import { Text } from './typography';
  6| import { Button, Card, SectionTitle, Small } from './ui';
  7| import { currentLocale } from '../i18n';
  8| import { adoptLegacyRoutines, readPendingLegacyRoutines, undoLegacyRoutineAdoption } from '../lib/legacyRoutineAdoption';
  9| import { routineFingerprint, type LegacyRoutine } from '../lib/legacyRoutines';
 10| import { canAdoptPreProfileData } from '../lib/legacyWorkoutSets';
 11| import { ownExercise } from '../lib/ownExercises';
 12| import { personalRoutineOwnerSource, type PersonalRoutineUiSession } from '../lib/personalRoutineUi';
 13| import { ROUTINE_LIMITS, type RoutineItem } from '../lib/routines';
 14| import { font, spacing, useColors } from '../theme';
 15| 
 16| type Result = { kind: 'adopted'; count: number } | { kind: 'undone'; count: number; kept: number } | { kind: 'nothing' };
 17| 
 18| /**
 19|  * «Rutinas de antes en este teléfono» in «Mis rutinas»: the routines of the old kv `routines` (before profiles, or from
 20|  * a backup) and of any other id's store on this phone, that this profile does not have. Read-only (names, exercise
 21|  * count and, opened, their exercises); never started or edited from here. «Son mías: añadirlas a mis rutinas» copies
 22|  * them into this profile after a confirmation («Solo si son tuyas») with the exact count, with «Deshacer» right after.
 23|  * Without a session (the profile's routines could not be opened) or without an identity (`owner` null) the list is
 24|  * still shown, read-only, with no button. The screen keys it by owner, so another profile never sees the previous
 25|  * one's result or undo.
 26|  */
 27| export function LegacyRoutinesCard({ session, owner, onChanged }: {
 28|   session: PersonalRoutineUiSession | null;
 29|   owner: string | null;
 30|   onChanged: () => void;
 31| }) {
 32|   const { t } = useTranslation();
 33|   const c = useColors();
 34|   const locale = currentLocale();
 35|   const [pending, setPending] = useState<LegacyRoutine[]>([]);
 36|   const [canAdopt, setCanAdopt] = useState(false);
 37|   const [open, setOpen] = useState<string | null>(null);
 38|   const [confirm, setConfirm] = useState(false);
 39|   const [busy, setBusy] = useState(false);
 40|   const [result, setResult] = useState<Result | null>(null);
 41|   const [error, setError] = useState<string | null>(null);
 42|   const personal = session?.routines ?? [];
 43| 
 44|   useEffect(() => {
 45|     let current = true;
 46|     void (async () => {
 47|       try {
 48|         const list = await readPendingLegacyRoutines(session?.routines ?? [], owner);
 49|         const allowed = session !== null && list.some((item) => item.adoptable) && await canAdoptPreProfileData(session.ownerAppUserId);
 50|         if (!current) return;
 51|         setPending(list);
 52|         setCanAdopt(allowed);
 53|       } catch (e) {
 54|         // The old routines stay where they are; this profile's list still works.
 55|         console.warn('Earlier routines not read', e);
 56|         if (current) { setPending([]); setCanAdopt(false); }
 57|       }
 58|     })();
 59|     return () => { current = false; };
 60|   }, [session, owner]);
 61| 
 62|   if (pending.length === 0 && result === null) return null;
 63| 
 64|   const adoptableItems = pending.filter((item) => item.adoptable);
 65|   const adoptable = adoptableItems.length;
 66|   const room = Math.max(0, ROUTINE_LIMITS.routines - personal.length);
 67|   const toAdd = Math.min(adoptable, room);
 68|   const left = adoptable - toAdd;
 69| 
 70|   const adopt = async () => {
 71|     if (busy || toAdd === 0 || !session) return;
 72|     setBusy(true);
 73|     setError(null);
 74|     try {
 75|       // The active profile is checked again right before the write (and inside adoptLegacyRoutines, in the transaction).
 76|       if (!(await canAdoptPreProfileData(session.ownerAppUserId))) { setCanAdopt(false); setConfirm(false); return; }
 77|       // Only what the confirmation counted is copied.
 78|       const confirmed = new Set(adoptableItems.slice(0, toAdd).map((item) => routineFingerprint(item.routine)));
 79|       const { added } = await adoptLegacyRoutines(personalRoutineOwnerSource, session.permit, { confirmed });
 80|       setConfirm(false);
 81|       setOpen(null);
 82|       setResult(added > 0 ? { kind: 'adopted', count: added } : { kind: 'nothing' });
 83|       onChanged();
 84|     } catch (e) {
 85|       console.warn('Earlier routines not added', e);
 86|       setError(t('routines.legacy.adoptError'));
 87|     } finally {
 88|       setBusy(false);
 89|     }
 90|   };
 91| 
 92|   const undo = async () => {
 93|     if (busy || result?.kind !== 'adopted' || !session) return;
 94|     setBusy(true);
 95|     setError(null);
 96|     try {
 97|       const { removed, kept } = await undoLegacyRoutineAdoption(personalRoutineOwnerSource, session.permit);
 98|       setResult({ kind: 'undone', count: removed, kept });
 99|       onChanged();
100|     } catch (e) {
101|       console.warn('Earlier routines adoption not undone', e);
102|       setError(t('routines.legacy.undoError'));
103|     } finally {
104|       setBusy(false);
105|     }
106|   };
107| 
108|   const itemLine = (item: RoutineItem) => {
109|     const name = ownExercise(item.exercise)?.name[locale] ?? item.exercise;
110|     if (item.reps !== undefined) return t('routines.legacy.itemReps', { name, sets: item.sets, reps: item.reps });
111|     if (item.seconds !== undefined) return t('routines.legacy.itemSeconds', { name, sets: item.sets, seconds: item.seconds });
112|     return t('routines.legacy.itemSets', { name, sets: item.sets });
113|   };
114| 
115|   return (
116|     <Card style={{ gap: spacing.sm, borderLeftWidth: 4, borderLeftColor: c.textMuted }}>
117|       {pending.length > 0 && (
118|         <>
119|           <SectionTitle>{t('routines.legacy.title')}</SectionTitle>
120|           <Small>{t('routines.legacy.intro')}</Small>
121|           <Text style={{ color: c.text, fontSize: font.body }}>{t('routines.legacy.count', { count: pending.length })}</Text>
122|           {pending.map(({ key, routine }) => {
123|             const shown = open === key;
124|             return (
125|               <View key={key} style={{ gap: spacing.xs }}>
126|                 <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
127|                   <View style={{ flex: 1 }}>
128|                     <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{routine.name}</Text>
129|                     <Small>{t('routines.summary', { count: routine.items.length })}</Small>
130|                   </View>
131|                   <Button small variant="secondary" icon={shown ? 'chevron-up-outline' : 'chevron-down-outline'}
132|                     title={t(shown ? 'routines.legacy.hide' : 'routines.legacy.show')}
133|                     accessibilityLabel={t(shown ? 'routines.legacy.hideA11y' : 'routines.legacy.showA11y', { name: routine.name })}
134|                     onPress={() => setOpen(shown ? null : key)} />
135|                 </View>
136|                 {shown && routine.items.map((item, index) => <Small key={index}>{itemLine(item)}</Small>)}
137|               </View>
138|             );
139|           })}
140|           {adoptable < pending.length && <Small>{t('routines.legacy.planOnly')}</Small>}
141|           {canAdopt && adoptable > 0 ? (
142|             toAdd === 0 ? (
143|               <Small>{t('routines.legacy.noRoom', { max: ROUTINE_LIMITS.routines })}</Small>
144|             ) : confirm ? (
145|               <View accessibilityLiveRegion="polite" style={{ gap: spacing.sm }}>
146|                 <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>
147|                   {t('routines.legacy.confirmTitle', { count: toAdd })}
148|                 </Text>
149|                 <Small>{t('routines.legacy.confirmBody')}</Small>
150|                 {left > 0 && <Small>{t('routines.legacy.confirmLeft', { count: left, max: ROUTINE_LIMITS.routines })}</Small>}
151|                 <Button title={t('routines.legacy.confirm')} disabled={busy}
152|                   accessibilityLabel={t('routines.legacy.confirmA11y', { count: toAdd })}
153|                   onPress={() => void adopt()} />
154|                 <Button title={t('common.cancel')} variant="secondary" disabled={busy}
155|                   accessibilityLabel={t('routines.legacy.cancelA11y')}
156|                   onPress={() => setConfirm(false)} />
157|               </View>
158|             ) : (
159|               <Button title={t('routines.legacy.adopt')} icon="person-add-outline" variant="secondary" disabled={busy}
160|                 accessibilityLabel={t('routines.legacy.adoptA11y', { count: toAdd })}
161|                 onPress={() => { setResult(null); setError(null); setConfirm(true); }} />
162|             )
163|           ) : adoptable > 0 ? (
164|             <Small>{t('routines.legacy.readOnly')}</Small>
165|           ) : null}
166|         </>
167|       )}
168|       {result && (
169|         <Text accessibilityLiveRegion="polite" style={{ color: c.text, fontSize: font.body }}>
170|           {result.kind === 'nothing'
171|             ? t('routines.legacy.nothingLeft')
172|             : result.kind === 'adopted'
173|               ? t('routines.legacy.adopted', { count: result.count })
174|               : [t('routines.legacy.undone', { count: result.count }), ...(result.kept > 0 ? [t('routines.legacy.undoKept', { count: result.kept })] : [])].join(' ')}
175|         </Text>
176|       )}
177|       {result?.kind === 'adopted' && (
178|         <Button title={t('routines.legacy.undo')} icon="arrow-undo-outline" variant="secondary" disabled={busy}
179|           accessibilityLabel={t('routines.legacy.undoA11y')}
180|           onPress={() => void undo()} />
181|       )}
182|       {error && <Text accessibilityLiveRegion="polite" style={{ color: c.danger }}>{error}</Text>}
183|     </Card>
184|   );
185| }
```

### FILE: src/components/LibraryPdfQaButton.tsx (commit c1d69445)
```tsx
 1| import { applicationId } from 'expo-application';
 2| import { useRef, useState } from 'react';
 3| import { useTranslation } from 'react-i18next';
 4| import { Alert, Platform } from 'react-native';
 5| 
 6| import type { LibraryPdfPort } from '../lib/libraryPdf';
 7| import { createLibraryPdfQaController, libraryPdfQaEnabled } from '../lib/libraryPdfQa';
 8| import { Button } from './ui';
 9| 
10| const loadAndroidPort = async (): Promise<LibraryPdfPort> => (await import('../lib/libraryPdfIntent')).androidLibraryPdfPort;
11| 
12| /** Integration slot for Biblioteca/diagnostics; never adds a public route. `loadPort` is for tests only. */
13| export function LibraryPdfQaButton({ loadPort = loadAndroidPort }: { loadPort?: () => Promise<LibraryPdfPort> } = {}) {
14|   const { t } = useTranslation();
15|   const controller = useRef<ReturnType<typeof createLibraryPdfQaController> | null>(null);
16|   const pending = useRef(false);
17|   const [busy, setBusy] = useState(false);
18|   if (!libraryPdfQaEnabled(Platform.OS, applicationId)) return null;
19|   const open = async () => {
20|     if (pending.current) return;
21|     pending.current = true;
22|     setBusy(true);
23|     try {
24|       if (!controller.current) {
25|         controller.current = createLibraryPdfQaController(await loadPort());
26|       }
27|       const result = await controller.current.open(Platform.OS, applicationId);
28|       // The text goes in the message: an Android alert title is cut to one or two lines («Ciérralo y vue…», QA 35).
29|       if (result.status === 'unavailable') Alert.alert(t('diagnostics.pdfQaOpen'), t('diagnostics.pdfQaUnavailable'));
30|       else if (result.status === 'not_allowed') Alert.alert(t('diagnostics.pdfQaOpen'), t('diagnostics.pdfQaNotAllowed'));
31|       else if (result.status === 'viewer_busy') Alert.alert(t('diagnostics.pdfQaOpen'), t('diagnostics.pdfQaViewerOpen'));
32|       // 'opened': the viewer (or the system chooser) is in its own task; just re-enable.
33|     } catch {
34|       Alert.alert(t('diagnostics.pdfQaOpen'), t('diagnostics.pdfQaFailed'));
35|     } finally {
36|       pending.current = false;
37|       setBusy(false);
38|     }
39|   };
40|   return (
41|     <Button
42|       title={t('diagnostics.pdfQaOpen')}
43|       icon="document-text-outline"
44|       variant="secondary"
45|       loading={busy}
46|       onPress={() => { void open(); }}
47|     />
48|   );
49| }
```

### FILE: src/components/OwnExerciseMedia.tsx (commit 33b50202)
```tsx
 1| import { useTranslation } from 'react-i18next';
 2| import { View } from 'react-native';
 3| 
 4| import { MEDIA_PROVISIONAL } from '../data/higgsfieldSelection';
 5| import { OWN_EXERCISE_STILLS } from '../data/ownExerciseStills';
 6| import { DEFAULT_CHARACTER, ownExerciseVideo, videoUnderReview } from '../lib/exerciseVideos';
 7| import { useReducedMotion } from '../lib/motion';
 8| import { canonicalOwnId, CHALLENGE_EQUIVALENTS } from '../lib/ownExercises';
 9| import { sw15ApprovedPoses, sw15ExercisePoses } from '../lib/sw15ExerciseDetail';
10| import { spacing, useColors } from '../theme';
11| import { ExerciseDemo, useDemoSlot } from './ExerciseDemo';
12| import { Card, Small } from './ui';
13| import { ScreenImage } from './ScreenImage';
14| 
15| /** The still (start and end of the movement) of an own exercise, or null. */
16| export function ownStills(id: string) {
17|   const canonicalId = canonicalOwnId(id);
18|   const exactAlias = CHALLENGE_EQUIVALENTS[canonicalId];
19|   return OWN_EXERCISE_STILLS[canonicalId] ?? (exactAlias ? OWN_EXERCISE_STILLS[exactAlias] : undefined) ?? null;
20| }
21| 
22| /**
23|  * The demonstration of an exercise of the app's own library: its video (the delivered package; muted,
24|  * looping, played only when the person asks and never with «reduce motion» on) or, with no video
25|  * (or in a store build, which carries none, or a clip under review), the same start/end pair as the
26|  * exercise detail (sw15ExercisePoses: the approved photos first, then its own stills). A video listed in
27|  * MEDIA_PROVISIONAL (approved «con reserva», e.g. the 3D violet render) never plays here when the exercise has an
28|  * approved photo pair: the photos show instead (the detail keeps the video below its photos). Nothing at all
29|  * if it has neither. The written steps stay on the screen as text. RepDB media is never used here.
30|  * Images need height: 'auto': on Android a bundled image keeps its pixel height and aspectRatio then widens it.
31|  */
32| export function OwnExerciseMedia({ id, label }: { id: string; label: string }) {
33|   const { t } = useTranslation();
34|   const c = useColors();
35|   const reduced = useReducedMotion();
36|   const demo = useDemoSlot();
37|   const canonicalId = canonicalOwnId(id);
38|   const photosInsteadOfProvisional = MEDIA_PROVISIONAL[canonicalId]?.video !== undefined && sw15ApprovedPoses(id) !== null;
39|   const media = photosInsteadOfProvisional ? null : ownExerciseVideo(canonicalId, DEFAULT_CHARACTER);
40|   const underReview = videoUnderReview(canonicalId, DEFAULT_CHARACTER);
41|   const pair = sw15ExercisePoses(id);
42| 
43|   if (media && !reduced) {
44|     return (
45|       <Card style={{ gap: spacing.sm }}>
46|         <ExerciseDemo media={media} label={label} active={demo.active === id} onPlay={() => demo.play(id)} onStop={demo.stop} />
47|         <Small>{t('plans.demo.note')}</Small>
48|       </Card>
49|     );
50|   }
51|   if (media) {
52|     // Reduce motion: only the still of the video, no player.
53|     return (
54|       <Card style={{ gap: spacing.sm }}>
55|         <ScreenImage resizeMethod="resize" source={media.poster} resizeMode="contain" accessible={false} style={{ width: '100%', height: 'auto', aspectRatio: 16 / 9, borderRadius: 12, backgroundColor: c.surfaceAlt }} />
56|       </Card>
57|     );
58|   }
59|   if (!pair) return null;
60|   return (
61|     <Card style={{ gap: spacing.sm }}>
62|       <View style={{ flexDirection: 'row', gap: spacing.sm }}>
63|         {[pair.start, pair.end].map((pose, i) => (
64|           <View key={i} style={{ flex: 1 }}>
65|             <ScreenImage resizeMethod="resize" source={pose.source} resizeMode="contain" accessible={false} style={{ width: '100%', height: 'auto', aspectRatio: pose.aspectRatio, borderRadius: 12, backgroundColor: c.surfaceAlt }} />
66|           </View>
67|         ))}
68|       </View>
69|       {underReview && <Small>{t('workout.videoUnderReview')}</Small>}
70|     </Card>
71|   );
72| }
```

### FILE: src/components/SetLog.tsx (commit b5d285eb)
```tsx
  1| import { useFocusEffect } from 'expo-router';
  2| import { useCallback, useEffect, useRef, useState } from 'react';
  3| import { useTranslation } from 'react-i18next';
  4| import { Alert, View } from 'react-native';
  5| 
  6| import { addWorkoutSet, deleteWorkoutSet, listWorkoutSets, type WorkoutSet, type WorkoutSource } from '../db/repo';
  7| import { currentLocale } from '../i18n';
  8| import { getAccountTransitionVersion, isAccountTransitioning, subscribeAccountTransition } from '../lib/accountState';
  9| import { todayKey } from '../lib/dates';
 10| import { formatNumber } from '../lib/format';
 11| import type { OwnExercise } from '../lib/ownExercises';
 12| import { weightUnit } from '../lib/units';
 13| import { MAX_SETS_PER_DAY } from '../lib/validate';
 14| import { displayKg, groupSets, timedInputToSeconds, timedUnit, timedValue } from '../lib/workoutDisplay';
 15| import { getWorkoutJournalOwner } from '../lib/workoutJournalOwner';
 16| import { isNewRecord, lastSession, validateSetInput } from '../lib/workoutLog';
 17| import { useApp } from '../store/app';
 18| import { font, spacing, useColors } from '../theme';
 19| import { useKeyboardReveal } from './keyboardReveal';
 20| import { Text } from './typography';
 21| import { Button, Card, ErrorNote, Field, IconButton, Loading, SectionTitle } from './ui';
 22| 
 23| /** What one set holds: weight and reps, or a time for the timed exercises. */
 24| type SetValues = { kg: number | null; reps: number | null; seconds: number | null };
 25| 
 26| export type SetLogSaved = { id: number; date: string; setNo: number; records: string[] };
 27| export type SetLogDeleted = { id: number; date: string };
 28| 
 29| /**
 30|  * The set log of one exercise: the last session's sets, today's sets and the form to log another. Used by
 31|  * «Entrenar» (workout-exercise) and by a routine (routine-run). The weight is typed and shown in the person's unit
 32|  * (pounds when imperial) and stored in kg.
 33|  */
 34| export function SetLog({ exercise, source, onSaved, onDeleted }: {
 35|   exercise: OwnExercise;
 36|   source: WorkoutSource;
 37|   onSaved?: (saved: SetLogSaved) => void;
 38|   onDeleted?: (deleted: SetLogDeleted) => void;
 39| }) {
 40|   const { t } = useTranslation();
 41|   const c = useColors();
 42|   const locale = currentLocale();
 43|   const units = useApp((s) => s.profile?.units ?? 'metric');
 44|   const touchData = useApp((s) => s.touchData);
 45|   const id = exercise.id;
 46|   const unit = weightUnit(units);
 47|   // Exercises done for a time (plank, jumping jack, walk) have one field instead of weight and reps.
 48|   const timed = timedUnit(id);
 49| 
 50|   const [sets, setSets] = useState<WorkoutSet[] | null>(null);
 51|   // The day shown as «Hoy»: read again on every load, so a screen left open past midnight follows the new day.
 52|   const [today, setToday] = useState(todayKey);
 53|   const [loadError, setLoadError] = useState<'owner' | 'load' | null>(null);
 54|   const [saving, setSaving] = useState(false);
 55|   const owner = useRef<string | null>(null);
 56|   const verified = useRef(false);
 57|   const ownerEpoch = useRef<number | null>(null);
 58|   const generation = useRef(0);
 59|   const reading = useRef(0);
 60|   const operation = useRef<symbol | null>(null);
 61|   const [weightText, setWeightText] = useState('');
 62|   const [repsText, setRepsText] = useState('');
 63|   const [timeText, setTimeText] = useState('');
 64|   const [inputError, setInputError] = useState<string | null>(null);
 65|   const [savedNo, setSavedNo] = useState<number | null>(null);
 66|   const [records, setRecords] = useState<string[]>([]);
 67|   // Typed values or a save in flight when a profile switch begins: they are dropped (they may belong to the previous
 68|   // profile), and the form says so once it is back instead of coming back silently empty.
 69|   const [switchNotice, setSwitchNotice] = useState(false);
 70|   const hasDraft = useRef(false);
 71|   // QA encargo 46: on a `Screen keyboardReveal`, the fields and «Anotar serie» are scrolled above the keyboard when one of
 72|   // the fields is focused (the focused row first when they do not all fit). Outside one, null: nothing changes.
 73|   const keyboardReveal = useKeyboardReveal();
 74|   const formRef = useRef<View>(null);
 75|   const fieldsRef = useRef<View>(null);
 76|   const revealForm = () => keyboardReveal?.reveal(formRef, fieldsRef);
 77|   const releaseForm = () => keyboardReveal?.release(formRef);
 78|   useEffect(() => {
 79|     hasDraft.current = Boolean(weightText || repsText || timeText) || saving;
 80|   }, [weightText, repsText, timeText, saving]);
 81| 
 82|   const invalidate = useCallback(() => {
 83|     operation.current = null;
 84|     ++generation.current;
 85|     ++reading.current;
 86|   }, []);
 87| 
 88|   const clearPrivate = useCallback(() => {
 89|     owner.current = null;
 90|     ownerEpoch.current = null;
 91|     verified.current = false;
 92|     invalidate();
 93|     setSets(null);
 94|     setLoadError(null);
 95|     setSaving(false);
 96|     setWeightText('');
 97|     setRepsText('');
 98|     setTimeText('');
 99|     setInputError(null);
100|     setSavedNo(null);
101|     setRecords([]);
102|   }, [invalidate]);
103| 
104|   const load = useCallback(async () => {
105|     if (isAccountTransitioning()) return;
106|     const epoch = getAccountTransitionVersion();
107|     if (ownerEpoch.current !== null && ownerEpoch.current !== epoch) clearPrivate();
108|     const seq = ++reading.current;
109|     const current = () => seq === reading.current && epoch === getAccountTransitionVersion() && !isAccountTransitioning();
110|     let ownerResolved = false;
111|     try {
112|       const active = await getWorkoutJournalOwner();
113|       if (!current()) return;
114|       if (!active) { verified.current = false; setLoadError('owner'); return; }
115|       if (owner.current && owner.current !== active) {
116|         clearPrivate();
117|         setLoadError('owner');
118|         return;
119|       }
120|       ownerResolved = true;
121|       const rows = await listWorkoutSets(id);
122|       if (!current()) return;
123|       owner.current = active;
124|       verified.current = true;
125|       ownerEpoch.current = epoch;
126|       setToday(todayKey());
127|       setSets(rows.filter((row) => row.ownerAppUserId === active));
128|       setLoadError(null);
129|     } catch (error) {
130|       if (!current()) return;
131|       const unavailable = error instanceof Error && error.message === 'workout_owner_unavailable';
132|       if (!ownerResolved || unavailable) verified.current = false;
133|       setLoadError(verified.current ? 'load' : 'owner');
134|     }
135|   }, [id, clearPrivate]);
136| 
137|   useFocusEffect(useCallback(() => { void load(); }, [load]));
138| 
139|   useEffect(() => {
140|     const unsubscribe = subscribeAccountTransition((phase) => {
141|       if (phase === 'begin') {
142|         if (hasDraft.current || operation.current) setSwitchNotice(true);
143|         clearPrivate();
144|       } else void load();
145|     });
146|     return () => {
147|       invalidate();
148|       unsubscribe();
149|     };
150|   }, [clearPrivate, invalidate, load]);
151| 
152|   const ownerNote = t('workout.ownerUnavailable');
153|   if (!sets || loadError === 'owner') {
154|     return loadError
155|       ? <ErrorNote text={loadError === 'owner' ? ownerNote : t('common.loadError')} onRetry={() => void load()} retryLabel={t('common.retry')} />
156|       : <Loading />;
157|   }
158| 
159|   const todaySets = sets.filter((s) => s.date === today);
160|   const previous = lastSession(sets, today);
161| 
162|   const formatWeight = (kg: number) => `${formatNumber(displayKg(kg, units), locale, 1)} ${unit}`;
163|   // A time in the exercise's unit: «45 s», «20 min».
164|   const timeLabel = (seconds: number) => {
165|     const u = timed ?? 'seconds';
166|     return t(u === 'minutes' ? 'workout.timeMinutes' : 'workout.timeSeconds', { n: timedValue(seconds, u) });
167|   };
168|   // Reps and weight in one phrase: «10 reps con 20 kg», «10 reps», «20 kg»; a timed set shows its time.
169|   const setLine = (s: Pick<WorkoutSet, 'kg' | 'reps' | 'seconds'>) => {
170|     if (s.seconds !== null) return timeLabel(s.seconds);
171|     const repsPart = s.reps === null ? null : t('workout.reps', { count: s.reps });
172|     const weightPart = s.kg === null ? null : formatWeight(s.kg);
173|     if (repsPart && weightPart) return `${repsPart} ${t('workout.with')} ${weightPart}`;
174|     return repsPart ?? weightPart ?? '—';
175|   };
176| 
177|   /** The values typed in the form, checked for this exercise; null when they are not valid. */
178|   const readInput = (): SetValues | null => {
179|     if (timed) {
180|       const seconds = timedInputToSeconds(timeText, timed);
181|       return seconds === null ? null : { kg: null, reps: null, seconds };
182|     }
183|     const input = validateSetInput(weightText, repsText, unit);
184|     return input && { kg: input.kg, reps: input.reps, seconds: null };
185|   };
186| 
187|   const stillCurrent = (ticket: number, epoch: number, expectedOwner: string) =>
188|     generation.current === ticket && getAccountTransitionVersion() === epoch && !isAccountTransitioning() && owner.current === expectedOwner;
189| 
190|   const add = async () => {
191|     const expectedOwner = owner.current;
192|     if (!expectedOwner || !verified.current || ownerEpoch.current !== getAccountTransitionVersion() || operation.current || isAccountTransitioning()) return;
193|     const ticket = generation.current;
194|     const epoch = getAccountTransitionVersion();
195|     // The day is read now, at saving: the set goes to the day it is logged, even after midnight.
196|     const day = todayKey();
197|     const input = readInput();
198|     if (!input) {
199|       setInputError(timed ? t('workout.timedError') : t('workout.inputError'));
200|       setSavedNo(null);
201|       setRecords([]);
202|       return;
203|     }
204|     // Number after the highest set of this day: the same as count + 1 unless a set was deleted before.
205|     const setNo = sets.filter((s) => s.date === day).reduce((max, s) => Math.max(max, s.setNo), 0) + 1;
206|     if (setNo > MAX_SETS_PER_DAY) {
207|       setInputError(t('workout.dayLimit', { max: MAX_SETS_PER_DAY }));
208|       setSavedNo(null);
209|       setRecords([]);
210|       return;
211|     }
212|     setInputError(null);
213|     setSwitchNotice(false);
214|     const flags = isNewRecord(input, sets);
215|     const won = [
216|       flags.kg && t('workout.recordKg'),
217|       flags.reps && t('workout.recordReps'),
218|       flags.oneRm && t('workout.recordOneRm'),
219|       flags.seconds && t('workout.recordTime'),
220|     ].filter((x): x is string => Boolean(x));
221|     const pending = Symbol();
222|     operation.current = pending;
223|     setSaving(true);
224|     setSavedNo(null);
225|     setRecords([]);
226|     try {
227|       const savedId = await addWorkoutSet({ date: day, exercise: id, setNo, ...input, source }, expectedOwner);
228|       if (!stillCurrent(ticket, epoch, expectedOwner)) return;
229|       setWeightText('');
230|       setRepsText('');
231|       setTimeText('');
232|       setSavedNo(setNo);
233|       setRecords(won);
234|       await load();
235|       if (!stillCurrent(ticket, epoch, expectedOwner)) return;
236|       touchData();
237|       onSaved?.({ id: savedId, date: day, setNo, records: won });
238|     } catch (error) {
239|       if (!stillCurrent(ticket, epoch, expectedOwner)) return;
240|       // The profile could not be verified (or is no longer the one the form was opened for): the typed values stay.
241|       const ownerProblem = error instanceof Error && ['workout_owner_unavailable', 'workout_owner_changed', 'workout_owner_transition'].includes(error.message);
242|       setInputError(ownerProblem ? ownerNote : t('workout.saveError'));
243|     } finally {
244|       if (operation.current === pending) { operation.current = null; setSaving(false); }
245|     }
246|   };
247| 
248|   const remove = (s: WorkoutSet) => {
249|     const expectedOwner = owner.current;
250|     const ticket = generation.current;
251|     const epoch = getAccountTransitionVersion();
252|     if (!expectedOwner || !verified.current || ownerEpoch.current !== epoch || s.ownerAppUserId !== expectedOwner || !stillCurrent(ticket, epoch, expectedOwner)) return;
253|     Alert.alert(t('workout.deleteConfirm'), t('workout.setNo', { n: s.setNo }), [
254|       { text: t('common.cancel'), style: 'cancel' },
255|       {
256|         text: t('common.delete'),
257|         style: 'destructive',
258|         onPress: async () => {
259|           if (!verified.current || !stillCurrent(ticket, epoch, expectedOwner)) return;
260|           try {
261|             await deleteWorkoutSet(s.id, expectedOwner);
262|             if (!stillCurrent(ticket, epoch, expectedOwner)) return;
263|             onDeleted?.({ id: s.id, date: s.date });
264|             await load();
265|             if (stillCurrent(ticket, epoch, expectedOwner)) touchData();
266|           } catch {
267|             if (stillCurrent(ticket, epoch, expectedOwner)) setInputError(t('workout.saveError'));
268|           }
269|         },
270|       },
271|     ]);
272|   };
273| 
274|   return (
275|     <>
276|       {loadError && <ErrorNote text={t('common.loadError')} onRetry={() => void load()} retryLabel={t('common.retry')} />}
277|       <Card style={{ gap: spacing.sm }}>
278|         <SectionTitle>{t('workout.lastTime')}</SectionTitle>
279|         {previous.length === 0 ? (
280|           <Text style={{ color: c.textMuted, fontSize: font.meta }}>{t('workout.lastTimeNone')}</Text>
281|         ) : (
282|           <Text accessibilityLabel={t('workout.lastTime')} style={{ color: c.textMuted, fontSize: font.body }}>
283|             {groupSets(previous)
284|               .map((g) => (g.count > 1 ? t('workout.group', { count: g.count, line: setLine(g) }) : setLine(g)))
285|               .join(' · ')}
286|           </Text>
287|         )}
288|       </Card>
289| 
290|       <Card style={{ gap: spacing.sm }}>
291|         <SectionTitle>{t('workout.today')}</SectionTitle>
292|         {todaySets.length === 0 ? (
293|           <Text style={{ color: c.textMuted, fontSize: font.meta }}>{t('workout.todayNone')}</Text>
294|         ) : (
295|           todaySets.map((s) => (
296|             <View key={s.id} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 48 }}>
297|               <View style={{ flex: 1, minWidth: 0 }}>
298|                 <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{`${t('workout.setNo', { n: s.setNo })}: ${setLine(s)}`}</Text>
299|               </View>
300|               <IconButton icon="trash-outline" label={t('workout.deleteA11y', { n: s.setNo })} onPress={() => remove(s)} />
301|             </View>
302|           ))
303|         )}
304|       </Card>
305| 
306|       <Card style={{ gap: spacing.md }}>
307|         <SectionTitle>{t('workout.addSet')}</SectionTitle>
308|         {/* From the fields to the button: what is kept above the keyboard (same gap as the card's, so nothing moves). */}
309|         <View ref={formRef} testID="set-log-form" collapsable={false} style={{ gap: spacing.md }}>
310|         {timed ? (
311|           <View ref={fieldsRef} testID="set-log-fields" collapsable={false}>
312|           <Field
313|             label={timed === 'minutes' ? t('workout.minutesLabel') : t('workout.secondsLabel')}
314|             value={timeText}
315|             onChangeText={setTimeText}
316|             editable={!saving}
317|             keyboardType="number-pad"
318|             inputMode="numeric"
319|             accessibilityLabel={timed === 'minutes' ? t('workout.minutesLabel') : t('workout.secondsLabel')}
320|             onFocus={revealForm}
321|             onBlur={releaseForm}
322|           />
323|           </View>
324|         ) : (
325|           <View ref={fieldsRef} testID="set-log-fields" collapsable={false} style={{ flexDirection: 'row', gap: spacing.md }}>
326|             <Field
327|               containerStyle={{ flex: 1 }}
328|               label={t('workout.weightLabel', { unit })}
329|               value={weightText}
330|               onChangeText={setWeightText}
331|               editable={!saving}
332|               keyboardType="decimal-pad"
333|               inputMode="decimal"
334|               accessibilityLabel={t('workout.weightLabel', { unit })}
335|               onFocus={revealForm}
336|               onBlur={releaseForm}
337|             />
338|             <Field
339|               containerStyle={{ flex: 1 }}
340|               label={t('workout.repsLabel')}
341|               value={repsText}
342|               onChangeText={setRepsText}
343|               editable={!saving}
344|               keyboardType="number-pad"
345|               inputMode="numeric"
346|               accessibilityLabel={t('workout.repsLabel')}
347|               onFocus={revealForm}
348|               onBlur={releaseForm}
349|             />
350|           </View>
351|         )}
352|         {switchNotice && inputError === null && (
353|           <Text accessibilityLiveRegion="polite" style={{ color: c.danger, fontSize: font.small, fontWeight: '600' }}>
354|             {t('workout.draftClearedBySwitch')}
355|           </Text>
356|         )}
357|         {inputError !== null && (
358|           <Text accessibilityLiveRegion="polite" style={{ color: c.danger, fontSize: font.small, fontWeight: '600' }}>
359|             {inputError}
360|           </Text>
361|         )}
362|         <Button title={t('workout.addSet')} icon="add" loading={saving} onPress={() => void add()} />
363|         </View>
364|         {savedNo !== null && (
365|           <Text accessibilityLiveRegion="polite" style={{ color: c.success, fontSize: font.small, fontWeight: '600' }}>
366|             {t('workout.saved', { n: savedNo })}
367|           </Text>
368|         )}
369|         {records.length > 0 && (
370|           <View accessibilityLiveRegion="polite" style={{ gap: spacing.xs }}>
371|             <Text style={{ color: c.primary, fontSize: font.body, fontWeight: '600' }}>{t('workout.recordTitle')}</Text>
372|             {records.map((r) => (
373|               <Text key={r} style={{ color: c.text, fontSize: font.small }}>{`• ${r}`}</Text>
374|             ))}
375|           </View>
376|         )}
377|       </Card>
378|     </>
379|   );
380| }
```

### FILE: src/components/Sw15BodyMap.tsx (commit 33b50202)
```tsx
  1| import { useState } from 'react';
  2| import { Pressable, View, useWindowDimensions } from 'react-native';
  3| import Svg, { Circle, G, Line, Path } from 'react-native-svg';
  4| 
  5| import { sw15ActiveRegions, sw15Region, type Sw15Region, type Sw15Side } from '../data/sw15Atlas';
  6| 
  7| import { currentLocale } from '../i18n';
  8| import { Text } from './typography';
  9| import { type, useColors } from '../theme';
 10| import { ScreenImage } from './ScreenImage';
 11| 
 12| const FRAMES = {
 13|   front: require('../../assets/own-exercises/sw15-atlas/atlas-frente.webp'),
 14|   back: require('../../assets/own-exercises/sw15-atlas/atlas-espalda.webp'),
 15| };
 16| 
 17| type Props = {
 18|   side: Sw15Side;
 19|   selected?: Sw15Region;
 20|   onSelect: (region: Sw15Region) => void;
 21| };
 22| 
 23| // These are bilateral shapes in the approved atlas; use the nearer side of the actual shape.
 24| const RIGHT = new Set(['biceps', 'abdomen', 'cuadriceps', 'deltoide-posterior', 'dorsal', 'abductores', 'isquiotibiales']);
 25| const MIN_FIGURE_WIDTH = 80;
 26| 
 27| export function sw15LabelMetrics(width: number, fontScale: number) {
 28|   const cappedScale = Math.min(fontScale, 1.5);
 29|   const rowHeight = Math.max(48, Math.ceil(56 * cappedScale));
 30|   const gutter = Math.max(96, Math.ceil(76 * cappedScale));
 31|   const drawLabels = width >= MIN_FIGURE_WIDTH + gutter * 2;
 32|   const figure = Math.min(210, drawLabels ? Math.max(MIN_FIGURE_WIDTH, width - gutter * 2) : width || 210);
 33|   return { rowHeight, gutter, drawLabels, figure };
 34| }
 35| 
 36| export function sw15LabelHeight(regions: readonly Sw15Region[], figureHeight: number, rowHeight: number): number {
 37|   let left = 0;
 38|   let right = 0;
 39|   for (const region of regions) {
 40|     if (region.x === undefined || region.y === undefined) continue;
 41|     if (RIGHT.has(region.id)) right++;
 42|     else left++;
 43|   }
 44|   return Math.max(figureHeight, rowHeight * Math.max(5, left, right));
 45| }
 46| 
 47| export function sw15LabelLayout(regions: readonly Sw15Region[], height: number, rowHeight: number) {
 48|   return [false, true].flatMap((right) => {
 49|     const labels = regions.filter((r) => r.x !== undefined && r.y !== undefined && RIGHT.has(r.id) === right)
 50|       .sort((a, b) => a.y! - b.y!);
 51|     let nextTop = 0;
 52|     return labels.map((region, index) => {
 53|       const desiredY = region.y! / 1000 * height;
 54|       const top = Math.max(nextTop, Math.min(desiredY - rowHeight / 2, height - (labels.length - index) * rowHeight));
 55|       nextTop = top + rowHeight;
 56|       return { region, right, top };
 57|     });
 58|   });
 59| }
 60| 
 61| /**
 62|  * The artwork already contains the anatomy. SVG paths are separate controls and use the exact
 63|  * normalised coordinates of each approved 1:2 canvas. The accessible list is the parallel hit surface.
 64|  */
 65| export function Sw15BodyMap({ side, selected, onSelect }: Props) {
 66|   const c = useColors();
 67|   const locale = currentLocale();
 68|   const [width, setWidth] = useState(0);
 69|   const { fontScale } = useWindowDimensions();
 70|   const { rowHeight, gutter, drawLabels, figure } = sw15LabelMetrics(width, fontScale);
 71|   const drawable = sw15ActiveRegions(side).filter((region) => region.path);
 72|   const soleus = side === 'back' ? sw15Region('back', 'soleo') : undefined;
 73|   const candidates = soleus ? [...drawable, soleus] : drawable;
 74|   const height = drawLabels ? sw15LabelHeight(candidates, figure * 2, rowHeight) : figure * 2;
 75|   const topFigure = (height - figure * 2) / 2;
 76|   const leftFigure = (width - figure) / 2;
 77|   const labels = drawLabels ? sw15LabelLayout(candidates, height, rowHeight) : [];
 78|   const highlight = selected?.x !== undefined && selected.y !== undefined && selected.path ? selected : undefined;
 79|   return (
 80|     <View onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
 81|       style={{ alignSelf: 'center', width: '100%', maxWidth: 500, height }}>
 82|       <View style={{ position: 'absolute', alignSelf: 'center', top: topFigure, width: figure, height: figure * 2, borderRadius: 16, overflow: 'hidden', backgroundColor: '#F7F2EC' }}>
 83|       <ScreenImage resizeMethod="resize"
 84|         source={FRAMES[side]}
 85|         resizeMode="contain"
 86|         accessible={false}
 87|         accessibilityIgnoresInvertColors
 88|         style={{ position: 'absolute', width: '100%', height: '100%' }}
 89|       />
 90|       <Svg
 91|         viewBox="0 0 1000 1000"
 92|         preserveAspectRatio="none"
 93|         width="100%"
 94|         height="100%"
 95|         accessible={false}
 96|         accessibilityElementsHidden
 97|         importantForAccessibility="no-hide-descendants"
 98|       >
 99|         {drawable.map((region) => (
100|           <Path
101|             key={region.id}
102|             d={region.path}
103|             fill={region.id === selected?.id ? '#F8DFC0' : '#FFFFFF'}
104|             fillOpacity={region.id === selected?.id ? 0.54 : 0.01}
105|             stroke={region.id === selected?.id ? '#552715' : 'transparent'}
106|             strokeWidth={region.id === selected?.id ? 6 : 1}
107|             onPress={() => onSelect(region)}
108|           />
109|         ))}
110|         {highlight && (
111|           <>
112|             {!drawable.some((region) => region.id === highlight.id) && (
113|               <Path d={highlight.path} fill="#F8DFC0" fillOpacity={0.54} stroke="#552715" strokeWidth={6} pointerEvents="none" />
114|             )}
115|             {!drawLabels && <Line
116|               x1={highlight.x}
117|               y1={highlight.y}
118|               x2={(highlight.x ?? 500) < 500 ? 155 : 845}
119|               y2={highlight.y}
120|               stroke="#522816"
121|               strokeWidth={4}
122|               pointerEvents="none"
123|             />}
124|             <Circle
125|               cx={highlight.x}
126|               cy={highlight.y}
127|               r={12}
128|               fill="#F8DFC0"
129|               stroke="#522816"
130|               strokeWidth={5}
131|               pointerEvents="none"
132|             />
133|           </>
134|         )}
135|       </Svg>
136|       </View>
137|       {drawLabels && <Svg width={width} height={height} style={{ position: 'absolute' }} pointerEvents="none"
138|         accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
139|         {labels.map(({ region, right, top }) => {
140|           const x = region.x!;
141|           const anchorX = leftFigure + (right && region.id !== 'abdomen' ? (side === 'front' ? 995 : 962) - x : x) / 1000 * figure;
142|           const anchorY = topFigure + region.y! / 1000 * figure * 2;
143|           return <G key={region.id} opacity={0.76}>
144|             <Line x1={right ? width - gutter : gutter} y1={top + rowHeight / 2}
145|               x2={anchorX} y2={anchorY} stroke={c.text} strokeWidth={1.25} />
146|             <Circle cx={anchorX} cy={anchorY} r={2} fill={c.text} />
147|           </G>;
148|         })}
149|       </Svg>}
150|       {labels.map(({ region, right, top }) => (
151|         <Pressable key={region.id} accessibilityRole="button" accessibilityLabel={region[locale]}
152|           accessibilityState={{ selected: region.id === selected?.id }} onPress={() => onSelect(region)}
153|           style={{ position: 'absolute', top, ...(right ? { right: 0 } : { left: 0 }),
154|             width: gutter, height: rowHeight, justifyContent: 'center', paddingHorizontal: 3 }}>
155|           <Text
156|             numberOfLines={1}
157|             adjustsFontSizeToFit
158|             minimumFontScale={0.7}
159|             android_hyphenationFrequency="none"
160|             style={{ fontSize: type.label.fontSize, fontWeight: '600', color: c.text, textDecorationLine: region.id === selected?.id ? 'underline' : 'none', textAlign: right ? 'left' : 'right' }}
161|           >
162|             {region[locale]}
163|           </Text>
164|         </Pressable>
165|       ))}
166|     </View>
167|   );
168| }
```

### FILE: src/components/Sw15ExerciseLibraryRow.tsx (commit 33b50202)
```tsx
 1| import { Ionicons } from '@expo/vector-icons';
 2| import { Pressable, View } from 'react-native';
 3| 
 4| import { SELECTION_POSES } from '../data/higgsfieldSelection';
 5| import { SW15_APPROVED_CATALOG_POSES } from '../data/sw15ApprovedCatalogPoses';
 6| import { ESPALDA_V21_THUMBS } from '../data/espaldaV21Thumbs';
 7| import type { OwnExercise } from '../lib/ownExercises';
 8| import { font, spacing, type, typeSize, useColors } from '../theme';
 9| import { Text } from './typography';
10| import { ScreenImage } from './ScreenImage';
11| 
12| export function Sw15ExerciseLibraryRow({
13|   exercise,
14|   name,
15|   details,
16|   openLabel,
17|   onPress,
18| }: {
19|   exercise: OwnExercise;
20|   name: string;
21|   details: string;
22|   openLabel: string;
23|   onPress: () => void;
24| }) {
25|   const c = useColors();
26|   // Use individually approved photos only, with an exact own-catalog binding and a dedicated small thumbnail.
27|   // «superman» in that map was bound to a preview ID; do not borrow it from a different namespace.
28|   // Last, the owner-approved Higgsfield selection's start photo (src/data/higgsfieldSelection.ts).
29|   const image = exercise.id === 'superman'
30|     ? undefined
31|     : ESPALDA_V21_THUMBS[exercise.id] ?? SW15_APPROVED_CATALOG_POSES[exercise.id]?.thumb ?? SELECTION_POSES[exercise.id]?.thumb;
32|   return (
33|     <Pressable
34|       accessibilityRole="button"
35|       accessibilityLabel={openLabel}
36|       accessibilityHint={details}
37|       onPress={onPress}
38|       style={({ pressed }) => ({
39|         minHeight: 72,
40|         flexDirection: 'row',
41|         alignItems: 'center',
42|         gap: spacing.md,
43|         paddingVertical: 10,
44|         borderBottomWidth: 1,
45|         borderBottomColor: c.border,
46|         backgroundColor: pressed ? c.surfaceAlt : c.background,
47|       })}
48|     >
49|       <View
50|         accessibilityElementsHidden
51|         importantForAccessibility="no-hide-descendants"
52|         style={{ width: 52, height: 52, borderRadius: 12, justifyContent: 'center', alignItems: 'center', overflow: 'hidden', backgroundColor: c.primarySoft }}
53|       >
54|         {image ? (
55|           <ScreenImage resizeMethod="resize" source={image} accessible={false} resizeMode="cover" style={{ width: 52, height: 52 }} />
56|         ) : (
57|           <Ionicons name="barbell-outline" size={22} color={c.primary} accessible={false} importantForAccessibility="no" />
58|         )}
59|       </View>
60|       <View style={{ flex: 1, gap: 3 }}>
61|         <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{name}</Text>
62|         <Text style={{ color: c.textMuted, fontSize: typeSize('bodySmall'), lineHeight: type.bodySmall.lineHeight }}>{details}</Text>
63|       </View>
64|       <Ionicons name="chevron-forward" size={18} color={c.primary} accessible={false} importantForAccessibility="no" />
65|     </Pressable>
66|   );
67| }
```

### FILE: src/components/Sw15ExerciseMedia.tsx (commit 33b50202)
```tsx
 1| import { useState } from 'react';
 2| import { useTranslation } from 'react-i18next';
 3| import { View, useWindowDimensions } from 'react-native';
 4| 
 5| import { sw15ApprovedPoses, sw15ExercisePoses } from '../lib/sw15ExerciseDetail';
 6| import { DEFAULT_CHARACTER, ownExerciseVideo, videoUnderReview } from '../lib/exerciseVideos';
 7| import { useReducedMotion } from '../lib/motion';
 8| import type { Locale } from '../lib/types';
 9| import { spacing, useColors } from '../theme';
10| import { ExerciseDemo, useDemoSlot } from './ExerciseDemo';
11| import { Card, SectionTitle, Small } from './ui';
12| import { ScreenImage } from './ScreenImage';
13| 
14| export function Sw15ExerciseMedia({ id, label, locale }: { id: string; label: string; locale: Locale }) {
15|   const { t } = useTranslation();
16|   const colors = useColors();
17|   const { width, fontScale } = useWindowDimensions();
18|   const compact = width < 350 || fontScale >= 1.45;
19|   const motionReduced = useReducedMotion();
20|   const demo = useDemoSlot();
21|   // A clip under review (src/data/videosUnderReview.ts) is held back on every screen; its photos show instead.
22|   const underReview = videoUnderReview(id, DEFAULT_CHARACTER);
23|   const media = ownExerciseVideo(id, DEFAULT_CHARACTER);
24|   // Real photos (approved pairs, found through the canonical alias: puente-de-gluteos → glute_bridge, …) always show. The
25|   // app's drawn mannequin stills are only a fallback: with a real video they are left out (QA 41, 12 own exercises still
26|   // showed the mannequin), and they stay only when there is no other real media.
27|   const pair = sw15ApprovedPoses(id) ?? (media ? null : sw15ExercisePoses(id));
28|   // With no photos at all, two «image unavailable» boxes next to a good video say nothing: the video stands alone.
29|   const showPoses = pair !== null || media === null;
30|   const [failed, setFailed] = useState<Partial<Record<'start' | 'end', boolean>>>({});
31|   const unavailable = t('trainingCopy.imageUnavailable');
32| 
33|   return (
34|     <View style={{ gap: spacing.md }}>
35|       {showPoses && <View style={{ flexDirection: compact ? 'column' : 'row', gap: spacing.sm }}>
36|         {(['start', 'end'] as const).map((position) => {
37|           const title = t(position === 'start' ? 'plans.exercise.start' : 'plans.exercise.end');
38|           const pose = pair?.[position];
39|           return (
40|             <Card key={position} style={{ flex: 1, minWidth: 0, gap: spacing.sm }}>
41|               <SectionTitle>{title}</SectionTitle>
42|               {pose && !failed[position] ? (
43|                 <ScreenImage resizeMethod="resize" source={pose.source} onError={() => setFailed((old) => ({ ...old, [position]: true }))} accessible accessibilityLabel={pose.alt[locale]} resizeMode="contain" style={{ width: '100%', height: 'auto', aspectRatio: pose.aspectRatio, borderRadius: 10, backgroundColor: colors.surfaceAlt }} />
44|               ) : (
45|                 <View style={{ minHeight: 56, justifyContent: 'center', padding: spacing.sm, borderWidth: 1, borderColor: colors.border, borderRadius: 8, backgroundColor: colors.surfaceAlt }}>
46|                   <Small>{unavailable}</Small>
47|                 </View>
48|               )}
49|             </Card>
50|           );
51|         })}
52|       </View>}
53|       {underReview && <Small>{t('workout.videoUnderReview')}</Small>}
54|       {media && !motionReduced && (
55|         <Card style={{ gap: spacing.sm }}>
56|           <ExerciseDemo media={media} label={label} active={demo.active === id} onPlay={() => demo.play(id)} onStop={demo.stop} />
57|           <Small>{t('plans.demo.note')}</Small>
58|         </Card>
59|       )}
60|       {media && motionReduced && (
61|         // Reduce motion: the video's still, no player (as in the routine in progress).
62|         <Card style={{ gap: spacing.sm }}>
63|           <ScreenImage resizeMethod="resize" source={media.poster} resizeMode="contain" accessible={false} style={{ width: '100%', height: 'auto', aspectRatio: 16 / 9, borderRadius: 12, backgroundColor: colors.surfaceAlt }} />
64|         </Card>
65|       )}
66|     </View>
67|   );
68| }
```

### FILE: src/components/TrainingRunBridgeLauncher.tsx (commit ecbc5c3d)
```tsx
 1| import { router, useNavigation, useRoute } from 'expo-router';
 2| import { useEffect, useState } from 'react';
 3| 
 4| import { Button } from './ui';
 5| import { getAccountTransitionVersion, getActiveAppUserId, isAccountTransitioning, subscribeAccountTransition } from '../lib/accountState';
 6| import { markTrainingRun, offerTrainingBridge } from '../lib/trainingRunBridge';
 7| 
 8| export function TrainingRunBridgeLauncher({ es }: { es: boolean }) {
 9|   const navigation = useNavigation();
10|   const key = useRoute().key;
11|   const [identity, setIdentity] = useState<{ owner: string; epoch: number } | null>(null);
12| 
13|   useEffect(() => {
14|     if (!key || !navigation || isAccountTransitioning()) return;
15|     const epoch = getAccountTransitionVersion();
16|     let mounted = true;
17|     let unmark: (() => void) | undefined;
18|     void getActiveAppUserId().then((owner) => {
19|       if (!mounted || !owner || isAccountTransitioning() || epoch !== getAccountTransitionVersion()) return;
20|       unmark = markTrainingRun(key, owner, epoch);
21|       setIdentity({ owner, epoch });
22|     }).catch(() => undefined);
23|     const unsubscribe = subscribeAccountTransition(() => { unmark?.(); setIdentity(null); });
24|     return () => { mounted = false; unmark?.(); unsubscribe(); };
25|   }, [key, navigation]);
26| 
27|   if (!navigation || !key || !identity) return null;
28|   return (
29|     <Button
30|       variant="secondary"
31|       title={es ? 'Entrenar' : 'Train'}
32|       onPress={() => {
33|         const state = navigation.getState();
34|         const nonce = state && identity && !isAccountTransitioning() && identity.epoch === getAccountTransitionVersion()
35|           ? offerTrainingBridge(state, key, identity.owner, identity.epoch)
36|           : undefined;
37|         if (nonce) router.push({ pathname: '/training-in-progress', params: { ticket: nonce } });
38|       }}
39|     />
40|   );
41| }
```

### FILE: src/components/ZoneCards.tsx (commit 33b50202)
```tsx
 1| import { Pressable, View, type ImageSourcePropType } from 'react-native';
 2| import { useTranslation } from 'react-i18next';
 3| 
 4| import { TRAINING_ZONES, type TrainingZone } from '../lib/trainingZones';
 5| import { font, radius, spacing, useColors } from '../theme';
 6| import { Text } from './typography';
 7| import { ScreenImage } from './ScreenImage';
 8| 
 9| /* Static requires: each photo is a frame of an own exercise video (assets/zones/). 384 px is enough for the cards. */
10| const PHOTOS: Record<TrainingZone, ImageSourcePropType> = {
11|   legs: require('../../assets/zones/legs@384.webp'),
12|   glutes: require('../../assets/zones/glutes@384.webp'),
13|   back: require('../../assets/zones/back@384.webp'),
14|   chest: require('../../assets/zones/chest@384.webp'),
15|   core: require('../../assets/zones/core@384.webp'),
16|   arms: require('../../assets/zones/arms@384.webp'),
17| };
18| 
19| /** The 2×3 grid of body-zone photo cards of «Entrenar». */
20| export function ZoneCards({ counts, onSelect }: { counts: Record<TrainingZone, number>; onSelect: (zone: TrainingZone) => void }) {
21|   const { t } = useTranslation();
22|   const c = useColors();
23|   return (
24|     <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
25|       {TRAINING_ZONES.map((zone) => {
26|         const name = t(`workout.zone.${zone}`);
27|         const count = t('workout.zoneCount', { count: counts[zone] });
28|         return (
29|           <Pressable
30|             key={zone}
31|             accessibilityRole="button"
32|             accessibilityLabel={`${name}, ${count}`}
33|             onPress={() => onSelect(zone)}
34|             style={({ pressed }) => ({
35|               width: '47.5%',
36|               flexGrow: 1,
37|               minHeight: 48,
38|               borderRadius: radius.lg,
39|               overflow: 'hidden',
40|               backgroundColor: c.surface,
41|               borderWidth: 1,
42|               borderColor: c.border,
43|               opacity: pressed ? 0.85 : 1,
44|             })}
45|           >
46|             <View style={{ width: '100%', aspectRatio: 4 / 3, backgroundColor: c.surfaceAlt }}>
47|               <ScreenImage resizeMethod="resize" source={PHOTOS[zone]} accessible={false} resizeMode="cover" style={{ width: '100%', height: '100%' }} />
48|             </View>
49|             <View style={{ padding: spacing.md, gap: 2 }}>
50|               <Text
51|                 style={{
52|                   color: c.text,
53|                   fontSize: font.body,
54|                   fontWeight: '600',
55|                 }}
56|               >
57|                 {name}
58|               </Text>
59|               <Text style={{ color: c.textMuted, fontSize: font.meta }}>{count}</Text>
60|             </View>
61|           </Pressable>
62|         );
63|       })}
64|     </View>
65|   );
66| }
```

### FILE: src/components/zoneDetailEditorial.tsx (commit 33b50202)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { router } from 'expo-router';
  3| import { useRef } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { Pressable, ScrollView, View, useWindowDimensions, type ImageSourcePropType } from 'react-native';
  6| import { useSafeAreaInsets } from 'react-native-safe-area-context';
  7| import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
  8| 
  9| import { ESPALDA_V21_THUMBS, ESPALDA_V21_ZONES } from '../data/espaldaV21Thumbs';
 10| import { BackPhotoRow } from './BackPhotoRow';
 11| import { currentLocale } from '../i18n';
 12| import { exerciseThumb } from '../lib/exerciseThumb';
 13| import { MUSCLE_INFO } from '../lib/muscles';
 14| import { ownExercises, type OwnExercise, type OwnZone } from '../lib/ownExercises';
 15| import { type DetailZone, exercisesForDetail } from '../lib/trainingZones';
 16| import { brandMultiplier, eyebrowMultiplier, titleMultiplier } from '../lib/headerLayout';
 17| import { MEDALLION_SPOTS, medallionBox } from '../lib/zoneMedallion';
 18| import { ZONE_TILE_BOX, ZONE_TILE_LETTER_EM, ZONE_TILE_TEXT } from '../lib/zoneTileLayout';
 19| import { CONTENT_MAX_WIDTH, DENSITY, edType, font, useColors } from '../theme';
 20| import { BodyMap, type BodyCrop } from './BodyMap';
 21| import { CoverPhoto, DisplayText, ED, EdBrand, EdButton, EdCard, EdScreen } from './editorial';
 22| import { useStackedHeader } from './useStackedHeader';
 23| import { useTextScale, WordFitText } from './ui';
 24| import { ED_PHOTOS } from './editorialPhotos';
 25| import { Text } from './typography';
 26| import { ScreenImage } from './ScreenImage';
 27| 
 28| /*
 29|  * Zone detail of «Entrenar», built to ChatGPT's approved designs 12 to 17 (aprobados/12-pectorales.png and 13 to 17 in
 30|  * assets/ui/revision-editorial-2026-11-26/): Pectorales, Glúteos, Isquiotibiales, Pantorrillas, Dorsales and Abdomen, plus Deltoides, Bíceps, Tríceps, Antebrazos, Oblicuos, Lumbares and Cuádriceps (lote 40). One
 31|  * component for all of them, keyed by muscle (DETAIL_ZONES in lib/trainingZones.ts). Texts and the controls are code. All
 32|  * six zones now use loose approved pieces (hero, medallion, card anatomy; see aprobados/ and ART below). The 2D body map
 33|  * and the app's own exercise frames remain only as fallback for a zone without a loose medallion or photo.
 34|  */
 35| type ZoneArt = {
 36|   /** Hero photo and its proportions (width / height). */
 37|   photo: ImageSourcePropType;
 38|   photoRatio: number;
 39|   /** The hero shows the whole loose photo at its own proportions (the approved composition); the app's own frames fill a square. */
 40|   wholePhoto?: boolean;
 41|   /** The hero box's proportions when the photo is cropped to it at render time (Lumbares, a portrait photo): 3 / 2 like the others. */
 42|   boxRatio?: number;
 43|   /** Vertical focus of that crop, 0 to 1 (preview.html: `object-position: center 43%`). */
 44|   focusY?: number;
 45|   /** The anatomy medallion: a loose approved image, or (fallback) the 2D map cropped to the body part. */
 46|   medallion?: ImageSourcePropType;
 47|   map?: { side: 'front' | 'back'; zone: OwnZone; crop: BodyCrop };
 48|   /** The second anatomy of the zone card, only where a loose approved piece exists. */
 49|   cardArt?: ImageSourcePropType;
 50|   /** i18n key of the zone's subtitle. */
 51|   sub: string;
 52|   /** The design words the button and the list title as «related» exercises (Antebrazos). */
 53|   related?: boolean;
 54| };
 55| 
 56| const ART: Record<DetailZone, ZoneArt> = {
 57|   pectorals: {
 58|     photo: require('../../assets/ui/fotos/pectorales-flexion-1280.webp'),
 59|     photoRatio: 3 / 2,
 60|     wholePhoto: true,
 61|     medallion: require('../../assets/ui/fotos/pectoral-frontal-512.webp'),
 62|     cardArt: require('../../assets/ui/fotos/pectoral-tres-cuartos-512.webp'),
 63|     sub: 'workout.zoneChestSub',
 64|   },
 65|   glutes: {
 66|     // Approved 25 (hero), 26 (medallion), 27 (card anatomy).
 67|     photo: require('../../assets/ui/fotos/gluteos-puente-1280.webp'),
 68|     photoRatio: 3 / 2,
 69|     wholePhoto: true,
 70|     medallion: require('../../assets/ui/fotos/gluteos-anatomia-512.webp'),
 71|     cardArt: require('../../assets/ui/fotos/gluteos-tarjeta-512.webp'),
 72|     sub: 'workout.zoneGlutesSub',
 73|   },
 74|   hamstrings: {
 75|     // Approved 28b (posterior Romanian deadlift hero; never the frontal 28), 29 (medallion), 30 (card anatomy).
 76|     photo: require('../../assets/ui/fotos/isquiotibiales-rumano-1280.webp'),
 77|     photoRatio: 3 / 2,
 78|     wholePhoto: true,
 79|     medallion: require('../../assets/ui/fotos/isquiotibiales-anatomia-512.webp'),
 80|     cardArt: require('../../assets/ui/fotos/isquiotibiales-tarjeta-512.webp'),
 81|     sub: 'workout.zoneHamstringsSub',
 82|   },
 83|   calves: {
 84|     // Approved 31 (hero), 32 (medallion), 33b (card anatomy; never the original 33).
 85|     photo: require('../../assets/ui/fotos/pantorrillas-talones-1280.webp'),
 86|     photoRatio: 3 / 2,
 87|     wholePhoto: true,
 88|     medallion: require('../../assets/ui/fotos/pantorrillas-anatomia-512.webp'),
 89|     cardArt: require('../../assets/ui/fotos/pantorrillas-tarjeta-512.webp'),
 90|     sub: 'workout.zoneCalvesSub',
 91|   },
 92|   lats: {
 93|     // Approved 21 (hero, v2), 35 (medallion), 36 (card anatomy). Never the rejected 34.
 94|     photo: ED_PHOTOS.lats.large,
 95|     photoRatio: ED_PHOTOS.lats.ratio,
 96|     wholePhoto: true,
 97|     medallion: require('../../assets/ui/fotos/dorsales-anatomia-512.webp'),
 98|     cardArt: require('../../assets/ui/fotos/dorsales-tarjeta-512.webp'),
 99|     sub: 'workout.zoneLatsSub',
100|   },
101|   abs: {
102|     // Approved 37 (hero), 38 (medallion), 39 (card anatomy).
103|     photo: require('../../assets/ui/fotos/abdomen-plancha-1280.webp'),
104|     photoRatio: 3 / 2,
105|     wholePhoto: true,
106|     medallion: require('../../assets/ui/fotos/abdomen-anatomia-512.webp'),
107|     cardArt: require('../../assets/ui/fotos/abdomen-tarjeta-512.webp'),
108|     sub: 'workout.zoneAbsSub',
109|   },
110|   deltoids: {
111|     // Approved 01 (hero), 02 (medallion), 03 (card anatomy). The medallion sits low on the right, clear of the dumbbell (zoneMedallion.ts).
112|     photo: require('../../assets/ui/fotos/deltoides-hero-1280.webp'),
113|     photoRatio: 3 / 2,
114|     wholePhoto: true,
115|     medallion: require('../../assets/ui/fotos/deltoides-anatomia-512.webp'),
116|     cardArt: require('../../assets/ui/fotos/deltoides-tarjeta-512.webp'),
117|     sub: 'workout.zoneDeltoidsSub',
118|   },
119|   biceps: {
120|     // Approved 05 (hero), 06 (medallion), 07 (card anatomy).
121|     photo: require('../../assets/ui/fotos/biceps-hero-1280.webp'),
122|     photoRatio: 3 / 2,
123|     wholePhoto: true,
124|     medallion: require('../../assets/ui/fotos/biceps-anatomia-512.webp'),
125|     cardArt: require('../../assets/ui/fotos/biceps-tarjeta-512.webp'),
126|     sub: 'workout.zoneBicepsSub',
127|   },
128|   triceps: {
129|     // Approved 09 (hero), 10 (medallion), 11 (card anatomy).
130|     photo: require('../../assets/ui/fotos/triceps-hero-1280.webp'),
131|     photoRatio: 3 / 2,
132|     wholePhoto: true,
133|     medallion: require('../../assets/ui/fotos/triceps-anatomia-512.webp'),
134|     cardArt: require('../../assets/ui/fotos/triceps-tarjeta-512.webp'),
135|     sub: 'workout.zoneTricepsSub',
136|   },
137|   forearms: {
138|     // Approved 13 (hero), 14 (medallion), 15 (card anatomy). The design words this one «Ver relacionados» / «Trabajan antebrazos».
139|     photo: require('../../assets/ui/fotos/antebrazos-hero-1280.webp'),
140|     photoRatio: 3 / 2,
141|     wholePhoto: true,
142|     medallion: require('../../assets/ui/fotos/antebrazos-anatomia-512.webp'),
143|     cardArt: require('../../assets/ui/fotos/antebrazos-tarjeta-512.webp'),
144|     sub: 'workout.zoneForearmsSub',
145|     related: true,
146|   },
147|   obliques: {
148|     // Approved 22 (hero, short side plank; never the extended-leg 17), 18 (medallion), 19 (card anatomy). Medallion on the right, clear of the face.
149|     photo: require('../../assets/ui/fotos/oblicuos-hero-1280.webp'),
150|     photoRatio: 3 / 2,
151|     wholePhoto: true,
152|     medallion: require('../../assets/ui/fotos/oblicuos-anatomia-512.webp'),
153|     cardArt: require('../../assets/ui/fotos/oblicuos-tarjeta-512.webp'),
154|     sub: 'workout.zoneObliquesSub',
155|   },
156|   lowerBack: {
157|     // Approved 21 (portrait hero 1024 x 1536, cropped at render time to the 3:2 box at 43%, as preview.html does), 22 (medallion), 23 (card anatomy).
158|     photo: require('../../assets/ui/fotos/lumbares-hero-1280.webp'),
159|     photoRatio: 2 / 3,
160|     wholePhoto: true,
161|     boxRatio: 3 / 2,
162|     focusY: 0.43,
163|     medallion: require('../../assets/ui/fotos/lumbares-anatomia-512.webp'),
164|     cardArt: require('../../assets/ui/fotos/lumbares-tarjeta-512.webp'),
165|     sub: 'workout.zoneLowerBackSub',
166|   },
167|   quads: {
168|     // Approved 40 (hero), 40a (medallion), 40b (card anatomy).
169|     photo: require('../../assets/ui/fotos/cuadriceps-hero-1280.webp'),
170|     photoRatio: 3 / 2,
171|     wholePhoto: true,
172|     medallion: require('../../assets/ui/fotos/cuadriceps-anatomia-512.webp'),
173|     cardArt: require('../../assets/ui/fotos/cuadriceps-tarjeta-512.webp'),
174|     sub: 'workout.zoneQuadsSub',
175|   },
176| };
177| 
178| function ExerciseTile({ exercise, locale }: { exercise: OwnExercise; locale: 'es' | 'en' }) {
179|   const c = useColors();
180|   const thumb = exerciseThumb(exercise.id);
181|   const name = exercise.name[locale];
182|   return (
183|     <Pressable
184|       accessibilityRole="button"
185|       accessibilityLabel={name}
186|       onPress={() => router.push({ pathname: '/workout-exercise', params: { id: exercise.id } })}
187|       style={({ pressed }) => ({
188|         width: '47%',
189|         flexGrow: 1,
190|         ...ZONE_TILE_BOX,
191|         // Density (owner, Dec 2026): 72 instead of 104 (48 picture + padding; two lines of name still fit).
192|         minHeight: 72,
193|         flexDirection: 'row',
194|         alignItems: 'center',
195|         gap: 10,
196|         padding: 10,
197|         borderRadius: 16,
198|         borderWidth: 1,
199|         borderColor: c.edBorder,
200|         backgroundColor: c.edCard,
201|         opacity: pressed ? 0.8 : 1,
202|       })}
203|     >
204|       <View style={{ width: 48, height: 48, borderRadius: 12, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
205|         {thumb ? (
206|           <ScreenImage resizeMethod="resize" source={thumb} accessible={false} resizeMode="contain" style={{ width: '100%', height: '100%', backgroundColor: c.edTile }} />
207|         ) : (
208|           <Ionicons name="barbell-outline" size={35} color={c.text} />
209|         )}
210|       </View>
211|       <WordFitText text={name} em={ZONE_TILE_LETTER_EM} style={{ color: c.text, ...ZONE_TILE_TEXT, ...edType('label') }} />
212|     </Pressable>
213|   );
214| }
215| 
216| /** «Entrenar → <zona>»: header, hero with the anatomy medallion, the zone card and the exercises of the zone's muscles. */
217| export function ZoneDetailScreen({ zone, onBack, onBrowseCatalog }: { zone: DetailZone; onBack: () => void; onBrowseCatalog: () => void }) {
218|   const { t } = useTranslation();
219|   const c = useColors();
220|   const locale = currentLocale();
221|   const insets = useSafeAreaInsets();
222|   const { width } = useWindowDimensions();
223|   const scroll = useRef<ScrollView>(null);
224|   const listY = useRef(0);
225|   const column = Math.min(width, CONTENT_MAX_WIDTH);
226|   const art = ART[zone];
227|   const exercises = exercisesForDetail(ownExercises(), zone);
228|   // A zone with no verified specific exercise (Lumbares) shows the catalog status instead of an empty list; nothing is invented.
229|   const empty = exercises.length === 0;
230|   // Entrenar V2.1: the back zones (Dorsales, Lumbares) show the exercises that have an approved photo as one-column rows; the others keep their tiles.
231|   const backList = (ESPALDA_V21_ZONES as readonly string[]).includes(zone);
232|   const photoRows = backList ? exercises.filter((e) => ESPALDA_V21_THUMBS[e.id]) : [];
233|   const plainTiles = backList ? exercises.filter((e) => !ESPALDA_V21_THUMBS[e.id]) : exercises;
234|   const compactList = width <= 340;
235|   const title = zone === 'abs' ? t('workout.zone.core') : MUSCLE_INFO[zone].technical[locale];
236|   const stacked = useStackedHeader('centered');
237|   // Large text (cabecera-grande.html): the header grows, the brand, eyebrow and title are capped so that no word is wider than the column.
238|   const big = useTextScale() > 1;
239|   const kicker = t('editorial.zoneKicker');
240|   const titleSize = Math.round(39 * (font.body / 16));
241|   const brandMax = stacked ? brandMultiplier(width, Number(edType('brand').fontSize)) : undefined;
242|   const eyebrowMax = big ? eyebrowMultiplier(width, Number(edType('overline').fontSize), kicker) : undefined;
243|   const titleMax = big ? titleMultiplier(width, titleSize, t('workout.title')) : undefined;
244|   const spot = medallionBox(zone, column);
245|   const edge = spot.side === 'right' ? { right: spot.edge } : { left: spot.edge };
246|   const size = spot.size;
247|   const crop = MEDALLION_SPOTS[zone].crop;
248|   return (
249|     <EdScreen dense scrollRef={scroll} contentStyle={{ paddingBottom: DENSITY.bottom + insets.bottom }}>
250|       <View
251|         style={
252|           stacked
253|             ? { alignItems: 'flex-start', marginHorizontal: ED.inset, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: c.edBorder }
254|             : { flexDirection: 'row', alignItems: 'center', minHeight: 58, marginHorizontal: ED.inset, borderBottomWidth: 1, borderBottomColor: c.edBorder }
255|         }
256|       >
257|         <Pressable
258|           onPress={onBack}
259|           accessibilityRole="button"
260|           accessibilityLabel={t('common.back')}
261|           style={({ pressed }) => ({ minHeight: 48, minWidth: 48, flexDirection: 'row', alignItems: 'center', gap: 6, opacity: pressed ? 0.6 : 1 })}
262|         >
263|           <Ionicons name="arrow-back" size={24} color={c.text} />
264|           <Text style={[{ color: c.text }, edType('label'), { fontWeight: '600' }]}>{t('common.back')}</Text>
265|         </Pressable>
266|         {stacked ? (
267|           // Large text: the brand goes on a second row, flush left with «Atrás» (the brand's own side padding is taken back).
268|           <View style={{ minHeight: 48, justifyContent: 'center', marginTop: 8, marginHorizontal: -ED.inset }}>
269|             <EdBrand look="caps" maxFontMultiplier={brandMax} />
270|           </View>
271|         ) : (
272|           <View style={{ position: 'absolute', left: 0, right: 0, alignItems: 'center' }} pointerEvents="none">
273|             <EdBrand look="caps" />
274|           </View>
275|         )}
276|       </View>
277|       <View style={{ paddingHorizontal: ED.inset + 2, gap: 2, paddingBottom: 2 }}>
278|         {big ? (
279|           // Large text: every word is one unbreakable piece, so the line can only break between words.
280|           <View accessible accessibilityLabel={kicker} style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 10, rowGap: 2 }}>
281|             {kicker.split(/\s+/).map((word, i) => (
282|               <Text key={i} numberOfLines={1} maxFontSizeMultiplier={eyebrowMax} style={[{ color: c.edPeach, textTransform: 'uppercase' }, edType('overline'), { letterSpacing: -0.025 * Number(edType('overline').fontSize) }]}>
283|                 {word}
284|               </Text>
285|             ))}
286|           </View>
287|         ) : (
288|           <Text style={[{ color: c.edPeach, textTransform: 'uppercase' }, edType('overline')]}>{kicker}</Text>
289|         )}
290|         <DisplayText accessibilityRole="header" numberOfLines={2} maxFontSizeMultiplier={titleMax} style={[{ color: c.text, marginTop: big ? 10 : 0 }, edType('screenTitle'), { fontSize: titleSize, lineHeight: Math.round(41 * (font.body / 16)) }]}>
291|           {t('workout.title')}
292|         </DisplayText>
293|         <Text style={[{ color: c.edMuted }, edType('body')]}>{t('workout.zoneDetailSubtitle')}</Text>
294|       </View>
295| 
296|       <View style={{ height: Math.round(art.wholePhoto ? column / (art.boxRatio ?? art.photoRatio) : column), backgroundColor: c.edTile }}>
297|         <CoverPhoto source={art.photo} ratio={art.photoRatio} focusX={0.5} focusY={art.focusY ?? 0.5} />
298|         <View
299|           accessible
300|           accessibilityRole="image"
301|           accessibilityLabel={t('workout.zoneAtlas', { zone: title })}
302|           style={{ position: 'absolute', top: spot.top, ...edge, width: size, height: size, borderRadius: size / 2, overflow: 'hidden', borderWidth: 2, borderColor: '#F7F5F1', backgroundColor: '#F7F1E7', alignItems: 'center', justifyContent: 'center' }}
303|         >
304|           {art.medallion ? (
305|             <ScreenImage resizeMethod="resize"
306|               source={art.medallion}
307|               accessible={false}
308|               resizeMode="cover"
309|               style={crop ? { position: 'absolute', width: size * crop.scale, height: size * crop.scale, left: size * crop.left, top: size * crop.top } : { width: '100%', height: '100%' }}
310|             />
311|           ) : art.map ? (
312|             <View pointerEvents="none">
313|               <BodyMap side={art.map.side} selected={art.map.zone} width={size} crop={art.map.crop} showControls={false} />
314|             </View>
315|           ) : null}
316|         </View>
317|       </View>
318| 
319|       <EdCard style={{ marginHorizontal: ED.margin, gap: 10, minHeight: 150, paddingTop: 12, paddingHorizontal: ED.padCompact }}>
320|         {art.cardArt && (
321|           <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', top: 0, right: 0, width: '30%', height: Math.round(column * 0.25) }}>
322|             <CoverPhoto source={art.cardArt} ratio={1} focusX={0.5} focusY={0.35} />
323|             {/* Fades into the card on all four edges, so the light background of the picture never shows as a halo on the dark card. */}
324|             <Svg width="100%" height="100%" style={{ position: 'absolute', left: 0, top: 0 }}>
325|               <Defs>
326|                 <LinearGradient id="fadeX" x1="0" y1="0" x2="1" y2="0">
327|                   <Stop offset="0" stopColor={c.edCard} stopOpacity={1} />
328|                   <Stop offset="0.35" stopColor={c.edCard} stopOpacity={0} />
329|                 </LinearGradient>
330|                 <LinearGradient id="fadeY" x1="0" y1="1" x2="0" y2="0">
331|                   <Stop offset="0" stopColor={c.edCard} stopOpacity={1} />
332|                   <Stop offset="0.3" stopColor={c.edCard} stopOpacity={0} />
333|                 </LinearGradient>
334|                 <LinearGradient id="fadeR" x1="1" y1="0" x2="0" y2="0">
335|                   <Stop offset="0" stopColor={c.edCard} stopOpacity={1} />
336|                   <Stop offset="0.5" stopColor={c.edCard} stopOpacity={0} />
337|                 </LinearGradient>
338|                 <LinearGradient id="fadeT" x1="0" y1="0" x2="0" y2="1">
339|                   <Stop offset="0" stopColor={c.edCard} stopOpacity={1} />
340|                   <Stop offset="0.4" stopColor={c.edCard} stopOpacity={0} />
341|                 </LinearGradient>
342|               </Defs>
343|               <Rect x="0" y="0" width="100%" height="100%" fill="url(#fadeX)" />
344|               <Rect x="0" y="0" width="100%" height="100%" fill="url(#fadeY)" />
345|               <Rect x="0" y="0" width="100%" height="100%" fill="url(#fadeR)" />
346|               <Rect x="0" y="0" width="100%" height="100%" fill="url(#fadeT)" />
347|             </Svg>
348|           </View>
349|         )}
350|         <View style={{ gap: 4, paddingRight: art.cardArt ? '28%' : 0 }}>
351|           <DisplayText accessibilityRole="header" style={[{ color: c.text }, edType('screenTitle'), { fontSize: Math.round(32 * (font.body / 16)), lineHeight: Math.round(33 * (font.body / 16)) }]}>
352|             {title}
353|           </DisplayText>
354|           <Text style={[{ color: c.edMuted }, edType('body')]}>{t(art.sub)}</Text>
355|         </View>
356|         <EdButton
357|           tone="ink"
358|           title={t(empty ? 'editorial.zoneBrowseCatalog' : art.related ? 'workout.viewRelated' : 'workout.viewExercises')}
359|           onPress={empty ? onBrowseCatalog : () => scroll.current?.scrollTo({ y: Math.max(0, listY.current - 12), animated: true })}
360|         />
361|       </EdCard>
362| 
363|       <View
364|         onLayout={(e) => {
365|           listY.current = e.nativeEvent.layout.y;
366|         }}
367|         style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4, paddingHorizontal: ED.margin + 1, marginTop: 2 }}
368|       >
369|         <DisplayText accessibilityRole="header" style={[{ color: c.text }, edType('cardTitle'), { fontSize: Math.round(21 * (font.body / 16)), lineHeight: Math.round(24 * (font.body / 16)) }]}>
370|           {t(empty ? 'editorial.zoneCatalogStatus' : art.related ? 'editorial.zoneRelated' : 'editorial.zoneExercises')}
371|         </DisplayText>
372|         <Text style={[{ color: c.edMuted, textTransform: 'uppercase' }, edType('label')]}>{t(empty ? 'editorial.zoneZeroVerified' : 'editorial.zoneVerified')}</Text>
373|       </View>
374|       {empty ? (
375|         <View
376|           style={{ marginHorizontal: ED.margin, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 98, paddingVertical: 14, paddingHorizontal: 16, borderRadius: 16, borderWidth: 1, borderColor: c.edBorder, backgroundColor: c.edCard }}
377|         >
378|           <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: 31, height: 31, borderRadius: 16, borderWidth: 1.7, borderColor: c.edPeach, alignItems: 'center', justifyContent: 'center' }}>
379|             <Ionicons name="information" size={20} color={c.edPeach} />
380|           </View>
381|           <View style={{ flex: 1, flexShrink: 1 }}>
382|             <Text style={[{ color: c.text }, edType('label')]}>{t('editorial.zoneNoSpecific')}</Text>
383|             <Pressable onPress={onBack} accessibilityRole="link" accessibilityLabel={t('editorial.zoneBackToZones')} style={{ minHeight: 44, justifyContent: 'center' }}>
384|               <Text style={[{ color: c.edPeach, textDecorationLine: 'underline' }, edType('label')]}>{t('editorial.zoneBackToZones')}</Text>
385|             </Pressable>
386|           </View>
387|         </View>
388|       ) : (
389|         <>
390|           {photoRows.length > 0 && (
391|             <View
392|               style={{ marginHorizontal: compactList ? 16 : ED.margin, marginBottom: plainTiles.length ? 12 : 0, borderRadius: 21, borderWidth: 1, borderColor: c.edBorder, backgroundColor: c.edCard, overflow: 'hidden' }}
393|             >
394|               {photoRows.map((e, i) => (
395|                 <BackPhotoRow key={e.id} exercise={e} locale={locale} first={i === 0} compact={compactList} />
396|               ))}
397|             </View>
398|           )}
399|           {plainTiles.length > 0 && (
400|             <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: DENSITY.item, paddingHorizontal: ED.margin }}>
401|               {plainTiles.map((e) => (
402|                 <ExerciseTile key={e.id} exercise={e} locale={locale} />
403|               ))}
404|             </View>
405|           )}
406|         </>
407|       )}
408|     </EdScreen>
409|   );
410| }
```

### FILE: src/data/espaldaV21Thumbs.ts (commit 9770723f)
```ts
 1| import type { ImageSourcePropType } from 'react-native';
 2| 
 3| /*
 4|  * Entrenar V2.1: the approved photos (eight, plus the three owner-approved missing ones) of the Espalda list (assets/ui/editorial-premium-v1/v2.1 on the ChatGPT branch,
 5|  * manifest-v2_1.json). Explicit id -> WebP map; the files are the manifest's mobile WebP byte for byte (SHA-256 checked).
 6|  * Seven ids are own exercises (src/data/own-exercises.json). `superman` lives in src/data/exercises.json (back, lumbar emphasis)
 7|  * and must never be listed under Dorsales: it shows only where the Lumbares list really includes it.
 8|  */
 9| export const ESPALDA_V21_THUMBS: Readonly<Record<string, ImageSourcePropType>> = {
10|   superman: require('../../assets/own-exercises/thumbs/superman-v2_1.webp'),
11|   'remo-a-una-mano': require('../../assets/own-exercises/thumbs/remo-a-una-mano-v2_1.webp'),
12|   'remo-inclinado-con-mancuernas': require('../../assets/own-exercises/thumbs/remo-inclinado-con-mancuernas-v2_1.webp'),
13|   'levantamiento-en-w': require('../../assets/own-exercises/thumbs/levantamiento-en-w-v2_1.webp'),
14|   'jalon-al-pecho-en-maquina': require('../../assets/own-exercises/thumbs/jalon-al-pecho-en-maquina-v2_1.webp'),
15|   'remo-en-maquina-con-apoyo': require('../../assets/own-exercises/thumbs/remo-en-maquina-con-apoyo-v2_1.webp'),
16|   'remo-con-barra': require('../../assets/own-exercises/thumbs/remo-con-barra-v2_1.webp'),
17|   'dominada-asistida': require('../../assets/own-exercises/thumbs/dominada-asistida-v2_1.webp'),
18|   // Owner-approved «tres faltantes» (ENTREGA-CIERRE-PENDIENTES-2026-11-28): the ficha's mobile exports, byte for byte
19|   // (mancuernas 384 x 384; machine and barra 104 x 100 from qa-pendientes-espalda-final).
20|   'apertura-posterior-con-mancuernas': require('../../assets/own-exercises/thumbs/apertura-posterior-con-mancuernas-v2_1.webp'),
21|   'apertura-posterior-en-maquina': require('../../assets/own-exercises/thumbs/apertura-posterior-en-maquina-v2_1.webp'),
22|   'rodar-barra-desde-rodillas': require('../../assets/own-exercises/thumbs/rodar-barra-desde-rodillas-v2_1.webp'),
23| };
24| 
25| /** The zone detail screens that use the one-column photo rows. */
26| export const ESPALDA_V21_ZONES = ['lats', 'lowerBack'] as const;
27| 
28| /** Ids of the photo rows, in the catalog order of the manifest. */
29| export const ESPALDA_V21_IDS = Object.keys(ESPALDA_V21_THUMBS);
```

### FILE: src/data/exerciseImages.ts (commit 9770723f)
```ts
  1| // Generated by scripts/import-exercises.js from the RepDB free tier: do not edit by hand.
  2| import type { ImageSourcePropType } from 'react-native';
  3| 
  4| /** Each exercise's drawings, RepDB flat style, 512 px WebP: start and end of the movement, or a single one. */
  5| export const EXERCISE_IMAGES: Record<string, readonly ImageSourcePropType[]> = {
  6|   'ab-wheel-rollout': [require('../../assets/exercises/ab-wheel-rollout-start.webp'), require('../../assets/exercises/ab-wheel-rollout-peak.webp')],
  7|   'air-bike': [require('../../assets/exercises/air-bike-main.webp')],
  8|   'archer-pull-ups': [require('../../assets/exercises/archer-pull-ups-start.webp'), require('../../assets/exercises/archer-pull-ups-peak.webp')],
  9|   'archer-push-ups': [require('../../assets/exercises/archer-push-ups-start.webp'), require('../../assets/exercises/archer-push-ups-peak.webp')],
 10|   'arnold-press': [require('../../assets/exercises/arnold-press-start.webp'), require('../../assets/exercises/arnold-press-peak.webp')],
 11|   'assisted-dips': [require('../../assets/exercises/assisted-dips-start.webp'), require('../../assets/exercises/assisted-dips-peak.webp')],
 12|   'assisted-pull-ups': [require('../../assets/exercises/assisted-pull-ups-start.webp'), require('../../assets/exercises/assisted-pull-ups-peak.webp')],
 13|   'back-extension': [require('../../assets/exercises/back-extension-start.webp'), require('../../assets/exercises/back-extension-peak.webp')],
 14|   'back-lever': [require('../../assets/exercises/back-lever-main.webp')],
 15|   'ball-leg-curl': [require('../../assets/exercises/ball-leg-curl-start.webp'), require('../../assets/exercises/ball-leg-curl-peak.webp')],
 16|   'ball-pike': [require('../../assets/exercises/ball-pike-start.webp'), require('../../assets/exercises/ball-pike-peak.webp')],
 17|   'band-assisted-pull-ups': [require('../../assets/exercises/band-assisted-pull-ups-start.webp'), require('../../assets/exercises/band-assisted-pull-ups-peak.webp')],
 18|   'band-pull-apart': [require('../../assets/exercises/band-pull-apart-start.webp'), require('../../assets/exercises/band-pull-apart-peak.webp')],
 19|   'banded-adductor-stretch': [require('../../assets/exercises/banded-adductor-stretch-main.webp')],
 20|   'banded-ankle-stretch': [require('../../assets/exercises/banded-ankle-stretch-main.webp')],
 21|   'banded-calf-stretch': [require('../../assets/exercises/banded-calf-stretch-main.webp')],
 22|   'banded-chest-stretch': [require('../../assets/exercises/banded-chest-stretch-main.webp')],
 23|   'banded-clamshell': [require('../../assets/exercises/banded-clamshell-start.webp'), require('../../assets/exercises/banded-clamshell-peak.webp')],
 24|   'banded-figure-4-stretch': [require('../../assets/exercises/banded-figure-4-stretch-main.webp')],
 25|   'banded-fire-hydrant': [require('../../assets/exercises/banded-fire-hydrant-start.webp'), require('../../assets/exercises/banded-fire-hydrant-peak.webp')],
 26|   'banded-glute-bridge': [require('../../assets/exercises/banded-glute-bridge-start.webp'), require('../../assets/exercises/banded-glute-bridge-peak.webp')],
 27|   'banded-good-morning': [require('../../assets/exercises/banded-good-morning-start.webp'), require('../../assets/exercises/banded-good-morning-peak.webp')],
 28|   'banded-hamstring-stretch': [require('../../assets/exercises/banded-hamstring-stretch-main.webp')],
 29|   'banded-hip-thrust': [require('../../assets/exercises/banded-hip-thrust-start.webp'), require('../../assets/exercises/banded-hip-thrust-peak.webp')],
 30|   'banded-it-band-stretch': [require('../../assets/exercises/banded-it-band-stretch-main.webp')],
 31|   'banded-kneeling-hip-thrust': [require('../../assets/exercises/banded-kneeling-hip-thrust-start.webp'), require('../../assets/exercises/banded-kneeling-hip-thrust-peak.webp')],
 32|   'banded-lat-stretch': [require('../../assets/exercises/banded-lat-stretch-main.webp')],
 33|   'banded-lateral-walk': [require('../../assets/exercises/banded-lateral-walk-start.webp'), require('../../assets/exercises/banded-lateral-walk-peak.webp')],
 34|   'banded-rear-delt-stretch': [require('../../assets/exercises/banded-rear-delt-stretch-main.webp')],
 35|   'banded-romanian-deadlift': [require('../../assets/exercises/banded-romanian-deadlift-start.webp'), require('../../assets/exercises/banded-romanian-deadlift-peak.webp')],
 36|   'banded-seated-hip-abduction': [require('../../assets/exercises/banded-seated-hip-abduction-start.webp'), require('../../assets/exercises/banded-seated-hip-abduction-peak.webp')],
 37|   'banded-shoulder-stretch': [require('../../assets/exercises/banded-shoulder-stretch-main.webp')],
 38|   'banded-squat': [require('../../assets/exercises/banded-squat-start.webp'), require('../../assets/exercises/banded-squat-peak.webp')],
 39|   'banded-standing-curl': [require('../../assets/exercises/banded-standing-curl-start.webp'), require('../../assets/exercises/banded-standing-curl-peak.webp')],
 40|   'banded-standing-hip-abduction': [require('../../assets/exercises/banded-standing-hip-abduction-start.webp'), require('../../assets/exercises/banded-standing-hip-abduction-peak.webp')],
 41|   'banded-standing-hip-adduction': [require('../../assets/exercises/banded-standing-hip-adduction-start.webp'), require('../../assets/exercises/banded-standing-hip-adduction-peak.webp')],
 42|   'banded-sumo-walk': [require('../../assets/exercises/banded-sumo-walk-start.webp'), require('../../assets/exercises/banded-sumo-walk-peak.webp')],
 43|   'banded-terminal-knee-extension': [require('../../assets/exercises/banded-terminal-knee-extension-start.webp'), require('../../assets/exercises/banded-terminal-knee-extension-peak.webp')],
 44|   'banded-triceps-stretch': [require('../../assets/exercises/banded-triceps-stretch-main.webp')],
 45|   'barbell-ab-rollout': [require('../../assets/exercises/barbell-ab-rollout-start.webp'), require('../../assets/exercises/barbell-ab-rollout-peak.webp')],
 46|   'barbell-calf-raise': [require('../../assets/exercises/barbell-calf-raise-start.webp'), require('../../assets/exercises/barbell-calf-raise-peak.webp')],
 47|   'barbell-curl': [require('../../assets/exercises/barbell-curl-start.webp'), require('../../assets/exercises/barbell-curl-peak.webp')],
 48|   'barbell-front-raise': [require('../../assets/exercises/barbell-front-raise-start.webp'), require('../../assets/exercises/barbell-front-raise-peak.webp')],
 49|   'barbell-glute-bridge': [require('../../assets/exercises/barbell-glute-bridge-start.webp'), require('../../assets/exercises/barbell-glute-bridge-peak.webp')],
 50|   'barbell-lunge': [require('../../assets/exercises/barbell-lunge-start.webp'), require('../../assets/exercises/barbell-lunge-peak.webp')],
 51|   'barbell-overhead-extension': [require('../../assets/exercises/barbell-overhead-extension-start.webp'), require('../../assets/exercises/barbell-overhead-extension-peak.webp')],
 52|   'barbell-preacher-curl': [require('../../assets/exercises/barbell-preacher-curl-start.webp'), require('../../assets/exercises/barbell-preacher-curl-peak.webp')],
 53|   'barbell-pullover': [require('../../assets/exercises/barbell-pullover-start.webp'), require('../../assets/exercises/barbell-pullover-peak.webp')],
 54|   'barbell-rear-delt-row': [require('../../assets/exercises/barbell-rear-delt-row-start.webp'), require('../../assets/exercises/barbell-rear-delt-row-peak.webp')],
 55|   'barbell-reverse-lunge': [require('../../assets/exercises/barbell-reverse-lunge-start.webp'), require('../../assets/exercises/barbell-reverse-lunge-peak.webp')],
 56|   'barbell-row': [require('../../assets/exercises/barbell-row-start.webp'), require('../../assets/exercises/barbell-row-peak.webp')],
 57|   'barbell-wrist-curl': [require('../../assets/exercises/barbell-wrist-curl-start.webp'), require('../../assets/exercises/barbell-wrist-curl-peak.webp')],
 58|   'battle-rope-double-slam': [require('../../assets/exercises/battle-rope-double-slam-start.webp'), require('../../assets/exercises/battle-rope-double-slam-peak.webp')],
 59|   'battle-ropes': [require('../../assets/exercises/battle-ropes-main.webp')],
 60|   'bear-crawl': [require('../../assets/exercises/bear-crawl-start.webp'), require('../../assets/exercises/bear-crawl-peak.webp')],
 61|   'behind-the-back-barbell-shrug': [require('../../assets/exercises/behind-the-back-barbell-shrug-start.webp'), require('../../assets/exercises/behind-the-back-barbell-shrug-peak.webp')],
 62|   'behind-the-neck-lat-pulldown': [require('../../assets/exercises/behind-the-neck-lat-pulldown-start.webp'), require('../../assets/exercises/behind-the-neck-lat-pulldown-peak.webp')],
 63|   'behind-the-neck-press': [require('../../assets/exercises/behind-the-neck-press-start.webp'), require('../../assets/exercises/behind-the-neck-press-peak.webp')],
 64|   'behind-the-neck-pull-ups': [require('../../assets/exercises/behind-the-neck-pull-ups-start.webp'), require('../../assets/exercises/behind-the-neck-pull-ups-peak.webp')],
 65|   'bench-adductor-stretch': [require('../../assets/exercises/bench-adductor-stretch-main.webp')],
 66|   'bench-ankle-stretch': [require('../../assets/exercises/bench-ankle-stretch-main.webp')],
 67|   'bench-bulgarian-split-stretch': [require('../../assets/exercises/bench-bulgarian-split-stretch-main.webp')],
 68|   'bench-calf-stretch': [require('../../assets/exercises/bench-calf-stretch-main.webp')],
 69|   'bench-chest-stretch': [require('../../assets/exercises/bench-chest-stretch-main.webp')],
 70|   'bench-childs-pose': [require('../../assets/exercises/bench-childs-pose-main.webp')],
 71|   'bench-couch-stretch': [require('../../assets/exercises/bench-couch-stretch-main.webp')],
 72|   'bench-dips': [require('../../assets/exercises/bench-dips-start.webp'), require('../../assets/exercises/bench-dips-peak.webp')],
 73|   'bench-figure-4-glute-stretch': [require('../../assets/exercises/bench-figure-4-glute-stretch-main.webp')],
 74|   'bench-hamstring-stretch': [require('../../assets/exercises/bench-hamstring-stretch-main.webp')],
 75|   'bench-lat-stretch': [require('../../assets/exercises/bench-lat-stretch-main.webp')],
 76|   'bench-leg-pull-in': [require('../../assets/exercises/bench-leg-pull-in-start.webp'), require('../../assets/exercises/bench-leg-pull-in-peak.webp')],
 77|   'bench-press': [require('../../assets/exercises/bench-press-start.webp'), require('../../assets/exercises/bench-press-peak.webp')],
 78|   'bench-pull': [require('../../assets/exercises/bench-pull-start.webp'), require('../../assets/exercises/bench-pull-peak.webp')],
 79|   'bent-arm-barbell-pullover': [require('../../assets/exercises/bent-arm-barbell-pullover-start.webp'), require('../../assets/exercises/bent-arm-barbell-pullover-peak.webp')],
 80|   'bent-arm-ez-bar-pullover': [require('../../assets/exercises/bent-arm-ez-bar-pullover-start.webp'), require('../../assets/exercises/bent-arm-ez-bar-pullover-peak.webp')],
 81|   'bent-over-db-row': [require('../../assets/exercises/bent-over-db-row-start.webp'), require('../../assets/exercises/bent-over-db-row-peak.webp')],
 82|   'bent-over-ez-bar-row': [require('../../assets/exercises/bent-over-ez-bar-row-start.webp'), require('../../assets/exercises/bent-over-ez-bar-row-peak.webp')],
 83|   'bicep-curl': [require('../../assets/exercises/bicep-curl-start.webp'), require('../../assets/exercises/bicep-curl-peak.webp')],
 84|   'bicycle-crunch': [require('../../assets/exercises/bicycle-crunch-start.webp'), require('../../assets/exercises/bicycle-crunch-peak.webp')],
 85|   'bird-dog': [require('../../assets/exercises/bird-dog-start.webp'), require('../../assets/exercises/bird-dog-peak.webp')],
 86|   'bird-dog-hold': [require('../../assets/exercises/bird-dog-hold-main.webp')],
 87|   'boat-pose': [require('../../assets/exercises/boat-pose-main.webp')],
 88|   'bodyweight-calf-raise': [require('../../assets/exercises/bodyweight-calf-raise-start.webp'), require('../../assets/exercises/bodyweight-calf-raise-peak.webp')],
 89|   'bodyweight-good-morning': [require('../../assets/exercises/bodyweight-good-morning-start.webp'), require('../../assets/exercises/bodyweight-good-morning-peak.webp')],
 90|   'bodyweight-lateral-raise': [require('../../assets/exercises/bodyweight-lateral-raise-start.webp'), require('../../assets/exercises/bodyweight-lateral-raise-peak.webp')],
 91|   'bodyweight-overhead-press': [require('../../assets/exercises/bodyweight-overhead-press-start.webp'), require('../../assets/exercises/bodyweight-overhead-press-peak.webp')],
 92|   'bodyweight-reverse-lunge': [require('../../assets/exercises/bodyweight-reverse-lunge-start.webp'), require('../../assets/exercises/bodyweight-reverse-lunge-peak.webp')],
 93|   'bodyweight-squat': [require('../../assets/exercises/bodyweight-squat-start.webp'), require('../../assets/exercises/bodyweight-squat-peak.webp')],
 94|   'bow-pose': [require('../../assets/exercises/bow-pose-main.webp')],
 95|   'box-jump': [require('../../assets/exercises/box-jump-start.webp'), require('../../assets/exercises/box-jump-peak.webp')],
 96|   'box-squat': [require('../../assets/exercises/box-squat-start.webp'), require('../../assets/exercises/box-squat-peak.webp')],
 97|   'bulgarian-split-squat': [require('../../assets/exercises/bulgarian-split-squat-start.webp'), require('../../assets/exercises/bulgarian-split-squat-peak.webp')],
 98|   'burpees': [require('../../assets/exercises/burpees-main.webp')],
 99|   'butterfly-stretch': [require('../../assets/exercises/butterfly-stretch-main.webp')],
100|   'cable-bent-over-row': [require('../../assets/exercises/cable-bent-over-row-start.webp'), require('../../assets/exercises/cable-bent-over-row-peak.webp')],
101|   'cable-chest-press': [require('../../assets/exercises/cable-chest-press-start.webp'), require('../../assets/exercises/cable-chest-press-peak.webp')],
102|   'cable-crunch': [require('../../assets/exercises/cable-crunch-start.webp'), require('../../assets/exercises/cable-crunch-peak.webp')],
103|   'cable-curl': [require('../../assets/exercises/cable-curl-start.webp'), require('../../assets/exercises/cable-curl-peak.webp')],
104|   'cable-external-rotation': [require('../../assets/exercises/cable-external-rotation-start.webp'), require('../../assets/exercises/cable-external-rotation-peak.webp')],
105|   'cable-fly': [require('../../assets/exercises/cable-fly-start.webp'), require('../../assets/exercises/cable-fly-peak.webp')],
106|   'cable-front-raise': [require('../../assets/exercises/cable-front-raise-start.webp'), require('../../assets/exercises/cable-front-raise-peak.webp')],
107|   'cable-hammer-curl': [require('../../assets/exercises/cable-hammer-curl-start.webp'), require('../../assets/exercises/cable-hammer-curl-peak.webp')],
108|   'cable-kickback': [require('../../assets/exercises/cable-kickback-start.webp'), require('../../assets/exercises/cable-kickback-peak.webp')],
109|   'cable-lateral-raise': [require('../../assets/exercises/cable-lateral-raise-start.webp'), require('../../assets/exercises/cable-lateral-raise-peak.webp')],
110|   'cable-pallof-press': [require('../../assets/exercises/cable-pallof-press-start.webp'), require('../../assets/exercises/cable-pallof-press-peak.webp')],
111|   'cable-pull-through': [require('../../assets/exercises/cable-pull-through-start.webp'), require('../../assets/exercises/cable-pull-through-peak.webp')],
112|   'cable-tricep-kickback': [require('../../assets/exercises/cable-tricep-kickback-start.webp'), require('../../assets/exercises/cable-tricep-kickback-peak.webp')],
113|   'cable-upright-row': [require('../../assets/exercises/cable-upright-row-start.webp'), require('../../assets/exercises/cable-upright-row-peak.webp')],
114|   'cable-wrist-curl': [require('../../assets/exercises/cable-wrist-curl-start.webp'), require('../../assets/exercises/cable-wrist-curl-peak.webp')],
115|   'camel-pose': [require('../../assets/exercises/camel-pose-main.webp')],
116|   'captains-chair-knee-raise': [require('../../assets/exercises/captains-chair-knee-raise-start.webp'), require('../../assets/exercises/captains-chair-knee-raise-peak.webp')],
117|   'captains-chair-leg-raise': [require('../../assets/exercises/captains-chair-leg-raise-start.webp'), require('../../assets/exercises/captains-chair-leg-raise-peak.webp')],
118|   'cat-cow': [require('../../assets/exercises/cat-cow-main.webp')],
119|   'cat-stretch': [require('../../assets/exercises/cat-stretch-main.webp')],
120|   'chair-pose': [require('../../assets/exercises/chair-pose-main.webp')],
121|   'cheat-curl': [require('../../assets/exercises/cheat-curl-start.webp'), require('../../assets/exercises/cheat-curl-peak.webp')],
122|   'chest-press-machine': [require('../../assets/exercises/chest-press-machine-start.webp'), require('../../assets/exercises/chest-press-machine-peak.webp')],
123|   'chest-supported-db-row': [require('../../assets/exercises/chest-supported-db-row-start.webp'), require('../../assets/exercises/chest-supported-db-row-peak.webp')],
124|   'chest-supported-dumbbell-shrug': [require('../../assets/exercises/chest-supported-dumbbell-shrug-start.webp'), require('../../assets/exercises/chest-supported-dumbbell-shrug-peak.webp')],
125|   'chest-supported-kettlebell-row': [require('../../assets/exercises/chest-supported-kettlebell-row-start.webp'), require('../../assets/exercises/chest-supported-kettlebell-row-peak.webp')],
126|   'chest-supported-smith-machine-row': [require('../../assets/exercises/chest-supported-smith-machine-row-start.webp'), require('../../assets/exercises/chest-supported-smith-machine-row-peak.webp')],
127|   'childs-pose': [require('../../assets/exercises/childs-pose-main.webp')],
128|   'chin-tuck-hold': [require('../../assets/exercises/chin-tuck-hold-main.webp')],
129|   'chin-ups': [require('../../assets/exercises/chin-ups-start.webp'), require('../../assets/exercises/chin-ups-peak.webp')],
130|   'clamshells': [require('../../assets/exercises/clamshells-start.webp'), require('../../assets/exercises/clamshells-peak.webp')],
131|   'clamshells-hold': [require('../../assets/exercises/clamshells-hold-main.webp')],
132|   'clap-push-ups': [require('../../assets/exercises/clap-push-ups-start.webp'), require('../../assets/exercises/clap-push-ups-peak.webp')],
133|   'clean': [require('../../assets/exercises/clean-start.webp'), require('../../assets/exercises/clean-peak.webp')],
134|   'clean-and-jerk': [require('../../assets/exercises/clean-and-jerk-start.webp'), require('../../assets/exercises/clean-and-jerk-peak.webp')],
135|   'close-grip-barbell-curl': [require('../../assets/exercises/close-grip-barbell-curl-start.webp'), require('../../assets/exercises/close-grip-barbell-curl-peak.webp')],
136|   'close-grip-bench-press': [require('../../assets/exercises/close-grip-bench-press-start.webp'), require('../../assets/exercises/close-grip-bench-press-peak.webp')],
137|   'close-grip-db-bench-press': [require('../../assets/exercises/close-grip-db-bench-press-start.webp'), require('../../assets/exercises/close-grip-db-bench-press-peak.webp')],
138|   'close-grip-ez-bar-bench-press': [require('../../assets/exercises/close-grip-ez-bar-bench-press-start.webp'), require('../../assets/exercises/close-grip-ez-bar-bench-press-peak.webp')],
139|   'close-grip-ez-bar-curl': [require('../../assets/exercises/close-grip-ez-bar-curl-start.webp'), require('../../assets/exercises/close-grip-ez-bar-curl-peak.webp')],
140|   'close-grip-incline-bench': [require('../../assets/exercises/close-grip-incline-bench-start.webp'), require('../../assets/exercises/close-grip-incline-bench-peak.webp')],
141|   'close-grip-lat-pulldown': [require('../../assets/exercises/close-grip-lat-pulldown-start.webp'), require('../../assets/exercises/close-grip-lat-pulldown-peak.webp')],
142|   'close-grip-pull-ups': [require('../../assets/exercises/close-grip-pull-ups-start.webp'), require('../../assets/exercises/close-grip-pull-ups-peak.webp')],
143|   'close-grip-push-ups': [require('../../assets/exercises/close-grip-push-ups-start.webp'), require('../../assets/exercises/close-grip-push-ups-peak.webp')],
144|   'close-stance-leg-press': [require('../../assets/exercises/close-stance-leg-press-start.webp'), require('../../assets/exercises/close-stance-leg-press-peak.webp')],
145|   'cobra-stretch': [require('../../assets/exercises/cobra-stretch-main.webp')],
146|   'cocoons': [require('../../assets/exercises/cocoons-start.webp'), require('../../assets/exercises/cocoons-peak.webp')],
147|   'concentration-curl': [require('../../assets/exercises/concentration-curl-start.webp'), require('../../assets/exercises/concentration-curl-peak.webp')],
148|   'cossack-squat': [require('../../assets/exercises/cossack-squat-start.webp'), require('../../assets/exercises/cossack-squat-peak.webp')],
149|   'cow-face-pose': [require('../../assets/exercises/cow-face-pose-main.webp')],
150|   'crab-dips': [require('../../assets/exercises/crab-dips-start.webp'), require('../../assets/exercises/crab-dips-peak.webp')],
151|   'crescent-lunge': [require('../../assets/exercises/crescent-lunge-main.webp')],
152|   'cross-body-crunch': [require('../../assets/exercises/cross-body-crunch-start.webp'), require('../../assets/exercises/cross-body-crunch-peak.webp')],
153|   'cross-body-hammer-curl': [require('../../assets/exercises/cross-body-hammer-curl-start.webp'), require('../../assets/exercises/cross-body-hammer-curl-peak.webp')],
154|   'cross-body-shoulder-stretch': [require('../../assets/exercises/cross-body-shoulder-stretch-main.webp')],
155|   'crow-pose': [require('../../assets/exercises/crow-pose-main.webp')],
156|   'crunches': [require('../../assets/exercises/crunches-start.webp'), require('../../assets/exercises/crunches-peak.webp')],
157|   'dancer-pose': [require('../../assets/exercises/dancer-pose-main.webp')],
158|   'db-bench-press': [require('../../assets/exercises/db-bench-press-start.webp'), require('../../assets/exercises/db-bench-press-peak.webp')],
159|   'db-fly': [require('../../assets/exercises/db-fly-start.webp'), require('../../assets/exercises/db-fly-peak.webp')],
160|   'db-kickstand-deadlift': [require('../../assets/exercises/db-kickstand-deadlift-start.webp'), require('../../assets/exercises/db-kickstand-deadlift-peak.webp')],
161|   'db-lunge': [require('../../assets/exercises/db-lunge-start.webp'), require('../../assets/exercises/db-lunge-peak.webp')],
162|   'db-overhead-carry': [require('../../assets/exercises/db-overhead-carry-main.webp')],
163|   'db-pullover': [require('../../assets/exercises/db-pullover-start.webp'), require('../../assets/exercises/db-pullover-peak.webp')],
164|   'db-reverse-curl': [require('../../assets/exercises/db-reverse-curl-start.webp'), require('../../assets/exercises/db-reverse-curl-peak.webp')],
165|   'db-reverse-wrist-curl': [require('../../assets/exercises/db-reverse-wrist-curl-start.webp'), require('../../assets/exercises/db-reverse-wrist-curl-peak.webp')],
166|   'db-shrug': [require('../../assets/exercises/db-shrug-start.webp'), require('../../assets/exercises/db-shrug-peak.webp')],
167|   'db-skull-crusher': [require('../../assets/exercises/db-skull-crusher-start.webp'), require('../../assets/exercises/db-skull-crusher-peak.webp')],
168|   'db-somersault-squat': [require('../../assets/exercises/db-somersault-squat-start.webp'), require('../../assets/exercises/db-somersault-squat-peak.webp')],
169|   'db-squat': [require('../../assets/exercises/db-squat-start.webp'), require('../../assets/exercises/db-squat-peak.webp')],
170|   'db-sumo-squat': [require('../../assets/exercises/db-sumo-squat-start.webp'), require('../../assets/exercises/db-sumo-squat-peak.webp')],
171|   'db-svend-press': [require('../../assets/exercises/db-svend-press-start.webp'), require('../../assets/exercises/db-svend-press-peak.webp')],
172|   'dead-bug': [require('../../assets/exercises/dead-bug-start.webp'), require('../../assets/exercises/dead-bug-peak.webp')],
173|   'dead-bug-hold': [require('../../assets/exercises/dead-bug-hold-main.webp')],
174|   'dead-hang': [require('../../assets/exercises/dead-hang-main.webp')],
175|   'deadlift': [require('../../assets/exercises/deadlift-start.webp'), require('../../assets/exercises/deadlift-peak.webp')],
176|   'decline-bench-press': [require('../../assets/exercises/decline-bench-press-start.webp'), require('../../assets/exercises/decline-bench-press-peak.webp')],
177|   'decline-bench-press-barbell': [require('../../assets/exercises/decline-bench-press-barbell-start.webp'), require('../../assets/exercises/decline-bench-press-barbell-peak.webp')],
178|   'decline-bench-press-ez-bar': [require('../../assets/exercises/decline-bench-press-ez-bar-start.webp'), require('../../assets/exercises/decline-bench-press-ez-bar-peak.webp')],
179|   'decline-crunch': [require('../../assets/exercises/decline-crunch-start.webp'), require('../../assets/exercises/decline-crunch-peak.webp')],
180|   'decline-db-fly': [require('../../assets/exercises/decline-db-fly-start.webp'), require('../../assets/exercises/decline-db-fly-peak.webp')],
181|   'decline-push-up': [require('../../assets/exercises/decline-push-up-start.webp'), require('../../assets/exercises/decline-push-up-peak.webp')],
182|   'deficit-deadlift': [require('../../assets/exercises/deficit-deadlift-start.webp'), require('../../assets/exercises/deficit-deadlift-peak.webp')],
183|   'deficit-push-ups': [require('../../assets/exercises/deficit-push-ups-start.webp'), require('../../assets/exercises/deficit-push-ups-peak.webp')],
184|   'diamond-push-ups': [require('../../assets/exercises/diamond-push-ups-start.webp'), require('../../assets/exercises/diamond-push-ups-peak.webp')],
185|   'dips': [require('../../assets/exercises/dips-start.webp'), require('../../assets/exercises/dips-peak.webp')],
186|   'dolphin-pose': [require('../../assets/exercises/dolphin-pose-main.webp')],
187|   'donkey-calf-raise': [require('../../assets/exercises/donkey-calf-raise-start.webp'), require('../../assets/exercises/donkey-calf-raise-peak.webp')],
188|   'doorway-chest-stretch': [require('../../assets/exercises/doorway-chest-stretch-main.webp')],
189|   'double-db-kickstand-deadlift': [require('../../assets/exercises/double-db-kickstand-deadlift-start.webp'), require('../../assets/exercises/double-db-kickstand-deadlift-peak.webp')],
190|   'double-db-overhead-carry': [require('../../assets/exercises/double-db-overhead-carry-main.webp')],
191|   'double-kettlebell-bicep-curl': [require('../../assets/exercises/double-kettlebell-bicep-curl-start.webp'), require('../../assets/exercises/double-kettlebell-bicep-curl-peak.webp')],
192|   'double-kettlebell-clean': [require('../../assets/exercises/double-kettlebell-clean-start.webp'), require('../../assets/exercises/double-kettlebell-clean-peak.webp')],
193|   'double-kettlebell-clean-and-press': [require('../../assets/exercises/double-kettlebell-clean-and-press-start.webp'), require('../../assets/exercises/double-kettlebell-clean-and-press-peak.webp')],
194|   'double-kettlebell-dead-clean': [require('../../assets/exercises/double-kettlebell-dead-clean-start.webp'), require('../../assets/exercises/double-kettlebell-dead-clean-peak.webp')],
195|   'double-kettlebell-dead-split-snatch': [require('../../assets/exercises/double-kettlebell-dead-split-snatch-start.webp'), require('../../assets/exercises/double-kettlebell-dead-split-snatch-peak.webp')],
196|   'double-kettlebell-jerk': [require('../../assets/exercises/double-kettlebell-jerk-start.webp'), require('../../assets/exercises/double-kettlebell-jerk-peak.webp')],
197|   'double-kettlebell-overhead-carry': [require('../../assets/exercises/double-kettlebell-overhead-carry-main.webp')],
198|   'double-kettlebell-overhead-press': [require('../../assets/exercises/double-kettlebell-overhead-press-start.webp'), require('../../assets/exercises/double-kettlebell-overhead-press-peak.webp')],
199|   'double-kettlebell-push-press': [require('../../assets/exercises/double-kettlebell-push-press-start.webp'), require('../../assets/exercises/double-kettlebell-push-press-peak.webp')],
200|   'double-kettlebell-rear-delt-row': [require('../../assets/exercises/double-kettlebell-rear-delt-row-start.webp'), require('../../assets/exercises/double-kettlebell-rear-delt-row-peak.webp')],
201|   'double-kettlebell-row': [require('../../assets/exercises/double-kettlebell-row-start.webp'), require('../../assets/exercises/double-kettlebell-row-peak.webp')],
202|   'double-kettlebell-split-jerk': [require('../../assets/exercises/double-kettlebell-split-jerk-start.webp'), require('../../assets/exercises/double-kettlebell-split-jerk-peak.webp')],
203|   'double-kettlebell-swing-snatch': [require('../../assets/exercises/double-kettlebell-swing-snatch-start.webp'), require('../../assets/exercises/double-kettlebell-swing-snatch-peak.webp')],
204|   'downward-dog': [require('../../assets/exercises/downward-dog-main.webp')],
205|   'downward-dog-knee-tuck': [require('../../assets/exercises/downward-dog-knee-tuck-start.webp'), require('../../assets/exercises/downward-dog-knee-tuck-peak.webp')],
206|   'downward-dog-pedal': [require('../../assets/exercises/downward-dog-pedal-start.webp'), require('../../assets/exercises/downward-dog-pedal-peak.webp')],
207|   'downward-dog-to-knee-drive': [require('../../assets/exercises/downward-dog-to-knee-drive-start.webp'), require('../../assets/exercises/downward-dog-to-knee-drive-peak.webp')],
208|   'downward-dog-to-low-lunge': [require('../../assets/exercises/downward-dog-to-low-lunge-start.webp'), require('../../assets/exercises/downward-dog-to-low-lunge-peak.webp')],
209|   'downward-dog-to-plank': [require('../../assets/exercises/downward-dog-to-plank-start.webp'), require('../../assets/exercises/downward-dog-to-plank-peak.webp')],
210|   'downward-dog-to-upward-dog': [require('../../assets/exercises/downward-dog-to-upward-dog-start.webp'), require('../../assets/exercises/downward-dog-to-upward-dog-peak.webp')],
211|   'drag-curl': [require('../../assets/exercises/drag-curl-start.webp'), require('../../assets/exercises/drag-curl-peak.webp')],
212|   'dragon-flag': [require('../../assets/exercises/dragon-flag-start.webp'), require('../../assets/exercises/dragon-flag-peak.webp')],
213|   'dumbbell-bench-pull': [require('../../assets/exercises/dumbbell-bench-pull-start.webp'), require('../../assets/exercises/dumbbell-bench-pull-peak.webp')],
214|   'dumbbell-calf-raise': [require('../../assets/exercises/dumbbell-calf-raise-start.webp'), require('../../assets/exercises/dumbbell-calf-raise-peak.webp')],
215|   'dumbbell-deadlift': [require('../../assets/exercises/dumbbell-deadlift-start.webp'), require('../../assets/exercises/dumbbell-deadlift-peak.webp')],
216|   'dumbbell-face-pull': [require('../../assets/exercises/dumbbell-face-pull-start.webp'), require('../../assets/exercises/dumbbell-face-pull-peak.webp')],
217|   'dumbbell-farmers-walk': [require('../../assets/exercises/dumbbell-farmers-walk-main.webp')],
218|   'dumbbell-floor-press': [require('../../assets/exercises/dumbbell-floor-press-start.webp'), require('../../assets/exercises/dumbbell-floor-press-peak.webp')],
219|   'dumbbell-front-raise': [require('../../assets/exercises/dumbbell-front-raise-start.webp'), require('../../assets/exercises/dumbbell-front-raise-peak.webp')],
220|   'dumbbell-front-squat': [require('../../assets/exercises/dumbbell-front-squat-start.webp'), require('../../assets/exercises/dumbbell-front-squat-peak.webp')],
221|   'dumbbell-hip-thrust': [require('../../assets/exercises/dumbbell-hip-thrust-start.webp'), require('../../assets/exercises/dumbbell-hip-thrust-peak.webp')],
222|   'dumbbell-pistol-squat': [require('../../assets/exercises/dumbbell-pistol-squat-start.webp'), require('../../assets/exercises/dumbbell-pistol-squat-peak.webp')],
223|   'dumbbell-push-press': [require('../../assets/exercises/dumbbell-push-press-start.webp'), require('../../assets/exercises/dumbbell-push-press-peak.webp')],
224|   'dumbbell-reverse-fly': [require('../../assets/exercises/dumbbell-reverse-fly-start.webp'), require('../../assets/exercises/dumbbell-reverse-fly-peak.webp')],
225|   'dumbbell-romanian-deadlift': [require('../../assets/exercises/dumbbell-romanian-deadlift-start.webp'), require('../../assets/exercises/dumbbell-romanian-deadlift-peak.webp')],
226|   'dumbbell-shoulder-press': [require('../../assets/exercises/dumbbell-shoulder-press-start.webp'), require('../../assets/exercises/dumbbell-shoulder-press-peak.webp')],
227|   'dumbbell-side-bend': [require('../../assets/exercises/dumbbell-side-bend-start.webp'), require('../../assets/exercises/dumbbell-side-bend-peak.webp')],
228|   'dumbbell-snatch': [require('../../assets/exercises/dumbbell-snatch-start.webp'), require('../../assets/exercises/dumbbell-snatch-peak.webp')],
229|   'dumbbell-split-squat': [require('../../assets/exercises/dumbbell-split-squat-start.webp'), require('../../assets/exercises/dumbbell-split-squat-peak.webp')],
230|   'dumbbell-tricep-extension': [require('../../assets/exercises/dumbbell-tricep-extension-start.webp'), require('../../assets/exercises/dumbbell-tricep-extension-peak.webp')],
231|   'dumbbell-upright-row': [require('../../assets/exercises/dumbbell-upright-row-start.webp'), require('../../assets/exercises/dumbbell-upright-row-peak.webp')],
232|   'dumbbell-windmill': [require('../../assets/exercises/dumbbell-windmill-start.webp'), require('../../assets/exercises/dumbbell-windmill-peak.webp')],
233|   'dumbbell-wrist-curl': [require('../../assets/exercises/dumbbell-wrist-curl-start.webp'), require('../../assets/exercises/dumbbell-wrist-curl-peak.webp')],
234|   'eagle-pose': [require('../../assets/exercises/eagle-pose-main.webp')],
235|   'easy-pose': [require('../../assets/exercises/easy-pose-main.webp')],
236|   'elliptical-trainer': [require('../../assets/exercises/elliptical-trainer-main.webp')],
237|   'extended-side-angle': [require('../../assets/exercises/extended-side-angle-main.webp')],
238|   'ez-bar-bench-press': [require('../../assets/exercises/ez-bar-bench-press-start.webp'), require('../../assets/exercises/ez-bar-bench-press-peak.webp')],
239|   'ez-bar-curl': [require('../../assets/exercises/ez-bar-curl-start.webp'), require('../../assets/exercises/ez-bar-curl-peak.webp')],
240|   'ez-bar-front-raise': [require('../../assets/exercises/ez-bar-front-raise-start.webp'), require('../../assets/exercises/ez-bar-front-raise-peak.webp')],
241|   'ez-bar-lying-tricep-extension': [require('../../assets/exercises/ez-bar-lying-tricep-extension-start.webp'), require('../../assets/exercises/ez-bar-lying-tricep-extension-peak.webp')],
242|   'ez-bar-overhead-extension': [require('../../assets/exercises/ez-bar-overhead-extension-start.webp'), require('../../assets/exercises/ez-bar-overhead-extension-peak.webp')],
243|   'ez-bar-pullover': [require('../../assets/exercises/ez-bar-pullover-start.webp'), require('../../assets/exercises/ez-bar-pullover-peak.webp')],
244|   'ez-bar-reverse-curl': [require('../../assets/exercises/ez-bar-reverse-curl-start.webp'), require('../../assets/exercises/ez-bar-reverse-curl-peak.webp')],
245|   'ez-bar-reverse-grip-row': [require('../../assets/exercises/ez-bar-reverse-grip-row-start.webp'), require('../../assets/exercises/ez-bar-reverse-grip-row-peak.webp')],
246|   'ez-bar-romanian-deadlift': [require('../../assets/exercises/ez-bar-romanian-deadlift-start.webp'), require('../../assets/exercises/ez-bar-romanian-deadlift-peak.webp')],
247|   'ez-bar-shrug': [require('../../assets/exercises/ez-bar-shrug-start.webp'), require('../../assets/exercises/ez-bar-shrug-peak.webp')],
248|   'ez-bar-spider-curl': [require('../../assets/exercises/ez-bar-spider-curl-start.webp'), require('../../assets/exercises/ez-bar-spider-curl-peak.webp')],
249|   'ez-bar-upright-row': [require('../../assets/exercises/ez-bar-upright-row-start.webp'), require('../../assets/exercises/ez-bar-upright-row-peak.webp')],
250|   'ez-bar-wrist-curl': [require('../../assets/exercises/ez-bar-wrist-curl-start.webp'), require('../../assets/exercises/ez-bar-wrist-curl-peak.webp')],
251|   'face-pull': [require('../../assets/exercises/face-pull-start.webp'), require('../../assets/exercises/face-pull-peak.webp')],
252|   'fish-pose': [require('../../assets/exercises/fish-pose-main.webp')],
253|   'floor-ez-bar-press': [require('../../assets/exercises/floor-ez-bar-press-start.webp'), require('../../assets/exercises/floor-ez-bar-press-peak.webp')],
254|   'floor-kettlebell-pullover': [require('../../assets/exercises/floor-kettlebell-pullover-start.webp'), require('../../assets/exercises/floor-kettlebell-pullover-peak.webp')],
255|   'floor-press': [require('../../assets/exercises/floor-press-start.webp'), require('../../assets/exercises/floor-press-peak.webp')],
256|   'flutter-kicks': [require('../../assets/exercises/flutter-kicks-start.webp'), require('../../assets/exercises/flutter-kicks-peak.webp')],
257|   'front-lever': [require('../../assets/exercises/front-lever-main.webp')],
258|   'front-squat': [require('../../assets/exercises/front-squat-start.webp'), require('../../assets/exercises/front-squat-peak.webp')],
259|   'garland-pose': [require('../../assets/exercises/garland-pose-main.webp')],
260|   'glute-bridge': [require('../../assets/exercises/glute-bridge-start.webp'), require('../../assets/exercises/glute-bridge-peak.webp')],
261|   'glute-bridge-hold': [require('../../assets/exercises/glute-bridge-hold-main.webp')],
262|   'glute-kickback': [require('../../assets/exercises/glute-kickback-start.webp'), require('../../assets/exercises/glute-kickback-peak.webp')],
263|   'glute-kickback-hold': [require('../../assets/exercises/glute-kickback-hold-main.webp')],
264|   'goblet-squat': [require('../../assets/exercises/goblet-squat-start.webp'), require('../../assets/exercises/goblet-squat-peak.webp')],
265|   'good-morning': [require('../../assets/exercises/good-morning-start.webp'), require('../../assets/exercises/good-morning-peak.webp')],
266|   'hack-squat': [require('../../assets/exercises/hack-squat-start.webp'), require('../../assets/exercises/hack-squat-peak.webp')],
267|   'hack-squat-calf-raise': [require('../../assets/exercises/hack-squat-calf-raise-start.webp'), require('../../assets/exercises/hack-squat-calf-raise-peak.webp')],
268|   'half-kneeling-hip-flexor-rock': [require('../../assets/exercises/half-kneeling-hip-flexor-rock-start.webp'), require('../../assets/exercises/half-kneeling-hip-flexor-rock-peak.webp')],
269|   'half-moon-pose': [require('../../assets/exercises/half-moon-pose-main.webp')],
270|   'hammer-curl': [require('../../assets/exercises/hammer-curl-start.webp'), require('../../assets/exercises/hammer-curl-peak.webp')],
271|   'handstand-push-ups': [require('../../assets/exercises/handstand-push-ups-start.webp'), require('../../assets/exercises/handstand-push-ups-peak.webp')],
272|   'hang-clean': [require('../../assets/exercises/hang-clean-start.webp'), require('../../assets/exercises/hang-clean-peak.webp')],
273|   'hang-power-clean': [require('../../assets/exercises/hang-power-clean-start.webp'), require('../../assets/exercises/hang-power-clean-peak.webp')],
274|   'hanging-knee-raise': [require('../../assets/exercises/hanging-knee-raise-start.webp'), require('../../assets/exercises/hanging-knee-raise-peak.webp')],
275|   'hanging-leg-raise': [require('../../assets/exercises/hanging-leg-raise-start.webp'), require('../../assets/exercises/hanging-leg-raise-peak.webp')],
276|   'hanging-pike': [require('../../assets/exercises/hanging-pike-start.webp'), require('../../assets/exercises/hanging-pike-peak.webp')],
277|   'happy-baby': [require('../../assets/exercises/happy-baby-main.webp')],
278|   'head-to-knee-pose': [require('../../assets/exercises/head-to-knee-pose-main.webp')],
279|   'heel-elevated-squat': [require('../../assets/exercises/heel-elevated-squat-start.webp'), require('../../assets/exercises/heel-elevated-squat-peak.webp')],
280|   'heel-flicks': [require('../../assets/exercises/heel-flicks-main.webp')],
281|   'heel-to-toe-walk': [require('../../assets/exercises/heel-to-toe-walk-main.webp')],
282|   'hero-pose': [require('../../assets/exercises/hero-pose-main.webp')],
283|   'hex-bar-deadlift': [require('../../assets/exercises/hex-bar-deadlift-start.webp'), require('../../assets/exercises/hex-bar-deadlift-peak.webp')],
284|   'high-foot-leg-press': [require('../../assets/exercises/high-foot-leg-press-start.webp'), require('../../assets/exercises/high-foot-leg-press-peak.webp')],
285|   'high-knees': [require('../../assets/exercises/high-knees-main.webp')],
286|   'high-plank': [require('../../assets/exercises/high-plank-main.webp')],
287|   'hip-abduction': [require('../../assets/exercises/hip-abduction-start.webp'), require('../../assets/exercises/hip-abduction-peak.webp')],
288|   'hip-adduction': [require('../../assets/exercises/hip-adduction-start.webp'), require('../../assets/exercises/hip-adduction-peak.webp')],
289|   'hip-thrust': [require('../../assets/exercises/hip-thrust-start.webp'), require('../../assets/exercises/hip-thrust-peak.webp')],
290|   'hollow-body-hold': [require('../../assets/exercises/hollow-body-hold-main.webp')],
291|   'horizontal-leg-press': [require('../../assets/exercises/horizontal-leg-press-start.webp'), require('../../assets/exercises/horizontal-leg-press-peak.webp')],
292|   'human-flag': [require('../../assets/exercises/human-flag-main.webp')],
293|   'incline-bench-ez-bar-press': [require('../../assets/exercises/incline-bench-ez-bar-press-start.webp'), require('../../assets/exercises/incline-bench-ez-bar-press-peak.webp')],
294|   'incline-bench-press': [require('../../assets/exercises/incline-bench-press-start.webp'), require('../../assets/exercises/incline-bench-press-peak.webp')],
295|   'incline-db-curl': [require('../../assets/exercises/incline-db-curl-start.webp'), require('../../assets/exercises/incline-db-curl-peak.webp')],
296|   'incline-db-press': [require('../../assets/exercises/incline-db-press-start.webp'), require('../../assets/exercises/incline-db-press-peak.webp')],
297|   'incline-dumbbell-fly': [require('../../assets/exercises/incline-dumbbell-fly-start.webp'), require('../../assets/exercises/incline-dumbbell-fly-peak.webp')],
298|   'incline-hammer-curl': [require('../../assets/exercises/incline-hammer-curl-start.webp'), require('../../assets/exercises/incline-hammer-curl-peak.webp')],
299|   'incline-push-ups': [require('../../assets/exercises/incline-push-ups-start.webp'), require('../../assets/exercises/incline-push-ups-peak.webp')],
300|   'incline-treadmill-walk': [require('../../assets/exercises/incline-treadmill-walk-main.webp')],
301|   'inverted-row': [require('../../assets/exercises/inverted-row-start.webp'), require('../../assets/exercises/inverted-row-peak.webp')],
302|   'isometric-neck-side': [require('../../assets/exercises/isometric-neck-side-main.webp')],
303|   'jackknife-sit-up': [require('../../assets/exercises/jackknife-sit-up-start.webp'), require('../../assets/exercises/jackknife-sit-up-peak.webp')],
304|   'jefferson-curl': [require('../../assets/exercises/jefferson-curl-start.webp'), require('../../assets/exercises/jefferson-curl-peak.webp')],
305|   'jump-rope': [require('../../assets/exercises/jump-rope-main.webp')],
306|   'jump-squat': [require('../../assets/exercises/jump-squat-start.webp'), require('../../assets/exercises/jump-squat-peak.webp')],
307|   'jumping-jacks': [require('../../assets/exercises/jumping-jacks-start.webp'), require('../../assets/exercises/jumping-jacks-peak.webp')],
308|   'kettlebell-bulgarian-split-squat': [require('../../assets/exercises/kettlebell-bulgarian-split-squat-start.webp'), require('../../assets/exercises/kettlebell-bulgarian-split-squat-peak.webp')],
309|   'kettlebell-close-grip-floor-press': [require('../../assets/exercises/kettlebell-close-grip-floor-press-start.webp'), require('../../assets/exercises/kettlebell-close-grip-floor-press-peak.webp')],
310|   'kettlebell-concentration-curl': [require('../../assets/exercises/kettlebell-concentration-curl-start.webp'), require('../../assets/exercises/kettlebell-concentration-curl-peak.webp')],
311|   'kettlebell-deadlift': [require('../../assets/exercises/kettlebell-deadlift-start.webp'), require('../../assets/exercises/kettlebell-deadlift-peak.webp')],
312|   'kettlebell-farmers-walk': [require('../../assets/exercises/kettlebell-farmers-walk-main.webp')],
313|   'kettlebell-floor-press': [require('../../assets/exercises/kettlebell-floor-press-start.webp'), require('../../assets/exercises/kettlebell-floor-press-peak.webp')],
314|   'kettlebell-goblet-lunge': [require('../../assets/exercises/kettlebell-goblet-lunge-start.webp'), require('../../assets/exercises/kettlebell-goblet-lunge-peak.webp')],
315|   'kettlebell-halo': [require('../../assets/exercises/kettlebell-halo-start.webp'), require('../../assets/exercises/kettlebell-halo-peak.webp')],
316|   'kettlebell-hammer-curl': [require('../../assets/exercises/kettlebell-hammer-curl-start.webp'), require('../../assets/exercises/kettlebell-hammer-curl-peak.webp')],
317|   'kettlebell-hip-thrust': [require('../../assets/exercises/kettlebell-hip-thrust-start.webp'), require('../../assets/exercises/kettlebell-hip-thrust-peak.webp')],
318|   'kettlebell-kickstand-deadlift': [require('../../assets/exercises/kettlebell-kickstand-deadlift-start.webp'), require('../../assets/exercises/kettlebell-kickstand-deadlift-peak.webp')],
319|   'kettlebell-lunge-press': [require('../../assets/exercises/kettlebell-lunge-press-start.webp'), require('../../assets/exercises/kettlebell-lunge-press-peak.webp')],
320|   'kettlebell-offset-reverse-lunge-and-press': [require('../../assets/exercises/kettlebell-offset-reverse-lunge-and-press-start.webp'), require('../../assets/exercises/kettlebell-offset-reverse-lunge-and-press-peak.webp')],
321|   'kettlebell-overhead-carry': [require('../../assets/exercises/kettlebell-overhead-carry-main.webp')],
322|   'kettlebell-overhead-tricep-extension': [require('../../assets/exercises/kettlebell-overhead-tricep-extension-start.webp'), require('../../assets/exercises/kettlebell-overhead-tricep-extension-peak.webp')],
323|   'kettlebell-pistol-squat': [require('../../assets/exercises/kettlebell-pistol-squat-start.webp'), require('../../assets/exercises/kettlebell-pistol-squat-peak.webp')],
324|   'kettlebell-pullover': [require('../../assets/exercises/kettlebell-pullover-start.webp'), require('../../assets/exercises/kettlebell-pullover-peak.webp')],
325|   'kettlebell-reverse-lunge': [require('../../assets/exercises/kettlebell-reverse-lunge-start.webp'), require('../../assets/exercises/kettlebell-reverse-lunge-peak.webp')],
326|   'kettlebell-reverse-wrist-curl': [require('../../assets/exercises/kettlebell-reverse-wrist-curl-start.webp'), require('../../assets/exercises/kettlebell-reverse-wrist-curl-peak.webp')],
327|   'kettlebell-rotational-lunge': [require('../../assets/exercises/kettlebell-rotational-lunge-start.webp'), require('../../assets/exercises/kettlebell-rotational-lunge-peak.webp')],
328|   'kettlebell-russian-twist': [require('../../assets/exercises/kettlebell-russian-twist-start.webp'), require('../../assets/exercises/kettlebell-russian-twist-peak.webp')],
329|   'kettlebell-shrug': [require('../../assets/exercises/kettlebell-shrug-start.webp'), require('../../assets/exercises/kettlebell-shrug-peak.webp')],
330|   'kettlebell-single-leg-deadlift': [require('../../assets/exercises/kettlebell-single-leg-deadlift-start.webp'), require('../../assets/exercises/kettlebell-single-leg-deadlift-peak.webp')],
331|   'kettlebell-skull-crusher': [require('../../assets/exercises/kettlebell-skull-crusher-start.webp'), require('../../assets/exercises/kettlebell-skull-crusher-peak.webp')],
332|   'kettlebell-squat': [require('../../assets/exercises/kettlebell-squat-start.webp'), require('../../assets/exercises/kettlebell-squat-peak.webp')],
333|   'kettlebell-sumo-deadlift': [require('../../assets/exercises/kettlebell-sumo-deadlift-start.webp'), require('../../assets/exercises/kettlebell-sumo-deadlift-peak.webp')],
334|   'kettlebell-sumo-high-pull': [require('../../assets/exercises/kettlebell-sumo-high-pull-start.webp'), require('../../assets/exercises/kettlebell-sumo-high-pull-peak.webp')],
335|   'kettlebell-svend-press': [require('../../assets/exercises/kettlebell-svend-press-start.webp'), require('../../assets/exercises/kettlebell-svend-press-peak.webp')],
336|   'kettlebell-swing': [require('../../assets/exercises/kettlebell-swing-start.webp'), require('../../assets/exercises/kettlebell-swing-peak.webp')],
337|   'kettlebell-swing-clean': [require('../../assets/exercises/kettlebell-swing-clean-start.webp'), require('../../assets/exercises/kettlebell-swing-clean-peak.webp')],
338|   'kettlebell-turkish-get-ups': [require('../../assets/exercises/kettlebell-turkish-get-ups-start.webp'), require('../../assets/exercises/kettlebell-turkish-get-ups-peak.webp')],
339|   'kettlebell-windmills': [require('../../assets/exercises/kettlebell-windmills-start.webp'), require('../../assets/exercises/kettlebell-windmills-peak.webp')],
340|   'kettlebell-wrist-curl': [require('../../assets/exercises/kettlebell-wrist-curl-start.webp'), require('../../assets/exercises/kettlebell-wrist-curl-peak.webp')],
341|   'knee-push-ups': [require('../../assets/exercises/knee-push-ups-start.webp'), require('../../assets/exercises/knee-push-ups-peak.webp')],
342|   'knee-to-chest-stretch': [require('../../assets/exercises/knee-to-chest-stretch-main.webp')],
343|   'kneeling-cable-row': [require('../../assets/exercises/kneeling-cable-row-start.webp'), require('../../assets/exercises/kneeling-cable-row-peak.webp')],
344|   'kneeling-hip-flexor-stretch': [require('../../assets/exercises/kneeling-hip-flexor-stretch-main.webp')],
345|   'kneeling-wrist-stretch': [require('../../assets/exercises/kneeling-wrist-stretch-main.webp')],
346|   'l-sit': [require('../../assets/exercises/l-sit-main.webp')],
347|   'landmine-press': [require('../../assets/exercises/landmine-press-start.webp'), require('../../assets/exercises/landmine-press-peak.webp')],
348|   'lat-pulldown': [require('../../assets/exercises/lat-pulldown-start.webp'), require('../../assets/exercises/lat-pulldown-peak.webp')],
349|   'lateral-leg-swing': [require('../../assets/exercises/lateral-leg-swing-start.webp'), require('../../assets/exercises/lateral-leg-swing-peak.webp')],
350|   'lateral-raise': [require('../../assets/exercises/lateral-raise-start.webp'), require('../../assets/exercises/lateral-raise-peak.webp')],
351|   'leg-curl': [require('../../assets/exercises/leg-curl-start.webp'), require('../../assets/exercises/leg-curl-peak.webp')],
352|   'leg-extension': [require('../../assets/exercises/leg-extension-start.webp'), require('../../assets/exercises/leg-extension-peak.webp')],
353|   'leg-press': [require('../../assets/exercises/leg-press-start.webp'), require('../../assets/exercises/leg-press-peak.webp')],
354|   'leg-swing-front-to-back': [require('../../assets/exercises/leg-swing-front-to-back-start.webp'), require('../../assets/exercises/leg-swing-front-to-back-peak.webp')],
355|   'legs-up-the-wall': [require('../../assets/exercises/legs-up-the-wall-main.webp')],
356|   'lizard-stretch': [require('../../assets/exercises/lizard-stretch-main.webp')],
357|   'locust-pose': [require('../../assets/exercises/locust-pose-main.webp')],
358|   'low-lunge': [require('../../assets/exercises/low-lunge-main.webp')],
359|   'low-lunge-to-half-split': [require('../../assets/exercises/low-lunge-to-half-split-start.webp'), require('../../assets/exercises/low-lunge-to-half-split-peak.webp')],
360|   'lunge': [require('../../assets/exercises/lunge-start.webp'), require('../../assets/exercises/lunge-peak.webp')],
361|   'lying-leg-raise': [require('../../assets/exercises/lying-leg-raise-start.webp'), require('../../assets/exercises/lying-leg-raise-peak.webp')],
362|   'lying-tricep-extension': [require('../../assets/exercises/lying-tricep-extension-start.webp'), require('../../assets/exercises/lying-tricep-extension-peak.webp')],
363|   'machine-back-extension': [require('../../assets/exercises/machine-back-extension-start.webp'), require('../../assets/exercises/machine-back-extension-peak.webp')],
364|   'machine-bicep-curl': [require('../../assets/exercises/machine-bicep-curl-start.webp'), require('../../assets/exercises/machine-bicep-curl-peak.webp')],
365|   'machine-calf-raise': [require('../../assets/exercises/machine-calf-raise-start.webp'), require('../../assets/exercises/machine-calf-raise-peak.webp')],
366|   'machine-chest-fly': [require('../../assets/exercises/machine-chest-fly-start.webp'), require('../../assets/exercises/machine-chest-fly-peak.webp')],
367|   'machine-preacher-curl': [require('../../assets/exercises/machine-preacher-curl-start.webp'), require('../../assets/exercises/machine-preacher-curl-peak.webp')],
368|   'machine-seated-crunch': [require('../../assets/exercises/machine-seated-crunch-start.webp'), require('../../assets/exercises/machine-seated-crunch-peak.webp')],
369|   'machine-shoulder-press': [require('../../assets/exercises/machine-shoulder-press-start.webp'), require('../../assets/exercises/machine-shoulder-press-peak.webp')],
370|   'machine-triceps-extension': [require('../../assets/exercises/machine-triceps-extension-start.webp'), require('../../assets/exercises/machine-triceps-extension-peak.webp')],
371|   'medicine-ball-slam': [require('../../assets/exercises/medicine-ball-slam-start.webp'), require('../../assets/exercises/medicine-ball-slam-peak.webp')],
372|   'mountain-climbers': [require('../../assets/exercises/mountain-climbers-start.webp'), require('../../assets/exercises/mountain-climbers-peak.webp')],
373|   'mountain-pose': [require('../../assets/exercises/mountain-pose-main.webp')],
374|   'muscle-snatch': [require('../../assets/exercises/muscle-snatch-start.webp'), require('../../assets/exercises/muscle-snatch-peak.webp')],
375|   'muscle-ups': [require('../../assets/exercises/muscle-ups-start.webp'), require('../../assets/exercises/muscle-ups-peak.webp')],
376|   'neck-side-stretch': [require('../../assets/exercises/neck-side-stretch-main.webp')],
377|   'negative-pull-ups': [require('../../assets/exercises/negative-pull-ups-start.webp'), require('../../assets/exercises/negative-pull-ups-peak.webp')],
378|   'neutral-grip-pull-ups': [require('../../assets/exercises/neutral-grip-pull-ups-start.webp'), require('../../assets/exercises/neutral-grip-pull-ups-peak.webp')],
379|   'nordic-hamstring-curl': [require('../../assets/exercises/nordic-hamstring-curl-start.webp'), require('../../assets/exercises/nordic-hamstring-curl-peak.webp')],
380|   'ohp': [require('../../assets/exercises/ohp-start.webp'), require('../../assets/exercises/ohp-peak.webp')],
381|   'one-arm-dumbbell-push-press': [require('../../assets/exercises/one-arm-dumbbell-push-press-start.webp'), require('../../assets/exercises/one-arm-dumbbell-push-press-peak.webp')],
382|   'one-arm-dumbbell-swing': [require('../../assets/exercises/one-arm-dumbbell-swing-start.webp'), require('../../assets/exercises/one-arm-dumbbell-swing-peak.webp')],
383|   'one-arm-kettlebell-bicep-curl': [require('../../assets/exercises/one-arm-kettlebell-bicep-curl-start.webp'), require('../../assets/exercises/one-arm-kettlebell-bicep-curl-peak.webp')],
384|   'one-arm-kettlebell-bottoms-up-press': [require('../../assets/exercises/one-arm-kettlebell-bottoms-up-press-start.webp'), require('../../assets/exercises/one-arm-kettlebell-bottoms-up-press-peak.webp')],
385|   'one-arm-kettlebell-floor-glute-bridge-press': [require('../../assets/exercises/one-arm-kettlebell-floor-glute-bridge-press-start.webp'), require('../../assets/exercises/one-arm-kettlebell-floor-glute-bridge-press-peak.webp')],
386|   'one-arm-kettlebell-floor-press': [require('../../assets/exercises/one-arm-kettlebell-floor-press-start.webp'), require('../../assets/exercises/one-arm-kettlebell-floor-press-peak.webp')],
387|   'one-arm-kettlebell-front-squat': [require('../../assets/exercises/one-arm-kettlebell-front-squat-start.webp'), require('../../assets/exercises/one-arm-kettlebell-front-squat-peak.webp')],
388|   'one-arm-kettlebell-push-press': [require('../../assets/exercises/one-arm-kettlebell-push-press-start.webp'), require('../../assets/exercises/one-arm-kettlebell-push-press-peak.webp')],
389|   'one-arm-kettlebell-row': [require('../../assets/exercises/one-arm-kettlebell-row-start.webp'), require('../../assets/exercises/one-arm-kettlebell-row-peak.webp')],
390|   'one-arm-kettlebell-shoulder-press': [require('../../assets/exercises/one-arm-kettlebell-shoulder-press-start.webp'), require('../../assets/exercises/one-arm-kettlebell-shoulder-press-peak.webp')],
391|   'one-arm-kettlebell-swing': [require('../../assets/exercises/one-arm-kettlebell-swing-start.webp'), require('../../assets/exercises/one-arm-kettlebell-swing-peak.webp')],
392|   'one-arm-kettlebell-tricep-kickback': [require('../../assets/exercises/one-arm-kettlebell-tricep-kickback-start.webp'), require('../../assets/exercises/one-arm-kettlebell-tricep-kickback-peak.webp')],
393|   'one-arm-landmine-press': [require('../../assets/exercises/one-arm-landmine-press-start.webp'), require('../../assets/exercises/one-arm-landmine-press-peak.webp')],
394|   'one-arm-lat-pulldown': [require('../../assets/exercises/one-arm-lat-pulldown-start.webp'), require('../../assets/exercises/one-arm-lat-pulldown-peak.webp')],
395|   'one-arm-seated-cable-row': [require('../../assets/exercises/one-arm-seated-cable-row-start.webp'), require('../../assets/exercises/one-arm-seated-cable-row-peak.webp')],
396|   'one-arm-single-leg-dumbbell-romanian-deadlift': [require('../../assets/exercises/one-arm-single-leg-dumbbell-romanian-deadlift-start.webp'), require('../../assets/exercises/one-arm-single-leg-dumbbell-romanian-deadlift-peak.webp')],
397|   'one-arm-single-leg-kettlebell-romanian-deadlift': [require('../../assets/exercises/one-arm-single-leg-kettlebell-romanian-deadlift-start.webp'), require('../../assets/exercises/one-arm-single-leg-kettlebell-romanian-deadlift-peak.webp')],
398|   'overhead-squat': [require('../../assets/exercises/overhead-squat-start.webp'), require('../../assets/exercises/overhead-squat-peak.webp')],
399|   'overhead-tricep-extension': [require('../../assets/exercises/overhead-tricep-extension-start.webp'), require('../../assets/exercises/overhead-tricep-extension-peak.webp')],
400|   'overhead-triceps-stretch': [require('../../assets/exercises/overhead-triceps-stretch-main.webp')],
401|   'pause-deadlift': [require('../../assets/exercises/pause-deadlift-start.webp'), require('../../assets/exercises/pause-deadlift-peak.webp')],
402|   'pause-pull-up': [require('../../assets/exercises/pause-pull-up-start.webp'), require('../../assets/exercises/pause-pull-up-peak.webp')],
403|   'pause-squat': [require('../../assets/exercises/pause-squat-start.webp'), require('../../assets/exercises/pause-squat-peak.webp')],
404|   'paused-bench-press': [require('../../assets/exercises/paused-bench-press-start.webp'), require('../../assets/exercises/paused-bench-press-peak.webp')],
405|   'paused-incline-bench-press': [require('../../assets/exercises/paused-incline-bench-press-start.webp'), require('../../assets/exercises/paused-incline-bench-press-peak.webp')],
406|   'paused-ohp': [require('../../assets/exercises/paused-ohp-start.webp'), require('../../assets/exercises/paused-ohp-peak.webp')],
407|   'pec-deck': [require('../../assets/exercises/pec-deck-start.webp'), require('../../assets/exercises/pec-deck-peak.webp')],
408|   'pendlay-row': [require('../../assets/exercises/pendlay-row-start.webp'), require('../../assets/exercises/pendlay-row-peak.webp')],
409|   'pigeon-stretch': [require('../../assets/exercises/pigeon-stretch-main.webp')],
410|   'pike-push-ups': [require('../../assets/exercises/pike-push-ups-start.webp'), require('../../assets/exercises/pike-push-ups-peak.webp')],
411|   'pilates-kneeling-side-kick': [require('../../assets/exercises/pilates-kneeling-side-kick-start.webp'), require('../../assets/exercises/pilates-kneeling-side-kick-peak.webp')],
412|   'pilates-leg-pull-back': [require('../../assets/exercises/pilates-leg-pull-back-start.webp'), require('../../assets/exercises/pilates-leg-pull-back-peak.webp')],
413|   'pilates-leg-pull-front': [require('../../assets/exercises/pilates-leg-pull-front-start.webp'), require('../../assets/exercises/pilates-leg-pull-front-peak.webp')],
414|   'pilates-roll-down': [require('../../assets/exercises/pilates-roll-down-start.webp'), require('../../assets/exercises/pilates-roll-down-peak.webp')],
415|   'pilates-roll-over': [require('../../assets/exercises/pilates-roll-over-start.webp'), require('../../assets/exercises/pilates-roll-over-peak.webp')],
416|   'pilates-saw': [require('../../assets/exercises/pilates-saw-start.webp'), require('../../assets/exercises/pilates-saw-peak.webp')],
417|   'pilates-side-bend': [require('../../assets/exercises/pilates-side-bend-start.webp'), require('../../assets/exercises/pilates-side-bend-peak.webp')],
418|   'pilates-spine-stretch-forward': [require('../../assets/exercises/pilates-spine-stretch-forward-start.webp'), require('../../assets/exercises/pilates-spine-stretch-forward-peak.webp')],
419|   'pilates-spine-twist': [require('../../assets/exercises/pilates-spine-twist-start.webp'), require('../../assets/exercises/pilates-spine-twist-peak.webp')],
420|   'pistol-squat': [require('../../assets/exercises/pistol-squat-start.webp'), require('../../assets/exercises/pistol-squat-peak.webp')],
421|   'planche': [require('../../assets/exercises/planche-main.webp')],
422|   'plank': [require('../../assets/exercises/plank-main.webp')],
423|   'plank-knee-tuck': [require('../../assets/exercises/plank-knee-tuck-start.webp'), require('../../assets/exercises/plank-knee-tuck-peak.webp')],
424|   'plate-loaded-donkey-calf-raise': [require('../../assets/exercises/plate-loaded-donkey-calf-raise-start.webp'), require('../../assets/exercises/plate-loaded-donkey-calf-raise-peak.webp')],
425|   'plate-loaded-glute-drive': [require('../../assets/exercises/plate-loaded-glute-drive-start.webp'), require('../../assets/exercises/plate-loaded-glute-drive-peak.webp')],
426|   'plate-loaded-lateral-raise': [require('../../assets/exercises/plate-loaded-lateral-raise-start.webp'), require('../../assets/exercises/plate-loaded-lateral-raise-peak.webp')],
427|   'plate-loaded-shrug': [require('../../assets/exercises/plate-loaded-shrug-start.webp'), require('../../assets/exercises/plate-loaded-shrug-peak.webp')],
428|   'plate-pinch': [require('../../assets/exercises/plate-pinch-start.webp'), require('../../assets/exercises/plate-pinch-peak.webp')],
429|   'plate-pullover': [require('../../assets/exercises/plate-pullover-start.webp'), require('../../assets/exercises/plate-pullover-peak.webp')],
430|   'plow-pose': [require('../../assets/exercises/plow-pose-main.webp')],
431|   'plyo-lunge': [require('../../assets/exercises/plyo-lunge-start.webp'), require('../../assets/exercises/plyo-lunge-peak.webp')],
432|   'plyo-push-up': [require('../../assets/exercises/plyo-push-up-start.webp'), require('../../assets/exercises/plyo-push-up-peak.webp')],
433|   'preacher-curl': [require('../../assets/exercises/preacher-curl-start.webp'), require('../../assets/exercises/preacher-curl-peak.webp')],
434|   'preacher-hammer-curl': [require('../../assets/exercises/preacher-hammer-curl-start.webp'), require('../../assets/exercises/preacher-hammer-curl-peak.webp')],
435|   'pseudo-planche-push-ups': [require('../../assets/exercises/pseudo-planche-push-ups-start.webp'), require('../../assets/exercises/pseudo-planche-push-ups-peak.webp')],
436|   'pull-up': [require('../../assets/exercises/pull-up-start.webp'), require('../../assets/exercises/pull-up-peak.webp')],
437|   'puppy-pose': [require('../../assets/exercises/puppy-pose-main.webp')],
438|   'push-jerk': [require('../../assets/exercises/push-jerk-start.webp'), require('../../assets/exercises/push-jerk-peak.webp')],
439|   'push-press': [require('../../assets/exercises/push-press-start.webp'), require('../../assets/exercises/push-press-peak.webp')],
440|   'push-up': [require('../../assets/exercises/push-up-start.webp'), require('../../assets/exercises/push-up-peak.webp')],
441|   'pyramid-pose': [require('../../assets/exercises/pyramid-pose-main.webp')],
442|   'rack-pull': [require('../../assets/exercises/rack-pull-start.webp'), require('../../assets/exercises/rack-pull-peak.webp')],
443|   'rear-delt-fly': [require('../../assets/exercises/rear-delt-fly-start.webp'), require('../../assets/exercises/rear-delt-fly-peak.webp')],
444|   'reverse-crunches': [require('../../assets/exercises/reverse-crunches-start.webp'), require('../../assets/exercises/reverse-crunches-peak.webp')],
445|   'reverse-curl': [require('../../assets/exercises/reverse-curl-start.webp'), require('../../assets/exercises/reverse-curl-peak.webp')],
446|   'reverse-grip-bent-over-row': [require('../../assets/exercises/reverse-grip-bent-over-row-start.webp'), require('../../assets/exercises/reverse-grip-bent-over-row-peak.webp')],
447|   'reverse-grip-lat-pulldown': [require('../../assets/exercises/reverse-grip-lat-pulldown-start.webp'), require('../../assets/exercises/reverse-grip-lat-pulldown-peak.webp')],
448|   'reverse-lunge': [require('../../assets/exercises/reverse-lunge-start.webp'), require('../../assets/exercises/reverse-lunge-peak.webp')],
449|   'reverse-nordic-curl': [require('../../assets/exercises/reverse-nordic-curl-start.webp'), require('../../assets/exercises/reverse-nordic-curl-peak.webp')],
450|   'reverse-plank': [require('../../assets/exercises/reverse-plank-main.webp')],
451|   'reverse-plank-dips': [require('../../assets/exercises/reverse-plank-dips-start.webp'), require('../../assets/exercises/reverse-plank-dips-peak.webp')],
452|   'reverse-tabletop-hip-pulses': [require('../../assets/exercises/reverse-tabletop-hip-pulses-start.webp'), require('../../assets/exercises/reverse-tabletop-hip-pulses-peak.webp')],
453|   'reverse-tabletop-hold': [require('../../assets/exercises/reverse-tabletop-hold-main.webp')],
454|   'revolved-chair-pose': [require('../../assets/exercises/revolved-chair-pose-main.webp')],
455|   'revolved-crescent-lunge': [require('../../assets/exercises/revolved-crescent-lunge-main.webp')],
456|   'ring-dead-hang': [require('../../assets/exercises/ring-dead-hang-main.webp')],
457|   'ring-dips': [require('../../assets/exercises/ring-dips-start.webp'), require('../../assets/exercises/ring-dips-peak.webp')],
458|   'ring-face-pull': [require('../../assets/exercises/ring-face-pull-start.webp'), require('../../assets/exercises/ring-face-pull-peak.webp')],
459|   'ring-muscle-up': [require('../../assets/exercises/ring-muscle-up-start.webp'), require('../../assets/exercises/ring-muscle-up-peak.webp')],
460|   'ring-push-up': [require('../../assets/exercises/ring-push-up-start.webp'), require('../../assets/exercises/ring-push-up-peak.webp')],
461|   'ring-row': [require('../../assets/exercises/ring-row-start.webp'), require('../../assets/exercises/ring-row-peak.webp')],
462|   'rings-inverted-row': [require('../../assets/exercises/rings-inverted-row-start.webp'), require('../../assets/exercises/rings-inverted-row-peak.webp')],
463|   'romanian-deadlift': [require('../../assets/exercises/romanian-deadlift-start.webp'), require('../../assets/exercises/romanian-deadlift-peak.webp')],
464|   'rope-climb': [require('../../assets/exercises/rope-climb-main.webp')],
465|   'rowing-machine': [require('../../assets/exercises/rowing-machine-start.webp'), require('../../assets/exercises/rowing-machine-peak.webp')],
466|   'running': [require('../../assets/exercises/running-main.webp')],
467|   'russian-twist': [require('../../assets/exercises/russian-twist-start.webp'), require('../../assets/exercises/russian-twist-peak.webp')],
468|   'savasana': [require('../../assets/exercises/savasana-main.webp')],
469|   'scapular-pull-ups': [require('../../assets/exercises/scapular-pull-ups-start.webp'), require('../../assets/exercises/scapular-pull-ups-peak.webp')],
470|   'scissor-kicks': [require('../../assets/exercises/scissor-kicks-start.webp'), require('../../assets/exercises/scissor-kicks-peak.webp')],
471|   'seated-barbell-overhead-press': [require('../../assets/exercises/seated-barbell-overhead-press-start.webp'), require('../../assets/exercises/seated-barbell-overhead-press-peak.webp')],
472|   'seated-cable-row': [require('../../assets/exercises/seated-cable-row-start.webp'), require('../../assets/exercises/seated-cable-row-peak.webp')],
473|   'seated-calf-raise': [require('../../assets/exercises/seated-calf-raise-start.webp'), require('../../assets/exercises/seated-calf-raise-peak.webp')],
474|   'seated-db-press': [require('../../assets/exercises/seated-db-press-start.webp'), require('../../assets/exercises/seated-db-press-peak.webp')],
475|   'seated-dumbbell-curl': [require('../../assets/exercises/seated-dumbbell-curl-start.webp'), require('../../assets/exercises/seated-dumbbell-curl-peak.webp')],
476|   'seated-dumbbell-lateral-raise': [require('../../assets/exercises/seated-dumbbell-lateral-raise-start.webp'), require('../../assets/exercises/seated-dumbbell-lateral-raise-peak.webp')],
477|   'seated-dumbbell-tricep-extension': [require('../../assets/exercises/seated-dumbbell-tricep-extension-start.webp'), require('../../assets/exercises/seated-dumbbell-tricep-extension-peak.webp')],
478|   'seated-forward-fold': [require('../../assets/exercises/seated-forward-fold-main.webp')],
479|   'seated-leg-curl': [require('../../assets/exercises/seated-leg-curl-start.webp'), require('../../assets/exercises/seated-leg-curl-peak.webp')],
480|   'seated-smith-machine-shoulder-press': [require('../../assets/exercises/seated-smith-machine-shoulder-press-start.webp'), require('../../assets/exercises/seated-smith-machine-shoulder-press-peak.webp')],
481|   'seated-spinal-twist': [require('../../assets/exercises/seated-spinal-twist-main.webp')],
482|   'seated-straddle-stretch': [require('../../assets/exercises/seated-straddle-stretch-main.webp')],
483|   'shrug': [require('../../assets/exercises/shrug-start.webp'), require('../../assets/exercises/shrug-peak.webp')],
484|   'side-lunge': [require('../../assets/exercises/side-lunge-start.webp'), require('../../assets/exercises/side-lunge-peak.webp')],
485|   'side-lying-hip-abduction': [require('../../assets/exercises/side-lying-hip-abduction-start.webp'), require('../../assets/exercises/side-lying-hip-abduction-peak.webp')],
486|   'side-lying-hip-abduction-hold': [require('../../assets/exercises/side-lying-hip-abduction-hold-main.webp')],
487|   'side-lying-hip-adduction': [require('../../assets/exercises/side-lying-hip-adduction-start.webp'), require('../../assets/exercises/side-lying-hip-adduction-peak.webp')],
488|   'side-lying-hip-adduction-hold': [require('../../assets/exercises/side-lying-hip-adduction-hold-main.webp')],
489|   'side-lying-lateral-raise': [require('../../assets/exercises/side-lying-lateral-raise-start.webp'), require('../../assets/exercises/side-lying-lateral-raise-peak.webp')],
490|   'side-plank': [require('../../assets/exercises/side-plank-main.webp')],
491|   'side-plank-leg-lift': [require('../../assets/exercises/side-plank-leg-lift-start.webp'), require('../../assets/exercises/side-plank-leg-lift-peak.webp')],
492|   'side-plank-leg-lift-hold': [require('../../assets/exercises/side-plank-leg-lift-hold-main.webp')],
493|   'single-arm-chest-supported-dumbbell-row': [require('../../assets/exercises/single-arm-chest-supported-dumbbell-row-start.webp'), require('../../assets/exercises/single-arm-chest-supported-dumbbell-row-peak.webp')],
494|   'single-arm-db-row': [require('../../assets/exercises/single-arm-db-row-start.webp'), require('../../assets/exercises/single-arm-db-row-peak.webp')],
495|   'single-arm-dumbbell-overhead-tricep-extension': [require('../../assets/exercises/single-arm-dumbbell-overhead-tricep-extension-start.webp'), require('../../assets/exercises/single-arm-dumbbell-overhead-tricep-extension-peak.webp')],
496|   'single-arm-hammer-curl': [require('../../assets/exercises/single-arm-hammer-curl-start.webp'), require('../../assets/exercises/single-arm-hammer-curl-peak.webp')],
497|   'single-arm-machine-shoulder-press': [require('../../assets/exercises/single-arm-machine-shoulder-press-start.webp'), require('../../assets/exercises/single-arm-machine-shoulder-press-peak.webp')],
498|   'single-arm-plate-loaded-lateral-raise': [require('../../assets/exercises/single-arm-plate-loaded-lateral-raise-start.webp'), require('../../assets/exercises/single-arm-plate-loaded-lateral-raise-peak.webp')],
499|   'single-arm-tricep-pushdown': [require('../../assets/exercises/single-arm-tricep-pushdown-start.webp'), require('../../assets/exercises/single-arm-tricep-pushdown-peak.webp')],
500|   'single-db-svend-press': [require('../../assets/exercises/single-db-svend-press-start.webp'), require('../../assets/exercises/single-db-svend-press-peak.webp')],
501|   'single-leg-calf-raise': [require('../../assets/exercises/single-leg-calf-raise-start.webp'), require('../../assets/exercises/single-leg-calf-raise-peak.webp')],
502|   'single-leg-extension': [require('../../assets/exercises/single-leg-extension-start.webp'), require('../../assets/exercises/single-leg-extension-peak.webp')],
503|   'single-leg-glute-bridge': [require('../../assets/exercises/single-leg-glute-bridge-start.webp'), require('../../assets/exercises/single-leg-glute-bridge-peak.webp')],
504|   'single-leg-glute-bridge-hold': [require('../../assets/exercises/single-leg-glute-bridge-hold-main.webp')],
505|   'single-leg-lying-leg-curl': [require('../../assets/exercises/single-leg-lying-leg-curl-start.webp'), require('../../assets/exercises/single-leg-lying-leg-curl-peak.webp')],
506|   'single-leg-press': [require('../../assets/exercises/single-leg-press-start.webp'), require('../../assets/exercises/single-leg-press-peak.webp')],
507|   'single-leg-romanian-deadlift': [require('../../assets/exercises/single-leg-romanian-deadlift-start.webp'), require('../../assets/exercises/single-leg-romanian-deadlift-peak.webp')],
508|   'sit-ups': [require('../../assets/exercises/sit-ups-start.webp'), require('../../assets/exercises/sit-ups-peak.webp')],
509|   'ski-erg': [require('../../assets/exercises/ski-erg-start.webp'), require('../../assets/exercises/ski-erg-peak.webp')],
510|   'skull-crusher': [require('../../assets/exercises/skull-crusher-start.webp'), require('../../assets/exercises/skull-crusher-peak.webp')],
511|   'sled-row': [require('../../assets/exercises/sled-row-start.webp'), require('../../assets/exercises/sled-row-peak.webp')],
512|   'smith-machine-bench-press': [require('../../assets/exercises/smith-machine-bench-press-start.webp'), require('../../assets/exercises/smith-machine-bench-press-peak.webp')],
513|   'smith-machine-bent-over-row': [require('../../assets/exercises/smith-machine-bent-over-row-start.webp'), require('../../assets/exercises/smith-machine-bent-over-row-peak.webp')],
514|   'smith-machine-bulgarian-split': [require('../../assets/exercises/smith-machine-bulgarian-split-start.webp'), require('../../assets/exercises/smith-machine-bulgarian-split-peak.webp')],
515|   'smith-machine-calf-raise': [require('../../assets/exercises/smith-machine-calf-raise-start.webp'), require('../../assets/exercises/smith-machine-calf-raise-peak.webp')],
516|   'smith-machine-decline-bench-press': [require('../../assets/exercises/smith-machine-decline-bench-press-start.webp'), require('../../assets/exercises/smith-machine-decline-bench-press-peak.webp')],
517|   'smith-machine-front-squat': [require('../../assets/exercises/smith-machine-front-squat-start.webp'), require('../../assets/exercises/smith-machine-front-squat-peak.webp')],
518|   'smith-machine-good-morning': [require('../../assets/exercises/smith-machine-good-morning-start.webp'), require('../../assets/exercises/smith-machine-good-morning-peak.webp')],
519|   'smith-machine-hip-thrust': [require('../../assets/exercises/smith-machine-hip-thrust-start.webp'), require('../../assets/exercises/smith-machine-hip-thrust-peak.webp')],
520|   'smith-machine-incline-bench-press': [require('../../assets/exercises/smith-machine-incline-bench-press-start.webp'), require('../../assets/exercises/smith-machine-incline-bench-press-peak.webp')],
521|   'smith-machine-rdl': [require('../../assets/exercises/smith-machine-rdl-start.webp'), require('../../assets/exercises/smith-machine-rdl-peak.webp')],
522|   'smith-machine-reverse-grip-bent-over-row': [require('../../assets/exercises/smith-machine-reverse-grip-bent-over-row-start.webp'), require('../../assets/exercises/smith-machine-reverse-grip-bent-over-row-peak.webp')],
523|   'smith-machine-reverse-lunge': [require('../../assets/exercises/smith-machine-reverse-lunge-start.webp'), require('../../assets/exercises/smith-machine-reverse-lunge-peak.webp')],
524|   'smith-machine-shoulder-press': [require('../../assets/exercises/smith-machine-shoulder-press-start.webp'), require('../../assets/exercises/smith-machine-shoulder-press-peak.webp')],
525|   'smith-machine-shrug': [require('../../assets/exercises/smith-machine-shrug-start.webp'), require('../../assets/exercises/smith-machine-shrug-peak.webp')],
526|   'smith-machine-split-squat': [require('../../assets/exercises/smith-machine-split-squat-start.webp'), require('../../assets/exercises/smith-machine-split-squat-peak.webp')],
527|   'smith-machine-squat': [require('../../assets/exercises/smith-machine-squat-start.webp'), require('../../assets/exercises/smith-machine-squat-peak.webp')],
528|   'smith-machine-upright-row': [require('../../assets/exercises/smith-machine-upright-row-start.webp'), require('../../assets/exercises/smith-machine-upright-row-peak.webp')],
529|   'snatch': [require('../../assets/exercises/snatch-start.webp'), require('../../assets/exercises/snatch-peak.webp')],
530|   'sphinx-pose': [require('../../assets/exercises/sphinx-pose-main.webp')],
531|   'spider-curl': [require('../../assets/exercises/spider-curl-start.webp'), require('../../assets/exercises/spider-curl-peak.webp')],
532|   'split-jerk': [require('../../assets/exercises/split-jerk-start.webp'), require('../../assets/exercises/split-jerk-peak.webp')],
533|   'split-squat': [require('../../assets/exercises/split-squat-start.webp'), require('../../assets/exercises/split-squat-peak.webp')],
534|   'spoto-press': [require('../../assets/exercises/spoto-press-start.webp'), require('../../assets/exercises/spoto-press-peak.webp')],
535|   'squat': [require('../../assets/exercises/squat-start.webp'), require('../../assets/exercises/squat-peak.webp')],
536|   'stability-ball-hip-bridge': [require('../../assets/exercises/stability-ball-hip-bridge-start.webp'), require('../../assets/exercises/stability-ball-hip-bridge-peak.webp')],
537|   'stability-ball-knee-tuck': [require('../../assets/exercises/stability-ball-knee-tuck-start.webp'), require('../../assets/exercises/stability-ball-knee-tuck-peak.webp')],
538|   'stability-ball-push-up': [require('../../assets/exercises/stability-ball-push-up-start.webp'), require('../../assets/exercises/stability-ball-push-up-peak.webp')],
539|   'stability-ball-push-up-hands-on-ball': [require('../../assets/exercises/stability-ball-push-up-hands-on-ball-start.webp'), require('../../assets/exercises/stability-ball-push-up-hands-on-ball-peak.webp')],
540|   'stability-ball-wall-squat': [require('../../assets/exercises/stability-ball-wall-squat-start.webp'), require('../../assets/exercises/stability-ball-wall-squat-peak.webp')],
541|   'stair-climber': [require('../../assets/exercises/stair-climber-main.webp')],
542|   'standing-calf-raise': [require('../../assets/exercises/standing-calf-raise-start.webp'), require('../../assets/exercises/standing-calf-raise-peak.webp')],
543|   'standing-calf-stretch': [require('../../assets/exercises/standing-calf-stretch-main.webp')],
544|   'standing-forward-fold': [require('../../assets/exercises/standing-forward-fold-main.webp')],
545|   'standing-forward-fold-to-half-lift': [require('../../assets/exercises/standing-forward-fold-to-half-lift-start.webp'), require('../../assets/exercises/standing-forward-fold-to-half-lift-peak.webp')],
546|   'standing-quad-stretch': [require('../../assets/exercises/standing-quad-stretch-main.webp')],
547|   'standing-side-bend': [require('../../assets/exercises/standing-side-bend-main.webp')],
548|   'standing-side-bend-flow': [require('../../assets/exercises/standing-side-bend-flow-start.webp'), require('../../assets/exercises/standing-side-bend-flow-peak.webp')],
549|   'standing-split': [require('../../assets/exercises/standing-split-main.webp')],
550|   'stationary-bike': [require('../../assets/exercises/stationary-bike-main.webp')],
551|   'step-ups': [require('../../assets/exercises/step-ups-start.webp'), require('../../assets/exercises/step-ups-peak.webp')],
552|   'stiff-leg-deadlift': [require('../../assets/exercises/stiff-leg-deadlift-start.webp'), require('../../assets/exercises/stiff-leg-deadlift-peak.webp')],
553|   'straight-arm-pulldown': [require('../../assets/exercises/straight-arm-pulldown-start.webp'), require('../../assets/exercises/straight-arm-pulldown-peak.webp')],
554|   'straight-bar-cable-front-raise': [require('../../assets/exercises/straight-bar-cable-front-raise-start.webp'), require('../../assets/exercises/straight-bar-cable-front-raise-peak.webp')],
555|   'straight-bar-dips': [require('../../assets/exercises/straight-bar-dips-start.webp'), require('../../assets/exercises/straight-bar-dips-peak.webp')],
556|   'strict-curl': [require('../../assets/exercises/strict-curl-start.webp'), require('../../assets/exercises/strict-curl-peak.webp')],
557|   'suitcase-carry': [require('../../assets/exercises/suitcase-carry-main.webp')],
558|   'sumo-deadlift': [require('../../assets/exercises/sumo-deadlift-start.webp'), require('../../assets/exercises/sumo-deadlift-peak.webp')],
559|   'sumo-squat': [require('../../assets/exercises/sumo-squat-start.webp'), require('../../assets/exercises/sumo-squat-peak.webp')],
560|   'superman': [require('../../assets/exercises/superman-start.webp'), require('../../assets/exercises/superman-peak.webp')],
561|   'supine-spinal-twist': [require('../../assets/exercises/supine-spinal-twist-main.webp')],
562|   'supine-windshield-wipers': [require('../../assets/exercises/supine-windshield-wipers-start.webp'), require('../../assets/exercises/supine-windshield-wipers-peak.webp')],
563|   'supported-shoulderstand': [require('../../assets/exercises/supported-shoulderstand-main.webp')],
564|   'svend-press': [require('../../assets/exercises/svend-press-start.webp'), require('../../assets/exercises/svend-press-peak.webp')],
565|   't-bar-row': [require('../../assets/exercises/t-bar-row-start.webp'), require('../../assets/exercises/t-bar-row-peak.webp')],
566|   'thoracic-bridge': [require('../../assets/exercises/thoracic-bridge-main.webp')],
567|   'thread-the-needle': [require('../../assets/exercises/thread-the-needle-main.webp')],
568|   'thread-the-needle-flow': [require('../../assets/exercises/thread-the-needle-flow-start.webp'), require('../../assets/exercises/thread-the-needle-flow-peak.webp')],
569|   'three-legged-dog': [require('../../assets/exercises/three-legged-dog-main.webp')],
570|   'thruster': [require('../../assets/exercises/thruster-start.webp'), require('../../assets/exercises/thruster-peak.webp')],
571|   'toes-to-bar': [require('../../assets/exercises/toes-to-bar-start.webp'), require('../../assets/exercises/toes-to-bar-peak.webp')],
572|   'torso-twists': [require('../../assets/exercises/torso-twists-main.webp')],
573|   'treadmill-running': [require('../../assets/exercises/treadmill-running-main.webp')],
574|   'tree-pose': [require('../../assets/exercises/tree-pose-main.webp')],
575|   'triangle-pose': [require('../../assets/exercises/triangle-pose-main.webp')],
576|   'tricep-kickback': [require('../../assets/exercises/tricep-kickback-start.webp'), require('../../assets/exercises/tricep-kickback-peak.webp')],
577|   'tricep-pushdown': [require('../../assets/exercises/tricep-pushdown-start.webp'), require('../../assets/exercises/tricep-pushdown-peak.webp')],
578|   'trx-bicep-curl': [require('../../assets/exercises/trx-bicep-curl-start.webp'), require('../../assets/exercises/trx-bicep-curl-peak.webp')],
579|   'trx-chest-press': [require('../../assets/exercises/trx-chest-press-start.webp'), require('../../assets/exercises/trx-chest-press-peak.webp')],
580|   'trx-face-pull': [require('../../assets/exercises/trx-face-pull-start.webp'), require('../../assets/exercises/trx-face-pull-peak.webp')],
581|   'trx-hamstring-curl': [require('../../assets/exercises/trx-hamstring-curl-start.webp'), require('../../assets/exercises/trx-hamstring-curl-peak.webp')],
582|   'trx-lunge': [require('../../assets/exercises/trx-lunge-start.webp'), require('../../assets/exercises/trx-lunge-peak.webp')],
583|   'trx-pistol-squat': [require('../../assets/exercises/trx-pistol-squat-start.webp'), require('../../assets/exercises/trx-pistol-squat-peak.webp')],
584|   'trx-plank': [require('../../assets/exercises/trx-plank-main.webp')],
585|   'trx-row': [require('../../assets/exercises/trx-row-start.webp'), require('../../assets/exercises/trx-row-peak.webp')],
586|   'trx-side-plank': [require('../../assets/exercises/trx-side-plank-main.webp')],
587|   'trx-squat': [require('../../assets/exercises/trx-squat-start.webp'), require('../../assets/exercises/trx-squat-peak.webp')],
588|   'trx-tricep-extension': [require('../../assets/exercises/trx-tricep-extension-start.webp'), require('../../assets/exercises/trx-tricep-extension-peak.webp')],
589|   'trx-y-fly': [require('../../assets/exercises/trx-y-fly-start.webp'), require('../../assets/exercises/trx-y-fly-peak.webp')],
590|   'upright-row': [require('../../assets/exercises/upright-row-start.webp'), require('../../assets/exercises/upright-row-peak.webp')],
591|   'upward-dog': [require('../../assets/exercises/upward-dog-main.webp')],
592|   'v-bar-lat-pulldown': [require('../../assets/exercises/v-bar-lat-pulldown-start.webp'), require('../../assets/exercises/v-bar-lat-pulldown-peak.webp')],
593|   'v-bar-tricep-pushdown': [require('../../assets/exercises/v-bar-tricep-pushdown-start.webp'), require('../../assets/exercises/v-bar-tricep-pushdown-peak.webp')],
594|   'v-sit': [require('../../assets/exercises/v-sit-main.webp')],
595|   'v-ups': [require('../../assets/exercises/v-ups-start.webp'), require('../../assets/exercises/v-ups-peak.webp')],
596|   'walking': [require('../../assets/exercises/walking-main.webp')],
597|   'walking-lunge': [require('../../assets/exercises/walking-lunge-start.webp'), require('../../assets/exercises/walking-lunge-peak.webp')],
598|   'wall-push-ups': [require('../../assets/exercises/wall-push-ups-start.webp'), require('../../assets/exercises/wall-push-ups-peak.webp')],
599|   'wall-sit': [require('../../assets/exercises/wall-sit-main.webp')],
600|   'warrior-one': [require('../../assets/exercises/warrior-one-main.webp')],
601|   'warrior-three': [require('../../assets/exercises/warrior-three-main.webp')],
602|   'warrior-two': [require('../../assets/exercises/warrior-two-main.webp')],
603|   'weighted-dips': [require('../../assets/exercises/weighted-dips-start.webp'), require('../../assets/exercises/weighted-dips-peak.webp')],
604|   'weighted-pull-up': [require('../../assets/exercises/weighted-pull-up-start.webp'), require('../../assets/exercises/weighted-pull-up-peak.webp')],
605|   'weighted-wall-crunch': [require('../../assets/exercises/weighted-wall-crunch-start.webp'), require('../../assets/exercises/weighted-wall-crunch-peak.webp')],
606|   'wide-grip-bench-press': [require('../../assets/exercises/wide-grip-bench-press-start.webp'), require('../../assets/exercises/wide-grip-bench-press-peak.webp')],
607|   'wide-grip-pull-ups': [require('../../assets/exercises/wide-grip-pull-ups-start.webp'), require('../../assets/exercises/wide-grip-pull-ups-peak.webp')],
608|   'wide-grip-push-ups': [require('../../assets/exercises/wide-grip-push-ups-start.webp'), require('../../assets/exercises/wide-grip-push-ups-peak.webp')],
609|   'wide-grip-seated-cable-row': [require('../../assets/exercises/wide-grip-seated-cable-row-start.webp'), require('../../assets/exercises/wide-grip-seated-cable-row-peak.webp')],
610|   'wide-legged-forward-fold': [require('../../assets/exercises/wide-legged-forward-fold-main.webp')],
611|   'wide-stance-leg-press': [require('../../assets/exercises/wide-stance-leg-press-start.webp'), require('../../assets/exercises/wide-stance-leg-press-peak.webp')],
612|   'wrist-curl': [require('../../assets/exercises/wrist-curl-start.webp'), require('../../assets/exercises/wrist-curl-peak.webp')],
613|   'wrist-roller': [require('../../assets/exercises/wrist-roller-start.webp'), require('../../assets/exercises/wrist-roller-peak.webp')],
614|   'zottman-curl': [require('../../assets/exercises/zottman-curl-start.webp'), require('../../assets/exercises/zottman-curl-peak.webp')],
615| };
616| 
617| /** Muscle maps (transparent background), by muscle id with underscores. */
618| export const MUSCLE_IMAGES: Record<string, ImageSourcePropType> = {
619|   abductors: require('../../assets/exercises/muscles/abductors.webp'),
620|   adductors: require('../../assets/exercises/muscles/adductors.webp'),
621|   anterior_deltoid: require('../../assets/exercises/muscles/anterior-deltoid.webp'),
622|   biceps_brachii: require('../../assets/exercises/muscles/biceps-brachii.webp'),
623|   brachialis: require('../../assets/exercises/muscles/brachialis.webp'),
624|   brachioradialis: require('../../assets/exercises/muscles/brachioradialis.webp'),
625|   erector_spinae: require('../../assets/exercises/muscles/erector-spinae.webp'),
626|   forearm_extensors: require('../../assets/exercises/muscles/forearm-extensors.webp'),
627|   forearm_flexors: require('../../assets/exercises/muscles/forearm-flexors.webp'),
628|   gastrocnemius: require('../../assets/exercises/muscles/gastrocnemius.webp'),
629|   gluteus_maximus: require('../../assets/exercises/muscles/gluteus-maximus.webp'),
630|   gluteus_medius: require('../../assets/exercises/muscles/gluteus-medius.webp'),
631|   hamstrings: require('../../assets/exercises/muscles/hamstrings.webp'),
632|   hip_flexors: require('../../assets/exercises/muscles/hip-flexors.webp'),
633|   lateral_deltoid: require('../../assets/exercises/muscles/lateral-deltoid.webp'),
634|   latissimus_dorsi: require('../../assets/exercises/muscles/latissimus-dorsi.webp'),
635|   obliques: require('../../assets/exercises/muscles/obliques.webp'),
636|   pectoralis_major: require('../../assets/exercises/muscles/pectoralis-major.webp'),
637|   posterior_deltoid: require('../../assets/exercises/muscles/posterior-deltoid.webp'),
638|   quadriceps: require('../../assets/exercises/muscles/quadriceps.webp'),
639|   rectus_abdominis: require('../../assets/exercises/muscles/rectus-abdominis.webp'),
640|   rhomboids: require('../../assets/exercises/muscles/rhomboids.webp'),
641|   serratus_anterior: require('../../assets/exercises/muscles/serratus-anterior.webp'),
642|   soleus: require('../../assets/exercises/muscles/soleus.webp'),
643|   transverse_abdominis: require('../../assets/exercises/muscles/transverse-abdominis.webp'),
644|   trapezius: require('../../assets/exercises/muscles/trapezius.webp'),
645|   triceps_brachii: require('../../assets/exercises/muscles/triceps-brachii.webp'),
646| };
```

