# Come Feliz — paquete 05-planes-retos-a: Planes, retos, guía, formulario, mi plan y check-in

Candidato: `wt/cand18` (65185ba7). Parte 1 de 2 de esta área.
Formato: cada archivo va tras `### FILE: <ruta> (commit <sha del último cambio>)` y lleva numeración `  N| código`. Cita siempre `archivo:línea`. Si algo no está aquí, di «no está en el paquete».

Archivos de este paquete:
- src/app/(tabs)/plans.tsx
- src/app/checkin.tsx
- src/app/guide.tsx
- src/app/intake.tsx
- src/app/my-plan.tsx
- src/app/pending-photos.tsx
- src/app/plan-eligibility.tsx
- src/app/plan-product.tsx
- src/app/progress-photos.tsx
- src/components/BackPhotoRow.tsx
- src/components/PhotoPackCard.tsx
- src/components/PlanRunCard.tsx
- src/components/PlansBanner.tsx
- src/components/PlansWelcome.tsx
- src/lib/access.ts
- src/lib/accessContract.ts
- src/lib/accessLabel.ts
- src/lib/accessServices.ts
- src/lib/checkin.ts
- src/lib/checkinDraft.ts
- src/lib/checkinDraftPhotos.ts
- src/lib/checkinPhotoPrep.ts
- src/lib/checkinPhotos.ts
- src/lib/guideExample.ts
- src/lib/guideProgress.ts
- src/lib/guideTemplate.ts
- src/lib/guideTemplateRuntime.ts
- src/lib/guideTemplateSync.ts
- src/lib/guideTips.ts
- src/lib/intakeDraft.ts
- src/lib/intakeDraftSecure.ts
- src/lib/intakeForm.ts
- src/lib/intakeQuestions.ts
- src/lib/intakeSend.ts
- src/lib/photoAttempt.ts
- src/lib/photoCompress.ts
- src/lib/photoStore.ts
- src/lib/planContent.ts
- src/lib/planDelivery.ts
- src/lib/planPdf.ts
- src/lib/planPolicy.ts
- src/lib/planPush.ts

---

### FILE: src/app/(tabs)/plans.tsx (commit e60ebc15)
```tsx
  1| import { router, useFocusEffect } from 'expo-router';
  2| import type { TFunction } from 'i18next';
  3| import { useCallback, useRef, useState } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { View } from 'react-native';
  6| 
  7| import { SERVICIOS_V3 } from '../../components/approvedObjects';
  8| import { BlockTitle, ListRow, PreviewLine, ServiceHeading } from '../../components/coachServicesEditorial';
  9| import { ED, EdBrand, EdScreen } from '../../components/editorial';
 10| import { Text } from '../../components/typography';
 11| import { ErrorNote } from '../../components/ui';
 12| import { BRAND, FEATURES, PREVIEW_CONTENT } from '../../config';
 13| import { getExampleService, type PlanService } from '../../db/planRepo';
 14| import { todayKey } from '../../lib/dates';
 15| import { loadKeepingData } from '../../lib/loadGuard';
 16| import { canSellLine } from '../../lib/plansSelling';
 17| import { dayForDate, GUIDE_DAYS } from '../../lib/guideExample';
 18| import { edType, useColors } from '../../theme';
 19| 
 20| /**
 21|  * The «Planes» area (owner, 30 Nov 2026; style of «Retos y planes», approved 4 October 2026): the products, what the
 22|  * coach delivered and the example guide. Every published plan line of the one catalogue opens its product sheet: Plan
 23|  * completo and Glúteos (1, 2 or 3 months), Solo rutina and Solo dieta (1 month). No plan asks to count macros.
 24|  */
 25| export default function PlansScreen() {
 26|   const { t, i18n } = useTranslation();
 27|   const c = useColors();
 28|   const coach = BRAND.coachName.split(' ')[0];
 29|   const [example, setExample] = useState<PlanService | null>(null);
 30| 
 31|   /** Reading the example guide failed: its row is not silently dropped; the note offers to try again. */
 32|   const [loadError, setLoadError] = useState(false);
 33|   const focused = useRef(false);
 34|   const load = useCallback(() => {
 35|     void loadKeepingData(getExampleService, setExample, setLoadError, () => focused.current);
 36|   }, []);
 37|   useFocusEffect(
 38|     useCallback(() => {
 39|       focused.current = true;
 40|       load();
 41|       return () => {
 42|         focused.current = false;
 43|       };
 44|     }, [load]),
 45|   );
 46| 
 47|   const en = i18n.language.startsWith('en');
 48|   const planFeatureOff = en ? 'This section is not active yet.' : 'Esta sección aún no está activa.';
 49|   const preview = FEATURES.plansPreview;
 50|   // Store builds (preview off, audit of 7 Dec 2026): no example content, no «Aún no se ofrece», no row that only says it is
 51|   // not active; only what can be used. A line shows in the preview (example content, nothing to buy) or where it can really
 52|   // be bought: plansStore on and its store products present, and the chat for the plan lines (src/lib/plansSelling.ts;
 53|   // decision of 8 Dec 2026, L1-04 and L1-05). Every line opens its own product sheet (src/app/plan-product.tsx).
 54|   const showGuide = preview || canSellLine('reto');
 55|   const planOpen = preview || canSellLine('plan');
 56|   const glutesOpen = preview || canSellLine('gluteos');
 57|   const soloRutinaOpen = preview || canSellLine('solo-rutina');
 58|   const soloDietaOpen = preview || canSellLine('solo-dieta');
 59|   const showMine = preview || FEATURES.chat;
 60|   const anyRow = showGuide || planOpen || glutesOpen || soloRutinaOpen || soloDietaOpen || showMine;
 61|   return (
 62|     <EdScreen contentStyle={{ gap: 0 }}>
 63|       <EdBrand look="split" />
 64|       <View style={{ paddingHorizontal: ED.margin, paddingTop: 12, gap: 22 }}>
 65|       <ServiceHeading eyebrow={t('plans.hub.eyebrow')} title={t('plans.sectionTitle')} subtitle={t('plans.hub.subtitle', { coach })} />
 66|       {preview && <PreviewLine />}
 67|       {/* Preview builds only: say it is an example. */}
 68|       {preview && PREVIEW_CONTENT && <Text style={[{ color: c.edMuted }, edType('body')]}>{PREVIEW_CONTENT.exampleNote('hub', en)}</Text>}
 69|       {!anyRow && <Text style={[{ color: c.edMuted }, edType('body')]}>{t('plans.hub.storeEmpty')}</Text>}
 70| 
 71|       {anyRow && (
 72|       <View>
 73|         {showGuide && (
 74|         <ListRow
 75|           icon="retos"
 76|           photo={SERVICIOS_V3.trofeo}
 77|           photoTile
 78|           title={t('plans.guideTitle')}
 79|           text={t('coachS2.guideRow')}
 80|           end="arrow"
 81|           onPress={() => router.push({ pathname: '/plan-product', params: { kind: 'guide' } })}
 82|         />
 83|         )}
 84|         {/* Personalized plans (Fase C): 1, 2 or 3 months, chosen on the plan's own screen. */}
 85|         {planOpen && (
 86|         <ListRow
 87|           first={!showGuide}
 88|           icon="planes"
 89|           photo={SERVICIOS_V3.checklist}
 90|           photoTile
 91|           title={t('plans.planTitle')}
 92|           text={t('coachS2.planRow', { coach })}
 93|           end="arrow"
 94|           onPress={() => router.push({ pathname: '/plan-product', params: { kind: 'plan', weeks: '8' } })}
 95|         />
 96|         )}
 97|         {/* The other plan lines (owner, 7 Dec 2026; audit §7.12-13): Glúteos 1, 2 or 3 months; Solo rutina and Solo dieta, 1 month. */}
 98|         {glutesOpen && <ListRow first={!showGuide && !planOpen} icon="planes" photo={SERVICIOS_V3.gluteos} photoBare title={t('plans.product.lines.gluteos.title')} text={t('coachS2.glutesPlanRow', { coach })} end="arrow" onPress={() => router.push({ pathname: '/plan-product', params: { line: 'gluteos', weeks: '8' } })} />}
 99|         {soloRutinaOpen && <ListRow first={!showGuide && !planOpen && !glutesOpen} icon="planes" title={t('plans.product.lines.soloRutina.title')} text={t('coachS2.soloRutinaRow')} end="arrow" onPress={() => router.push({ pathname: '/plan-product', params: { line: 'solo-rutina' } })} />}
100|         {soloDietaOpen && <ListRow first={!showGuide && !planOpen && !glutesOpen && !soloRutinaOpen} icon="planes" title={t('plans.product.lines.soloDieta.title')} text={t('coachS2.soloDietaRow')} end="arrow" onPress={() => router.push({ pathname: '/plan-product', params: { line: 'solo-dieta' } })} />}
101|         {showMine && (
102|         <ListRow
103|           first={!showGuide && !planOpen && !glutesOpen && !soloRutinaOpen && !soloDietaOpen}
104|           icon="mensajes"
105|           title={t('myPlan.title')}
106|           text={FEATURES.chat ? t('areas.plans.mineText', { coach }) : planFeatureOff}
107|           end={FEATURES.chat ? 'arrow' : t('plans.hub.unavailable')}
108|           onPress={FEATURES.chat ? () => router.push('/my-plan') : null}
109|         />
110|         )}
111|       </View>
112|       )}
113|       {anyRow && <Text style={[{ color: c.edMuted }, edType('body')]}>{t('areas.plans.noMacros')}</Text>}
114| 
115|       <Text style={[{ color: c.edMuted }, edType('body')]}>{t('coachS2.roleNote')}</Text>
116| 
117|       {preview && (example || loadError) && (
118|       <View style={{ gap: 6 }}>
119|         <BlockTitle>{t('coachS2.resources')}</BlockTitle>
120|         {loadError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />}
121|         <View>
122|           {example && <ListRow icon="retos" title={t('plans.guide.coachRow')} text={exampleStatus(example, t)} end="arrow" onPress={() => router.push('/guide')} />}
123|         </View>
124|       </View>
125|       )}
126|       </View>
127|     </EdScreen>
128|   );
129| }
130| 
131| /** Where the example guide is: waiting for day 1, the day it is on, or finished. */
132| function exampleStatus(service: PlanService, t: TFunction): string {
133|   if (!service.startDate) return t('plans.guide.coachStart');
134|   const day = dayForDate(service.startDate, todayKey());
135|   if (day > GUIDE_DAYS) return t('plans.guide.coachDone');
136|   return t('plans.guide.coachDay', { day: Math.max(day, 1), total: GUIDE_DAYS });
137| }
```

### FILE: src/app/checkin.tsx (commit b35325b7)
```tsx
  1| import { router, useLocalSearchParams } from 'expo-router';
  2| import * as ImagePicker from 'expo-image-picker';
  3| import { useEffect, useRef, useState } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { Alert, Image, Platform, Switch, View } from 'react-native';
  6| import { Text } from '../components/typography';
  7| 
  8| import { CheckInReminderCard } from '../components/CheckInReminderCard';
  9| import { Button, Card, ErrorNote, Field, InfoNote, PageHeader, Screen, Segmented, Small } from '../components/ui';
 10| import { BRAND, FEATURES } from '../config';
 11| import { countCheckInLoggedDays, latestWeight } from '../db/repo';
 12| import { currentLocale } from '../i18n';
 13| import { getActiveAppUserId, getLinkedAccount } from '../lib/accountState';
 14| import { isAccountIdentityEpochCurrent } from '../lib/accountIdentityEpoch';
 15| import { ApiError, chatPhotoPart } from '../lib/api';
 16| import { checkInChatDeps } from '../lib/chatDeps';
 17| import { sendChatText, startChat } from '../lib/chatClient';
 18| import { coachKeyNotice } from '../lib/coachKeyPin';
 19| import { CHECKIN_LIMITS, checkInText, weekStart, type CheckIn } from '../lib/checkin';
 20| import { checkInDraftStore, clearCheckInDraft, loadCheckInDraft, saveCheckInDraft } from '../lib/checkinDraft';
 21| import { clearDraftPhotos, existingDraftPhotos, keepDraftPhoto } from '../lib/checkinDraftPhotos';
 22| import { prepareCheckInPhoto } from '../lib/checkinPhotoPrep';
 23| import { CHECKIN_PHOTO_LIMITS, checkInPhotoRef, newCheckInPhotoId, uploadCheckInPhoto, type CheckInPhotoRef } from '../lib/checkinPhotos';
 24| import { TEXT_MAX_CHARS } from '../lib/chatPayload';
 25| import { chatRandom } from '../lib/chatKeys';
 26| import { addProgressPhoto } from '../lib/progressPhotos';
 27| import { markCheckinSent } from '../lib/checkinReminderSource';
 28| import { applyReminders, reminderTexts } from '../lib/notifications';
 29| import { todayKey } from '../lib/dates';
 30| import { formatDateLong, formatNumber } from '../lib/format';
 31| import { CM_PER_IN, displayWeight, parseDecimal, weightUnit } from '../lib/units';
 32| import { useAccountEpochVersion } from '../lib/useAccountEpochVersion';
 33| import { useApp } from '../store/app';
 34| import { font, spacing, type, useColors } from '../theme';
 35| 
 36| type Feeling = CheckIn['feeling'];
 37| type PickedPhoto = { uri: string; width: number; height: number };
 38| 
 39| /**
 40|  * «Enviar chequeo» (coaching improvement 1; approved redesign, QA encargo 32 step 3): a few questions once a week,
 41|  * sent to Marcos through the encrypted chat. Coach always opens it; the form always renders, never a blank screen.
 42|  * The weight goes only if the client turns it on; the days logged come from the app. Nothing is sent until the
 43|  * confirmation. In a build without the chat (FEATURES.chat off: store and QA builds today) «Enviar» explains that
 44|  * this version can't send it yet, and nothing leaves the phone.
 45|  */
 46| export default function CheckInScreen() {
 47|   const version = useAccountEpochVersion();
 48|   // While the phone's profile is switching, no owner's data is shown: an explanatory state, never a blank screen.
 49|   return version === null ? <CheckInSwitching /> : <CheckInForAccount key={version} version={version} />;
 50| }
 51| 
 52| function CheckInSwitching() {
 53|   const { t } = useTranslation();
 54|   return (
 55|     <Screen dense>
 56|       <PageHeader eyebrow={t('checkin.eyebrow')} title={t('checkin.open')} />
 57|       <InfoNote icon="time-outline" text={t('checkin.switching')} />
 58|     </Screen>
 59|   );
 60| }
 61| 
 62| function CheckInForAccount({ version }: { version: number }) {
 63|   const { t } = useTranslation();
 64|   const { from } = useLocalSearchParams<{ from?: string | string[] }>();
 65|   const goBack = () => {
 66|     if (router.canGoBack()) router.back();
 67|     else router.replace(from === 'chat' ? '/chat' : '/coach');
 68|   };
 69|   const alive = useRef(true);
 70|   const sendLock = useRef(false);
 71|   const [confirming, setConfirming] = useState(false);
 72|   const c = useColors();
 73|   const locale = currentLocale();
 74|   const units = useApp((s) => s.profile?.units ?? 'metric');
 75|   const [feeling, setFeeling] = useState<Feeling>(3);
 76|   const [weight, setWeight] = useState<{ kg: number; date: string } | null>(null);
 77|   const [shareWeight, setShareWeight] = useState(false);
 78|   const [daysLogged, setDaysLogged] = useState<number | null>(null);
 79|   const [hardest, setHardest] = useState('');
 80|   const [proud, setProud] = useState('');
 81|   const [question, setQuestion] = useState('');
 82|   const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error' | 'photo_error' | 'too_long' | 'no_account' | 'off' | 'unavailable' | 'key_changed'>('idle');
 83|   /** Point 60: optional measurements (typed in the person's units) and up to 3 photos, sent only if they turn it on. */
 84|   const [waist, setWaist] = useState('');
 85|   const [hip, setHip] = useState('');
 86|   const [photos, setPhotos] = useState<PickedPhoto[]>([]);
 87|   const [sendPhotos, setSendPhotos] = useState(false);
 88|   const [localPhotos, setLocalPhotos] = useState<'saved' | 'failed' | null>(null);
 89|   const [keyNotice, setKeyNotice] = useState<ReturnType<typeof coachKeyNotice>>(null);
 90|   const today = todayKey();
 91|   const week = weekStart(today);
 92| 
 93|   // L2-04: the answers and the photos chosen survive closing the app (src/lib/checkinDraft.ts). Nothing is saved before the
 94|   // draft was read, so an empty form never overwrites it; nothing is saved once the check-in went.
 95|   const draftOwner = useRef<string | null | undefined>(undefined);
 96|   const [draftReady, setDraftReady] = useState(false);
 97|   const sent = useRef(false);
 98|   useEffect(() => {
 99|     let active = true;
100|     (async () => {
101|       const owner = await Promise.resolve()
102|         .then(() => getActiveAppUserId())
103|         .catch(() => null);
104|       const draft = await loadCheckInDraft(checkInDraftStore, owner, week);
105|       if (!active || !isAccountIdentityEpochCurrent({ version })) return;
106|       draftOwner.current = owner;
107|       if (draft) {
108|         setFeeling(draft.feeling);
109|         setShareWeight(draft.shareWeight);
110|         setHardest(draft.hardest);
111|         setProud(draft.proud);
112|         setQuestion(draft.question);
113|         setWaist(draft.waist);
114|         setHip(draft.hip);
115|         setPhotos(existingDraftPhotos(draft.photos));
116|         setSendPhotos(draft.sendPhotos);
117|       }
118|       setDraftReady(true);
119|     })();
120|     return () => {
121|       active = false;
122|     };
123|   }, [week, version]);
124|   useEffect(() => {
125|     if (!draftReady || sent.current || draftOwner.current === undefined) return;
126|     const owner = draftOwner.current;
127|     const timer = setTimeout(() => {
128|       if (sent.current) return;
129|       void saveCheckInDraft(checkInDraftStore, owner, week, { feeling, shareWeight, hardest, proud, question, waist, hip, photos, sendPhotos });
130|     }, 300);
131|     return () => clearTimeout(timer);
132|   }, [draftReady, week, feeling, shareWeight, hardest, proud, question, waist, hip, photos, sendPhotos]);
133| 
134|   useEffect(() => {
135|     alive.current = true;
136|     const current = () => alive.current && isAccountIdentityEpochCurrent({ version });
137|     latestWeight()
138|       .then((w) => { if (current()) setWeight(w ? { kg: w.kg, date: w.date } : null); })
139|       .catch(() => {});
140|     // The last 7 days, today included: what the client can see in their own diary.
141|     countCheckInLoggedDays(today)
142|       .then((days) => { if (current()) setDaysLogged(days); })
143|       .catch(() => {});
144|     return () => { alive.current = false; };
145|   }, [today, version]);
146| 
147|   const shownWeight = (kg: number) => `${formatNumber(displayWeight(kg, units), locale, 1)} ${weightUnit(units)}`;
148|   const lengthUnit = units === 'imperial' ? 'in' : 'cm';
149|   const shownLength = (cm: number) => `${formatNumber(units === 'imperial' ? cm / CM_PER_IN : cm, locale, 1)} ${lengthUnit}`;
150|   /** A typed measurement in cm, or null when empty; 'bad' when it is out of the range the check-in keeps. */
151|   const cmOf = (typed: string): number | null | 'bad' => {
152|     if (!typed.trim()) return null;
153|     const n = parseDecimal(typed);
154|     const cm = units === 'imperial' ? n * CM_PER_IN : n;
155|     return Number.isFinite(cm) && cm >= CHECKIN_LIMITS.cmMin && cm <= CHECKIN_LIMITS.cmMax ? Math.round(cm * 10) / 10 : 'bad';
156|   };
157|   const waistCm = cmOf(waist);
158|   const hipCm = cmOf(hip);
159|   const rangeText = t('checkin.measure.invalid', {
160|     min: formatNumber(units === 'imperial' ? CHECKIN_LIMITS.cmMin / CM_PER_IN : CHECKIN_LIMITS.cmMin, locale, 0),
161|     max: formatNumber(units === 'imperial' ? CHECKIN_LIMITS.cmMax / CM_PER_IN : CHECKIN_LIMITS.cmMax, locale, 0),
162|     unit: lengthUnit,
163|   });
164| 
165|   const pickPhoto = async (source: 'camera' | 'library') => {
166|     if (photos.length >= CHECKIN_PHOTO_LIMITS.photos) return;
167|     let result: ImagePicker.ImagePickerResult;
168|     try {
169|       if (source === 'camera') {
170|         const perm = await ImagePicker.requestCameraPermissionsAsync();
171|         if (!perm.granted) return Alert.alert(t('checkin.photos.cameraDenied'));
172|         result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.9 });
173|       } else {
174|         result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.9 });
175|       }
176|     } catch {
177|       return;
178|     }
179|     const asset = result.canceled ? undefined : result.assets?.[0];
180|     if (!asset || !alive.current) return;
181|     // A copy the draft can find again after the app is closed (the picker's own file may be cleaned up).
182|     const kept = keepDraftPhoto({ uri: asset.uri, width: asset.width, height: asset.height });
183|     setPhotos((list) => [...list, kept].slice(0, CHECKIN_PHOTO_LIMITS.photos));
184|   };
185| 
186|   const send = async () => {
187|     const current = () => alive.current && isAccountIdentityEpochCurrent({ version });
188|     if (sendLock.current || !current()) return;
189|     /** Photos that will not be sent (switch off, or the check-in can't go): kept only on this phone, once. */
190|     const keepPhotosLocal = async () => {
191|       if (photos.length === 0) return;
192|       try {
193|         for (const p of photos) await addProgressPhoto(p, today);
194|         if (current()) {
195|           setLocalPhotos('saved');
196|           setPhotos([]);
197|         }
198|       } catch {
199|         if (current()) setLocalPhotos('failed');
200|       }
201|     };
202|     // No chat in this build: say so plainly; no account read, no network. Picked photos stay on the phone.
203|     if (!FEATURES.chat) {
204|       await keepPhotosLocal();
205|       return setState('unavailable');
206|     }
207|     sendLock.current = true;
208|     setState('sending');
209|     try {
210|       const account = await getLinkedAccount();
211|       if (!current()) return;
212|       if (!account) {
213|         await keepPhotosLocal();
214|         return setState('no_account');
215|       }
216|       const deps = checkInChatDeps(current);
217|       const session = await startChat(deps);
218|       if (!current()) return;
219|       // Photos the client chose to send: re-encoded first, so their references go in the text, which is checked
220|       // against the chat's limit before anything is uploaded. If a photo fails, the check-in is not sent.
221|       let ready: { ref: CheckInPhotoRef; bytes: Uint8Array }[] = [];
222|       if (sendPhotos && photos.length > 0) {
223|         try {
224|           for (const p of photos) {
225|             const bytes = await prepareCheckInPhoto(p);
226|             ready = [...ready, { ref: checkInPhotoRef(newCheckInPhotoId(chatRandom), bytes), bytes }];
227|           }
228|         } catch {
229|           if (current()) setState('photo_error');
230|           return;
231|         }
232|         if (!current()) return;
233|       }
234|       const checkIn: CheckIn = {
235|         v: 1,
236|         week,
237|         feeling,
238|         ...(shareWeight && weight ? { weightKg: weight.kg } : {}),
239|         ...(daysLogged !== null ? { daysLogged } : {}),
240|         ...(hardest.trim() ? { hardest } : {}),
241|         ...(proud.trim() ? { proud } : {}),
242|         ...(question.trim() ? { question } : {}),
243|         ...(typeof waistCm === 'number' ? { waistCm } : {}),
244|         ...(typeof hipCm === 'number' ? { hipCm } : {}),
245|         ...(ready.length ? { photos: ready.map((r) => r.ref) } : {}),
246|       };
247|       const text = checkInText(checkIn, {
248|         title: (w) => t('checkin.msgTitle', { date: formatDateLong(w, locale) }),
249|         feeling: (n) => t('checkin.msgFeeling', { n, words: t(`checkin.feeling.${n}`) }),
250|         weight: (kg) => t('checkin.msgWeight', { weight: shownWeight(kg) }),
251|         days: (n) => t('checkin.msgDays', { count: n }),
252|         hardest: t('checkin.hardest'),
253|         proud: t('checkin.proud'),
254|         question: t('checkin.question'),
255|         waist: (cm) => t('checkin.msgWaist', { value: shownLength(cm) }),
256|         hip: (cm) => t('checkin.msgHip', { value: shownLength(cm) }),
257|         photos: (n) => t('checkin.msgPhotos', { count: n }),
258|       });
259|       // Long answers (the data line repeats them): say so before uploading anything, instead of failing after.
260|       if ([...text.trim()].length > TEXT_MAX_CHARS) return setState('too_long');
261|       try {
262|         for (const r of ready) {
263|           await uploadCheckInPhoto({ random: chatRandom, part: (id, idx, total, box) => chatPhotoPart(id, idx, total, box, current) }, session, r.bytes, r.ref.id);
264|           if (!current()) return;
265|         }
266|       } catch (e) {
267|         if (e instanceof ApiError && (e.code === 'not_enabled' || e.code === 'not_configured')) throw e;
268|         if (current()) setState('photo_error');
269|         return;
270|       }
271|       await sendChatText(deps, session, text);
272|       // Sent: the draft goes now, before anything else can fail, so reopening never offers to send it again.
273|       sent.current = true;
274|       void clearCheckInDraft(checkInDraftStore);
275|       // Photos not sent stay only on this phone, with the other progress photos.
276|       if (!sendPhotos) await keepPhotosLocal();
277|       clearDraftPhotos();
278|       // This week's reminder is no longer needed (point 60); the next one stays.
279|       void markCheckinSent(account.appUserId, week)
280|         .then(() => applyReminders(useApp.getState().reminders, reminderTexts(t)))
281|         .catch(() => undefined);
282|       if (current()) setState('sent');
283|     } catch (e) {
284|       const notice = coachKeyNotice(e);
285|       if (notice && current()) {
286|         // Nothing was sealed or sent: the coach key from the server is not the one this phone trusts.
287|         setKeyNotice(notice);
288|         setState('key_changed');
289|       } else if (current()) {
290|         const off = e instanceof ApiError && (e.code === 'not_enabled' || e.code === 'not_configured');
291|         if (off) await keepPhotosLocal();
292|         setState(off ? 'off' : 'error');
293|       }
294|     } finally {
295|       sendLock.current = false;
296|     }
297|   };
298| 
299|   if (state === 'sent') {
300|     return (
301|       <Screen dense>
302|         <PageHeader title={t('checkin.sentTitle')} subtitle={t('checkin.sentText', { coach: BRAND.coachName })} />
303|         {localPhotos === 'saved' && <InfoNote icon="images-outline" text={t('checkin.photos.savedLocal')} />}
304|         {localPhotos === 'failed' && <ErrorNote text={t('checkin.photos.localError')} />}
305|         <Button title={t('common.back')} icon="arrow-back-outline" onPress={goBack} />
306|         {FEATURES.chat && <CheckInReminderCard />}
307|       </Screen>
308|     );
309|   }
310| 
311|   return (
312|     <Screen dense>
313|       <Button title={t('common.back')} icon="arrow-back-outline" onPress={goBack} variant="secondary" />
314|       <PageHeader eyebrow={t('checkin.eyebrow')} title={t('checkin.title')} subtitle={t('checkin.subtitle', { date: formatDateLong(week, locale), coach: BRAND.coachName })} />
315|       <InfoNote icon="person-outline" text={t('checkin.recipient', { coach: BRAND.coachName })} />
316|       <InfoNote icon="lock-closed-outline" text={t('checkin.private', { coach: BRAND.coachName })} />
317| 
318|       <Card style={{ gap: spacing.md }}>
319|         <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{t('checkin.feelingQ')}</Text>
320|         <Segmented<Feeling>
321|           value={feeling}
322|           onChange={setFeeling}
323|           options={([1, 2, 3, 4, 5] as const).map((n) => ({ value: n, label: String(n) }))}
324|         />
325|         <Small>{t(`checkin.feeling.${feeling}`)}</Small>
326|       </Card>
327| 
328|       <Card style={{ gap: spacing.sm }}>
329|         {daysLogged !== null && <Small>{t('checkin.daysNote', { count: daysLogged })}</Small>}
330|         {weight ? (
331|           <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
332|             <View style={{ flex: 1, gap: 2 }}>
333|               <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{t('checkin.shareWeight', { weight: shownWeight(weight.kg) })}</Text>
334|               <Small>{t('checkin.weightFrom', { date: formatDateLong(weight.date, locale) })}</Small>
335|             </View>
336|             <Switch value={shareWeight} onValueChange={setShareWeight} accessibilityLabel={t('checkin.shareWeight', { weight: shownWeight(weight.kg) })} />
337|           </View>
338|         ) : (
339|           <Small>{t('checkin.noWeight')}</Small>
340|         )}
341|       </Card>
342| 
343|       <Field label={t('checkin.hardest')} value={hardest} onChangeText={setHardest} multiline maxLength={CHECKIN_LIMITS.textChars} placeholder={t('checkin.hardestHint')} />
344|       <Field label={t('checkin.proud')} value={proud} onChangeText={setProud} multiline maxLength={CHECKIN_LIMITS.textChars} placeholder={t('checkin.proudHint')} />
345|       <Field label={t('checkin.question')} value={question} onChangeText={setQuestion} multiline maxLength={CHECKIN_LIMITS.textChars} />
346| 
347|       <Card style={{ gap: spacing.sm }}>
348|         <Text style={{ color: c.text, ...type.bodyStrong }}>{t('checkin.measure.title')}</Text>
349|         <Small>{t('checkin.measure.hint')}</Small>
350|         <Field label={t('checkin.measure.waist', { unit: lengthUnit })} value={waist} onChangeText={setWaist} keyboardType="decimal-pad" maxLength={6} />
351|         {waistCm === 'bad' && <Small>{rangeText}</Small>}
352|         <Field label={t('checkin.measure.hip', { unit: lengthUnit })} value={hip} onChangeText={setHip} keyboardType="decimal-pad" maxLength={6} />
353|         {hipCm === 'bad' && <Small>{rangeText}</Small>}
354|       </Card>
355| 
356|       <Card style={{ gap: spacing.sm }}>
357|         <Text style={{ color: c.text, ...type.bodyStrong }}>{t('checkin.photos.title')}</Text>
358|         {Platform.OS === 'web' ? (
359|           <Small>{t('checkin.photos.web')}</Small>
360|         ) : (
361|           <>
362|             <Small>{t('checkin.photos.hint')}</Small>
363|             {photos.length > 0 && (
364|               <View style={{ flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' }}>
365|                 {photos.map((p, i) => (
366|                   <View key={p.uri} style={{ gap: 2, alignItems: 'center' }}>
367|                     <Image source={{ uri: p.uri }} style={{ width: 88, height: 88, borderRadius: 8 }} accessible accessibilityLabel={t('checkin.photos.photoA11y', { n: i + 1 })} accessibilityIgnoresInvertColors />
368|                     <Button title="✕" variant="secondary" accessibilityLabel={t('checkin.photos.removeA11y', { n: i + 1 })} onPress={() => setPhotos((list) => list.filter((_, j) => j !== i))} />
369|                   </View>
370|                 ))}
371|               </View>
372|             )}
373|             {photos.length < CHECKIN_PHOTO_LIMITS.photos && (
374|               <View style={{ gap: spacing.xs }}>
375|                 <Button title={t('checkin.photos.camera')} icon="camera-outline" variant="secondary" onPress={() => void pickPhoto('camera')} />
376|                 <Button title={t('checkin.photos.library')} icon="images-outline" variant="secondary" onPress={() => void pickPhoto('library')} />
377|               </View>
378|             )}
379|             {photos.length > 0 && !FEATURES.chat && <Small>{t('checkin.photos.sendOff')}</Small>}
380|             {photos.length > 0 && FEATURES.chat && (
381|               <>
382|                 <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
383|                   <Text style={{ flex: 1, color: c.text, ...type.bodyStrong }}>{t('checkin.photos.send', { coach: BRAND.coachName })}</Text>
384|                   <Switch value={sendPhotos} onValueChange={setSendPhotos} accessibilityLabel={t('checkin.photos.send', { coach: BRAND.coachName })} />
385|                 </View>
386|                 <Small>{sendPhotos ? t('checkin.photos.sendOn', { coach: BRAND.coachName }) : t('checkin.photos.sendOff')}</Small>
387|               </>
388|             )}
389|           </>
390|         )}
391|       </Card>
392| 
393|       {state === 'no_account' && <InfoNote text={t('chat.needAccount')} />}
394|       {state === 'off' && <InfoNote text={t('chat.off')} />}
395|       {state === 'unavailable' && <InfoNote icon="information-circle-outline" text={t('checkin.unavailable', { coach: BRAND.coachName })} />}
396|       {state === 'error' && <ErrorNote text={t('chat.sendError')} />}
397|       {state === 'photo_error' && <ErrorNote text={t('checkin.photos.error')} />}
398|       {state === 'too_long' && <ErrorNote text={t('checkin.tooLong')} />}
399|       {localPhotos === 'saved' && <InfoNote icon="images-outline" text={t('checkin.photos.savedLocal')} />}
400|       {localPhotos === 'failed' && <ErrorNote text={t('checkin.photos.localError')} />}
401|       {state === 'key_changed' && keyNotice && (
402|         <ErrorNote text={[t('coachKey.title'), t(keyNotice.text), keyNotice.code ? t('coachKey.code', { code: keyNotice.code }) : ''].filter(Boolean).join('\n')} />
403|       )}
404|       {confirming ? (
405|         <Card style={{ gap: spacing.sm }}>
406|           <InfoNote icon="lock-closed-outline" text={t('checkin.private', { coach: BRAND.coachName })} />
407|           <Button title={t('checkin.send', { coach: BRAND.coachName })} icon="send-outline" onPress={() => {
408|             setConfirming(false);
409|             void send();
410|           }} />
411|           <Button title={t('common.cancel')} variant="secondary" onPress={() => setConfirming(false)} />
412|         </Card>
413|       ) : (
414|         <Button title={t('checkin.send', { coach: BRAND.coachName })} icon="send-outline" onPress={() => setConfirming(true)} loading={state === 'sending'} />
415|       )}
416|       {FEATURES.chat && <CheckInReminderCard />}
417|     </Screen>
418|   );
419| }
```

### FILE: src/app/guide.tsx (commit e60ebc15)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { randomUUID } from 'expo-crypto';
  3| import * as Haptics from 'expo-haptics';
  4| import type { TFunction } from 'i18next';
  5| import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
  6| import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
  7| import { useTranslation } from 'react-i18next';
  8| import { AccessibilityInfo, ActivityIndicator, Alert, AppState, Pressable, View, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
  9| 
 10| import { GBody, GButton, GCard, GChip, GEyebrow, GPill, GSwitchRow, GTitle, GalaxyScreen } from '../components/Galaxy';
 11| import { ExerciseDemo, useDemoSlot } from '../components/ExerciseDemo';
 12| import { ExerciseImage } from '../components/ExerciseImage';
 13| import { DayRing } from '../components/GalaxyParts';
 14| import { Text } from '../components/typography';
 15| import { BRAND, FEATURES, PREVIEW_CONTENT } from '../config';
 16| import {
 17|   activateService,
 18|   deleteExampleService,
 19|   getBoughtGuide,
 20|   getExampleService,
 21|   lastServerTime,
 22|   listMarks,
 23|   logMeal,
 24|   setMark,
 25|   undoMeal,
 26|   type EventMeta,
 27|   type Mark,
 28|   type PlanService,
 29| } from '../db/planRepo';
 30| import { kvGet, kvSet } from '../db/repo';
 31| import { currentLocale } from '../i18n';
 32| import { getLinkedAccount } from '../lib/accountState';
 33| import { libraryAvailable } from '../lib/exerciseLibrary';
 34| import { plansActivate, plansDelete } from '../lib/api';
 35| import { effectiveNow, hasAccess } from '../lib/planSync';
 36| import { storeServiceAnswer, syncPlans } from '../lib/planSyncRunner';
 37| import { addDays, todayKey } from '../lib/dates';
 38| import { formatDateLong, formatNumber } from '../lib/format';
 39| import {
 40|   dateForDay,
 41|   dayForDate,
 42|   dayTarget,
 43|   exercise,
 44|   GUIDE_DAYS,
 45|   guideDay,
 46|   mealEntries,
 47|   mealFoods,
 48|   mealTarget,
 49|   mealTotals,
 50|   PORTION_FACTORS,
 51|   setTarget,
 52|   type GuideMeal,
 53|   type RoutineItem,
 54| } from '../lib/guideExample';
 55| import { CHARACTERS, DEFAULT_CHARACTER, EASIER_VIDEOS, guideVideo, isOnScreen, type ExerciseCharacter } from '../lib/exerciseVideos';
 56| import { formatRest, guideSummary, REST_SECONDS, restExtended, restLeft, showSummary } from '../lib/guideProgress';
 57| import type { GuideGoal } from '../lib/plans';
 58| import { productKind } from '../lib/plans';
 59| import type { Locale, MacroTotals } from '../lib/types';
 60| import { useApp } from '../store/app';
 61| import { font, spacing, type } from '../theme';
 62| import { galaxy } from '../theme/galaxy';
 63| import type { IconName } from '../components/ui';
 64| import { refreshTemplate } from '../lib/guideTemplateRuntime';
 65| import { tipText } from '../lib/guideTips';
 66| import { applyReminders, reminderTexts } from '../lib/notifications';
 67| import { retoDayParam } from '../lib/retoTips';
 68| import { timedUnit } from '../lib/workoutDisplay';
 69| 
 70| const MACROS_KV = 'guideShowMacros';
 71| 
 72| const PORTION_LABELS: Record<number, string> = { 0.5: '½', 0.75: '¾', 1: '1', 1.25: '1¼', 1.5: '1½' };
 73| 
 74| /** The icon of each meal of the day. */
 75| const MEAL_ICONS: Record<string, IconName> = { breakfast: 'cafe-outline', lunch: 'restaurant-outline', snack: 'nutrition-outline', dinner: 'moon-outline' };
 76| 
 77| /** One event for the queue: its own id, the signed-in account (if any) and the service's epoch (phase B). */
 78| async function newEvent(epoch = 0): Promise<EventMeta> {
 79|   const account = await getLinkedAccount();
 80|   return { id: randomUUID(), account: account?.appUserId ?? null, epoch, at: Date.now() };
 81| }
 82| 
 83| /**
 84|  * The 28-day guide, day by day (proposal v2, section 2; phase A), in the area's style: the EXAMPLE
 85|  * guide, with the day's two rings, «Lo comí» (a fixed copy in the diary, portion and undo), the routine
 86|  * as text cards and «day done». Every mark is an event in a queue that sends nothing yet.
 87|  */
 88| export default function GuideScreen() {
 89|   const { t, i18n } = useTranslation();
 90|   const locale = currentLocale();
 91|   const touchData = useApp((s) => s.touchData);
 92|   const [service, setService] = useState<PlanService | null | undefined>(undefined);
 93|   /** A challenge bought in the store (phase B) instead of the example, and whether it is within its signed «valid until». */
 94|   const [bought, setBought] = useState(false);
 95|   const [access, setAccess] = useState(true);
 96|   const [marks, setMarks] = useState<Record<string, Mark>>({});
 97|   const [showMacros, setShowMacros] = useState(true);
 98|   // «?day=N»: a tap on the day's tip notification (src/lib/retoTipTaps.ts) opens the challenge on that day.
 99|   const params = useLocalSearchParams<{ day?: string }>();
100|   const dayParam = retoDayParam(params.day);
101|   const [day, setDay] = useState<number | null>(dayParam);
102|   // A newer tap while the screen is open: the day follows it (set during render, not in an effect).
103|   const [seenDayParam, setSeenDayParam] = useState(dayParam);
104|   if (dayParam !== seenDayParam) {
105|     setSeenDayParam(dayParam);
106|     if (dayParam !== null) setDay(dayParam);
107|   }
108|   const [startTomorrow, setStartTomorrow] = useState(false);
109|   const [picking, setPicking] = useState<{ target: string; factor: number } | null>(null);
110|   const [busy, setBusy] = useState(false);
111|   const [error, setError] = useState(false);
112|   // Who shows the exercise videos: kept for this visit only, as there is no saved setting yet
113|   // (src/lib/exerciseVideos.ts, DEFAULT_CHARACTER). A saved preference would be read here.
114|   const [character, setCharacter] = useState<ExerciseCharacter>(DEFAULT_CHARACTER);
115|   const demo = useDemoSlot();
116|   /** The daily tips follow the challenge: planned again once it starts, and cancelled once it is removed (src/lib/retoTips.ts). */
117|   const replanTips = useCallback(() => applyReminders(useApp.getState().reminders, reminderTexts(t)).catch(() => undefined), [t]);
118|   /** Where each exercise card sits in the scroll, to pause a video that scrolls out of view. */
119|   const cardBoxes = useRef(new Map<string, { y: number; height: number }>());
120|   /** The rest between sets: the card that started it and when it ends. One at a time. */
121|   const [rest, setRest] = useState<{ card: string; endsAt: number } | null>(null);
122|   const clearRest = useCallback(() => setRest(null), []);
123| 
124|   const load = useCallback(async () => {
125|     try {
126|       // The challenge Marcos published, if any (guideTemplateRuntime.ts): checked and then used by guideDay.
127|       // Inside the try: if the stored template cannot be read, the screen says so (with «Reintentar») instead of spinning.
128|       await refreshTemplate();
129|       const account = FEATURES.plansStore ? ((await getLinkedAccount())?.appUserId ?? null) : null;
130|       const [real, macros, clock] = await Promise.all([account ? getBoughtGuide(account) : Promise.resolve(null), kvGet<unknown>(MACROS_KV), lastServerTime()]);
131|       // The example challenge is preview content: a store build only ever shows the bought one.
132|       const s = real ?? (FEATURES.plansPreview ? await getExampleService() : null);
133|       setBought(real !== null);
134|       // The phone's clock never goes back past the server's (planSync.effectiveNow).
135|       setAccess(!real || hasAccess(real, effectiveNow(Date.now(), clock)));
136|       setShowMacros(macros !== false);
137|       setService(s);
138|       setMarks(s ? await listMarks(s.id) : {});
139|       setError(false);
140|     } catch {
141|       setError(true);
142|     }
143|   }, []);
144| 
145|   useFocusEffect(
146|     useCallback(() => {
147|       void load();
148|       // Phase B: the queue goes out and what the server has comes back (another phone, a refund…).
149|       if (FEATURES.plansStore) void syncPlans().then(load);
150|     }, [load]),
151|   );
152| 
153|   // The preview (the example challenge) or a build that sells retos (the bought one; decision of 8 Dec 2026, L1-04).
154|   if (!FEATURES.plansPreview && !FEATURES.plansStore) return null;
155|   if (service === undefined) {
156|     return (
157|       <GalaxyScreen>
158|         {error ? (
159|           <>
160|             <ErrorLine text={t('plans.guide.error')} />
161|             <GButton variant="secondary" title={t('common.retry')} onPress={load} />
162|           </>
163|         ) : (
164|           <ActivityIndicator color={galaxy.food} style={{ marginTop: spacing.xxl }} />
165|         )}
166|       </GalaxyScreen>
167|     );
168|   }
169|   if (!service || productKind(service.product) !== 'guide') {
170|     return (
171|       <GalaxyScreen>
172|         <GTitle>{t('plans.guideTitle')}</GTitle>
173|         <GBody muted>{t('plans.guide.none')}</GBody>
174|       </GalaxyScreen>
175|     );
176|   }
177| 
178|   const goal = service.product === 'guide_bulk' ? 'bulk' : 'cut';
179|   const goalLabel = t(goal === 'cut' ? 'plans.product.cut' : 'plans.product.bulk');
180| 
181|   /** Runs one change, then reloads; a failure says so and changes nothing (each change is all or nothing). */
182|   const run = async (task: () => Promise<unknown>, touchesDiary = false) => {
183|     if (busy) return;
184|     setBusy(true);
185|     try {
186|       await task();
187|       if (touchesDiary) touchData();
188|       setError(false);
189|       if (bought) void syncPlans();
190|     } catch {
191|       setError(true);
192|     } finally {
193|       setBusy(false);
194|       await load();
195|     }
196|   };
197| 
198|   if (service.state === 'assigned' || !service.startDate) {
199|     const today = todayKey();
200|     return (
201|       <GalaxyScreen>
202|         <View style={{ gap: spacing.sm }}>
203|           <GEyebrow>{goalLabel}</GEyebrow>
204|           <GTitle>{t('plans.guideTitle')}</GTitle>
205|           <GBody muted>{t('plans.guide.pickStart')}</GBody>
206|         </View>
207|         {!bought && <GPill accent="gold" icon="flask-outline" label={t('plans.guide.exampleBadge')} />}
208|         <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: spacing.sm }}>
209|           <GChip grow label={t('plans.guide.startToday')} selected={!startTomorrow} onPress={() => setStartTomorrow(false)} />
210|           <GChip grow label={t('plans.guide.startTomorrow')} selected={startTomorrow} onPress={() => setStartTomorrow(true)} />
211|         </View>
212|         {error && <ErrorLine text={t('plans.guide.error')} />}
213|         <GButton
214|           title={t('plans.guide.start')}
215|           icon="flag-outline"
216|           loading={busy}
217|           onPress={() =>
218|             run(async () => {
219|               const day1 = startTomorrow ? addDays(today, 1) : today;
220|               if (!bought) await activateService(service.id, day1, Date.now());
221|               else {
222|                 // A bought challenge starts on the server; its signed answer is what is stored.
223|                 const answer = await plansActivate(service.id, day1);
224|                 if (!(await storeServiceAnswer(answer.service))) throw new Error('bad_signature');
225|               }
226|               void replanTips();
227|             })
228|           }
229|         />
230|       </GalaxyScreen>
231|     );
232|   }
233| 
234|   const today = todayKey();
235|   const startDate = service.startDate;
236|   const current = dayForDate(startDate, today);
237|   const shown = day ?? Math.min(Math.max(current, 1), GUIDE_DAYS);
238|   const date = dateForDay(startDate, shown);
239|   // Phase B: a bought challenge is used only within its signed «valid until» (7 days without the server).
240|   const future = shown > current || !access;
241|   const plan = guideDay(goal, shown);
242|   const dayDone = marks[dayTarget(shown)]?.done ?? false;
243| 
244|   const mealsDone = plan.meals.filter((m) => marks[mealTarget(shown, m.meal)]?.done).length;
245|   const setsTotal = plan.routine.reduce((n, r) => n + r.sets, 0);
246|   const setsDone = plan.routine.reduce((n, r, index) => n + Array.from({ length: r.sets }, (_, s) => marks[setTarget(shown, index, s + 1)]?.done).filter(Boolean).length, 0);
247|   const mealsLine = t('plans.guide.ringMeals', { done: mealsDone, total: plan.meals.length });
248|   const routineLine = t('plans.guide.ringRoutine', { done: setsDone, total: setsTotal });
249| 
250|   const toggleMacros = (value: boolean) => {
251|     setShowMacros(value);
252|     kvSet(MACROS_KV, value).catch(() => undefined);
253|   };
254| 
255|   const confirmDeleteData = () =>
256|     Alert.alert(t('plans.guide.deleteDataConfirm'), t('plans.guide.deleteDataText'), [
257|       { text: t('common.cancel'), style: 'cancel' },
258|       {
259|         text: t('plans.guide.deleteData'),
260|         style: 'destructive',
261|         onPress: () =>
262|           run(async () => {
263|             await plansDelete(service.id);
264|             await syncPlans();
265|             void replanTips();
266|             router.back();
267|           }),
268|       },
269|     ]);
270| 
271|   const confirmRemove = () =>
272|     Alert.alert(t('plans.guide.removeConfirm'), t('plans.guide.removeText'), [
273|       { text: t('common.cancel'), style: 'cancel' },
274|       {
275|         text: t('plans.guide.remove'),
276|         style: 'destructive',
277|         onPress: () =>
278|           run(async () => {
279|             await deleteExampleService(service.id);
280|             void replanTips();
281|             router.back();
282|           }),
283|       },
284|     ]);
285| 
286|   const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
287|     if (!demo.active) return;
288|     const box = cardBoxes.current.get(demo.active.split('|')[0]);
289|     const { contentOffset, layoutMeasurement } = event.nativeEvent;
290|     if (box && !isOnScreen(box.y, box.height, contentOffset.y, layoutMeasurement.height)) demo.stop();
291|   };
292|   const goToDay = (next: number) => {
293|     demo.stop();
294|     setRest(null);
295|     setDay(next);
296|   };
297|   const chooseCharacter = (next: ExerciseCharacter) => {
298|     demo.stop();
299|     setCharacter(next);
300|   };
301|   const hasVideos = plan.routine.some((item) => guideVideo(item.exercise, character));
302| 
303|   return (
304|     <GalaxyScreen onScroll={onScroll}>
305|       <View style={{ gap: spacing.xs }}>
306|         <GEyebrow>{`${t('plans.guideTitle')} · ${goalLabel}`}</GEyebrow>
307|         <GTitle>{t('plans.guide.dayOf', { day: shown, total: GUIDE_DAYS })}</GTitle>
308|         <GBody muted>{formatDateLong(date, locale)}</GBody>
309|       </View>
310|       {!bought && <GPill accent="gold" icon="flask-outline" label={t('plans.guide.exampleBadge')} />}
311|       {bought && !access && <ErrorLine text={t('plans.guide.offlineTooLong')} />}
312|       {current < 1 && <GBody muted>{t('plans.guide.notStarted', { date: formatDateLong(startDate, locale) })}</GBody>}
313|       {/* The day's tip (also the 8:00 notification, src/lib/retoTips.ts), at the top of every day. */}
314|       {plan.tip && tipText(plan.tip, locale) !== '' && (
315|         <GCard accent="health">
316|           <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingLeft: spacing.xs }}>
317|             <Ionicons name="bulb-outline" size={18} color={galaxy.healthText} accessibilityElementsHidden importantForAccessibility="no" />
318|             <Text style={{ color: galaxy.healthText, ...type.overline }} accessibilityRole="header">
319|               {t('plans.guide.tipTitle')}
320|             </Text>
321|           </View>
322|           <Text style={{ color: galaxy.text, ...type.body, paddingLeft: spacing.xs }}>{tipText(plan.tip, locale)}</Text>
323|         </GCard>
324|       )}
325|       {showSummary(current, marks) && <SummaryCard goal={goal} marks={marks} finished={current > GUIDE_DAYS} />}
326|       {/* Marcos's message for this day (written once in his program); not shown before the day arrives. */}
327|       {plan.message && shown <= current && (
328|         <GCard accent="gold">
329|           <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingLeft: spacing.xs }}>
330|             <Ionicons name="chatbubble-ellipses-outline" size={18} color={galaxy.gold} accessibilityElementsHidden importantForAccessibility="no" />
331|             <Text style={{ color: galaxy.gold, fontSize: font.small, fontWeight: '600', letterSpacing: 1 }} accessibilityRole="header">
332|               {t('plans.guide.coachMessage', { coach: BRAND.coachName })}
333|             </Text>
334|           </View>
335|           <GBody>{plan.message}</GBody>
336|         </GCard>
337|       )}
338| 
339|       <DayRing
340|         day={shown}
341|         meals={mealsDone / plan.meals.length}
342|         routine={setsTotal ? setsDone / setsTotal : 0}
343|         dayWord={t('plans.guide.ringDay')}
344|         ofTotal={t('plans.guide.ringOf', { total: GUIDE_DAYS })}
345|         label={`${t('plans.guide.dayOf', { day: shown, total: GUIDE_DAYS })}. ${mealsLine}. ${routineLine}.`}
346|       />
347|       <View style={{ flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: spacing.lg }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
348|         <Legend color={galaxy.food} icon="restaurant-outline" text={mealsLine} />
349|         <Legend color={galaxy.moveText} icon="barbell-outline" text={routineLine} />
350|       </View>
351| 
352|       <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
353|         <NavButton icon="chevron-back" label={t('plans.guide.prevDay')} disabled={shown <= 1} onPress={() => goToDay(shown - 1)} />
354|         <Text style={{ color: galaxy.text, fontSize: font.body, fontWeight: '600' }}>{shown === current ? t('plans.guide.today') : t('plans.guide.dayShort', { day: shown })}</Text>
355|         <NavButton icon="chevron-forward" label={t('plans.guide.nextDay')} disabled={shown >= GUIDE_DAYS} onPress={() => goToDay(shown + 1)} />
356|       </View>
357| 
358|       <GSwitchRow title={t('plans.guide.showMacros')} subtitle={t('plans.guide.showMacrosHint')} value={showMacros} onValueChange={toggleMacros} />
359|       {showMacros && <TotalsLine totals={plan.meals.reduce((acc, m) => add(acc, mealTotals(m, locale)), zero())} label={t('plans.guide.dayTotal')} />}
360|       {error && <ErrorLine text={t('plans.guide.error')} />}
361| 
362|       {plan.meals.map((meal) => {
363|         const target = mealTarget(shown, meal.meal);
364|         const done = marks[target]?.done ?? false;
365|         const open = picking?.target === target;
366|         const mealName = t(`plans.guide.meals.${meal.meal}`);
367|         return (
368|           <MealCard key={target} meal={meal} locale={locale} showMacros={showMacros} done={done}>
369|             {future ? (
370|               <GBody muted size={font.small}>
371|                 {t('plans.guide.notYet')}
372|               </GBody>
373|             ) : done ? (
374|               <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, flexWrap: 'wrap' }}>
375|                 <GPill accent="health" icon="checkmark-circle-outline" label={t('plans.guide.logged')} />
376|                 <GButton
377|                   small
378|                   variant="secondary"
379|                   title={t('common.undo')}
380|                   accessibilityLabel={t('plans.guide.undoMeal', { meal: mealName })}
381|                   disabled={busy}
382|                   onPress={() => run(async () => undoMeal(service.id, target, await newEvent(service.epoch)), true)}
383|                 />
384|               </View>
385|             ) : open ? (
386|               <View style={{ gap: spacing.sm }}>
387|                 <Text style={{ color: galaxy.text, fontSize: font.small, fontWeight: '600' }}>{t('plans.guide.portion')}</Text>
388|                 <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
389|                   {PORTION_FACTORS.map((f) => (
390|                     <GChip
391|                       key={f}
392|                       label={PORTION_LABELS[f]}
393|                       accessibilityLabel={t('plans.guide.portionLabel', { factor: formatNumber(f, locale, 2) })}
394|                       selected={picking.factor === f}
395|                       onPress={() => setPicking({ target, factor: f })}
396|                     />
397|                   ))}
398|                 </View>
399|                 {showMacros && <TotalsLine totals={mealTotals(meal, locale, picking.factor)} />}
400|                 <GButton
401|                   title={t('plans.guide.logIt')}
402|                   icon="checkmark"
403|                   loading={busy}
404|                   onPress={() =>
405|                     run(async () => {
406|                       await logMeal(service.id, target, mealEntries(meal, date, locale, picking.factor), await newEvent(service.epoch));
407|                       setPicking(null);
408|                     }, true)
409|                   }
410|                 />
411|                 <GButton variant="ghost" title={t('common.cancel')} onPress={() => setPicking(null)} />
412|               </View>
413|             ) : (
414|               <GButton title={t('plans.guide.ateIt')} icon="restaurant-outline" accessibilityLabel={t('plans.guide.ateItLabel', { meal: mealName })} onPress={() => setPicking({ target, factor: 1 })} />
415|             )}
416|           </MealCard>
417|         );
418|       })}
419| 
420|       <GTitle size={font.title}>{t(plan.rest ? 'plans.guide.restTitle' : 'plans.guide.routineTitle')}</GTitle>
421|       <GPill accent="food" icon="hand-left-outline" label={t('plans.guide.painStop')} />
422|       {hasVideos && (
423|         <View style={{ gap: spacing.xs }}>
424|           <Text accessibilityRole="header" style={{ color: galaxy.text, fontSize: font.small, fontWeight: '600' }}>
425|             {t('plans.demo.characterTitle')}
426|           </Text>
427|           <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: spacing.sm }}>
428|             {CHARACTERS.map((c) => (
429|               <GChip key={c} grow label={t(`plans.demo.characters.${c}`)} selected={character === c} onPress={() => chooseCharacter(c)} />
430|             ))}
431|           </View>
432|           <GBody muted size={font.small}>
433|             {t('plans.demo.note')}
434|           </GBody>
435|         </View>
436|       )}
437|       {plan.routine.map((item, index) => {
438|         const cardKey = `${shown}-${index}`;
439|         return (
440|           <View key={cardKey} onLayout={(e: LayoutChangeEvent) => cardBoxes.current.set(cardKey, { y: e.nativeEvent.layout.y, height: e.nativeEvent.layout.height })}>
441|             <ExerciseCard
442|               item={item}
443|               locale={locale}
444|               future={future}
445|               character={character}
446|               demoKey={cardKey}
447|               demoActive={demo.active}
448|               onDemoPlay={demo.play}
449|               onDemoStop={demo.stop}
450|               done={(set) => marks[setTarget(shown, index, set)]?.done ?? false}
451|               onToggle={(set, value) =>
452|                 run(async () => {
453|                   await setMark(service.id, setTarget(shown, index, set), value, await newEvent(service.epoch));
454|                   // A set done, with more to go today: the rest starts by itself.
455|                   if (value && setsDone + 1 < setsTotal) setRest({ card: cardKey, endsAt: Date.now() + REST_SECONDS * 1000 });
456|                 })
457|               }
458|               restEndsAt={rest?.card === cardKey ? rest.endsAt : null}
459|               onRestExtend={() => setRest((r) => (r ? { ...r, endsAt: restExtended(r.endsAt, Date.now()) } : r))}
460|               onRestEnd={clearRest}
461|             />
462|           </View>
463|         );
464|       })}
465|       {libraryAvailable() && <GButton variant="ghost" small icon="library-outline" title={t('plans.library.open')} onPress={() => router.push('/exercises')} />}
466| 
467|       {!future && (
468|         <GButton
469|           title={t(dayDone ? 'plans.guide.dayDoneUndo' : 'plans.guide.dayDone')}
470|           icon={dayDone ? 'checkmark-done' : 'flag-outline'}
471|           variant={dayDone ? 'secondary' : 'primary'}
472|           disabled={busy}
473|           onPress={() => run(async () => setMark(service.id, dayTarget(shown), !dayDone, await newEvent(service.epoch)))}
474|         />
475|       )}
476| 
477|       {bought ? (
478|         <GButton variant="ghost" title={t('plans.guide.deleteData')} icon="trash-outline" onPress={confirmDeleteData} />
479|       ) : (
480|         <>
481|           {PREVIEW_CONTENT && (
482|             <GBody muted size={font.small}>
483|               {PREVIEW_CONTENT.exampleNote('guide', i18n.language.startsWith('en'))}
484|             </GBody>
485|           )}
486|           <GButton variant="ghost" title={t('plans.guide.remove')} icon="trash-outline" onPress={confirmRemove} />
487|         </>
488|       )}
489|     </GalaxyScreen>
490|   );
491| }
492| 
493| const zero = (): MacroTotals => ({ kcal: 0, protein: 0, carbs: 0, fat: 0 });
494| const add = (a: MacroTotals, b: MacroTotals): MacroTotals => ({ kcal: a.kcal + b.kcal, protein: a.protein + b.protein, carbs: a.carbs + b.carbs, fat: a.fat + b.fat });
495| 
496| function TotalsLine({ totals, label }: { totals: MacroTotals; label?: string }) {
497|   const { t } = useTranslation();
498|   const text = t('plans.guide.totals', {
499|     kcal: Math.round(totals.kcal),
500|     protein: Math.round(totals.protein),
501|     carbs: Math.round(totals.carbs),
502|     fat: Math.round(totals.fat),
503|   });
504|   return <Text style={{ color: galaxy.textMuted, fontSize: font.meta }}>{label ? `${label}: ${text}` : text}</Text>;
505| }
506| 
507| function ErrorLine({ text }: { text: string }) {
508|   return (
509|     <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'center' }}>
510|       <Ionicons name="alert-circle-outline" size={20} color={galaxy.food} accessibilityElementsHidden importantForAccessibility="no" />
511|       <Text style={{ flex: 1, color: galaxy.text, fontSize: font.small }}>{text}</Text>
512|     </View>
513|   );
514| }
515| 
516| function Legend({ color, icon, text }: { color: string; icon: IconName; text: string }) {
517|   return (
518|     <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
519|       <Ionicons name={icon} size={16} color={color} accessibilityElementsHidden importantForAccessibility="no" />
520|       <Text style={{ color: galaxy.text, fontSize: font.small, fontWeight: '600' }}>{text}</Text>
521|     </View>
522|   );
523| }
524| 
525| function NavButton({ icon, label, disabled, onPress }: { icon: IconName; label: string; disabled: boolean; onPress: () => void }) {
526|   return (
527|     <Pressable
528|       onPress={onPress}
529|       disabled={disabled}
530|       accessibilityRole="button"
531|       accessibilityLabel={label}
532|       accessibilityState={{ disabled }}
533|       style={({ pressed }) => ({
534|         width: 48,
535|         height: 48,
536|         borderRadius: 15,
537|         borderWidth: 1,
538|         borderColor: galaxy.border,
539|         backgroundColor: galaxy.card,
540|         alignItems: 'center',
541|         justifyContent: 'center',
542|         opacity: disabled ? 0.4 : pressed ? 0.7 : 1,
543|       })}
544|     >
545|       <Ionicons name={icon} size={22} color={galaxy.food} accessibilityElementsHidden importantForAccessibility="no" />
546|     </Pressable>
547|   );
548| }
549| 
550| function MealCard({ meal, locale, showMacros, done, children }: { meal: GuideMeal; locale: Locale; showMacros: boolean; done: boolean; children: ReactNode }) {
551|   const { t } = useTranslation();
552|   const foods = mealFoods(meal, locale);
553|   return (
554|     <GCard accent={done ? 'health' : 'food'}>
555|       <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingLeft: spacing.xs }}>
556|         <Ionicons name={MEAL_ICONS[meal.meal] ?? 'restaurant-outline'} size={18} color={galaxy.food} accessibilityElementsHidden importantForAccessibility="no" />
557|         <Text style={{ color: galaxy.food, fontSize: font.small, fontWeight: '600', letterSpacing: 1 }} accessibilityRole="header">
558|           {t(`plans.guide.meals.${meal.meal}`).toUpperCase()}
559|         </Text>
560|       </View>
561|       <View style={{ gap: 4, paddingLeft: spacing.xs }}>
562|         {foods.map((f) => (
563|           <Text key={f.food} style={{ color: galaxy.text, fontSize: font.body }}>
564|             {t('plans.guide.foodLine', { name: f.name, grams: f.grams })}
565|           </Text>
566|         ))}
567|       </View>
568|       {showMacros && <TotalsLine totals={mealTotals(meal, locale)} />}
569|       {children}
570|     </GCard>
571|   );
572| }
573| 
574| function prescription(item: RoutineItem, t: TFunction): string {
575|   const each = item.minutes ? t('plans.guide.minutes', { count: item.minutes }) : item.seconds ? t('plans.guide.seconds', { count: item.seconds }) : String(item.reps ?? '');
576|   const base = `${item.sets} × ${each}`;
577|   return item.perSide ? `${base} ${t('plans.guide.perSide')}` : base;
578| }
579| 
580| function ExerciseCard({
581|   item,
582|   locale,
583|   future,
584|   character,
585|   demoKey,
586|   demoActive,
587|   onDemoPlay,
588|   onDemoStop,
589|   done,
590|   onToggle,
591|   restEndsAt,
592|   onRestExtend,
593|   onRestEnd,
594| }: {
595|   item: RoutineItem;
596|   locale: Locale;
597|   future: boolean;
598|   character: ExerciseCharacter;
599|   demoKey: string;
600|   demoActive: string | null;
601|   onDemoPlay: (key: string) => void;
602|   onDemoStop: () => void;
603|   done: (set: number) => boolean;
604|   onToggle: (set: number, value: boolean) => void;
605|   restEndsAt: number | null;
606|   onRestExtend: () => void;
607|   onRestEnd: () => void;
608| }) {
609|   const { t } = useTranslation();
610|   const [easier, setEasier] = useState(false);
611|   const ex = exercise(item.exercise);
612|   if (!ex) return null;
613|   const sets = Array.from({ length: item.sets }, (_, i) => i + 1);
614|   const name = ex.name[locale];
615|   const rx = prescription(item, t);
616|   const canEasier = EASIER_VIDEOS[item.exercise] !== undefined;
617|   const video = guideVideo(item.exercise, character, easier && canEasier);
618|   const key = `${demoKey}|${character}|${easier ? 'easier' : 'standard'}`;
619|   const details = () => router.push({ pathname: '/exercise', params: { guide: item.exercise, rx, character, easier: easier ? '1' : '0' } });
620|   const toggleEasier = () => {
621|     if (demoActive?.startsWith(`${demoKey}|`)) onDemoStop();
622|     setEasier(!easier);
623|   };
624| 
625|   return (
626|     <GCard accent="move">
627|       {video ? (
628|         <>
629|           {/* The video (owner's request, 4 October 2026): the still first, the demonstration when asked. */}
630|           <ExerciseDemo
631|             media={video}
632|             label={easier ? t('plans.demo.easierName', { exercise: name }) : name}
633|             active={demoActive === key}
634|             onPlay={() => onDemoPlay(key)}
635|             onStop={onDemoStop}
636|           />
637|           <View style={{ gap: 4, paddingLeft: spacing.xs }}>
638|             <Text style={{ color: galaxy.text, fontSize: font.large, fontWeight: '600' }} accessibilityRole="header">
639|               {name}
640|             </Text>
641|             <Text style={{ color: galaxy.moveText, fontSize: font.body, fontWeight: '600' }}>{rx}</Text>
642|           </View>
643|           {canEasier && (
644|             <View style={{ flexDirection: 'row' }}>
645|               <GChip icon={easier ? 'checkmark' : 'swap-horizontal-outline'} label={t('plans.demo.easier')} selected={easier} onPress={toggleEasier} accessibilityLabel={t('plans.demo.easierLabel', { exercise: name })} />
646|             </View>
647|           )}
648|         </>
649|       ) : (
650|         <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start', paddingLeft: spacing.xs }}>
651|           {/* No video for this exercise: its drawing, which opens its page. */}
652|           <Pressable
653|             onPress={details}
654|             accessibilityRole="button"
655|             accessibilityLabel={t('plans.exercise.open', { exercise: name })}
656|             style={({ pressed }) => ({ width: 80, height: 80, borderRadius: 17, borderWidth: 2, borderColor: `${galaxy.move}AA`, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.8 : 1 })}
657|           >
658|             <ExerciseImage id={ex.library} size={76} radius={15} />
659|             <View style={{ position: 'absolute', right: 4, top: 4, width: 24, height: 24, borderRadius: 12, backgroundColor: galaxy.button, alignItems: 'center', justifyContent: 'center' }}>
660|               <Ionicons name="play" size={13} color={galaxy.onButton} style={{ marginLeft: 2 }} accessibilityElementsHidden importantForAccessibility="no" />
661|             </View>
662|           </Pressable>
663|           <View style={{ flex: 1, gap: 4 }}>
664|             <Text style={{ color: galaxy.text, fontSize: font.large, fontWeight: '600' }} accessibilityRole="header">
665|               {name}
666|             </Text>
667|             <Text style={{ color: galaxy.moveText, fontSize: font.body, fontWeight: '600' }}>{rx}</Text>
668|             <Text style={{ color: galaxy.textMuted, fontSize: font.meta }}>{t('plans.exercise.tapHint')}</Text>
669|           </View>
670|         </View>
671|       )}
672|       <Text style={{ color: galaxy.text, fontSize: font.small, lineHeight: Math.round(font.small * 1.45), paddingLeft: spacing.xs }}>{ex.how[locale]}</Text>
673|       {video && <GButton variant="ghost" small icon="body-outline" title={t('plans.demo.details')} accessibilityLabel={t('plans.exercise.open', { exercise: name })} onPress={details} />}
674|       {future ? (
675|         <GBody muted size={font.small}>
676|           {t('plans.guide.notYet')}
677|         </GBody>
678|       ) : (
679|         <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
680|           {sets.map((set) => {
681|             const on = done(set);
682|             return (
683|               <GChip
684|                 key={set}
685|                 icon={on ? 'checkmark' : undefined}
686|                 label={t('plans.guide.set', { n: set })}
687|                 accessibilityLabel={t('plans.guide.setLabel', { n: set, exercise: name })}
688|                 selected={on}
689|                 onPress={() => onToggle(set, !on)}
690|               />
691|             );
692|           })}
693|         </View>
694|       )}
695|       {!future && (
696|         <GButton
697|           variant="ghost"
698|           small
699|           icon="create-outline"
700|           title={timedUnit(item.exercise) ? t('workout.guideLinkTimed') : t('workout.guideLink')}
701|           accessibilityLabel={
702|             timedUnit(item.exercise) ? t('workout.guideLinkTimedA11y', { exercise: name }) : t('workout.guideLinkA11y', { exercise: name })
703|           }
704|           onPress={() => router.push({ pathname: '/workout-exercise', params: { id: item.exercise, source: 'guide' } })}
705|         />
706|       )}
707|       {restEndsAt !== null && !future && <RestTimer endsAt={restEndsAt} onExtend={onRestExtend} onEnd={onRestEnd} />}
708|     </GCard>
709|   );
710| }
711| 
712| /**
713|  * The rest between sets: counts down from the clock (a phone that sleeps loses nothing), «+15 s» and
714|  * «Saltar». At zero it vibrates once, tells the screen reader, says «on to the next set» and goes away.
715|  */
716| export function RestTimer({ endsAt, onExtend, onEnd }: { endsAt: number; onExtend: () => void; onEnd: () => void }) {
717|   const { t } = useTranslation();
718|   const [now, setNow] = useState(() => Date.now());
719|   const left = restLeft(endsAt, now);
720|   const ended = left === 0;
721|   const completion = useRef<{ deadline: number; dismissAt: number } | null>(null);
722|   const callbacks = useRef({ onEnd, t });
723|   useEffect(() => { callbacks.current = { onEnd, t }; }, [onEnd, t]);
724| 
725|   useFocusEffect(useCallback(() => {
726|     let timer: ReturnType<typeof setTimeout> | undefined;
727|     let active = false;
728|     const stop = () => {
729|       active = false;
730|       if (timer !== undefined) clearTimeout(timer);
731|       timer = undefined;
732|     };
733|     const tick = () => {
734|       if (!active) return;
735|       const current = Date.now();
736|       const remaining = restLeft(endsAt, current);
737|       setNow((previous) => restLeft(endsAt, previous) === remaining ? previous : current);
738|       if (remaining > 0) {
739|         const nextSecond = endsAt - (remaining - 1) * 1000;
740|         timer = setTimeout(tick, Math.max(1, nextSecond - current));
741|         return;
742|       }
743|       if (completion.current?.deadline !== endsAt) {
744|         completion.current = { deadline: endsAt, dismissAt: current + 4000 };
745|         Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
746|         AccessibilityInfo.announceForAccessibility(callbacks.current.t('plans.guide.restDone'));
747|       }
748|       timer = setTimeout(() => {
749|         if (active) callbacks.current.onEnd();
750|       }, Math.max(0, completion.current.dismissAt - current));
751|     };
752|     const subscription = AppState.addEventListener('change', (state) => {
753|       stop();
754|       if (state === 'active') {
755|         active = true;
756|         tick();
757|       }
758|     });
759|     if (AppState.currentState === 'active' || AppState.currentState == null) {
760|       active = true;
761|       tick();
762|     }
763|     return () => { stop(); subscription.remove(); };
764|   }, [endsAt]));
765| 
766|   const time = formatRest(left);
767|   return (
768|     <View
769|       style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap', paddingLeft: spacing.xs }}
770|       accessibilityLabel={ended ? t('plans.guide.restDone') : t('plans.guide.restLabel', { time })}
771|     >
772|       <Ionicons name={ended ? 'checkmark-circle-outline' : 'timer-outline'} size={22} color={ended ? galaxy.health : galaxy.moveText} accessibilityElementsHidden importantForAccessibility="no" />
773|       {ended ? (
774|         <Text style={{ flex: 1, color: galaxy.healthText, fontSize: font.body, fontWeight: '600' }}>{t('plans.guide.restDone')}</Text>
775|       ) : (
776|         <>
777|           <Text style={{ color: galaxy.textMuted, fontSize: font.small, fontWeight: '600' }}>{t('plans.guide.rest')}</Text>
778|           <Text style={{ flex: 1, color: galaxy.text, fontSize: font.large, fontWeight: '600', fontVariant: ['tabular-nums'] }}>{time}</Text>
779|           <GButton small variant="secondary" title={t('plans.guide.restAdd')} accessibilityLabel={t('plans.guide.restAddLabel')} onPress={onExtend} />
780|           <GButton small variant="ghost" title={t('plans.guide.restSkip')} accessibilityLabel={t('plans.guide.restSkipLabel')} onPress={onEnd} />
781|         </>
782|       )}
783|     </View>
784|   );
785| }
786| 
787| /** What the person did in the challenge: shown once its days are over, or as soon as the last day is done. */
788| function SummaryCard({ goal, marks, finished }: { goal: GuideGoal; marks: Record<string, Mark>; finished: boolean }) {
789|   const { t } = useTranslation();
790|   const s = guideSummary(goal, marks);
791|   const lines = [
792|     t('plans.guide.summaryDays', { done: s.daysDone, total: GUIDE_DAYS }),
793|     t('plans.guide.summaryMeals', { done: s.mealsDone, total: s.mealsTotal }),
794|     t('plans.guide.summarySets', { done: s.setsDone, total: s.setsTotal }),
795|     t('plans.guide.summaryStreak', { count: s.bestStreak }),
796|   ];
797|   return (
798|     <GCard accent="gold">
799|       <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingLeft: spacing.xs }}>
800|         <Ionicons name="trophy-outline" size={22} color={galaxy.gold} accessibilityElementsHidden importantForAccessibility="no" />
801|         <Text accessibilityRole="header" style={{ flex: 1, color: galaxy.text, fontSize: font.large, fontWeight: '600' }}>
802|           {t('plans.guide.summaryTitle')}
803|         </Text>
804|       </View>
805|       {finished && (
806|         <GBody muted size={font.small}>
807|           {t('plans.guide.finished')}
808|         </GBody>
809|       )}
810|       <View style={{ gap: 4, paddingLeft: spacing.xs }}>
811|         {lines.map((line) => (
812|           <Text key={line} style={{ color: galaxy.text, fontSize: font.body }}>
813|             {line}
814|           </Text>
815|         ))}
816|       </View>
817|       <GBody muted size={font.small}>
818|         {t('plans.guide.summaryNote')}
819|       </GBody>
820|     </GCard>
821|   );
822| }
```

### FILE: src/app/intake.tsx (commit 63238f42)
```tsx
  1| import { router, useLocalSearchParams } from 'expo-router';
  2| import { useEffect, useMemo, useRef, useState } from 'react';
  3| import { useTranslation } from 'react-i18next';
  4| import { View } from 'react-native';
  5| 
  6| import { ErrorNote } from '../components/ui';
  7| import { FormActionPair, FormAlert, FormBadge, FormButton, FormChoice, FormField, FormHeading, FormScreen, FormSectionTitle, FormState, FormText, useFormTokens } from '../components/formEditorial';
  8| import { BRAND, FEATURES } from '../config';
  9| import { getService } from '../db/planRepo';
 10| import { getLinkedAccount } from '../lib/accountState';
 11| import { ApiError, plansIntake } from '../lib/api';
 12| import { chatDeps } from '../lib/chatDeps';
 13| import { clearIntakeDraft, loadIntakeDraft, saveIntakeDraft, type IntakeDraftStore } from '../lib/intakeDraft';
 14| import { intakeDraftStore } from '../lib/intakeDraftSecure';
 15| import { answerText, cleanAnswer, type Answer, type Question } from '../lib/intakeForm';
 16| import { allProvisionalQuestions, intakeConfirmation, provisionalQuestions } from '../lib/intakeQuestions';
 17| import { sendIntake } from '../lib/intakeSend';
 18| import { coachKeyNotice } from '../lib/coachKeyPin';
 19| import { syncPlans } from '../lib/planSyncRunner';
 20| import { kvSet } from '../db/repo';
 21| import { currentLocale } from '../i18n';
 22| import { formatDateLongInline } from '../lib/format';
 23| import { planDeliveryDate, planDueKey } from '../lib/planDelivery';
 24| import { offerPlanPush, planPushTexts, type PlanPushResult } from '../lib/planPush';
 25| 
 26| /*
 27|  * The health form of a personalized plan (docs/FASE_C_PLAN_PERSONALIZADO.md): one question per screen, a review of
 28|  * the answers, the confirmation that Marcos is not a doctor or a nutritionist, and «Enviar». The answers are sealed
 29|  * on this phone (src/lib/intakeSend.ts); the server only stores the box. Behind FEATURES.plansStore or plansPreview.
 30|  *
 31|  * TODO(Fase C): the questions (src/lib/intakeQuestions.ts, texts in the translations) are provisional. When Marcos approves
 32|  * the reviewed questionnaire (formulario-salud.json and cuestionario-plan.json, package D of docs/INSTRUCTIVO_CHATGPT_2026-11-24.md),
 33|  * load them from there with parseQuestions().
 34|  */
 35| 
 36| /** The draft stays on this phone, in the secure storage (src/lib/intakeDraftSecure.ts), never in a backup. */
 37| const draftStore: IntakeDraftStore = intakeDraftStore;
 38| /** The states in which the form can still be sent (server: a plan in form_pending or in_review). */
 39| const FORM_STATES: readonly string[] = ['form_pending', 'in_review'];
 40| 
 41| type Problem = 'coachKey' | 'keyRequired' | 'chatOff' | 'wrongState' | 'notFound' | 'rateLimited' | 'offline' | 'error' | 'missing' | 'invalid';
 42| type Loaded = 'loading' | 'failed' | 'missing' | 'closed' | 'ok';
 43| 
 44| export default function IntakeScreen() {
 45|   const { t, i18n } = useTranslation();
 46|   const locale = i18n.language === 'en' ? 'en' : 'es';
 47|   const QUESTIONS = useMemo(() => provisionalQuestions(locale), [locale]);
 48|   const params = useLocalSearchParams<{ serviceId?: string }>();
 49|   const serviceId = typeof params.serviceId === 'string' ? params.serviceId : '';
 50|   const coach = BRAND.coachName.split(' ')[0];
 51|   const [loaded, setLoaded] = useState<Loaded>('loading');
 52|   /** Bumped by «Reintentar» to read the plan and the saved draft again. */
 53|   const [attempt, setAttempt] = useState(0);
 54|   const [linked, setLinked] = useState<boolean | null>(null);
 55|   const [step, setStep] = useState(0);
 56|   const [answers, setAnswers] = useState<Record<string, unknown>>({});
 57|   const [confirmed, setConfirmed] = useState(false);
 58|   const [sending, setSending] = useState(false);
 59|   const [problem, setProblem] = useState<Problem | null>(null);
 60|   // The coach's key did not match (src/lib/coachKeyPin.ts): which warning, and the safety code that arrived.
 61|   const [keyNotice, setKeyNotice] = useState<ReturnType<typeof coachKeyNotice>>(null);
 62|   const [sent, setSent] = useState(false);
 63|   /** The last day the plan arrives (2 business days from the form, Dominican time), and the notification answer. */
 64|   const [dueBy, setDueBy] = useState<string | null>(null);
 65|   const [push, setPush] = useState<PlanPushResult | null>(null);
 66|   const [returnToReview, setReturnToReview] = useState(false);
 67|   const [askClear, setAskClear] = useState(false);
 68|   // True only once the storage confirmed the write of the LATEST answers: every edit clears it, and only the save that
 69|   // belongs to the current answers can set it again. «Saved on this phone» is never said without it.
 70|   const [draftOk, setDraftOk] = useState(false);
 71|   // The validation notice waits for the person to touch the answer or to try to continue.
 72|   const [tried, setTried] = useState(false);
 73|   const k = useFormTokens();
 74|   // The draft is only written after the saved one has been read back, and never once the form is sent.
 75|   const draftReady = useRef(false);
 76| 
 77|   useEffect(() => {
 78|     let live = true;
 79|     // `loadIntakeDraft` answers «no draft» when the storage cannot be read: tell that apart, so a failed read never
 80|     // lets the next edit write over the draft that is still saved.
 81|     let draftUnreadable = false;
 82|     const readableStore: IntakeDraftStore = {
 83|       ...draftStore,
 84|       get: async (key) => {
 85|         try {
 86|           return await draftStore.get(key);
 87|         } catch (error) {
 88|           draftUnreadable = true;
 89|           throw error;
 90|         }
 91|       },
 92|     };
 93|     Promise.all([getLinkedAccount(), serviceId ? getService(serviceId) : Promise.resolve(null), serviceId ? loadIntakeDraft(readableStore, serviceId, QUESTIONS, allProvisionalQuestions()) : Promise.resolve(null)])
 94|       .then(([account, service, draft]) => {
 95|         if (!live) return;
 96|         if (draftUnreadable) throw new Error('draft unreadable');
 97|         if (draft) {
 98|           setAnswers(draft.answers);
 99|           setStep(draft.step);
100|         }
101|         draftReady.current = true;
102|         setLinked(!!account);
103|         setLoaded(!service ? 'missing' : FORM_STATES.includes(service.state) ? 'ok' : 'closed');
104|       })
105|       .catch(() => {
106|         // A read that failed is not «this plan does not exist»: say so and offer to read it again. The draft is untouched.
107|         if (live) setLoaded('failed');
108|       });
109|     return () => {
110|       live = false;
111|     };
112|   }, [serviceId, QUESTIONS, attempt]);
113| 
114|   useEffect(() => {
115|     if (!draftReady.current || sent || !serviceId) return;
116|     let live = true;
117|     // A new version of the answers is being saved: an earlier confirmation says nothing about it.
118|     setDraftOk(false);
119|     void saveIntakeDraft(draftStore, serviceId, QUESTIONS, answers, step).then((ok) => {
120|       if (live) setDraftOk(ok);
121|     });
122|     return () => {
123|       live = false;
124|     };
125|   }, [answers, step, sent, serviceId, QUESTIONS]);
126| 
127|   if (!(FEATURES.plansStore || FEATURES.plansPreview)) return null;
128| 
129|   const total = QUESTIONS.length;
130|   const summary = step === total;
131|   const current = QUESTIONS[step];
132| 
133|   /** The answer as the server will read it, or null when it is empty, or `false` when it does not fit. */
134|   const check = (q: Question): { ok: true; value: Answer | null } | { ok: false } => {
135|     try {
136|       return { ok: true, value: cleanAnswer(q, answers[q.id]) };
137|     } catch {
138|       return { ok: false };
139|     }
140|   };
141|   /** Can go on: a valid answer, or an empty optional question. */
142|   const passes = (q: Question) => {
143|     const c = check(q);
144|     return c.ok && (c.value !== null || !q.obligatoria);
145|   };
146|   const allPass = QUESTIONS.every(passes);
147| 
148|   const setAnswer = (id: string, value: unknown) => {
149|     setAnswers((a) => ({ ...a, [id]: value }));
150|     setDraftOk(false);
151|     setProblem(null);
152|     setTried(true);
153|   };
154| 
155|   const toggleMulti = (id: string, option: string) => {
156|     const list = Array.isArray(answers[id]) ? (answers[id] as string[]) : [];
157|     setAnswer(id, list.includes(option) ? list.filter((o) => o !== option) : [...list, option]);
158|   };
159| 
160|   const send = async () => {
161|     if (sending || !allPass || !confirmed || !linked) return;
162|     setSending(true);
163|     setProblem(null);
164|     try {
165|       const res = await sendIntake({ chat: chatDeps, plansIntake }, serviceId, QUESTIONS, answers, Date.now());
166|       draftReady.current = false;
167|       await clearIntakeDraft(draftStore);
168|       // The date comes only from the server's clock (L2-07): a phone with a wrong clock or time zone must not promise a day.
169|       // An older server that leaves `intakeAt` out gets no date here; Mi plan confirms it later.
170|       if (typeof res?.intakeAt === 'number' && Number.isFinite(res.intakeAt)) {
171|         const due = planDeliveryDate(res.intakeAt);
172|         setDueBy(due);
173|         // Coach shows the same date while the plan is being prepared (a corrected form keeps the first date).
174|         void kvSet(planDueKey(serviceId), due).catch(() => undefined);
175|       }
176|       setSent(true);
177|       // «Tu plan está listo» must reach the phone (audit point 57): ask now, without holding the screen.
178|       void offerPlanPush(planPushTexts(t), currentLocale()).then(setPush);
179|       // The service is «in_review» on the server now: the phone's copy follows, so Coach shows it right away.
180|       void syncPlans();
181|     } catch (e) {
182|       setKeyNotice(coachKeyNotice(e));
183|       setProblem(problemOf(e));
184|     } finally {
185|       setSending(false);
186|     }
187|   };
188| 
189|   if (sent) {
190|     return (
191|       <FormScreen>
192|         <FormHeading title={t('intake.doneTitle')} />
193|         <FormState icon="checkmark-circle-outline" title={t('intake.done')} text={t('intake.doneNext')}>
194|           <FormText>{dueBy ? t('intake.dueBy', { date: formatDateLongInline(dueBy, currentLocale()) }) : t('intake.dueLater')}</FormText>
195|           {push === 'denied' && <FormText muted>{t('intake.pushDenied')}</FormText>}
196|           <FormButton title={t('intake.toCoach')} onPress={() => router.replace('/coach')} />
197|         </FormState>
198|       </FormScreen>
199|     );
200|   }
201| 
202|   const lastStep = step === total - 1;
203|   const goNext = () => {
204|     if (!passes(current)) {
205|       setTried(true);
206|       return;
207|     }
208|     setTried(false);
209|     if (returnToReview || lastStep) {
210|       setReturnToReview(false);
211|       setStep(total);
212|     } else setStep((s) => s + 1);
213|   };
214|   const editAnswer = (i: number) => {
215|     setProblem(null);
216|     setTried(false);
217|     setReturnToReview(true);
218|     setStep(i);
219|   };
220|   const clearAll = async () => {
221|     draftReady.current = false;
222|     await clearIntakeDraft(draftStore);
223|     setAnswers({});
224|     setStep(0);
225|     setConfirmed(false);
226|     setProblem(null);
227|     setAskClear(false);
228|     setReturnToReview(false);
229|     draftReady.current = true;
230|   };
231| 
232|   return (
233|     <FormScreen>
234|       {summary && loaded === 'ok' && linked ? (
235|         <FormHeading title={t('intake.summaryTitle')} subtitle={t('intake.reviewSubtitle')} />
236|       ) : (
237|         <FormHeading title={t('intake.formTitle')} subtitle={t('intake.subtitle', { coach })} />
238|       )}
239| 
240|       {loaded === 'loading' && <FormText muted>{t('intake.loading')}</FormText>}
241|       {loaded === 'failed' && (
242|         <ErrorNote
243|           text={t('common.loadError')}
244|           retryLabel={t('common.retry')}
245|           onRetry={() => {
246|             setLoaded('loading');
247|             setAttempt((n) => n + 1);
248|           }}
249|         />
250|       )}
251|       {loaded === 'missing' && <FormAlert text={t('intake.notFound')} />}
252|       {loaded === 'closed' && <FormAlert text={t('intake.wrongState')} />}
253| 
254|       {loaded === 'ok' && linked === false && (
255|         <FormState icon="lock-closed-outline" title={t('intake.title')} text={t('intake.notLinked')}>
256|           <FormButton variant="secondary" title={t('intake.goToSettings')} onPress={() => router.push('/settings')} />
257|         </FormState>
258|       )}
259| 
260|       {loaded === 'ok' && linked && <FormBadge label={t('intake.sampleBadge')} />}
261| 
262|       {loaded === 'ok' && linked && !summary && current && (
263|         <>
264|           <View
265|             accessibilityRole="progressbar"
266|             accessibilityLabel={t('intake.progressLabel')}
267|             accessibilityValue={{ min: 0, max: total, now: step + 1 }}
268|             style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: 12, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: k.line }}
269|           >
270|             <FormText muted>{t('intake.questionOf', { current: step + 1, total })}</FormText>
271|             <FormText muted>{t(current.obligatoria ? 'intake.required' : 'intake.optional')}</FormText>
272|           </View>
273| 
274|           <View style={{ gap: 16 }}>
275|             <FormSectionTitle size={26}>{current.pregunta}</FormSectionTitle>
276|             {current.ayuda ? <FormText muted>{current.ayuda}</FormText> : null}
277|             <QuestionInput
278|               q={current}
279|               value={answers[current.id]}
280|               onChange={(v) => setAnswer(current.id, v)}
281|               onToggle={(option) => toggleMulti(current.id, option)}
282|               yes={t('intake.yes')}
283|               no={t('intake.no')}
284|               yourAnswer={t('intake.yourAnswer')}
285|               optionalBlank={t('intake.optionalBlank')}
286|               numberPlaceholder={t('intake.numberPlaceholder')}
287|               severalHint={t('intake.severalHint')}
288|             />
289|           </View>
290| 
291|           {tried && !passes(current) && <FormAlert text={check(current).ok ? t('intake.missing') : t('intake.invalid')} />}
292| 
293|           <FormActionPair>
294|             <FormButton variant="secondary" title={t('intake.previous')} disabled={step === 0} onPress={() => {
295|                 setTried(false);
296|                 setStep((s) => Math.max(0, s - 1));
297|               }} style={{ flexGrow: 1, flexBasis: 120 }} />
298|             <FormButton
299|               title={returnToReview ? t('intake.saveChange') : lastStep ? t('intake.reviewAnswers') : t('intake.next')}
300|               onPress={goNext}
301|               style={{ flexGrow: 1, flexBasis: 120 }}
302|             />
303|           </FormActionPair>
304|           <FormText muted>{t('intake.goBackHint')}</FormText>
305|         </>
306|       )}
307| 
308|       {loaded === 'ok' && linked && summary && (
309|         <>
310|           <FormSectionTitle>{t('intake.yourSummary')}</FormSectionTitle>
311| 
312|           <View>
313|             {QUESTIONS.map((q, i) => {
314|               const c = check(q);
315|               const shown = !c.ok ? t('intake.invalid') : c.value === null ? t(q.obligatoria ? 'intake.noAnswer' : 'intake.noAnswerOptional') : typeof c.value === 'boolean' ? t(c.value ? 'intake.yes' : 'intake.no') : answerText(c.value);
316|               return (
317|                 <View key={q.id} style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: 12, rowGap: 4, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: k.line }}>
318|                   <View style={{ flex: 1, flexBasis: 160, gap: 5 }}>
319|                     <FormText muted>{q.pregunta}</FormText>
320|                     <FormText style={{ fontWeight: '500' }}>{shown}</FormText>
321|                   </View>
322|                   <FormButton variant="quiet" title={t('intake.edit')} accessibilityLabel={`${t('intake.editAnswer')}: ${q.pregunta}`} onPress={() => editAnswer(i)} />
323|                 </View>
324|               );
325|             })}
326|           </View>
327| 
328|           <View style={{ gap: 16 }}>
329|             <FormSectionTitle>{t('intake.beforeSending')}</FormSectionTitle>
330|             <FormChoice multi label={intakeConfirmation(locale)} selected={confirmed} onPress={() => setConfirmed(!confirmed)} />
331|             {problem === 'coachKey' && keyNotice ? (
332|               <FormAlert
333|                 title={t('coachKey.title')}
334|                 text={[t(keyNotice.text), keyNotice.code ? t('coachKey.code', { code: keyNotice.code }) : '', draftOk ? t('intake.draftSaved') : ''].filter(Boolean).join(' ')}
335|               />
336|             ) : problem && problem !== 'coachKey' ? (
337|               <FormAlert title={t('intake.sendFailed')} text={draftOk ? `${t(`intake.${problem}`)} ${t('intake.draftSaved')}` : t(`intake.${problem}`)} />
338|             ) : null}
339|             {!allPass && <FormAlert title={t('intake.reviewMissingTitle')} text={t('intake.missing')} />}
340|             <FormButton
341|               title={sending ? t('intake.sending') : problem ? t('intake.retry') : t('intake.send', { coach })}
342|               disabled={!allPass || !confirmed}
343|               busy={sending}
344|               onPress={send}
345|             />
346|             {!confirmed && <FormText muted>{t('intake.confirmNeeded')}</FormText>}
347|           </View>
348| 
349|           <View style={{ gap: 12 }}>
350|             <FormButton variant="quiet" title={t('intake.backToQuestions')} onPress={() => setStep(0)} />
351|             <FormButton variant="quiet" title={t('intake.clearAnswers')} onPress={() => setAskClear(!askClear)} />
352|             {askClear && (
353|               <>
354|                 <FormAlert role="none" title={t('intake.clearAsk')} text={t('intake.clearAskText')} />
355|                 <FormButton variant="secondary" title={t('intake.clearYes')} onPress={() => void clearAll()} />
356|               </>
357|             )}
358|           </View>
359|         </>
360|       )}
361|     </FormScreen>
362|   );
363| }
364| 
365| /** The reason a send failed, in words the client can act on (no code, no internal detail). */
366| function problemOf(e: unknown): Problem {
367|   if (coachKeyNotice(e)) return 'coachKey';
368|   if (e instanceof Error && e.message.startsWith('missing:')) return 'missing';
369|   if (e instanceof ApiError) {
370|     if (e.code === 'key_required') return 'keyRequired';
371|     if (e.code === 'not_enabled' || e.code === 'not_configured') return 'chatOff';
372|     if (e.code === 'wrong_state') return 'wrongState';
373|     if (e.code === 'network' || e.status === 0) return 'offline';
374|     if (e.status === 404) return 'notFound';
375|     if (e.status === 429) return 'rateLimited';
376|   }
377|   return 'error';
378| }
379| 
380| /** One question's input. Choices for one or several answers; Sí/No for yes-or-no; a field for text and numbers. */
381| function QuestionInput({
382|   q,
383|   value,
384|   onChange,
385|   onToggle,
386|   yes,
387|   no,
388|   yourAnswer,
389|   optionalBlank,
390|   numberPlaceholder,
391|   severalHint,
392| }: {
393|   q: Question;
394|   value: unknown;
395|   onChange: (v: unknown) => void;
396|   onToggle: (option: string) => void;
397|   yes: string;
398|   no: string;
399|   yourAnswer: string;
400|   optionalBlank: string;
401|   numberPlaceholder: string;
402|   severalHint: string;
403| }) {
404|   if (q.tipo === 'una' || q.tipo === 'varias') {
405|     const multi = q.tipo === 'varias';
406|     const picked = multi ? (Array.isArray(value) ? (value as string[]) : []) : [];
407|     return (
408|       <View accessibilityRole={multi ? undefined : 'radiogroup'} accessibilityLabel={q.pregunta} style={{ gap: 9 }}>
409|         {multi ? <FormText muted>{severalHint}</FormText> : null}
410|         {q.opciones!.map((o) => {
411|           const selected = multi ? picked.includes(o) : value === o;
412|           return <FormChoice key={o} label={o} selected={selected} multi={multi} onPress={() => (multi ? onToggle(o) : onChange(o))} />;
413|         })}
414|       </View>
415|     );
416|   }
417|   if (q.tipo === 'si_no') {
418|     return (
419|       <View accessibilityRole="radiogroup" accessibilityLabel={q.pregunta} style={{ gap: 9 }}>
420|         <FormChoice label={yes} selected={value === true} onPress={() => onChange(true)} />
421|         <FormChoice label={no} selected={value === false} onPress={() => onChange(false)} />
422|       </View>
423|     );
424|   }
425|   const numeric = q.tipo === 'numero';
426|   return (
427|     <View style={{ gap: 7 }}>
428|       <FormField
429|         label={yourAnswer}
430|         accessibilityLabel={q.pregunta}
431|         value={typeof value === 'string' ? value : value === undefined || value === null ? '' : String(value)}
432|         onChangeText={onChange}
433|         placeholder={numeric ? numberPlaceholder : undefined}
434|         keyboardType={numeric ? 'decimal-pad' : 'default'}
435|         multiline={!numeric}
436|         maxLength={numeric ? 12 : 1000}
437|       />
438|       {q.obligatoria ? null : <FormText muted>{optionalBlank}</FormText>}
439|     </View>
440|   );
441| }
```

### FILE: src/app/my-plan.tsx (commit 7a1dc719)
```tsx
  1| import { router, useFocusEffect } from 'expo-router';
  2| import { useCallback, useRef, useState } from 'react';
  3| import { useTranslation } from 'react-i18next';
  4| import { Alert, Platform, Pressable, View } from 'react-native';
  5| import { Text } from '../components/typography';
  6| 
  7| import { PlanRunCard } from '../components/PlanRunCard';
  8| import { Button, Card, ErrorNote, InfoNote, PageHeader, Screen } from '../components/ui';
  9| import { BRAND, FEATURES } from '../config';
 10| import { listBoughtServices, type PlanService } from '../db/planRepo';
 11| import { isReviewDemo, reviewDemoPlan } from '../data/reviewDemoPlan';
 12| import { currentLocale } from '../i18n';
 13| import { getLinkedAccount } from '../lib/accountState';
 14| import { ApiError, chatFile, chatInfo, chatList, chatPlanFile, chatPlans, chatPlanVersion, chatPlanVersions, chatRead, chatRegisterKey, chatSend, plansActivate, plansPause, plansResume } from '../lib/api';
 15| import { todayKey } from '../lib/dates';
 16| import { personalRoutineOwnerSource } from '../lib/personalRoutineUi';
 17| import { importPlanRoutines, planVersionImported, type PlanImportOutcome } from '../lib/planRoutineImport';
 18| import { planRunView, startDateFor } from '../lib/planRun';
 19| import { productKind, productLine, type ProductId } from '../lib/plans';
 20| import { canSellProduct } from '../lib/plansSelling';
 21| import { renewalOffers } from '../lib/planRenewal';
 22| import { storeServiceAnswer, syncPlans } from '../lib/planSyncRunner';
 23| import { ROUTINE_LIMITS } from '../lib/routines';
 24| import { chatKeys, chatRandom, coachKeyPin } from '../lib/chatKeys';
 25| import { coachKeyNotice } from '../lib/coachKeyPin';
 26| import { fetchPlanPdf, openCoachPlans, openPlanVersion, planChanges, planSession, type ChatDeps, type ChatSession, type CoachPlan } from '../lib/chatClient';
 27| import { saveChatPdf } from '../lib/chatFiles';
 28| import { COACHES, type CoachId } from '../lib/coaches';
 29| import type { PlanContent, PlanPdfRef } from '../lib/planContent';
 30| import { font, spacing, type, useColors } from '../theme';
 31| 
 32| /*
 33|  * «Mi plan» (docs/CENTRAL_COACH.md, batch C6): the diets and routines Marcos sent to this client from his program,
 34|  * end-to-end encrypted and checked (src/lib/planContent.ts). Plain text only. Off with FEATURES.chat.
 35|  */
 36| 
 37| const deps: ChatDeps = { random: chatRandom, keys: chatKeys, info: chatInfo, registerKey: chatRegisterKey, send: chatSend, list: chatList, read: chatRead, file: chatFile, coachKeyPin };
 38| 
 39| /** The plan delivered for a purchase has the id `svcplan_<serviceId>` (coach-app/src/main.ts, services:deliver). */
 40| const planIdOf = (serviceId: string) => `svcplan_${serviceId}`;
 41| 
 42| /**
 43|  * The plans bought in the store that have something to start, run or show as finished (audit point 47), and every bought
 44|  * service (the renewal button checks them for a second open plan, L2-21).
 45|  */
 46| async function boughtServices(): Promise<{ runnable: PlanService[]; all: PlanService[] }> {
 47|   if (!FEATURES.plansStore) return { runnable: [], all: [] };
 48|   const account = await getLinkedAccount();
 49|   if (!account) return { runnable: [], all: [] };
 50|   const all = await listBoughtServices(account.appUserId);
 51|   return { runnable: all.filter((s) => productKind(s.product) === 'plan' && planRunView(s, todayKey()) !== null), all };
 52| }
 53| 
 54| export default function MyPlanScreen() {
 55|   const { t } = useTranslation();
 56|   const c = useColors();
 57|   const [state, setState] = useState<'loading' | 'no_account' | 'off' | 'ready' | 'error' | 'key_changed'>('loading');
 58|   const [keyNotice, setKeyNotice] = useState<ReturnType<typeof coachKeyNotice>>(null);
 59|   const [plans, setPlans] = useState<CoachPlan[]>([]);
 60|   const [services, setServices] = useState<PlanService[]>([]);
 61|   /** L2-21: the cards that offer «Renovar 1 mes» (service id → the 1-month product of its line). */
 62|   const [renewals, setRenewals] = useState<Map<string, ProductId>>(new Map());
 63|   const [tomorrow, setTomorrow] = useState(false);
 64|   const [busy, setBusy] = useState<string | null>(null);
 65|   const [runError, setRunError] = useState<string | null>(null);
 66|   /** Plans (by id and version) already added to «Mis rutinas», and the last answer of «Agregar a Mis rutinas». */
 67|   const [imported, setImported] = useState<Record<string, boolean>>({});
 68|   const [importNote, setImportNote] = useState<{ planId: string; outcome: PlanImportOutcome | 'error' } | null>(null);
 69|   /** The keys that opened the plans (their PDF and earlier versions are opened with the same ones) and who attends this client (point 65). */
 70|   const session = useRef<ChatSession | null>(null);
 71|   const [coachId, setCoachId] = useState<CoachId | null>(null);
 72|   /** «Descargar PDF» (audit point 53): which plan's PDF is on its way, and what the last try said. */
 73|   const [pdfBusy, setPdfBusy] = useState<string | null>(null);
 74|   const [pdfNote, setPdfNote] = useState<{ planId: string; text: string } | null>(null);
 75|   /** Point 48: the earlier versions of a plan (read only), listed on demand, and the one open now. */
 76|   const [history, setHistory] = useState<Record<string, { status: 'loading' | 'ready' | 'error'; versions: { version: number; createdAt: number }[] }>>({});
 77|   const [older, setOlder] = useState<CoachPlan | null>(null);
 78| 
 79|   const loadServices = useCallback(async () => {
 80|     try {
 81|       const { runnable, all } = await boughtServices();
 82|       setServices(runnable);
 83|       setRenewals(renewalOffers(all, todayKey(), canSellProduct));
 84|     } catch {
 85|       // The plan itself still shows; its controls come back on the next visit.
 86|     }
 87|   }, []);
 88| 
 89|   const loadImported = useCallback(async (list: CoachPlan[]) => {
 90|     const owner = await personalRoutineOwnerSource.current().catch(() => null);
 91|     if (!owner) return;
 92|     const entries = await Promise.all(list.map(async (p) => [p.id, await planVersionImported(owner, p.id, p.updatedAt).catch(() => false)] as const));
 93|     setImported(Object.fromEntries(entries));
 94|   }, []);
 95| 
 96|   const load = useCallback(async () => {
 97|     try {
 98|       if (!(await getLinkedAccount())) return setState('no_account');
 99|       // The diets already delivered don't need the chat: only the keys. A lapsed plan (403 plan_required) still reads them.
100|       const planKeys = await planSession(deps);
101|       session.current = planKeys;
102|       setCoachId(planKeys.coach ?? null);
103|       const opened = openCoachPlans((await chatPlans()).plans, planKeys);
104|       setPlans(opened);
105|       setState('ready');
106|       void loadImported(opened);
107|     } catch (e) {
108|       // A coach key this phone does not trust: no plan is opened with it.
109|       const notice = coachKeyNotice(e);
110|       if (notice) {
111|         setKeyNotice(notice);
112|         return setState('key_changed');
113|       }
114|       setState(e instanceof ApiError && (e.code === 'not_enabled' || e.code === 'not_configured') ? 'off' : 'error');
115|     }
116|   }, [loadImported]);
117| 
118|   useFocusEffect(
119|     useCallback(() => {
120|       // Chat off: nothing is asked of the server (no keys, no plans, no services); the screen only says why it is empty.
121|       if (!FEATURES.chat) return;
122|       void load();
123|       void loadServices();
124|       // What the server has now (Marcos delivered, a pause ended by itself, the plan finished…).
125|       if (FEATURES.plansStore) void syncPlans().then(loadServices);
126|     }, [load, loadServices]),
127|   );
128| 
129|   /** One change of a service on the server; its signed answer is stored, then the card is drawn again. */
130|   const change = async (serviceId: string, task: () => Promise<{ service: unknown }>) => {
131|     if (busy) return;
132|     setBusy(serviceId);
133|     setRunError(null);
134|     try {
135|       const answer = await task();
136|       if (!(await storeServiceAnswer(answer.service))) throw new Error('bad_signature');
137|     } catch {
138|       setRunError(serviceId);
139|       void syncPlans().then(loadServices);
140|     } finally {
141|       setBusy(null);
142|       await loadServices();
143|     }
144|   };
145| 
146|   const confirmPause = (serviceId: string) =>
147|     Alert.alert(t('myPlan.run.pauseConfirmTitle'), t('myPlan.run.pauseConfirmText'), [
148|       { text: t('common.cancel'), style: 'cancel' },
149|       { text: t('myPlan.run.pauseConfirm'), onPress: () => void change(serviceId, () => plansPause(serviceId)) },
150|     ]);
151| 
152|   const addRoutines = async (p: CoachPlan) => {
153|     if (!p.plan || busy) return;
154|     setBusy(p.id);
155|     try {
156|       const outcome = await importPlanRoutines(personalRoutineOwnerSource, p.id, p.updatedAt, p.plan);
157|       setImportNote({ planId: p.id, outcome });
158|       if (outcome.status === 'added' || outcome.status === 'already') setImported((m) => ({ ...m, [p.id]: true }));
159|     } catch {
160|       setImportNote({ planId: p.id, outcome: 'error' });
161|     } finally {
162|       setBusy(null);
163|     }
164|   };
165| 
166|   /** Fetches the plan's PDF part by part, checks it against the header sealed in the plan, and hands it to the phone. */
167|   const downloadPdf = async (planId: string, ref: PlanPdfRef) => {
168|     if (!session.current || pdfBusy) return;
169|     setPdfBusy(planId);
170|     setPdfNote(null);
171|     try {
172|       const bytes = await fetchPlanPdf(chatPlanFile, session.current, ref);
173|       const done = await saveChatPdf(ref.name, bytes, t('myPlan.pdf.title'));
174|       if (done === 'unavailable') setPdfNote({ planId, text: t('myPlan.pdf.unavailable') });
175|       else if (done === 'ok' && Platform.OS === 'android') setPdfNote({ planId, text: t('myPlan.pdf.saved') });
176|     } catch (e) {
177|       setPdfNote({ planId, text: e instanceof ApiError && e.status === 404 ? t('myPlan.pdf.gone') : t('myPlan.pdf.error') });
178|     } finally {
179|       setPdfBusy(null);
180|     }
181|   };
182| 
183|   /** «Ver versiones anteriores»: their numbers and dates first; a version is fetched and opened when tapped. */
184|   const toggleHistory = async (p: CoachPlan) => {
185|     if (history[p.id]) {
186|       setHistory(({ [p.id]: _, ...rest }) => rest);
187|       if (older?.id === p.id) setOlder(null);
188|       return;
189|     }
190|     setHistory((h) => ({ ...h, [p.id]: { status: 'loading', versions: [] } }));
191|     try {
192|       const { versions } = await chatPlanVersions(p.id);
193|       setHistory((h) => ({ ...h, [p.id]: { status: 'ready', versions: versions.filter((v) => v.version < p.version) } }));
194|     } catch {
195|       setHistory((h) => ({ ...h, [p.id]: { status: 'error', versions: [] } }));
196|     }
197|   };
198| 
199|   const openOlder = async (p: CoachPlan, version: number) => {
200|     if (busy || !session.current) return;
201|     setBusy(`${p.id}:v${version}`);
202|     try {
203|       setOlder(openPlanVersion(p.id, await chatPlanVersion(p.id, version), session.current));
204|     } catch {
205|       setHistory((h) => ({ ...h, [p.id]: { status: 'error', versions: h[p.id]?.versions ?? [] } }));
206|     } finally {
207|       setBusy(null);
208|     }
209|   };
210| 
211|   const importText = (o: PlanImportOutcome | 'error'): string => {
212|     if (o === 'error') return t('myPlan.routines.error');
213|     if (o.status === 'already') return t('myPlan.routines.already');
214|     if (o.status === 'none') return t('myPlan.routines.none');
215|     const parts =
216|       o.status === 'full'
217|         ? [t('myPlan.routines.full', { max: ROUTINE_LIMITS.routines })]
218|         : [t('myPlan.routines.added', { count: o.added }), o.noRoom > 0 ? t('myPlan.routines.noRoom', { count: o.noRoom, max: ROUTINE_LIMITS.routines }) : ''];
219|     if (o.skipped > 0) parts.push(t('myPlan.routines.skipped', { count: o.skipped }));
220|     return parts.filter(Boolean).join(' ');
221|   };
222| 
223|   /** «Renovar 1 mes» (L2-21): opens the 1-month product of the same line; the purchase goes through the requirements. */
224|   const renewButton = (svc: PlanService) => {
225|     const product = renewals.get(svc.id);
226|     if (!product) return null;
227|     return (
228|       <Card key={`renew-${svc.id}`} style={{ gap: spacing.sm }}>
229|         <Button
230|           title={t('myPlan.renew.button')}
231|           icon="refresh-outline"
232|           onPress={() => router.push({ pathname: '/plan-product', params: { line: productLine(product), weeks: '4' } })}
233|         />
234|         <Text style={{ color: c.textMuted, ...type.caption }}>{t('myPlan.renew.hint')}</Text>
235|       </Card>
236|     );
237|   };
238| 
239|   /**
240|    * L2-27: a sandbox purchase the server delivered at once as the store-review demo (template «review_demo», only with
241|    * REVIEW_DEMO_ENABLED). The sample plan, always labelled «Demostración»; read only, nothing to log from it.
242|    */
243|   const demoCard = (svc: PlanService) => {
244|     if (!isReviewDemo(svc.template) || (svc.state !== 'delivered' && svc.state !== 'active' && svc.state !== 'paused')) return null;
245|     const plan = reviewDemoPlan(currentLocale());
246|     return (
247|       <Card key={`demo-${svc.id}`} style={{ borderTopWidth: 4, borderTopColor: c.brand, gap: spacing.md }}>
248|         <Text style={{ color: c.brand, ...type.label }}>{t('myPlan.demo.badge').toUpperCase()}</Text>
249|         <Text style={{ color: c.text, ...type.subtitle }} accessibilityRole="header">
250|           {t('myPlan.demo.title')}
251|         </Text>
252|         <Text style={{ color: c.text, ...type.body }}>{t('myPlan.demo.note')}</Text>
253|         {plan.notes ? <Text style={{ color: c.textMuted, ...type.body }}>{plan.notes}</Text> : null}
254|         {planDays(plan, false)}
255|       </Card>
256|     );
257|   };
258| 
259|   const runCard = (svc: PlanService) => {
260|     const view = planRunView(svc, todayKey());
261|     if (!view) return null;
262|     return [
263|       <PlanRunCard
264|         key={`run-${svc.id}`}
265|         view={view}
266|         tomorrow={tomorrow}
267|         busy={busy === svc.id}
268|         error={runError === svc.id}
269|         onPickTomorrow={setTomorrow}
270|         onStart={() => void change(svc.id, () => plansActivate(svc.id, startDateFor(todayKey(), tomorrow)))}
271|         onPause={() => confirmPause(svc.id)}
272|         onResume={() => void change(svc.id, () => plansResume(svc.id))}
273|       />,
274|       renewButton(svc),
275|       demoCard(svc),
276|     ];
277|   };
278| 
279|   // QA encargo 45 (P3): with the chat off (the coach service is not active in this build) the screen was blank. It says so
280|   // instead, without any plan data.
281|   if (!FEATURES.chat) {
282|     return (
283|       <Screen>
284|         <PageHeader title={t('myPlan.title')} />
285|         <Card style={{ gap: spacing.sm }}>
286|           <Text style={{ color: c.text, ...type.subtitle }} accessibilityRole="header">
287|             {t('myPlan.offTitle')}
288|           </Text>
289|           <Text style={{ color: c.textMuted, ...type.body }}>{t('myPlan.offText')}</Text>
290|         </Card>
291|       </Screen>
292|     );
293|   }
294|   const coachName = coachId ? COACHES[coachId].name : BRAND.coachName;
295|   const strong = { color: c.text, fontSize: font.body, fontWeight: '600' as const };
296|   const body = { color: c.text, fontSize: font.body };
297|   const muted = { color: c.textMuted, fontSize: font.meta };
298| 
299|   /** The days of a plan. `live`: the latest version, with «Anotar peso y repeticiones»; an earlier version is read only. */
300|   const planDays = (plan: PlanContent, live: boolean) =>
301|     plan.days.map((d, i) => (
302|       <View key={i} style={{ gap: spacing.md, padding: spacing.md, borderRadius: 12, backgroundColor: c.surfaceAlt }}>
303|         <Text style={strong}>{d.label}</Text>
304|         {d.meals?.map((m, j) => (
305|           <View key={j} style={{ gap: 2 }}>
306|             <Text style={{ ...body, fontWeight: '600' }}>{m.name}</Text>
307|             {m.items.map((it, k) => (
308|               <Text key={k} style={body}>{`• ${it.food}${it.amount ? ` — ${it.amount}` : ''}`}</Text>
309|             ))}
310|             {m.note ? <Text style={muted}>{m.note}</Text> : null}
311|           </View>
312|         ))}
313|         {d.exercises?.map((e, j) => (
314|           <View key={j} style={{ gap: 2 }}>
315|             <Text style={body}>{`• ${e.name}: ${e.sets} × ${e.reps}${e.rest ? ` · ${t('myPlan.rest', { rest: e.rest })}` : ''}`}</Text>
316|             {/* An exercise of the app's library: its sets go to the workout log, marked as from the plan. */}
317|             {live && e.exercise ? (
318|               <Pressable
319|                 onPress={() => router.push({ pathname: '/workout-exercise', params: { id: e.exercise!, source: 'plan' } })}
320|                 accessibilityRole="button"
321|                 accessibilityLabel={t('myPlan.logSetsA11y', { name: e.name })}
322|                 style={{ minHeight: 48, justifyContent: 'center' }}
323|               >
324|                 <Text style={{ color: c.primary, fontSize: font.body, fontWeight: '600' }}>{t('myPlan.logSets')}</Text>
325|               </Pressable>
326|             ) : null}
327|           </View>
328|         ))}
329|         {d.note ? <Text style={muted}>{d.note}</Text> : null}
330|       </View>
331|     ));
332| 
333|   /** Point 48: «Ver versiones anteriores» and the list of earlier versions of this plan. */
334|   const historyBlock = (p: CoachPlan) => {
335|     const h = history[p.id];
336|     return (
337|       <View style={{ gap: spacing.sm }}>
338|         <Button variant="secondary" title={h ? t('myPlan.history.hide') : t('myPlan.history.open')} icon="time-outline" disabled={busy !== null} onPress={() => void toggleHistory(p)} />
339|         {h?.status === 'loading' && <Text style={muted}>{t('myPlan.history.loading')}</Text>}
340|         {h?.status === 'error' && (
341|           <Text style={body} accessibilityRole="alert">
342|             {t('myPlan.history.error')}
343|           </Text>
344|         )}
345|         {h?.status === 'ready' && h.versions.length === 0 && <Text style={muted}>{t('myPlan.history.none')}</Text>}
346|         {h?.status === 'ready' &&
347|           h.versions.map((v) => {
348|             const date = new Date(v.createdAt).toLocaleDateString();
349|             return (
350|               <Pressable
351|                 key={v.version}
352|                 onPress={() => void openOlder(p, v.version)}
353|                 disabled={busy !== null}
354|                 accessibilityRole="button"
355|                 accessibilityLabel={t('myPlan.history.itemA11y', { n: v.version, date })}
356|                 style={{ minHeight: 48, justifyContent: 'center' }}
357|               >
358|                 <Text style={{ color: c.primary, fontSize: font.body, fontWeight: '600' }}>{t('myPlan.history.item', { n: v.version, date })}</Text>
359|               </Pressable>
360|             );
361|           })}
362|       </View>
363|     );
364|   };
365| 
366|   /** An earlier version, as it was sent: no buttons that log or add anything. */
367|   const olderCard = (p: CoachPlan, plan: PlanContent) => (
368|     <Card style={{ gap: spacing.md }}>
369|       <Text style={strong} accessibilityRole="header">
370|         {`${t('myPlan.version', { n: p.version })}: ${plan.title}`}
371|       </Text>
372|       <Text style={muted}>{t('myPlan.history.readOnly', { n: p.version, date: new Date(p.updatedAt).toLocaleDateString() })}</Text>
373|       {planChanges(p) ? <Text style={body}>{`${t('myPlan.changesTitle')}: ${planChanges(p)}`}</Text> : null}
374|       {plan.notes ? <Text style={body}>{plan.notes}</Text> : null}
375|       {planDays(plan, false)}
376|       <Button variant="secondary" title={t('myPlan.history.close')} icon="close-outline" onPress={() => setOlder(null)} />
377|     </Card>
378|   );
379| 
380|   return (
381|     <Screen>
382|       <PageHeader title={t('myPlan.title')} subtitle={t('myPlan.subtitle', { coach: coachName })} />
383|       {state === 'no_account' && <InfoNote text={t('chat.needAccount')} />}
384|       {state === 'off' && <InfoNote text={t('chat.off')} />}
385|       {state === 'error' && <ErrorNote text={t('chat.error')} onRetry={() => void load()} retryLabel={t('common.retry')} />}
386|       {state === 'key_changed' && keyNotice && (
387|         <ErrorNote
388|           text={[t('coachKey.title'), t(keyNotice.text), keyNotice.code ? t('coachKey.code', { code: keyNotice.code }) : ''].filter(Boolean).join('\n')}
389|           onRetry={() => void load()}
390|           retryLabel={t('common.retry')}
391|         />
392|       )}
393|       {/* Point 47: a purchase whose plan is not shown below (not readable yet) still gets its controls, at the top. */}
394|       {services.filter((svc) => !(state === 'ready' && plans.some((p) => p.id === planIdOf(svc.id)))).map(runCard)}
395|       {/* L2-27: the store-review demo plan already shows a plan, so no «empty» note under it. */}
396|       {state === 'ready' && plans.length === 0 && !services.some((svc) => isReviewDemo(svc.template)) && <InfoNote text={t('myPlan.empty', { coach: coachName })} />}
397|       {state === 'ready' &&
398|         plans.map((p) =>
399|           !p.ok || !p.plan ? (
400|             <InfoNote key={p.id} text={t('myPlan.unreadable')} />
401|           ) : (
402|             <View key={p.id} style={{ gap: spacing.md }}>
403|               {services.filter((svc) => planIdOf(svc.id) === p.id).map(runCard)}
404|               <Card style={{ borderTopWidth: 4, borderTopColor: c.brand, gap: spacing.md }}>
405|                 <Text style={{ ...strong, fontSize: font.title }} accessibilityRole="header">
406|                   {`${p.plan.kind === 'diet' ? t('myPlan.diet') : p.plan.kind === 'routine' ? t('myPlan.routine') : t('myPlan.full')}: ${p.plan.title}`}
407|                 </Text>
408|                 {coachId ? <Text style={muted}>{t('myPlan.coachLine', { name: coachName })}</Text> : null}
409|                 {p.version > 1 && <Text style={muted}>{t('myPlan.version', { n: p.version })}</Text>}
410|                 {planChanges(p) ? (
411|                   <View style={{ gap: 2, padding: spacing.md, borderRadius: 12, borderLeftWidth: 4, borderLeftColor: c.brand, backgroundColor: c.surfaceAlt }}>
412|                     <Text style={strong}>{t('myPlan.changesTitle')}</Text>
413|                     <Text style={body}>{planChanges(p)}</Text>
414|                   </View>
415|                 ) : null}
416|                 {p.plan.notes ? <Text style={body}>{p.plan.notes}</Text> : null}
417|                 {/* Point 53: the PDF the Central made when it delivered this plan, sealed like the chat's PDFs. */}
418|                 {p.plan.v === 2 && p.plan.pdf ? (
419|                   <View style={{ gap: spacing.sm }}>
420|                     <Button
421|                       variant="secondary"
422|                       title={t('myPlan.pdf.download')}
423|                       icon="document-text-outline"
424|                       loading={pdfBusy === p.id}
425|                       disabled={pdfBusy !== null}
426|                       onPress={() => {
427|                         const ref = p.plan?.v === 2 ? p.plan.pdf : undefined;
428|                         if (ref) void downloadPdf(p.id, ref);
429|                       }}
430|                     />
431|                     <Text style={muted}>{t('myPlan.pdf.hint')}</Text>
432|                     {pdfNote?.planId === p.id && (
433|                       <Text style={body} accessibilityRole="alert">
434|                         {pdfNote.text}
435|                       </Text>
436|                     )}
437|                   </View>
438|                 ) : null}
439|                 {planDays(p.plan, true)}
440|                 <Text style={muted}>{t('myPlan.updated', { date: new Date(p.updatedAt).toLocaleDateString() })}</Text>
441|                 {/* Point 52: the plan's routine as editable copies in «Mis rutinas»; the plan here stays as Marcos sent it. */}
442|                 {p.plan.days.some((d) => d.exercises?.some((e) => e.exercise)) && (
443|                   <View style={{ gap: spacing.sm }}>
444|                     {imported[p.id] ? (
445|                       <Button variant="secondary" title={t('myPlan.routines.open')} icon="barbell-outline" onPress={() => router.push('/routines')} />
446|                     ) : (
447|                       <Button variant="secondary" title={t('myPlan.routines.add')} icon="add-circle-outline" loading={busy === p.id} disabled={busy !== null} onPress={() => void addRoutines(p)} />
448|                     )}
449|                     <Text style={muted}>{t('myPlan.routines.hint')}</Text>
450|                     {importNote?.planId === p.id && (
451|                       <Text style={body} accessibilityRole="alert">
452|                         {importText(importNote.outcome)}
453|                       </Text>
454|                     )}
455|                   </View>
456|                 )}
457|                 {p.version > 1 && historyBlock(p)}
458|               </Card>
459|               {older?.id === p.id ? (older.ok && older.plan ? olderCard(older, older.plan) : <InfoNote text={t('myPlan.unreadable')} />) : null}
460|             </View>
461|           ),
462|         )}
463|     </Screen>
464|   );
465| }
```

### FILE: src/app/pending-photos.tsx (commit b81cd5c0)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
  3| import * as ImagePicker from 'expo-image-picker';
  4| import { useCallback, useState } from 'react';
  5| import { useTranslation } from 'react-i18next';
  6| import { Alert, Image, Linking, Platform, Pressable, StyleSheet, View } from 'react-native';
  7| import { Text } from '../components/typography';
  8| 
  9| import { HIGGSFIELD_EMPTY, TANDA3_OBJECTS } from '../components/approvedObjects';
 10| import { Button, Chip, EmptyState, ErrorNote, IconButton, InfoNote, PageHeader, Screen, SectionTitle, Small, StatusPill } from '../components/ui';
 11| import { currentLocale } from '../i18n';
 12| import { dateParam, daysBetween, todayKey } from '../lib/dates';
 13| import { formatDateLong } from '../lib/format';
 14| import { isMealType, suggestedMeal } from '../lib/meals';
 15| import { addPendingPhoto, deletePendingPhoto, listPendingPhotos, type PendingPhoto } from '../lib/pendingPhotos';
 16| import { MEAL_TYPES, type MealType } from '../lib/types';
 17| import { useApp } from '../store/app';
 18| import { font, radius, spacing, useColors } from '../theme';
 19| 
 20| /** The photos live in the phone's files (src/lib/photoStore.ts), which the web version doesn't have. */
 21| const WEB = Platform.OS === 'web';
 22| 
 23| /**
 24|  * Improvement 28, «Foto ahora, anotar después»: take (or pick) a photo of the plate when there is no
 25|  * time to log it, and log it later. The photo stays private on the phone; it is used only as a
 26|  * reminder of what was eaten, unless the user chooses to analyze it with AI (the usual consent and
 27|  * credits apply). Once logged, the user removes it.
 28|  */
 29| export default function PendingPhotosScreen() {
 30|   const { t } = useTranslation();
 31|   const c = useColors();
 32|   const locale = currentLocale();
 33|   const params = useLocalSearchParams<{ meal?: string; date?: string }>();
 34|   const touchData = useApp((s) => s.touchData);
 35|   const [privacyOpen, setPrivacyOpen] = useState(false);
 36|   const [meal, setMeal] = useState<MealType>(isMealType(params.meal) ? params.meal : suggestedMeal());
 37|   const [photos, setPhotos] = useState<PendingPhoto[] | null>(null);
 38|   const [busy, setBusy] = useState(false);
 39|   /** The camera permission was refused: explain, offer the phone's settings and the gallery (asked again only on a tap). */
 40|   const [cameraDenied, setCameraDenied] = useState<null | { canAskAgain: boolean }>(null);
 41|   const [error, setError] = useState<null | 'load' | 'save'>(null);
 42|   const date = dateParam(params.date);
 43| 
 44|   const reload = useCallback(() => {
 45|     if (WEB) return;
 46|     listPendingPhotos()
 47|       .then((list) => {
 48|         setPhotos(list);
 49|         setError((e) => (e === 'load' ? null : e));
 50|       })
 51|       .catch(() => {
 52|         setPhotos((p) => p ?? []);
 53|         setError('load');
 54|       });
 55|   }, []);
 56|   useFocusEffect(reload);
 57| 
 58|   const add = async (source: 'camera' | 'library') => {
 59|     if (busy) return;
 60|     let result: ImagePicker.ImagePickerResult;
 61|     if (source === 'camera') {
 62|       const perm = await ImagePicker.requestCameraPermissionsAsync();
 63|       if (!perm.granted) {
 64|         setCameraDenied({ canAskAgain: perm.canAskAgain });
 65|         return;
 66|       }
 67|       setCameraDenied(null);
 68|       result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.9 });
 69|     } else {
 70|       result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.9 });
 71|     }
 72|     const asset = result.canceled ? undefined : result.assets?.[0];
 73|     if (!asset) return;
 74|     setBusy(true);
 75|     try {
 76|       await addPendingPhoto({ uri: asset.uri, width: asset.width, height: asset.height }, date, meal);
 77|       setError(null);
 78|       reload();
 79|       touchData();
 80|     } catch {
 81|       setError('save');
 82|     } finally {
 83|       setBusy(false);
 84|     }
 85|   };
 86| 
 87|   const done = (photo: PendingPhoto) =>
 88|     Alert.alert(t('pending.doneConfirm'), t('pending.doneConfirmHint'), [
 89|       { text: t('common.cancel'), style: 'cancel' },
 90|       {
 91|         text: t('pending.remove'),
 92|         style: 'destructive',
 93|         onPress: async () => {
 94|           await deletePendingPhoto(photo);
 95|           reload();
 96|           touchData();
 97|         },
 98|       },
 99|     ]);
100| 
101|   return (
102|     <Screen>
103|       <Stack.Screen options={{ title: '' }} />
104|       <PageHeader title={t('pending.title')} subtitle={t('pending.subtitle')} />
105| 
106|       {WEB ? (
107|         <InfoNote icon="phone-portrait-outline" tone="peach" title={t('pending.webTitle')} text={t('pending.webText')} />
108|       ) : (
109|         <View style={{ gap: spacing.md }}>
110|           <SectionTitle>{t('pending.newPhoto')}</SectionTitle>
111|           <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
112|             {MEAL_TYPES.map((m) => (
113|               <Chip key={m} tone="strong" label={t(`meals.${m}`)} selected={meal === m} onPress={() => setMeal(m)} />
114|             ))}
115|           </View>
116|           <Button title={t('pending.takePhoto')} icon="camera-outline" onPress={() => add('camera')} loading={busy} />
117|           <Button title={t('pending.pickPhoto')} icon="images-outline" variant="secondary" onPress={() => add('library')} disabled={busy} />
118|           {cameraDenied && (
119|             <View style={{ gap: spacing.sm }}>
120|               <InfoNote
121|                 icon="camera-outline"
122|                 tone="peach"
123|                 title={t('pending.cameraDeniedTitle')}
124|                 text={cameraDenied.canAskAgain ? t('pending.cameraDeniedAgain') : t('pending.cameraDeniedSettings')}
125|               />
126|               {!cameraDenied.canAskAgain && (
127|                 <Button title={t('pending.openSettings')} icon="settings-outline" variant="secondary" small onPress={() => Linking.openSettings().catch(() => {})} />
128|               )}
129|             </View>
130|           )}
131|           {error === 'save' && <ErrorNote text={t('pending.saveError')} />}
132|         </View>
133|       )}
134| 
135|       {error === 'load' && <ErrorNote text={t('pending.loadError')} retryLabel={t('common.retry')} onRetry={reload} />}
136|       {photos && photos.length > 0 && <SectionTitle>{t('pending.waiting', { count: photos.length })}</SectionTitle>}
137|       {photos && photos.length === 0 && !error && <EmptyState icon="images-outline" object={HIGGSFIELD_EMPTY.pendingPhotos} title={t('pending.emptyTitle')} text={t('pending.empty')} />}
138|       {photos?.map((photo) => {
139|         const age = daysBetween(photo.date, todayKey());
140|         const when = age === 0 ? t('common.today') : age === 1 ? t('common.yesterday') : formatDateLong(photo.date, locale);
141|         return (
142|           <View
143|             key={photo.id}
144|             style={{
145|               backgroundColor: c.surface,
146|               borderRadius: radius.xl,
147|               borderWidth: StyleSheet.hairlineWidth,
148|               borderColor: c.border,
149|               padding: spacing.md,
150|               gap: spacing.md,
151|             }}
152|           >
153|             <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center' }}>
154|               <Image
155|                 source={{ uri: photo.uri }}
156|                 style={{ width: 104, height: 84, borderRadius: radius.lg, backgroundColor: c.surfaceAlt }}
157|                 resizeMode="cover"
158|                 accessible
159|                 accessibilityLabel={t('pending.photoOf', { meal: t(`meals.${photo.meal}`), date: when })}
160|               />
161|               <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
162|                 <Text style={{ color: c.text, fontSize: font.large, fontWeight: '600' }}>{t(`meals.${photo.meal}`)}</Text>
163|                 <Text style={{ color: c.textMuted, fontSize: font.meta }}>{when}</Text>
164|                 <StatusPill label={t('pending.status')} icon="time-outline" />
165|               </View>
166|               <IconButton icon="trash-outline" color={c.textMuted} label={t('pending.removeA11y', { meal: t(`meals.${photo.meal}`) })} onPress={() => done(photo)} />
167|             </View>
168|             <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
169|               <Button
170|                 title={t('pending.log')}
171|                 icon="add"
172|                 small
173|                 onPress={() => router.push({ pathname: '/add', params: { meal: photo.meal, date: photo.date, pending: String(photo.id) } })}
174|                 style={{ flexGrow: 1 }}
175|               />
176|               <Button
177|                 title={t('pending.analyze')}
178|                 icon="sparkles-outline"
179|                 variant="secondary"
180|                 small
181|                 onPress={() => router.push({ pathname: '/photo', params: { meal: photo.meal, date: photo.date, pending: String(photo.id) } })}
182|                 style={{ flexGrow: 1 }}
183|               />
184|             </View>
185|           </View>
186|         );
187|       })}
188|       <InfoNote icon="sparkles-outline" image={TANDA3_OBJECTS.inv48.row} title={t('pending.aiNoteTitle')} text={t('pending.aiNote')} />
189|       {/* «Ver privacidad» (board 3): where the photos are kept, folded under one row. */}
190|       <View style={{ gap: spacing.sm }}>
191|         <Pressable
192|           onPress={() => setPrivacyOpen((v) => !v)}
193|           accessibilityRole="button"
194|           accessibilityState={{ expanded: privacyOpen }}
195|           style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 48, opacity: pressed ? 0.6 : 1 })}
196|         >
197|           <Ionicons name="lock-closed-outline" size={22} color={c.text} accessibilityElementsHidden importantForAccessibility="no" />
198|           <Text style={{ flex: 1, color: c.text, fontSize: font.body, fontWeight: '600' }}>{t('pending.seePrivacy')}</Text>
199|           <Ionicons name={privacyOpen ? 'chevron-up' : 'chevron-forward'} size={20} color={c.textMuted} accessibilityElementsHidden importantForAccessibility="no" />
200|         </Pressable>
201|         {privacyOpen && <Small>{t('pending.privacy')}</Small>}
202|       </View>
203|     </Screen>
204|   );
205| }
```

### FILE: src/app/plan-eligibility.tsx (commit a39e8243)
```tsx
  1| import { randomUUID } from 'expo-crypto';
  2| import { router, useLocalSearchParams } from 'expo-router';
  3| import { useCallback, useEffect, useState } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { View } from 'react-native';
  6| 
  7| import { FormAlert, FormBadge, FormButton, FormChoice, FormHeading, FormScreen, FormSectionTitle, FormState, FormText, useFormTokens } from '../components/formEditorial';
  8| import { FEATURES, PLAN_STORE_PRODUCTS, PREVIEW_CONTENT } from '../config';
  9| import { createExampleService, listBoughtServices } from '../db/planRepo';
 10| import { kvDelete, kvGet, kvSet } from '../db/repo';
 11| import { getLinkedAccount } from '../lib/accountState';
 12| import { EXAMPLE_TEMPLATE } from '../lib/guideExample';
 13| import { confirmPurchasedService, knownServiceIds } from '../lib/planPurchaseConfirm';
 14| import { syncPlans } from '../lib/planSyncRunner';
 15| import { offerPlanPush, planPushTexts } from '../lib/planPush';
 16| import { currentLocale } from '../i18n';
 17| import { plansCapacity, plansReleaseHold } from '../lib/api';
 18| import { canSellProduct } from '../lib/plansSelling';
 19| import { evaluateEligibility, isProductId, planConflict, productKind, questionsFor, type Answers } from '../lib/plans';
 20| import { loadPlanProduct, purchase } from '../lib/purchases';
 21| import { useApp } from '../store/app';
 22| 
 23| /**
 24|  * The health requirements, answered BEFORE the purchase button (audit E01), in the area's style. The
 25|  * answers stay in memory on this phone; only an «eligible» result shows the (still disabled) purchase.
 26|  * A «review» never opens another way to buy (audit V09).
 27|  */
 28| export default function PlanEligibilityScreen() {
 29|   const { t, i18n } = useTranslation();
 30|   const params = useLocalSearchParams<{ product?: string }>();
 31|   const product = isProductId(params.product) ? params.product : 'guide_cut';
 32|   const kind = productKind(product);
 33|   const profile = useApp((s) => s.profile);
 34|   const k = useFormTokens();
 35|   const [answers, setAnswers] = useState<Answers>({});
 36|   const [consent, setConsent] = useState(false);
 37|   const [shown, setShown] = useState(false);
 38|   const [opening, setOpening] = useState(false);
 39|   const [openFailed, setOpenFailed] = useState(false);
 40|   const [buying, setBuying] = useState(false);
 41|   const [buyProblem, setBuyProblem] = useState<BuyProblem | null>(null);
 42|   /** Paid in the store but not yet seen by the server: only «check again» is offered, never another purchase. */
 43|   const [confirming, setConfirming] = useState<string[] | null>(null);
 44|   // «Confirmando» but no linked account: the purchase can only be checked after linking (explain it, offer Settings).
 45|   const [needsAccount, setNeedsAccount] = useState(false);
 46| 
 47|   // A payment that was waiting for confirmation survives closing the app (device-only kv).
 48|   useEffect(() => {
 49|     let alive = true;
 50|     kvGet<{ product?: string; before?: unknown; at?: number }>(PENDING_KV)
 51|       .then((saved) => {
 52|         const fresh = typeof saved?.at === 'number' && Date.now() - saved.at < PENDING_MAX_MS;
 53|         if (saved && !fresh) void kvDelete(PENDING_KV).catch(() => undefined);
 54|         if (alive && fresh && saved?.product === product && Array.isArray(saved.before)) {
 55|           setConfirming(saved.before.filter((x): x is string => typeof x === 'string'));
 56|           void getLinkedAccount().then((a) => alive && setNeedsAccount(!a)).catch(() => undefined);
 57|         }
 58|       })
 59|       .catch(() => undefined);
 60|     return () => {
 61|       alive = false;
 62|     };
 63|   }, [product]);
 64| 
 65|   /** Re-checks with the server (never buys): opens the challenge or form only when the new purchase is linked. */
 66|   const reconcile = useCallback(
 67|     async (before: string[]) => {
 68|       const account = await getLinkedAccount();
 69|       if (!account) {
 70|         setNeedsAccount(true);
 71|         setConfirming(before);
 72|         return;
 73|       }
 74|       setNeedsAccount(false);
 75|       const result = await confirmPurchasedService({ sync: syncPlans, list: () => listBoughtServices(account.appUserId) }, product, before);
 76|       if (result.status !== 'confirmed') {
 77|         setConfirming(before);
 78|         return;
 79|       }
 80|       setConfirming(null);
 81|       await kvDelete(PENDING_KV).catch(() => undefined);
 82|       // «Tu plan está listo» must reach the phone (audit point 57): offered right after paying, without holding the form.
 83|       if (kind === 'plan') void offerPlanPush(planPushTexts(t), currentLocale());
 84|       // The server moves a bought plan to «form_pending»: its form opens now.
 85|       if (kind === 'plan') router.push(result.service.state === 'form_pending' ? { pathname: '/intake', params: { serviceId: result.service.id } } : '/coach');
 86|       else router.push('/guide');
 87|     },
 88|     [product, kind, t],
 89|   );
 90| 
 91|   const recheck = async () => {
 92|     if (buying || !confirming) return;
 93|     setBuying(true);
 94|     try {
 95|       await reconcile(confirming);
 96|     } finally {
 97|       setBuying(false);
 98|     }
 99|   };
100|   /** Phase B: a challenge can be bought. Phase C: a personalized plan too, and then its form opens (docs/FASE_C_PLAN_PERSONALIZADO.md). */
101|   // plansStore and the product's store product; a plan's form travels through the encrypted chat (the client's key is
102|   // registered there): no chat, no plan to buy (src/lib/plansSelling.ts; decision of 8 Dec 2026, L1-04 and L1-05).
103|   const canBuy = canSellProduct(product);
104|   const preview = FEATURES.plansPreview;
105|   // The preview (example questions, nothing to buy) or a product that can really be bought; otherwise nothing.
106|   if (!preview && !canBuy) return null;
107| 
108|   const questions = questionsFor(profile);
109|   const result = evaluateEligibility(questions, answers, consent);
110|   const answer = (id: string, value: boolean) => setAnswers((a) => ({ ...a, [id]: value }));
111| 
112|   /** Phase A: no purchase, so an eligible person can try the EXAMPLE guide (one at a time). */
113|   const openExample = async () => {
114|     if (opening) return;
115|     setOpening(true);
116|     setOpenFailed(false);
117|     try {
118|       await createExampleService(randomUUID(), product, EXAMPLE_TEMPLATE, Date.now());
119|       router.push('/guide');
120|     } catch {
121|       setOpenFailed(true);
122|     } finally {
123|       setOpening(false);
124|     }
125|   };
126| 
127|   /**
128|    * Buys the challenge with a linked account (docs/FASE_B.md): the store charges, then the server reads the
129|    * purchase from RevenueCat and the challenge appears. The phone never tells the server it bought.
130|    */
131|   const buy = async () => {
132|     if (buying) return;
133|     setBuyProblem(null);
134|     setBuying(true);
135|     // A weekly slot this attempt holds on the server: given back at once when the payment certainly did not happen
136|     // (cancelled, a definite store error, no store product), never when it may have gone through (network, pending, an
137|     // unexpected error after the sheet). Best effort: the 30-minute expiry stays the fallback (L1-07).
138|     let held = false;
139|     const giveBackSlot = () => {
140|       if (held) void plansReleaseHold().catch(() => undefined);
141|       held = false;
142|     };
143|     try {
144|       const account = await getLinkedAccount();
145|       if (!account) {
146|         setBuyProblem('account');
147|         return;
148|       }
149|       // Never two plans at once (audit E9): checked before paying, with what the phone knows from the server.
150|       const conflict = planConflict(product, await listBoughtServices(account.appUserId));
151|       if (conflict) {
152|         setBuyProblem(conflict === 'other_line' ? 'otherPlan' : 'planNotStarted');
153|         return;
154|       }
155|       // The weekly limit on new plans (owner, 7 Dec 2026): a slot is held on the server BEFORE paying; full, or no answer,
156|       // means no purchase sheet at all, so nobody pays without a slot. Retos are never limited.
157|       if (kind === 'plan') {
158|         const cap = await plansCapacity(product, true).catch(() => null);
159|         if (!cap || cap.full) {
160|           // No answer from the server: nothing was charged and no sheet opens; the button becomes «Reintentar» (L2-13).
161|           setBuyProblem(cap ? 'weekFull' : 'noAnswer');
162|           return;
163|         }
164|         held = cap.held;
165|       }
166|       const before = await knownServiceIds(() => listBoughtServices(account.appUserId), product);
167|       const storeId = PLAN_STORE_PRODUCTS[product];
168|       const storeProduct = storeId ? await loadPlanProduct(storeId) : null;
169|       if (!storeProduct) {
170|         giveBackSlot();
171|         setBuyProblem('store');
172|         return;
173|       }
174|       const outcome = await purchase(storeProduct);
175|       if (outcome.status === 'cancelled') {
176|         giveBackSlot();
177|         return;
178|       }
179|       if (outcome.status === 'error') {
180|         if (outcome.reason === 'network') {
181|           // The store's answer was lost: the payment may have gone through. Check, never buy again blindly.
182|           await kvSet(PENDING_KV, { product, before, at: Date.now() }).catch(() => undefined);
183|           setConfirming(before);
184|           return;
185|         }
186|         // «pending» (a parent must approve, a slow bank) or the store's catch-all «other» (whose own message says the
187|         // person may have been charged) may still be paid: the slot stays until it expires, so the weekly cap never
188|         // goes over by one. Only definite failures give it back.
189|         if (outcome.reason !== 'pending' && outcome.reason !== 'other') giveBackSlot();
190|         setBuyProblem(outcome.reason === 'pending' ? 'pending' : outcome.reason === 'identity' ? 'identity' : 'store');
191|         return;
192|       }
193|       // Store paid: remember it, then look for exactly this new purchase on the server.
194|       await kvSet(PENDING_KV, { product, before, at: Date.now() }).catch(() => undefined);
195|       await reconcile(before);
196|     } catch {
197|       setBuyProblem('store');
198|     } finally {
199|       setBuying(false);
200|     }
201|   };
202| 
203|   const missing = result === 'incomplete';
204|   return (
205|     <FormScreen>
206|       <FormHeading title={t('plans.eligibility.title')} subtitle={t('plans.eligibility.subtitle')} />
207|       <View style={{ gap: 8 }}>
208|         {preview && PREVIEW_CONTENT && <FormBadge label={PREVIEW_CONTENT.exampleNote('eligibility', i18n.language.startsWith('en'))} />}
209|         <FormText muted>{t('plans.eligibility.intro')}</FormText>
210|       </View>
211| 
212|       {questions.map((q, index) => {
213|         const text = t(`plans.eligibility.questions.${q.id}`);
214|         return (
215|           <View key={q.id} style={{ gap: 16, paddingBottom: 21, borderBottomWidth: 1, borderBottomColor: k.line }}>
216|             <FormSectionTitle size={26}>{text}</FormSectionTitle>
217|             <View accessibilityRole="radiogroup" accessibilityLabel={`${text} (${index + 1}/${questions.length})`} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }}>
218|               <FormChoice grow label={t('plans.eligibility.yes')} accessibilityLabel={`${text} ${t('plans.eligibility.yes')}`} selected={answers[q.id] === true} onPress={() => answer(q.id, true)} />
219|               <FormChoice grow label={t('plans.eligibility.no')} accessibilityLabel={`${text} ${t('plans.eligibility.no')}`} selected={answers[q.id] === false} onPress={() => answer(q.id, false)} />
220|             </View>
221|           </View>
222|         );
223|       })}
224| 
225|       <View style={{ gap: 16 }}>
226|         <FormChoice multi label={t(kind === 'guide' ? 'plans.eligibility.consentGuide' : 'plans.eligibility.consentPlan')} selected={consent} onPress={() => setConsent(!consent)} />
227|         <FormButton title={t('plans.eligibility.submit')} accessibilityLabel={t('plans.eligibility.check')} disabled={missing} onPress={() => setShown(true)} />
228|         <FormText muted>{t('plans.eligibility.notMedical')}</FormText>
229|       </View>
230| 
231|       {shown && result === 'eligible' && (
232|         <FormState icon="checkmark-circle-outline" title={t('plans.eligibility.eligibleTitle')} text={t('plans.eligibility.eligibleText')}>
233|           {confirming ? (
234|             <>
235|               <FormAlert text={t(needsAccount ? 'plans.eligibility.buyProblem.accountToConfirm' : 'plans.eligibility.buyProblem.confirming')} />
236|               {needsAccount && <FormButton variant="secondary" title={t('plans.eligibility.goToSettings')} onPress={() => router.push('/settings')} />}
237|               <FormButton title={t('plans.eligibility.checkAgain')} busy={buying} onPress={recheck} />
238|             </>
239|           ) : canBuy ? (
240|             <FormButton title={buyProblem === 'noAnswer' ? t('common.retry') : t('plans.eligibility.buy')} busy={buying} onPress={buy} />
241|           ) : preview ? (
242|             <FormButton title={t('plans.eligibility.buySoon')} disabled />
243|           ) : null}
244|           {buyProblem && <FormAlert text={t(`plans.eligibility.buyProblem.${buyProblem}`)} />}
245|           {buyProblem === 'account' && <FormButton variant="secondary" title={t('plans.eligibility.goToSettings')} onPress={() => router.push('/settings')} />}
246|           {/* The example guide is preview content: never in a store build. */}
247|           {kind === 'guide' && preview && (
248|             <>
249|               <FormText muted>{t('plans.eligibility.tryExampleHint')}</FormText>
250|               <FormButton title={t('plans.eligibility.tryExample')} variant="secondary" busy={opening} onPress={openExample} />
251|               {openFailed && <FormAlert text={t('plans.guide.error')} />}
252|             </>
253|           )}
254|         </FormState>
255|       )}
256|       {shown && result === 'not_eligible' && <FormState tone="warning" icon="alert-circle-outline" title={t('plans.eligibility.notEligibleTitle')} text={t('plans.eligibility.notEligibleText')} />}
257|       {shown && result === 'needs_review' && <FormState tone="warning" icon="alert-circle-outline" title={t('plans.eligibility.reviewTitle')} text={t('plans.eligibility.reviewText')} />}
258|     </FormScreen>
259|   );
260| }
261| 
262| type BuyProblem = 'account' | 'store' | 'pending' | 'identity' | 'otherPlan' | 'planNotStarted' | 'weekFull' | 'noAnswer';
263| const PENDING_KV = 'planPurchasePending';
264| /** A «paid, confirming» note older than this is dropped, so a lost answer for a payment that never happened cannot lock the button. */
265| const PENDING_MAX_MS = 24 * 3_600_000;
```

### FILE: src/app/plan-product.tsx (commit 34634755)
```tsx
  1| import { router, useLocalSearchParams } from 'expo-router';
  2| import { useEffect, useState } from 'react';
  3| import { useTranslation } from 'react-i18next';
  4| import { View } from 'react-native';
  5| 
  6| import { Block, Bullets, Disclosure, PreviewLine, PriceBlock, Segmented, ServiceHeading, ServicePage } from '../components/coachServicesEditorial';
  7| import { EdButton } from '../components/editorial';
  8| import { Text } from '../components/typography';
  9| import { BRAND, FEATURES, PLAN_STORE_PRODUCTS, PREVIEW_CONTENT } from '../config';
 10| import { COACHES } from '../lib/coaches';
 11| import { guideProduct, isServiceLine, lineProducts, type GuideGoal, type ProductId } from '../lib/plans';
 12| import { canSellLine } from '../lib/plansSelling';
 13| import { loadPlanProduct } from '../lib/purchases';
 14| import type { ServiceLine } from '../lib/serviceCatalog';
 15| import { type, useColors } from '../theme';
 16| 
 17| /** The i18n group of each plan line other than the reto and Plan completo (plans.product.lines.*). */
 18| const LINE_KEYS: Partial<Record<ServiceLine, 'gluteos' | 'soloRutina' | 'soloDieta'>> = { gluteos: 'gluteos', 'solo-rutina': 'soloRutina', 'solo-dieta': 'soloDieta' };
 19| 
 20| /** The line a link asks for: `line` (any published line) or the older `kind` (guide → reto, plan → Plan completo). */
 21| function lineFromParams(params: { line?: string; kind?: string }): ServiceLine {
 22|   if (isServiceLine(params.line)) return params.line;
 23|   return params.kind === 'plan' ? 'plan' : 'reto';
 24| }
 25| 
 26| /**
 27|  * The price a product sheet shows: the store's own price when the store answered (the only one a store build can show),
 28|  * otherwise the QA preview's reference price (PREVIEW_CONTENT is null in store builds), otherwise none.
 29|  */
 30| function shownPrice(storePrice: string | null, product: ProductId): { text: string; a11y: string } | null {
 31|   if (storePrice) return { text: storePrice, a11y: storePrice };
 32|   return PREVIEW_CONTENT?.referencePrice(product) ?? null;
 33| }
 34| 
 35| /**
 36|  * What a product of «Retos y planes» includes, before anything is asked (proposal v2, sections 2 and 4), for every published
 37|  * line of the one catalogue (src/lib/serviceCatalog.ts): the retos, Plan completo, Glúteos (1, 2, 3 months), Solo rutina and
 38|  * Solo dieta (1 month each). Then the requirements (src/app/plan-eligibility.tsx), where a plan holds its weekly slot before
 39|  * the store's sheet opens.
 40|  */
 41| export default function PlanProductScreen() {
 42|   const { t, i18n } = useTranslation();
 43|   const c = useColors();
 44|   const params = useLocalSearchParams<{ kind?: string; line?: string; weeks?: string }>();
 45|   const line = lineFromParams(params);
 46|   const options = lineProducts(line);
 47|   const [goal, setGoal] = useState<GuideGoal>('cut');
 48|   // A plan opened from its own option (4, 8 or 12 weeks) starts on that length; otherwise on 8 if the line has it.
 49|   const [weeks, setWeeks] = useState<number>(() => {
 50|     const asked = options.find((o) => String(o.weeks) === params.weeks);
 51|     return (asked ?? options.find((o) => o.weeks === 8) ?? options[0])?.weeks ?? 4;
 52|   });
 53|   const coach = BRAND.coachName.split(' ')[0];
 54|   const product: ProductId = line === 'reto' ? guideProduct(goal) : ((options.find((o) => o.weeks === weeks) ?? options[0])?.id ?? 'plan_8');
 55|   // The store's own price, only where buying is on (plansStore); a failure leaves the sheet without a price.
 56|   const [storePrice, setStorePrice] = useState<{ product: ProductId; text: string } | null>(null);
 57|   useEffect(() => {
 58|     const storeId = PLAN_STORE_PRODUCTS[product];
 59|     if (!FEATURES.plansStore || !storeId) return;
 60|     let alive = true;
 61|     loadPlanProduct(storeId)
 62|       .then((p) => {
 63|         if (alive && p?.priceString) setStorePrice({ product, text: p.priceString });
 64|       })
 65|       .catch(() => undefined);
 66|     return () => {
 67|       alive = false;
 68|     };
 69|   }, [product]);
 70|   // Shown in the preview (example content, nothing to buy) or where this line can really be bought (plansStore and its store
 71|   // products; decision of 8 Dec 2026, L1-04). A store build with buying off draws nothing.
 72|   const preview = FEATURES.plansPreview;
 73|   if (!preview && !canSellLine(line)) return null;
 74| 
 75|   const list = (key: string) => t(key, { returnObjects: true, coach }) as string[];
 76|   const lineKey = LINE_KEYS[line];
 77|   const isPlan = line !== 'reto';
 78|   const includes = list(lineKey ? `plans.product.lines.${lineKey}.includes` : isPlan ? 'plans.product.planIncludes' : 'plans.product.guideIncludes');
 79|   const excludes = list(lineKey ? `plans.product.lines.${lineKey}.excludes` : isPlan ? 'plans.product.planExcludes' : 'plans.product.guideExcludes');
 80|   const needs = list('plans.product.needsList');
 81|   // The refund policy (owner, 5 October 2026; src/lib/refunds.ts), before anything is asked.
 82|   const refunds = [
 83|     ...list(isPlan ? 'plans.product.planRefunds' : 'plans.product.guideRefunds'),
 84|     ...(BRAND.contactEmail ? [t('plans.product.refundEmail', { email: BRAND.contactEmail })] : []),
 85|     // The alternative (owner, 29 November 2026): the same WhatsApp as the coach's, only to ask for the refund.
 86|     t('plans.product.refundWhatsApp', { phone: BRAND.whatsappDisplay }),
 87|   ];
 88|   const storeText = storePrice?.product === product ? storePrice.text : null;
 89|   const price = shownPrice(storeText, product);
 90|   const title = lineKey ? t(`plans.product.lines.${lineKey}.title`) : t(isPlan ? 'plans.planTitle' : 'plans.guideTitle');
 91|   const subtitle = lineKey ? t(`plans.product.lines.${lineKey}.subtitle`, { coach }) : isPlan ? t('coachS2.planSubtitle', { coach }) : t('coachS2.guideSubtitle');
 92|   const priceLabel = storeText ? t('plans.product.storePrice') : isPlan ? t('coachS2.pricePlan', { count: weeks }) : t('coachS2.priceGuide');
 93| 
 94|   return (
 95|     <ServicePage>
 96|       <ServiceHeading eyebrow={t('plans.sectionTitle')} title={title} subtitle={subtitle} />
 97|       {preview && <PreviewLine />}
 98| 
 99|       {!isPlan ? (
100|         <Block title={t('plans.product.goal')}>
101|           <Segmented
102|             label={t('plans.product.goal')}
103|             selected={goal}
104|             onSelect={(k) => setGoal(k as GuideGoal)}
105|             options={[
106|               { key: 'cut', label: t('plans.product.cut') },
107|               { key: 'bulk', label: t('plans.product.bulk') },
108|             ]}
109|           />
110|         </Block>
111|       ) : options.length > 1 ? (
112|         <Block title={t('plans.product.weeksTitle')}>
113|           <Segmented
114|             label={t('plans.product.weeksTitle')}
115|             selected={String(weeks)}
116|             onSelect={(k) => setWeeks(Number(k))}
117|             options={options.map((o) => ({ key: String(o.weeks), label: t('plans.product.weeks', { count: o.weeks }) }))}
118|           />
119|         </Block>
120|       ) : (
121|         <Block title={t('plans.product.lengthTitle')}>
122|           <Text style={[{ color: c.text }, type.body]}>{t('plans.product.oneMonth')}</Text>
123|         </Block>
124|       )}
125| 
126|       <Block title={t('plans.product.includes')}>
127|         <Bullets items={includes} />
128|       </Block>
129|       <Block title={t('plans.product.excludes')}>
130|         <Bullets items={excludes} />
131|       </Block>
132|       {/* L2-19: what stays and what ends with it (every plan line grants the Versión completa; a reto only no ads). */}
133|       <Block title={t('plans.product.afterEndTitle')}>
134|         <Text style={[{ color: c.text }, type.body]}>{t(isPlan ? 'plans.product.afterEndPlan' : 'plans.product.afterEndGuide')}</Text>
135|       </Block>
136|       {/* Audit point 65: a plan is attended by Marcos or Génesis (names only: their photo is approved for the Coach screen). */}
137|       {isPlan && (
138|         <Block title={t('plans.product.coachesTitle')}>
139|           <Text style={[{ color: c.edMuted }, type.body]}>{t('plans.product.coachesText', { marcos: COACHES.marcos.name, genesis: COACHES.genesis.name })}</Text>
140|         </Block>
141|       )}
142|       <View>
143|         <Disclosure title={t('plans.product.needs')}>
144|           <Bullets items={needs} />
145|         </Disclosure>
146|         <Disclosure title={t('plans.product.refundsTitle')}>
147|           <Bullets items={refunds} />
148|         </Disclosure>
149|       </View>
150| 
151|       <PriceBlock label={priceLabel} price={price} note={t('plans.product.price')} />
152|       <EdButton tone="peach" title={t('plans.product.check')} onPress={() => router.push({ pathname: '/plan-eligibility', params: { product } })} />
153|       <Text style={[{ color: c.edMuted }, type.body]}>{t('coachS2.roleNote')}</Text>
154|       {preview && PREVIEW_CONTENT && <Text style={[{ color: c.edMuted }, type.body]}>{PREVIEW_CONTENT.exampleNote('product', i18n.language.startsWith('en'))}</Text>}
155|     </ServicePage>
156|   );
157| }
```

### FILE: src/app/progress-photos.tsx (commit 33b50202)
```tsx
  1| import { useFocusEffect } from 'expo-router';
  2| import * as ImagePicker from 'expo-image-picker';
  3| import * as Sharing from 'expo-sharing';
  4| import { useCallback, useState } from 'react';
  5| import { useTranslation } from 'react-i18next';
  6| import { Alert, Image, Platform, View } from 'react-native';
  7| import { Text } from '../components/typography';
  8| 
  9| import { TANDA3_OBJECTS } from '../components/approvedObjects';
 10| import { Button, Card, EmptyState, ErrorNote, IconButton, InfoNote, Screen, SectionTitle, Small } from '../components/ui';
 11| import { currentLocale } from '../i18n';
 12| import { todayKey } from '../lib/dates';
 13| import { formatDateLong, formatDateShort } from '../lib/format';
 14| import { withHeavyMediaReleased } from '../lib/heavyMedia';
 15| import { loadKeepingData } from '../lib/loadGuard';
 16| import { addProgressPhoto, deleteProgressPhoto, listProgressPhotos, type ProgressPhoto } from '../lib/progressPhotos';
 17| import { font, radius, spacing, useColors } from '../theme';
 18| 
 19| /** The photos live in the phone's files (src/lib/photoStore.ts), which the web version doesn't have. */
 20| const WEB = Platform.OS === 'web';
 21| 
 22| /** Improvement 5 (Avanzado): private progress photos, kept only on this phone. */
 23| export default function ProgressPhotosScreen() {
 24|   const { t } = useTranslation();
 25|   const c = useColors();
 26|   const locale = currentLocale();
 27|   const [photos, setPhotos] = useState<ProgressPhoto[] | null>(null);
 28|   const [busy, setBusy] = useState(false);
 29| 
 30|   /** Listing the photos failed: say so instead of «no photos yet» (none was deleted), and offer to try again. */
 31|   const [loadError, setLoadError] = useState(false);
 32|   const reload = useCallback(() => {
 33|     if (WEB) return;
 34|     void loadKeepingData(listProgressPhotos, setPhotos, setLoadError);
 35|   }, []);
 36|   useFocusEffect(reload);
 37| 
 38|   const add = async (source: 'camera' | 'library') => {
 39|     if (busy) return;
 40|     let result: ImagePicker.ImagePickerResult;
 41|     if (source === 'camera') {
 42|       const perm = await ImagePicker.requestCameraPermissionsAsync();
 43|       if (!perm.granted) {
 44|         Alert.alert(t('progressPhotos.cameraDenied'));
 45|         return;
 46|       }
 47|       result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.9 });
 48|     } else {
 49|       result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.9 });
 50|     }
 51|     const asset = result.canceled ? undefined : result.assets?.[0];
 52|     if (!asset) return;
 53|     setBusy(true);
 54|     try {
 55|       await addProgressPhoto({ uri: asset.uri, width: asset.width, height: asset.height }, todayKey());
 56|       reload();
 57|     } catch {
 58|       Alert.alert(t('progressPhotos.saveError'));
 59|     } finally {
 60|       setBusy(false);
 61|     }
 62|   };
 63| 
 64|   const remove = (photo: ProgressPhoto) =>
 65|     Alert.alert(t('progressPhotos.deleteConfirm'), undefined, [
 66|       { text: t('common.cancel'), style: 'cancel' },
 67|       {
 68|         text: t('common.delete'),
 69|         style: 'destructive',
 70|         onPress: async () => {
 71|           await deleteProgressPhoto(photo);
 72|           reload();
 73|         },
 74|       },
 75|     ]);
 76| 
 77|   // The person decides where a copy goes (gallery, Files, Drive…): the system's share sheet.
 78|   const save = async (photo: ProgressPhoto) => {
 79|     try {
 80|       if (!(await Sharing.isAvailableAsync())) throw new Error('sharing_unavailable');
 81|       await withHeavyMediaReleased(() => Sharing.shareAsync(photo.uri, { mimeType: 'image/jpeg', UTI: 'public.jpeg', dialogTitle: t('progressPhotos.saveTitle') }));
 82|     } catch {
 83|       Alert.alert(t('progressPhotos.saveFailed'));
 84|     }
 85|   };
 86| 
 87|   const first = photos?.[0];
 88|   const last = photos?.[photos.length - 1];
 89|   const newestFirst = photos ? [...photos].reverse() : [];
 90| 
 91|   const Photo = ({ photo, height }: { photo: ProgressPhoto; height: number }) => (
 92|     <Image
 93|       source={{ uri: photo.uri }}
 94|       style={{ width: '100%', height, borderRadius: radius.md, backgroundColor: c.surfaceAlt }}
 95|       resizeMode="cover"
 96|       accessible
 97|       accessibilityLabel={t('progressPhotos.photoOf', { date: formatDateLong(photo.date, locale) })}
 98|     />
 99|   );
100| 
101|   return (
102|     <Screen>
103|       <Small>{t('progressPhotos.privacy')}</Small>
104|       {WEB ? (
105|         <InfoNote icon="phone-portrait-outline" tone="peach" title={t('progressPhotos.webTitle')} text={t('progressPhotos.webText')} />
106|       ) : (
107|         <View style={{ flexDirection: 'row', gap: spacing.md }}>
108|           <Button title={t('progressPhotos.take')} icon="camera" onPress={() => add('camera')} loading={busy} disabled={busy} style={{ flex: 1 }} />
109|           <Button title={t('progressPhotos.pick')} icon="images-outline" variant="secondary" onPress={() => add('library')} disabled={busy} style={{ flex: 1 }} />
110|         </View>
111|       )}
112| 
113|       {loadError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={reload} />}
114|       {photos !== null && photos.length === 0 && <EmptyState icon="image-outline" object={TANDA3_OBJECTS.inv49.empty} text={t('progressPhotos.empty')} />}
115| 
116|       {first && last && photos && photos.length > 1 && (
117|         <Card style={{ gap: spacing.md }}>
118|           <SectionTitle>{t('progressPhotos.compare')}</SectionTitle>
119|           <View style={{ flexDirection: 'row', gap: spacing.md }}>
120|             {[first, last].map((p, i) => (
121|               <View key={p.id} style={{ flex: 1, gap: spacing.xs }}>
122|                 <Photo photo={p} height={220} />
123|                 <Text style={{ color: c.textMuted, fontSize: font.meta, textAlign: 'center' }}>
124|                   {`${t(i === 0 ? 'progressPhotos.first' : 'progressPhotos.latest')} · ${formatDateShort(p.date, locale)}`}
125|                 </Text>
126|               </View>
127|             ))}
128|           </View>
129|         </Card>
130|       )}
131| 
132|       {newestFirst.length > 0 && <SectionTitle>{t('progressPhotos.all')}</SectionTitle>}
133|       <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
134|         {newestFirst.map((p) => (
135|           <View key={p.id} style={{ width: '47%', gap: spacing.xs }}>
136|             <Photo photo={p} height={180} />
137|             <View style={{ flexDirection: 'row', alignItems: 'center' }}>
138|               <Text style={{ flex: 1, color: c.textMuted, fontSize: font.meta }}>{formatDateShort(p.date, locale)}</Text>
139|               <IconButton icon="share-outline" label={t('progressPhotos.save', { date: formatDateLong(p.date, locale) })} color={c.textMuted} size={20} onPress={() => save(p)} />
140|               <IconButton icon="trash-outline" label={t('progressPhotos.delete', { date: formatDateLong(p.date, locale) })} color={c.textMuted} size={20} onPress={() => remove(p)} />
141|             </View>
142|           </View>
143|         ))}
144|       </View>
145|     </Screen>
146|   );
147| }
```

### FILE: src/components/BackPhotoRow.tsx (commit 33b50202)
```tsx
 1| import { router } from 'expo-router';
 2| import { useState } from 'react';
 3| import { useTranslation } from 'react-i18next';
 4| import { Pressable, View, type TextStyle } from 'react-native';
 5| 
 6| import { ESPALDA_V21_THUMBS } from '../data/espaldaV21Thumbs';
 7| import type { OwnExercise } from '../lib/ownExercises';
 8| import { ZONE_TILE_BOX } from '../lib/zoneTileLayout';
 9| import { type, useColors } from '../theme';
10| import { Text } from './typography';
11| import { ScreenImage } from './ScreenImage';
12| 
13| /**
14|  * Entrenar V2.1 (Espalda): a one-column row with the approved photo beside the name and the gear (entrenar-lista-v2_1.css).
15|  * Photo 104 x 100 (90 x 90 at 320), whole image (contain), name 17/20, gear 16/20, row >= 121 (110 at 320), light and dark.
16|  */
17| const V21_PHOTO_BG = '#C7AF9A';
18| /** The mockup wraps a name at word breaks (no hyphenation); a word wider than the column still breaks instead of overflowing. */
19| const ROW_NAME_WRAP: TextStyle = { ...({ overflowWrap: 'break-word' } as TextStyle) };
20| 
21| export function BackPhotoRow({ exercise, locale, first, compact }: { exercise: OwnExercise; locale: 'es' | 'en'; first: boolean; compact: boolean }) {
22|   const { t } = useTranslation();
23|   const c = useColors();
24|   const [focused, setFocused] = useState(false);
25|   const name = exercise.name[locale];
26|   const gear = t(`workout.gear.${exercise.gear}`);
27|   const pose = t(`editorial.backPose.${exercise.id}`);
28|   // Density (owner, Dec 2026): photo 84 x 80 (was 104 x 100) and the row 96 (was 121); 72 / 88 at 320.
29|   const photoW = compact ? 76 : 84;
30|   const photoH = compact ? 72 : 80;
31|   const focusRing = focused
32|     ? ({ outlineStyle: 'solid', outlineWidth: 3, outlineColor: c.edPeach, outlineOffset: -4 } as object)
33|     : null;
34|   return (
35|     <Pressable
36|       accessibilityRole="button"
37|       accessibilityLabel={`${name}. ${gear}. ${pose}`}
38|       onPress={() => router.push({ pathname: '/workout-exercise', params: { id: exercise.id } })}
39|       onFocus={() => setFocused(true)}
40|       onBlur={() => setFocused(false)}
41|       style={({ pressed }) => ({
42|         ...ZONE_TILE_BOX,
43|         flexDirection: 'row',
44|         alignItems: 'center',
45|         gap: compact ? 9 : 11,
46|         minHeight: compact ? 88 : 96,
47|         paddingVertical: compact ? 6 : 7,
48|         paddingHorizontal: compact ? 10 : 13,
49|         borderTopWidth: first ? 0 : 1,
50|         borderTopColor: c.edBorder,
51|         borderRadius: focused ? 12 : 0,
52|         backgroundColor: pressed ? c.edTile : 'transparent',
53|         ...focusRing,
54|       })}
55|     >
56|       <View
57|         accessible={false}
58|         style={{ width: photoW, height: photoH, borderRadius: 11, overflow: 'hidden', borderWidth: 1, borderColor: c.edBorder, backgroundColor: V21_PHOTO_BG, alignItems: 'center', justifyContent: 'center' }}
59|       >
60|         <ScreenImage resizeMethod="resize" source={ESPALDA_V21_THUMBS[exercise.id]!} accessible accessibilityLabel={pose} resizeMode="contain" style={{ width: '100%', height: '100%' }} />
61|       </View>
62|       <View style={{ flex: 1, flexShrink: 1, minWidth: 0 }}>
63|         <Text {...({ lang: locale } as object)} style={[{ color: c.text }, type.subtitle, { fontWeight: '600', flexShrink: 1, minWidth: 0 }, ROW_NAME_WRAP]}>{name}</Text>
64|         <Text style={[{ color: c.edMuted, marginTop: 5 }, type.bodySmall]}>{gear}</Text>
65|       </View>
66|       <Text accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ color: c.edPeach, fontSize: 25, lineHeight: 28 }}>›</Text>
67|     </Pressable>
68|   );
69| }
```

### FILE: src/components/PhotoPackCard.tsx (commit 5c8df55a)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { useCallback, useEffect, useState } from 'react';
  3| import { useTranslation } from 'react-i18next';
  4| import { Alert, View } from 'react-native';
  5| import { Text } from './typography';
  6| import type { PurchasesStoreProduct } from 'react-native-purchases';
  7| 
  8| import { refreshCredits } from '../lib/credits';
  9| import { loadProducts, purchase, purchasesAvailable, restore } from '../lib/purchases';
 10| import { font, spacing, useColors } from '../theme';
 11| import { Body, Button, Card, Small } from './ui';
 12| 
 13| /** Offers the 30 AI photo pack (consumable, for anyone). Shown when credits run out and on the Versión completa screen. */
 14| export function PhotoPackCard({ emphasis }: { emphasis?: boolean }) {
 15|   const { t } = useTranslation();
 16|   const c = useColors();
 17|   const [product, setProduct] = useState<PurchasesStoreProduct | null>(null);
 18|   // 'unavailable': this build has no store (test build); 'error': the store didn't answer (offline…), with a retry.
 19|   const [state, setState] = useState<'loading' | 'ready' | 'unavailable' | 'error'>('loading');
 20|   const [buying, setBuying] = useState(false);
 21| 
 22|   const showProduct = useCallback((request: ReturnType<typeof loadProducts>) => {
 23|     request
 24|       .then((map) => {
 25|         setProduct(map.photoPack ?? null);
 26|         setState(!purchasesAvailable() ? 'unavailable' : map.photoPack ? 'ready' : 'error');
 27|       })
 28|       .catch(() => setState(purchasesAvailable() ? 'error' : 'unavailable'));
 29|   }, []);
 30| 
 31|   useEffect(() => {
 32|     showProduct(loadProducts());
 33|   }, [showProduct]);
 34| 
 35|   const buy = async () => {
 36|     if (!product || !purchasesAvailable()) {
 37|       Alert.alert(t('premium.unavailable'));
 38|       return;
 39|     }
 40|     setBuying(true);
 41|     try {
 42|       const result = await purchase(product);
 43|       if (result.status === 'success') {
 44|         await refreshCredits(true);
 45|         Alert.alert(t('credits.packThanks'));
 46|       } else if (result.status === 'error') {
 47|         // A lost connection does not prove nothing was charged: offer to check (restore) before buying again.
 48|         const checkAgain = async () => {
 49|           try {
 50|             await restore();
 51|             await refreshCredits(true);
 52|           } catch {
 53|             Alert.alert(t('premium.purchaseError'));
 54|           }
 55|         };
 56|         Alert.alert(
 57|           t('premium.purchaseError'),
 58|           t(`premium.purchaseFailure.${result.reason}`),
 59|           result.reason === 'network' ? [{ text: t('premium.checkAgain'), onPress: () => void checkAgain() }, { text: t('common.done') }] : undefined,
 60|         );
 61|       }
 62|     } finally {
 63|       setBuying(false);
 64|     }
 65|   };
 66| 
 67|   return (
 68|     <Card style={{ gap: spacing.md, borderColor: emphasis ? c.primary : c.border, borderWidth: emphasis ? 2 : undefined }}>
 69|       <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
 70|         <Ionicons name="images" size={28} color={c.primary} />
 71|         <View style={{ flex: 1 }}>
 72|           <Text style={{ color: c.text, fontSize: font.large, fontWeight: '600' }}>{t('credits.packTitle')}</Text>
 73|           <Small>{t('credits.packBody')}</Small>
 74|         </View>
 75|       </View>
 76|       {state === 'unavailable' ? (
 77|         <Body muted>{t('premium.unavailable')}</Body>
 78|       ) : state === 'error' ? (
 79|         <View style={{ gap: spacing.sm }}>
 80|           <Body muted>{t('premium.productsError')}</Body>
 81|           <Button
 82|             title={t('common.retry')}
 83|             variant="secondary"
 84|             icon="refresh"
 85|             onPress={() => {
 86|               setState('loading');
 87|               showProduct(loadProducts());
 88|             }}
 89|           />
 90|         </View>
 91|       ) : (
 92|         <Button
 93|           title={product ? t('credits.packBuy', { price: product.priceString }) : t('premium.priceLoading')}
 94|           icon="cart-outline"
 95|           loading={buying || state === 'loading'}
 96|           disabled={!product}
 97|           onPress={buy}
 98|         />
 99|       )}
100|     </Card>
101|   );
102| }
```

### FILE: src/components/PlanRunCard.tsx (commit 34634755)
```tsx
  1| import { useTranslation } from 'react-i18next';
  2| import { View } from 'react-native';
  3| 
  4| import { BRAND } from '../config';
  5| import { currentLocale } from '../i18n';
  6| import { formatDateLongInline } from '../lib/format';
  7| import type { PlanRunView } from '../lib/planRun';
  8| import { useAccess } from '../store/access';
  9| import { font, spacing, type, useColors } from '../theme';
 10| import { Text } from './typography';
 11| import { Button, Card, Chip, ErrorNote } from './ui';
 12| 
 13| /*
 14|  * «Mi plan» once Marcos delivered the plan (audit point 47): day 1 today or tomorrow, the week it is in, the one pause
 15|  * (up to 14 days) and its end, and the notice when the end is near. Only what the server signed is shown
 16|  * (src/lib/planRun.ts); every button asks the server. Presentational: «Mi plan» passes the view and the actions.
 17|  */
 18| 
 19| export type PlanRunCardProps = {
 20|   view: PlanRunView;
 21|   tomorrow: boolean;
 22|   busy: boolean;
 23|   error: boolean;
 24|   onPickTomorrow: (tomorrow: boolean) => void;
 25|   onStart: () => void;
 26|   onPause: () => void;
 27|   onResume: () => void;
 28| };
 29| 
 30| export function PlanRunCard({ view, tomorrow, busy, error, onPickTomorrow, onStart, onPause, onResume }: PlanRunCardProps) {
 31|   const { t } = useTranslation();
 32|   const c = useColors();
 33|   const locale = currentLocale();
 34|   const date = (key: string | null) => (key ? formatDateLongInline(key, locale) : '');
 35|   const strong = { color: c.text, fontSize: font.title, fontWeight: '600' as const };
 36|   const body = { color: c.text, fontSize: font.body };
 37|   const muted = { color: c.textMuted, fontSize: font.meta };
 38|   const problem = error ? <ErrorNote text={t('myPlan.run.error')} /> : null;
 39| 
 40|   if (view.kind === 'start') {
 41|     return (
 42|       <Card style={{ gap: spacing.md, borderTopWidth: 4, borderTopColor: c.primary }}>
 43|         <Text style={strong} accessibilityRole="header">{t('myPlan.run.startTitle')}</Text>
 44|         <Text style={body}>{t('myPlan.run.startText')}</Text>
 45|         <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
 46|           <Chip label={t('myPlan.run.startToday')} selected={!tomorrow} onPress={() => onPickTomorrow(false)} />
 47|           <Chip label={t('myPlan.run.startTomorrow')} selected={tomorrow} onPress={() => onPickTomorrow(true)} />
 48|         </View>
 49|         {problem}
 50|         <Button title={t('myPlan.run.start')} icon="flag-outline" loading={busy} disabled={busy} onPress={onStart} />
 51|       </Card>
 52|     );
 53|   }
 54|   if (view.kind === 'upcoming') {
 55|     return (
 56|       <Card style={{ gap: spacing.sm }}>
 57|         <Text style={strong} accessibilityRole="header">{t('myPlan.run.upcoming', { date: date(view.startDate) })}</Text>
 58|         {view.endDate ? <Text style={muted}>{t('myPlan.run.endsOn', { date: date(view.endDate) })}</Text> : null}
 59|       </Card>
 60|     );
 61|   }
 62|   if (view.kind === 'running') {
 63|     return (
 64|       <Card style={{ gap: spacing.sm }}>
 65|         <Text style={strong} accessibilityRole="header">{t('myPlan.run.week', { week: view.week, weeks: view.weeks })}</Text>
 66|         {view.nearEnd ? (
 67|           <Text style={{ ...body, fontWeight: '600' }} accessibilityRole="alert">
 68|             {view.daysLeft === 0 ? t('myPlan.run.endsToday', { coach: BRAND.coachName }) : t('myPlan.run.nearEnd', { count: view.daysLeft, date: date(view.endDate), coach: BRAND.coachName })}
 69|           </Text>
 70|         ) : (
 71|           <Text style={muted}>{t('myPlan.run.endsOn', { date: date(view.endDate) })}</Text>
 72|         )}
 73|         {problem}
 74|         {view.canPause ? (
 75|           <>
 76|             <Text style={muted}>{t('myPlan.run.pauseHint')}</Text>
 77|             <Button variant="secondary" title={t('myPlan.run.pause')} icon="pause-outline" loading={busy} disabled={busy} onPress={onPause} />
 78|           </>
 79|         ) : (
 80|           <Text style={muted}>{t('myPlan.run.pauseUsed')}</Text>
 81|         )}
 82|       </Card>
 83|     );
 84|   }
 85|   if (view.kind === 'paused') {
 86|     return (
 87|       <Card style={{ gap: spacing.sm }}>
 88|         <Text style={strong} accessibilityRole="header">{t('myPlan.run.paused', { date: date(view.pausedOn) })}</Text>
 89|         <Text style={body}>{t('myPlan.run.pausedWeek', { week: view.week, weeks: view.weeks })}</Text>
 90|         <Text style={muted}>{t('myPlan.run.resumesBy', { date: date(view.resumesBy) })}</Text>
 91|         {problem}
 92|         <Button title={t('myPlan.run.resume')} icon="play-outline" loading={busy} disabled={busy} onPress={onResume} />
 93|       </Card>
 94|     );
 95|   }
 96|   return (
 97|     <Card style={{ gap: spacing.sm }}>
 98|       <Text style={strong} accessibilityRole="header">{t('myPlan.run.finishedTitle')}</Text>
 99|       <Text style={body}>{view.endDate ? t('myPlan.run.finished', { date: date(view.endDate), coach: BRAND.coachName }) : t('myPlan.run.finishedNoDate', { coach: BRAND.coachName })}</Text>
100|       <AfterEnd />
101|     </Card>
102|   );
103| }
104| 
105| /**
106|  * L2-19: what stays and what ends with the plan. The ads line only when no other grant (a tool bought, another plan or reto
107|  * running, an old tier) keeps them off: the access union already left this plan out once it ended.
108|  */
109| function AfterEnd() {
110|   const { t } = useTranslation();
111|   const c = useColors();
112|   const { noAds } = useAccess();
113|   const muted = { color: c.textMuted, ...type.bodySmall };
114|   return (
115|     <>
116|       <Text style={muted}>{t('myPlan.run.afterEnd')}</Text>
117|       {noAds ? null : <Text style={muted}>{t('myPlan.run.afterEndAds')}</Text>}
118|     </>
119|   );
120| }
```

### FILE: src/components/PlansBanner.tsx (commit 33b50202)
```tsx
 1| import { Ionicons } from '@expo/vector-icons';
 2| import { router } from 'expo-router';
 3| import { useTranslation } from 'react-i18next';
 4| import { Pressable, useWindowDimensions, View, type ImageSourcePropType } from 'react-native';
 5| 
 6| import { cardTextColumn, shouldStackCard } from '../lib/coachLayout';
 7| 
 8| import { CONTENT_MAX_WIDTH, font, spacing } from '../theme';
 9| import { galaxy, galaxyRadius } from '../theme/galaxy';
10| import { Text } from './typography';
11| import { ScreenImage } from './ScreenImage';
12| 
13| const ART = require('../../assets/plans/reto-21.webp') as ImageSourcePropType;
14| 
15| /** The way into «Retos y planes» from the coach tab: a dark card in the area's own style. */
16| export function PlansBanner() {
17|   const { t } = useTranslation();
18|   const title = t('plans.sectionTitle');
19|   const text = t('plans.hub.banner');
20|   const badge = t('plans.previewBadge');
21|   // Badge in capitals: when its longest word does not fit beside the 96 dp image, the image and the arrow go above the text
22|   // (full width) instead of squeezing it into a narrow column («CONTENID/O DE EJEMPLO»).
23|   const { width, fontScale } = useWindowDimensions();
24|   const stacked = shouldStackCard(
25|     cardTextColumn(Math.min(width, CONTENT_MAX_WIDTH), 20, spacing.lg, 96, spacing.md, spacing.md + 20 + 2),
26|     [{ text: badge, size: font.meta, tracking: 1.6 }],
27|     fontScale,
28|   );
29|   const art = <ScreenImage resizeMethod="resize" source={ART} accessible={false} style={{ width: 96, height: 48, borderRadius: 8 }} resizeMode="contain" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />;
30|   const chevron = <Ionicons name="chevron-forward" size={20} color={galaxy.textMuted} />;
31|   return (
32|     <Pressable
33|       onPress={() => router.push('/plans')}
34|       accessibilityRole="button"
35|       // The preview state comes first, so it is heard before the title and the description (audit E09).
36|       accessibilityLabel={`${t('plans.previewA11y')}. ${title}. ${text}`}
37|       style={({ pressed }) => ({
38|         flexDirection: stacked ? 'column' : 'row',
39|         alignItems: stacked ? 'stretch' : 'center',
40|         gap: spacing.md,
41|         padding: spacing.lg,
42|         borderRadius: galaxyRadius.card,
43|         borderWidth: 1,
44|         borderColor: galaxy.border,
45|         backgroundColor: galaxy.card,
46|         opacity: pressed ? 0.85 : 1,
47|       })}
48|     >
49|       {stacked && (
50|         <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
51|           {art}
52|           {chevron}
53|         </View>
54|       )}
55|       <View style={stacked ? { gap: spacing.xs } : { flex: 1, gap: spacing.xs }}>
56|         <Text style={{ color: galaxy.food, fontSize: font.meta, fontWeight: '600', letterSpacing: 1.6, textTransform: 'uppercase' }}>{badge}</Text>
57|         <Text style={{ color: galaxy.text, fontSize: font.title, fontWeight: '600' }}>{title}</Text>
58|         <Text style={{ color: galaxy.textMuted, fontSize: font.meta, lineHeight: Math.round(font.meta * 1.4) }}>{text}</Text>
59|       </View>
60|       {!stacked && art}
61|       {!stacked && chevron}
62|     </Pressable>
63|   );
64| }
```

### FILE: src/components/PlansWelcome.tsx (commit 33b50202)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { useTranslation } from 'react-i18next';
  3| import { Platform, Pressable, View, useWindowDimensions, type ImageSourcePropType } from 'react-native';
  4| 
  5| import { BRAND } from '../config';
  6| import type { StartTab } from '../lib/plans';
  7| import { edType, font, spacing, typeSize, useIsLight } from '../theme';
  8| import { galaxy, galaxyRadius } from '../theme/galaxy';
  9| import { GBody, GButton, GalaxyScreen, GTitle, HeartbeatLine, Medallion } from './Galaxy';
 10| import { LogoCEntrance } from './LogoCEntrance';
 11| import { D1_CAMINATA, D1_COMPACT_BELOW, D1_RATIO } from './paqueteUnico';
 12| import { Text } from './typography';
 13| import { ScreenImage } from './ScreenImage';
 14| 
 15| const MEDAL_PLAN = require('../../assets/plans/medalla-plan.webp') as ImageSourcePropType;
 16| const MEDAL_COUNTER = require('../../assets/plans/medalla-contador.webp') as ImageSourcePropType;
 17| 
 18| /**
 19|  * The first screen with the plans preview on (proposal v2, section 1, in the style approved on
 20|  * 4 October 2026): the orbit of food, exercise and progress around the brand's smile, and the two
 21|  * paths. No tab bar here: it does not exist before the profile is saved.
 22|  */
 23| export function PlansWelcome({
 24|   path,
 25|   onPick,
 26|   showError,
 27|   onStart,
 28| }: {
 29|   path: StartTab | null;
 30|   onPick: (path: StartTab) => void;
 31|   showError: boolean;
 32|   onStart: () => void;
 33| }) {
 34|   const { t } = useTranslation();
 35|   const coach = BRAND.coachName.split(' ')[0];
 36|   return (
 37|     <GalaxyScreen header={false} contentStyle={{ gap: spacing.md }}>
 38|       {/* D1 (P-PAQUETE-UNICO): the logo C and the name on top, then the photo. The logo enters once (C2); with «Reducir movimiento» it is still. */}
 39|       <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
 40|         <LogoCEntrance size={64} />
 41|         <Text style={[edType('brand'), { color: galaxy.text, flexShrink: 1 }]}>
 42|           {BRAND.appName}
 43|         </Text>
 44|       </View>
 45|       <WelcomePhoto />
 46|       <GTitle size={typeSize('title')}>{t('onboarding.welcomeTitle')}</GTitle>
 47|       <GBody muted>{t('onboarding.welcomeBodyPlans')}</GBody>
 48|       <Text style={{ color: galaxy.textMuted, fontSize: font.meta }}>{t('onboarding.byCoach', { coach: BRAND.coachName })}</Text>
 49|       <HeartbeatLine />
 50|       <GTitle size={font.title}>{t('onboarding.pathTitle')}</GTitle>
 51|       <View accessibilityRole="radiogroup" style={{ gap: spacing.md }}>
 52|         <PathOption
 53|           image={MEDAL_PLAN}
 54|           title={t('onboarding.pathPlans', { coach })}
 55|           subtitle={t('onboarding.pathPlansHint')}
 56|           selected={path === 'plans'}
 57|           onPress={() => onPick('plans')}
 58|         />
 59|         <PathOption
 60|           image={MEDAL_COUNTER}
 61|           title={t('onboarding.pathCounter')}
 62|           subtitle={t('onboarding.pathCounterHint')}
 63|           selected={path === 'today'}
 64|           onPress={() => onPick('today')}
 65|         />
 66|       </View>
 67|       <Text style={{ color: showError ? galaxy.food : galaxy.textMuted, fontSize: font.small }} accessibilityLiveRegion="polite">
 68|         {t(showError ? 'onboarding.pathRequired' : 'onboarding.pathChange')}
 69|       </Text>
 70|       <GButton title={t('onboarding.start')} onPress={onStart} style={{ marginTop: spacing.md }} />
 71|     </GalaxyScreen>
 72|   );
 73| }
 74| 
 75| /**
 76|  * D1: the whole walking photo, framed by the file itself (no crop: `contain` inside a box with the file's own ratio, so legs and feet
 77|  * always show). The 292 × 200 file on narrow windows, the 704 × 568 one otherwise; light or dark with the theme. Decorative: the texts are the app's.
 78|  */
 79| function WelcomePhoto() {
 80|   const light = useIsLight();
 81|   const { width } = useWindowDimensions();
 82|   const size = width < D1_COMPACT_BELOW ? 'compact' : 'large';
 83|   return (
 84|     <View accessible={false} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={{ width: '100%', maxWidth: 440, alignSelf: 'center', aspectRatio: D1_RATIO[size] }}>
 85|       <ScreenImage resizeMethod="resize"
 86|         testID="welcome-d1-photo"
 87|         source={D1_CAMINATA[light ? 'light' : 'dark'][size]}
 88|         accessible={false}
 89|         accessibilityIgnoresInvertColors
 90|         resizeMode="contain"
 91|         style={{ width: '100%', height: '100%' }}
 92|       />
 93|     </View>
 94|   );
 95| }
 96| 
 97| /** One of the two paths: the whole card is the radio button; the choice has a border and a check. */
 98| function PathOption({ image, title, subtitle, selected, onPress }: { image: ImageSourcePropType; title: string; subtitle: string; selected: boolean; onPress: () => void }) {
 99|   return (
100|     <Pressable
101|       onPress={onPress}
102|       accessibilityRole="radio"
103|       accessibilityState={{ checked: selected }}
104|       accessibilityLabel={`${title}. ${subtitle}`}
105|       {...(Platform.OS === 'web' ? ({ 'aria-checked': selected } as object) : null)}
106|       style={({ pressed }) => ({
107|         flexDirection: 'row',
108|         alignItems: 'center',
109|         gap: spacing.md,
110|         padding: spacing.lg,
111|         borderRadius: galaxyRadius.card,
112|         borderWidth: selected ? 2 : 1,
113|         borderColor: selected ? galaxy.food : galaxy.border,
114|         backgroundColor: galaxy.card,
115|         opacity: pressed ? 0.85 : 1,
116|       })}
117|     >
118|       <Medallion source={image} size={60} />
119|       <View style={{ flex: 1, gap: 4 }}>
120|         <Text style={{ color: galaxy.text, fontSize: font.body, fontWeight: '600' }}>{title}</Text>
121|         <Text style={{ color: galaxy.textMuted, fontSize: font.meta, lineHeight: Math.round(font.meta * 1.4) }}>{subtitle}</Text>
122|       </View>
123|       <View
124|         style={{
125|           width: 28,
126|           height: 28,
127|           borderRadius: 14,
128|           borderWidth: 2,
129|           borderColor: selected ? galaxy.food : galaxy.textMuted,
130|           alignItems: 'center',
131|           justifyContent: 'center',
132|         }}
133|       >
134|         {selected && <Ionicons name="checkmark" size={18} color={galaxy.food} />}
135|       </View>
136|     </Pressable>
137|   );
138| }
```

### FILE: src/lib/access.ts (commit 67da919d)
```ts
 1| import { entryByAppId, ENTITLEMENTS } from './serviceCatalog';
 2| import { hasAccess } from './planSync';
 3| import { hasFeature, resolveTier } from './tiers';
 4| import type { ServiceState } from './planService';
 5| import type { Tier } from './types';
 6| 
 7| /*
 8|  * What the person may use, as a UNION of grants, each with its own end (owner, 7 Dec 2026; audit §5.1 and §7.9):
 9|  *   - the store entitlements `macros_avanzada` / `rutina_avanzada` (tools bought once: no end);
10|  *   - each coach service the server signed: a plan grants the Versión completa (both Avanzadas) and no ads while it lasts;
11|  *     a reto grants no ads while it lasts. «Lasts» = a state with access and within its signed «valid until»
12|  *     (planSync.hasAccess): a plan bought but not yet delivered (form pending, in review) grants nothing yet;
13|  *   - the RETIRED tiers (Básico, Plus, Coach, Coach months; only QA/test data): no ads, and what they unlocked before, minus
14|  *     nothing; their photo credits live on the server and never expire.
15|  * Nothing overwrites another grant: when one ends, the others still count (two overlapping no-ads purchases: ads stay off
16|  * until the last one ends). Example services (phase A, `example`) never grant anything.
17|  */
18| 
19| export type AccessService = { product: string; state: ServiceState; validUntil: number | null; example?: boolean };
20| 
21| export type AccessInput = {
22|   /** Effective old tier (purchased tier + active Coach months), 'free' for everyone without QA/test purchases. */
23|   legacyTier: Tier;
24|   /** Active store entitlement ids. */
25|   entitlements: readonly string[];
26|   /** The account's bought services as stored on the phone. */
27|   services: readonly AccessService[];
28|   now: number;
29| };
30| 
31| export type Access = {
32|   macrosAdvanced: boolean;
33|   trainingAdvanced: boolean;
34|   noAds: boolean;
35|   /** Retired Plus/Coach: AI photos without counting credits on the phone (the server still counts them). */
36|   legacyPhotos: boolean;
37|   /** Retired Coach: the old «WhatsApp with the coach» path, kept only for whoever already had it. Never sold again. */
38|   legacyCoachWhatsApp: boolean;
39|   /** The soonest moment a grant with an end runs out (to re-render then), or null. */
40|   nextChange: number | null;
41| };
42| 
43| export function computeAccess(input: AccessInput): Access {
44|   const { legacyTier, entitlements, now } = input;
45|   let macros = entitlements.includes(ENTITLEMENTS.macrosAvanzada);
46|   let training = entitlements.includes(ENTITLEMENTS.rutinaAvanzada);
47|   let noAds = macros || training || hasFeature(legacyTier, 'noAds');
48|   // The retired tiers unlocked 30/90-day statistics and comparing (now Macros Avanzada): kept for whoever had them.
49|   if (hasFeature(legacyTier, 'advancedStats')) macros = true;
50|   let nextChange: number | null = null;
51|   for (const s of input.services) {
52|     if (s.example) continue;
53|     const entry = entryByAppId(s.product);
54|     if (!entry || !hasAccess(s, now)) continue;
55|     if (entry.grantsFullWhileActive) {
56|       macros = true;
57|       training = true;
58|     }
59|     if (entry.noAdsWhileActive || entry.grantsFullWhileActive) noAds = true;
60|     if (s.validUntil !== null) nextChange = nextChange === null ? s.validUntil + 1 : Math.min(nextChange, s.validUntil + 1);
61|   }
62|   return {
63|     macrosAdvanced: macros,
64|     trainingAdvanced: training,
65|     noAds,
66|     legacyPhotos: hasFeature(legacyTier, 'aiPhoto'),
67|     legacyCoachWhatsApp: hasFeature(legacyTier, 'coachAccess'),
68|     nextChange,
69|   };
70| }
71| 
72| /** The effective old tier from what the phone stored (purchased tier and Coach months). */
73| export function legacyTierOf(purchasedTier: Tier, coachUntil: string | null, now: Date): Tier {
74|   return resolveTier(purchasedTier, coachUntil, now);
75| }
76| 
77| 
```

### FILE: src/lib/accessContract.ts (commit 6bc59776)
```ts
  1| /**
  2|  * Store-agnostic access contract.
  3|  *
  4|  * UI modules ask for a capability and never inspect RevenueCat, StoreKit, Play Billing, prices or
  5|  * product ids. A future adapter can translate provider state into this snapshot without changing
  6|  * the screens that consume it.
  7|  */
  8| 
  9| export const ACCESS_SCHEMA_VERSION = 1 as const;
 10| 
 11| export type AccessSubject = {
 12|   /** Simple can use a device-local anonymous subject; linking an account remains optional. */
 13|   kind: 'device_anonymous' | 'linked_account';
 14|   /** Stable opaque id. Never an email, Apple ID, Google account, receipt or payment credential. */
 15|   id: string;
 16| };
 17| 
 18| export type AccessGrantState = 'active' | 'pending' | 'revoked' | 'refunded' | 'expired';
 19| 
 20| export type AccessGrant = {
 21|   capability: string;
 22|   state: AccessGrantState;
 23|   providerEntitlementId: string;
 24|   expiresAt?: string | null;
 25|   /** Opaque support reference only; never persist a receipt or payment data here. */
 26|   transactionRef?: string | null;
 27| };
 28| 
 29| export type AccessSnapshot = {
 30|   schemaVersion: typeof ACCESS_SCHEMA_VERSION;
 31|   source: 'app_store' | 'google_play' | 'revenuecat_test_store';
 32|   subject: AccessSubject;
 33|   observedAt: string;
 34|   /** null means the snapshot has never been confirmed by a provider. */
 35|   verifiedAt: string | null;
 36|   grants: AccessGrant[];
 37| };
 38| 
 39| export type AccessDecision = {
 40|   access: 'granted' | 'denied' | 'pending' | 'unknown';
 41|   reason:
 42|     | 'local_capability'
 43|     | 'provider_verified'
 44|     | 'cached_last_verified'
 45|     | 'not_owned'
 46|     | 'provider_pending'
 47|     | 'account_mismatch'
 48|     | 'offline_unverified'
 49|     | 'invalid_snapshot'
 50|     | 'revoked'
 51|     | 'refunded'
 52|     | 'expired';
 53|   verification: 'local' | 'fresh' | 'stale' | 'none';
 54|   needsRefresh: boolean;
 55| };
 56| 
 57| export type ResolveAccessInput = {
 58|   capability: string;
 59|   subject: AccessSubject;
 60|   snapshot: AccessSnapshot | null;
 61|   online: boolean;
 62|   /** Capabilities whose behavior is free and local, such as macros.simple. */
 63|   localCapabilities?: readonly string[];
 64|   now?: Date;
 65| };
 66| 
 67| const deniedStates = new Set<AccessGrantState>(['revoked', 'refunded', 'expired']);
 68| 
 69| /** Deterministic pure resolver shared by every feature area. */
 70| export function resolveAccess({ capability, subject, snapshot, online, localCapabilities = [], now = new Date() }: ResolveAccessInput): AccessDecision {
 71|   if (localCapabilities.includes(capability)) return decision('granted', 'local_capability', 'local', false);
 72| 
 73|   if (!snapshot || snapshot.schemaVersion !== ACCESS_SCHEMA_VERSION) {
 74|     return online ? decision('denied', 'not_owned', 'fresh', false) : decision('unknown', 'offline_unverified', 'none', false);
 75|   }
 76| 
 77|   if (!validSubject(subject) || !validSubject(snapshot.subject)) return decision('denied', 'invalid_snapshot', online ? 'fresh' : 'stale', false);
 78|   if (snapshot.subject.kind !== subject.kind || snapshot.subject.id !== subject.id) {
 79|     return decision('denied', 'account_mismatch', online ? 'fresh' : 'stale', false);
 80|   }
 81| 
 82|   const grant = snapshot.grants.find((candidate) => candidate.capability === capability);
 83|   if (!grant) return online ? decision('denied', 'not_owned', 'fresh', false) : decision('unknown', 'offline_unverified', 'none', false);
 84|   if (grant.state === 'pending') return decision('pending', 'provider_pending', online ? 'fresh' : 'stale', false);
 85|   if (deniedStates.has(grant.state)) return decision('denied', grant.state as 'revoked' | 'refunded' | 'expired', online ? 'fresh' : 'stale', false);
 86| 
 87|   const expiresAt = parseTime(grant.expiresAt);
 88|   if (expiresAt !== null && expiresAt <= now.getTime()) return decision('denied', 'expired', online ? 'fresh' : 'stale', false);
 89|   if (!online && parseTime(snapshot.verifiedAt) === null) return decision('unknown', 'offline_unverified', 'none', false);
 90| 
 91|   return online
 92|     ? decision('granted', 'provider_verified', 'fresh', false)
 93|     : decision('granted', 'cached_last_verified', 'stale', true);
 94| }
 95| 
 96| function validSubject(subject: AccessSubject): boolean {
 97|   return (subject.kind === 'device_anonymous' || subject.kind === 'linked_account') && subject.id.trim().length > 0;
 98| }
 99| 
100| function parseTime(value: string | null | undefined): number | null {
101|   if (!value) return null;
102|   const parsed = Date.parse(value);
103|   return Number.isFinite(parsed) ? parsed : null;
104| }
105| 
106| function decision(
107|   access: AccessDecision['access'],
108|   reason: AccessDecision['reason'],
109|   verification: AccessDecision['verification'],
110|   needsRefresh: boolean,
111| ): AccessDecision {
112|   return Object.freeze({ access, reason, verification, needsRefresh });
113| }
114| 
115| /**
116|  * Deliberately unpublished configuration: product model and ids stay undecided until product review.
117|  * Both supported options are documented without selecting or activating either one.
118|  */
119| export const MACROS_ADVANCED_BILLING_DRAFT = Object.freeze({
120|   published: false,
121|   selectedModel: null as null | 'one_time' | 'subscription',
122|   supportedModels: ['one_time', 'subscription'] as const,
123|   productIds: { appStore: null, googlePlay: null } as const,
124|   developmentEntitlementId: 'macros_advanced_dev',
125| });
```

### FILE: src/lib/accessLabel.ts (commit 67da919d)
```ts
 1| import type { Access } from './access';
 2| import type { Tier } from './types';
 3| 
 4| /**
 5|  * The i18n key of what the person has, for «Tu plan» (Ajustes) and the Versión completa screen: the Versión completa (both
 6|  * Avanzadas, bought or included by a running plan), Macros Avanzada, a retired tier (Básico, Plus, Coach: QA/test data
 7|  * only) or «Gratis».
 8|  */
 9| export function accessLabelKey(access: Pick<Access, 'macrosAdvanced' | 'trainingAdvanced'>, legacyTier: Tier): string {
10|   if (access.macrosAdvanced && access.trainingAdvanced) return 'tiers.completa';
11|   if (access.macrosAdvanced && legacyTier === 'free') return 'tiers.macrosAvanzada';
12|   if (access.trainingAdvanced && legacyTier === 'free') return 'tiers.rutinaAvanzada';
13|   return `tiers.${legacyTier}`;
14| }
```

### FILE: src/lib/accessServices.ts (commit 67da919d)
```ts
 1| import { listBoughtServices } from '../db/planRepo';
 2| import { useApp } from '../store/app';
 3| import { getLinkedAccount } from './accountState';
 4| 
 5| /**
 6|  * Loads the linked account's bought services (stored on the phone, each signed by the server) into the store, so plans and
 7|  * retos grant the Versión completa / no ads while they last (src/lib/access.ts). Without a linked account there are none.
 8|  * Never throws: a failed read keeps what the store had.
 9|  */
10| export async function refreshAccessServices(): Promise<void> {
11|   try {
12|     const account = await getLinkedAccount();
13|     const services = account ? await listBoughtServices(account.appUserId) : [];
14|     useApp.getState().setAccessServices(
15|       services.map((s) => ({ product: s.product, state: s.state, validUntil: s.validUntil, example: s.example })),
16|     );
17|   } catch (error) {
18|     console.warn('Access services', error);
19|   }
20| }
```

### FILE: src/lib/checkin.ts (commit 3699b8b9)
```ts
  1| /*
  2|  * Weekly check-in («Revisión semanal», coaching improvement 1). The client answers a few questions once a week and
  3|  * it travels as an ordinary chat text (end-to-end encrypted, src/lib/e2e.ts), so the server needs nothing new and
  4|  * keeps reading nothing. The text is readable by a person, and its last line carries the same answers as data, so
  5|  * the coach's program (coach-app) can show them as a card. Shared by the app and the program.
  6|  */
  7| 
  8| import { CHECKIN_PHOTO_LIMITS, sanitizeCheckInPhotoRef, type CheckInPhotoRef } from './checkinPhotos';
  9| 
 10| export const CHECKIN_TAG = 'cf-checkin-v1';
 11| /** Waist and hip in centimetres (point 60): only plausible values are kept, never interpreted. */
 12| export const CHECKIN_LIMITS = { textChars: 500, cmMin: 40, cmMax: 250 } as const;
 13| 
 14| export type CheckIn = {
 15|   v: 1;
 16|   /** Monday of the week it is about ('YYYY-MM-DD'). */
 17|   week: string;
 18|   /** 1 (very hard) to 5 (very good). */
 19|   feeling: 1 | 2 | 3 | 4 | 5;
 20|   /** Shared only when the client chooses to. */
 21|   weightKg?: number;
 22|   /** Days with something logged in that week, 0 to 7 (from the app, not typed). */
 23|   daysLogged?: number;
 24|   hardest?: string;
 25|   proud?: string;
 26|   question?: string;
 27|   /**
 28|    * Point 60, optional and only when the client adds them: waist and hip (cm) and up to 3 progress photos. Still v:1:
 29|    * an older Central ignores what it does not know. The photos themselves travel sealed (src/lib/checkinPhotos.ts);
 30|    * here only their references.
 31|    */
 32|   waistCm?: number;
 33|   hipCm?: number;
 34|   photos?: CheckInPhotoRef[];
 35| };
 36| 
 37| export type CheckInWords = {
 38|   title: (week: string) => string;
 39|   feeling: (n: number) => string;
 40|   weight: (kg: number) => string;
 41|   days: (n: number) => string;
 42|   hardest: string;
 43|   proud: string;
 44|   question: string;
 45|   waist?: (cm: number) => string;
 46|   hip?: (cm: number) => string;
 47|   photos?: (n: number) => string;
 48| };
 49| 
 50| const DATE = /^\d{4}-\d{2}-\d{2}$/;
 51| const cleanText = (v: unknown) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, CHECKIN_LIMITS.textChars) : '');
 52| 
 53| /** Only what is valid; null when the essentials (week and feeling) are not. */
 54| export function sanitizeCheckIn(raw: unknown): CheckIn | null {
 55|   if (!raw || typeof raw !== 'object') return null;
 56|   const r = raw as Record<string, unknown>;
 57|   if (r.v !== 1 || typeof r.week !== 'string' || !DATE.test(r.week)) return null;
 58|   const feeling = r.feeling;
 59|   if (feeling !== 1 && feeling !== 2 && feeling !== 3 && feeling !== 4 && feeling !== 5) return null;
 60|   const out: CheckIn = { v: 1, week: r.week, feeling };
 61|   if (typeof r.weightKg === 'number' && r.weightKg >= 25 && r.weightKg <= 400) out.weightKg = Math.round(r.weightKg * 10) / 10;
 62|   if (typeof r.daysLogged === 'number' && Number.isInteger(r.daysLogged) && r.daysLogged >= 0 && r.daysLogged <= 7) out.daysLogged = r.daysLogged;
 63|   for (const k of ['hardest', 'proud', 'question'] as const) {
 64|     const v = cleanText(r[k]);
 65|     if (v) out[k] = v;
 66|   }
 67|   for (const k of ['waistCm', 'hipCm'] as const) {
 68|     const v = r[k];
 69|     if (typeof v === 'number' && v >= CHECKIN_LIMITS.cmMin && v <= CHECKIN_LIMITS.cmMax) out[k] = Math.round(v * 10) / 10;
 70|   }
 71|   if (Array.isArray(r.photos)) {
 72|     const photos = r.photos
 73|       .slice(0, 10)
 74|       .map(sanitizeCheckInPhotoRef)
 75|       .filter((p): p is CheckInPhotoRef => p !== null)
 76|       .slice(0, CHECKIN_PHOTO_LIMITS.photos);
 77|     if (photos.length) out.photos = photos;
 78|   }
 79|   return out;
 80| }
 81| 
 82| /** The chat text: readable lines, then one line with the data for the coach's program. */
 83| export function checkInText(c: CheckIn, words: CheckInWords): string {
 84|   const clean = sanitizeCheckIn(c);
 85|   if (!clean) throw new Error('bad_checkin');
 86|   const lines = [words.title(clean.week), words.feeling(clean.feeling)];
 87|   if (clean.weightKg !== undefined) lines.push(words.weight(clean.weightKg));
 88|   if (clean.daysLogged !== undefined) lines.push(words.days(clean.daysLogged));
 89|   if (clean.hardest) lines.push(`${words.hardest}: ${clean.hardest}`);
 90|   if (clean.proud) lines.push(`${words.proud}: ${clean.proud}`);
 91|   if (clean.question) lines.push(`${words.question}: ${clean.question}`);
 92|   if (clean.waistCm !== undefined) lines.push(words.waist ? words.waist(clean.waistCm) : `Waist: ${clean.waistCm} cm`);
 93|   if (clean.hipCm !== undefined) lines.push(words.hip ? words.hip(clean.hipCm) : `Hip: ${clean.hipCm} cm`);
 94|   if (clean.photos) lines.push(words.photos ? words.photos(clean.photos.length) : `Photos: ${clean.photos.length}`);
 95|   lines.push(`[${CHECKIN_TAG} ${JSON.stringify(clean)}]`);
 96|   return lines.join('\n');
 97| }
 98| 
 99| const DATA_LINE = new RegExp(`\\n?\\[${CHECKIN_TAG} (\\{[^\\n]*\\})\\]\\s*$`);
100| 
101| /** The answers inside a chat text, or null when it is not a check-in. */
102| export function parseCheckIn(text: string): CheckIn | null {
103|   const m = DATA_LINE.exec(text);
104|   if (!m) return null;
105|   try {
106|     return sanitizeCheckIn(JSON.parse(m[1]!));
107|   } catch {
108|     return null;
109|   }
110| }
111| 
112| /** The text without its data line, for showing in a chat bubble. */
113| export function checkInDisplayText(text: string): string {
114|   return text.replace(DATA_LINE, '');
115| }
116| 
117| /** Monday of the week of `date` ('YYYY-MM-DD'). */
118| export function weekStart(date: string): string {
119|   const [y, m, d] = date.split('-').map(Number);
120|   const t = new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1));
121|   const back = (t.getUTCDay() + 6) % 7;
122|   t.setUTCDate(t.getUTCDate() - back);
123|   return t.toISOString().slice(0, 10);
124| }
```

### FILE: src/lib/checkinDraft.ts (commit b35325b7)
```ts
  1| import * as SecureStore from 'expo-secure-store';
  2| import { Platform } from 'react-native';
  3| 
  4| import { kvDelete, kvGet, kvSet } from '../db/repo';
  5| import { CHECKIN_LIMITS } from './checkin';
  6| import { CHECKIN_PHOTO_LIMITS } from './checkinPhotos';
  7| import type { IntakeDraftStore } from './intakeDraft';
  8| import { createSecureDraftStore } from './intakeDraftSecure';
  9| 
 10| /*
 11|  * L2-04: the weekly check-in in progress, kept so closing the app half way does not lose it (like the health form,
 12|  * src/lib/intakeDraft.ts). Its answers can be personal (how the week went, measurements, a question for the coach): on
 13|  * the phone it lives in the secure storage (Keychain / Keystore, this device only), on the web in the browser's storage
 14|  * under a DEVICE_ONLY_KV key (src/lib/backup.ts). Never exported, never sent anywhere. The photos chosen are copies in the
 15|  * app's cache (src/lib/checkinDraftPhotos.ts), never in a backup.
 16|  *
 17|  * A draft belongs to one profile owner and one week: another owner's, or an older week's, is ignored (and replaced by the
 18|  * next save). It is deleted once the check-in is sent; the screen's send lock keeps a second send from starting.
 19|  */
 20| 
 21| export const CHECKIN_DRAFT_KV = 'checkinDraft';
 22| const POINTER = 'come-feliz.checkin-draft.v1';
 23| 
 24| export type CheckInDraftPhoto = { uri: string; width: number; height: number };
 25| 
 26| export type CheckInDraft = {
 27|   feeling: 1 | 2 | 3 | 4 | 5;
 28|   shareWeight: boolean;
 29|   hardest: string;
 30|   proud: string;
 31|   question: string;
 32|   waist: string;
 33|   hip: string;
 34|   photos: CheckInDraftPhoto[];
 35|   sendPhotos: boolean;
 36| };
 37| 
 38| type Stored = CheckInDraft & { v: 1; owner: string | null; week: string };
 39| 
 40| const text = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');
 41| const photo = (v: unknown): CheckInDraftPhoto | null => {
 42|   if (!v || typeof v !== 'object') return null;
 43|   const p = v as Record<string, unknown>;
 44|   if (typeof p.uri !== 'string' || !p.uri || typeof p.width !== 'number' || typeof p.height !== 'number') return null;
 45|   if (!Number.isFinite(p.width) || !Number.isFinite(p.height) || p.width <= 0 || p.height <= 0) return null;
 46|   return { uri: p.uri, width: p.width, height: p.height };
 47| };
 48| 
 49| /** What a draft may hold, in the shape the screen edits; anything else is dropped. */
 50| export function sanitizeCheckInDraft(raw: unknown): CheckInDraft | null {
 51|   if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
 52|   const r = raw as Record<string, unknown>;
 53|   const feeling = r.feeling === 1 || r.feeling === 2 || r.feeling === 3 || r.feeling === 4 || r.feeling === 5 ? r.feeling : 3;
 54|   const photos = (Array.isArray(r.photos) ? r.photos : []).map(photo).filter((p): p is CheckInDraftPhoto => p !== null).slice(0, CHECKIN_PHOTO_LIMITS.photos);
 55|   return {
 56|     feeling,
 57|     shareWeight: r.shareWeight === true,
 58|     hardest: text(r.hardest, CHECKIN_LIMITS.textChars),
 59|     proud: text(r.proud, CHECKIN_LIMITS.textChars),
 60|     question: text(r.question, CHECKIN_LIMITS.textChars),
 61|     waist: text(r.waist, 6),
 62|     hip: text(r.hip, 6),
 63|     photos,
 64|     sendPhotos: r.sendPhotos === true,
 65|   };
 66| }
 67| 
 68| /** True when nothing was answered yet (the defaults): no draft is kept for an untouched form. */
 69| export function isEmptyCheckInDraft(d: CheckInDraft): boolean {
 70|   return d.feeling === 3 && !d.shareWeight && !d.hardest && !d.proud && !d.question && !d.waist && !d.hip && d.photos.length === 0 && !d.sendPhotos;
 71| }
 72| 
 73| /** Saves the draft of this owner and week (an untouched form removes it). Resolves false when the storage failed; never throws. */
 74| export async function saveCheckInDraft(store: IntakeDraftStore, owner: string | null, week: string, draft: CheckInDraft): Promise<boolean> {
 75|   try {
 76|     const clean = sanitizeCheckInDraft(draft);
 77|     if (!clean || isEmptyCheckInDraft(clean)) {
 78|       await store.remove(CHECKIN_DRAFT_KV);
 79|       return true;
 80|     }
 81|     const stored: Stored = { v: 1, owner, week, ...clean };
 82|     await store.set(CHECKIN_DRAFT_KV, stored);
 83|     return true;
 84|   } catch {
 85|     return false;
 86|   }
 87| }
 88| 
 89| /** The draft of this owner and week, or null (none, another owner's, an older week's, unreadable). Never throws. */
 90| export async function loadCheckInDraft(store: IntakeDraftStore, owner: string | null, week: string): Promise<CheckInDraft | null> {
 91|   try {
 92|     const raw = (await store.get(CHECKIN_DRAFT_KV)) as Partial<Stored> | null;
 93|     if (!raw || typeof raw !== 'object' || raw.v !== 1 || raw.owner !== owner || raw.week !== week) return null;
 94|     const draft = sanitizeCheckInDraft(raw);
 95|     return draft && !isEmptyCheckInDraft(draft) ? draft : null;
 96|   } catch {
 97|     return null;
 98|   }
 99| }
100| 
101| /** Deletes the draft (after sending, or when the data of this phone is deleted). Never throws. */
102| export async function clearCheckInDraft(store: IntakeDraftStore): Promise<void> {
103|   try {
104|     await store.remove(CHECKIN_DRAFT_KV);
105|   } catch {
106|     // The next save replaces it; a draft of another week is ignored anyway.
107|   }
108| }
109| 
110| const options = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
111| const kvStore: IntakeDraftStore = { get: kvGet, set: kvSet, remove: kvDelete };
112| /** No older copy to move: the check-in never had a draft before. */
113| const noLegacy: IntakeDraftStore = { get: async () => null, set: async () => undefined, remove: async () => undefined };
114| 
115| /** The store the check-in uses: secure storage on the phone, the browser's storage on the web. */
116| export const checkInDraftStore: IntakeDraftStore =
117|   Platform.OS === 'web'
118|     ? kvStore
119|     : createSecureDraftStore(
120|         {
121|           getItemAsync: (key) => SecureStore.getItemAsync(key, options),
122|           setItemAsync: (key, value) => SecureStore.setItemAsync(key, value, options),
123|           deleteItemAsync: (key) => SecureStore.deleteItemAsync(key, options),
124|         },
125|         noLegacy,
126|         { key: CHECKIN_DRAFT_KV, pointer: POINTER },
127|       );
```

### FILE: src/lib/checkinDraftPhotos.ts (commit b35325b7)
```ts
 1| import { Directory, File, Paths } from 'expo-file-system';
 2| 
 3| import type { CheckInDraftPhoto } from './checkinDraft';
 4| 
 5| /*
 6|  * L2-04: the photos chosen for a check-in in progress. The picker's own file may be cleaned up by the picker, so a copy is
 7|  * kept in this app's cache (never in a backup: neither iCloud nor Android's backup copy the cache), and the draft keeps
 8|  * that copy's address. If the system clears the cache, a photo is simply gone from the draft, never an error. The folder
 9|  * is emptied once the check-in is sent or its photos are kept with the progress photos.
10|  */
11| 
12| const FOLDER = 'chequeo-borrador';
13| 
14| const folder = () => {
15|   const dir = new Directory(Paths.cache, FOLDER);
16|   if (!dir.exists) dir.create({ intermediates: true });
17|   return dir;
18| };
19| 
20| /** A copy of a picked photo for the draft; the original address when the copy cannot be made. */
21| export function keepDraftPhoto(photo: CheckInDraftPhoto): CheckInDraftPhoto {
22|   try {
23|     const source = new File(photo.uri);
24|     const target = new File(folder(), `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`);
25|     source.copySync(target);
26|     return { ...photo, uri: target.uri };
27|   } catch {
28|     return photo;
29|   }
30| }
31| 
32| /** The draft's photos whose file is still there. */
33| export function existingDraftPhotos(photos: readonly CheckInDraftPhoto[]): CheckInDraftPhoto[] {
34|   return photos.filter((p) => {
35|     try {
36|       return new File(p.uri).exists;
37|     } catch {
38|       return false;
39|     }
40|   });
41| }
42| 
43| /** Deletes the draft's copies (after sending). Never throws. */
44| export function clearDraftPhotos(): void {
45|   try {
46|     const dir = new Directory(Paths.cache, FOLDER);
47|     if (dir.exists) dir.delete();
48|   } catch {
49|     // The system clears the cache anyway.
50|   }
51| }
```

### FILE: src/lib/checkinPhotoPrep.ts (commit 3699b8b9)
```ts
 1| import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
 2| 
 3| import { fromBase64 } from './base64';
 4| import { CHECKIN_PHOTO_MAX_BYTES } from './checkinPhotos';
 5| import { compressForAnalysis, resizeTarget } from './photoCompress';
 6| 
 7| /**
 8|  * A progress photo for the check-in (point 60), ready to seal: re-encoded as JPEG, at most 1024 px, aiming at 300 KB,
 9|  * which also drops its metadata (EXIF, location). Throws 'too_big' when even the smallest step is over the limit.
10|  */
11| export async function prepareCheckInPhoto(asset: { uri: string; width: number; height: number }): Promise<Uint8Array> {
12|   const photo = await compressForAnalysis(async (maxSide, quality) => {
13|     let context = ImageManipulator.manipulate(asset.uri);
14|     const size = resizeTarget(asset.width, asset.height, maxSide);
15|     if (size) context = context.resize(size);
16|     const image = await context.renderAsync();
17|     const saved = await image.saveAsync({ compress: quality, format: SaveFormat.JPEG, base64: true });
18|     if (!saved.base64) throw new Error('no base64');
19|     return saved.base64;
20|   });
21|   const bytes = fromBase64(photo.base64);
22|   if (!bytes || bytes.length === 0) throw new Error('bad_photo');
23|   if (bytes.length > CHECKIN_PHOTO_MAX_BYTES) throw new Error('too_big');
24|   return bytes;
25| }
```

### FILE: src/lib/checkinPhotos.ts (commit a6884a17)
```ts
  1| import { sha256 } from '@noble/hashes/sha256';
  2| 
  3| import { toBase64Url } from './base64';
  4| import { open, seal, type BoxKeys, type Random, type SealedBox } from './e2e';
  5| 
  6| /*
  7|  * Progress photos in the weekly check-in (docs/AUDITORIA-PLANES.md, point 60). Pure and shared by the app and the
  8|  * Central. A photo is a JPEG the phone re-encoded (at most 1024 px, without metadata), cut into parts; each part is
  9|  * its own cf-box-v1 sealed for Marcos and for the phone, the same sealing as every chat attachment, and uploaded with
 10|  * POST /v1/chat/photo-part. The server can't open it and doesn't know which check-in it belongs to: the check-in text,
 11|  * itself encrypted, carries each photo's id, size, parts and SHA-256, and the Central checks them after opening.
 12|  */
 13| 
 14| export const CHECKIN_PHOTO_LIMITS = { photos: 3, partBytes: 384 * 1024, parts: 3 } as const;
 15| export const CHECKIN_PHOTO_MAX_BYTES = CHECKIN_PHOTO_LIMITS.partBytes * CHECKIN_PHOTO_LIMITS.parts;
 16| 
 17| export type CheckInPhotoRef = { id: string; size: number; parts: number; sha256: string };
 18| 
 19| const ID = /^[A-Za-z0-9_-]{16,64}$/;
 20| const SHA = /^[0-9a-f]{64}$/;
 21| const hex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
 22| 
 23| /** Whether the bytes start like a JPEG. */
 24| export function isJpeg(bytes: Uint8Array): boolean {
 25|   return bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
 26| }
 27| 
 28| export const newCheckInPhotoId = (random: Random) => toBase64Url(random(18));
 29| 
 30| /** The reference that goes in the check-in text; throws 'not_jpeg', 'empty' or 'too_big'. */
 31| export function checkInPhotoRef(id: string, bytes: Uint8Array): CheckInPhotoRef {
 32|   if (!ID.test(id)) throw new Error('bad_photo');
 33|   if (bytes.length === 0) throw new Error('empty');
 34|   if (bytes.length > CHECKIN_PHOTO_MAX_BYTES) throw new Error('too_big');
 35|   if (!isJpeg(bytes)) throw new Error('not_jpeg');
 36|   return { id, size: bytes.length, parts: Math.ceil(bytes.length / CHECKIN_PHOTO_LIMITS.partBytes), sha256: hex(sha256(bytes)) };
 37| }
 38| 
 39| /** A reference as read from a check-in text, or null when anything is off. */
 40| export function sanitizeCheckInPhotoRef(raw: unknown): CheckInPhotoRef | null {
 41|   if (!raw || typeof raw !== 'object') return null;
 42|   const r = raw as Record<string, unknown>;
 43|   if (typeof r.id !== 'string' || !ID.test(r.id)) return null;
 44|   if (typeof r.size !== 'number' || !Number.isInteger(r.size) || r.size < 1 || r.size > CHECKIN_PHOTO_MAX_BYTES) return null;
 45|   if (r.parts !== Math.ceil(r.size / CHECKIN_PHOTO_LIMITS.partBytes)) return null;
 46|   if (typeof r.sha256 !== 'string' || !SHA.test(r.sha256)) return null;
 47|   return { id: r.id, size: r.size, parts: r.parts as number, sha256: r.sha256 };
 48| }
 49| 
 50| export function splitCheckInPhoto(bytes: Uint8Array): Uint8Array[] {
 51|   const out: Uint8Array[] = [];
 52|   for (let at = 0; at < bytes.length; at += CHECKIN_PHOTO_LIMITS.partBytes) out.push(bytes.subarray(at, at + CHECKIN_PHOTO_LIMITS.partBytes));
 53|   return out;
 54| }
 55| 
 56| /** Puts the opened parts together and checks size, hash and that it is a JPEG. Throws 'bad_photo' on any difference. */
 57| export function joinCheckInPhoto(parts: readonly Uint8Array[], ref: CheckInPhotoRef): Uint8Array {
 58|   if (parts.length !== ref.parts) throw new Error('bad_photo');
 59|   const out = new Uint8Array(parts.reduce((s, p) => s + p.length, 0));
 60|   if (out.length !== ref.size) throw new Error('bad_photo');
 61|   let at = 0;
 62|   for (const p of parts) {
 63|     out.set(p, at);
 64|     at += p.length;
 65|   }
 66|   if (hex(sha256(out)) !== ref.sha256 || !isJpeg(out)) throw new Error('bad_photo');
 67|   return out;
 68| }
 69| 
 70| export type CheckInPhotoUpload = {
 71|   random: Random;
 72|   /** POST /v1/chat/photo-part */
 73|   part: (id: string, idx: number, total: number, box: SealedBox) => Promise<unknown>;
 74| };
 75| 
 76| /** Seals each part for the coach and for this phone and uploads it; returns the reference for the check-in text. */
 77| export async function uploadCheckInPhoto(deps: CheckInPhotoUpload, session: { me: BoxKeys; coachKey: string }, bytes: Uint8Array, id = newCheckInPhotoId(deps.random)): Promise<CheckInPhotoRef> {
 78|   const ref = checkInPhotoRef(id, bytes);
 79|   const parts = splitCheckInPhoto(bytes);
 80|   for (let idx = 0; idx < parts.length; idx++) {
 81|     await deps.part(ref.id, idx, parts.length, seal(parts[idx]!, session.me, [session.coachKey, session.me.publicKey], deps.random));
 82|   }
 83|   return ref;
 84| }
 85| 
 86| /** The Central: fetches, opens (only from the client's key) and checks one photo of a check-in. */
 87| export async function fetchCheckInPhoto(
 88|   fetchPart: (id: string, idx: number) => Promise<{ box: SealedBox; total: number }>,
 89|   me: BoxKeys,
 90|   clientKey: string,
 91|   ref: CheckInPhotoRef,
 92| ): Promise<Uint8Array> {
 93|   const parts: Uint8Array[] = [];
 94|   for (let idx = 0; idx < ref.parts; idx++) {
 95|     const { box, total } = await fetchPart(ref.id, idx);
 96|     if (total !== ref.parts) throw new Error('bad_photo');
 97|     parts.push(open(box, me, clientKey));
 98|   }
 99|   return joinCheckInPhoto(parts, ref);
100| }
```

### FILE: src/lib/guideExample.ts (commit f27acaab)
```ts
  1| import { LOCAL_FOODS } from '../data/foods-latam';
  2| import type { NewEntry } from '../db/repo';
  3| import { addDays, daysBetween } from './dates';
  4| import { microsForGrams, nutrientsForGrams, sumTotals } from './nutrition';
  5| import type { GuideGoal } from './plans';
  6| import type { GuideTemplate, TemplateCatalog } from './guideTemplate';
  7| import { EXAMPLE_TIPS, type DayTip } from './guideTips';
  8| import type { Locale, LocalizedText, MacroTotals, MealType } from './types';
  9| 
 10| /*
 11|  * The EXAMPLE 28-day guide of phase A (proposal v2, section 2): fictitious content to try the day view,
 12|  * «Lo comí» and the exercise cards. It is not a validated template: the real ones come from Marcos and
 13|  * replace this file. Foods are built-in foods (their values come from the app's base); the exercises
 14|  * have text only, with room for an animation once there is a licence (section 3).
 15|  */
 16| 
 17| /** The challenge lasts 28 days (owner, 7 Dec 2026; it was 21). Same as TEMPLATE_DAYS (guideTemplate.ts). */
 18| export const GUIDE_DAYS = 28;
 19| /** Version of the example content, kept with the service like a real template version. */
 20| export const EXAMPLE_TEMPLATE = 'ejemplo-1';
 21| 
 22| export type GuideItem = { food: string; grams: number };
 23| export type GuideMeal = { meal: MealType; items: GuideItem[] };
 24| 
 25| /** Meals in the order of the day (the afternoon snack before dinner). */
 26| const DAY_TYPES: GuideMeal[][] = [
 27|   [
 28|     { meal: 'breakfast', items: [{ food: 'b-avena-cruda', grams: 40 }, { food: 'b-huevo-hervido', grams: 100 }, { food: 'fr-fresas', grams: 100 }] },
 29|     { meal: 'lunch', items: [{ food: 'b-pechuga-plancha', grams: 130 }, { food: 'b-arroz-integral', grams: 120 }, { food: 'b-brocoli', grams: 100 }, { food: 'fr-aguacate', grams: 40 }] },
 30|     { meal: 'snack', items: [{ food: 'b-yogur-griego', grams: 170 }, { food: 'fr-manzana', grams: 150 }] },
 31|     { meal: 'dinner', items: [{ food: 'b-tilapia', grams: 150 }, { food: 'do-batata-hervida', grams: 120 }, { food: 'b-lechuga', grams: 50 }, { food: 'b-tomate', grams: 80 }] },
 32|   ],
 33|   [
 34|     { meal: 'breakfast', items: [{ food: 'b-pan-integral', grams: 60 }, { food: 'b-huevos-revueltos', grams: 100 }, { food: 'fr-pina', grams: 120 }] },
 35|     { meal: 'lunch', items: [{ food: 'b-res-magra', grams: 120 }, { food: 'b-papa-hervida', grams: 150 }, { food: 'b-vainitas', grams: 100 }] },
 36|     { meal: 'snack', items: [{ food: 'b-almendras', grams: 20 }, { food: 'fr-manzana', grams: 150 }] },
 37|     { meal: 'dinner', items: [{ food: 'b-salmon', grams: 120 }, { food: 'b-arroz-blanco-hervido', grams: 100 }, { food: 'b-zanahoria', grams: 80 }, { food: 'b-pepino', grams: 80 }] },
 38|   ],
 39|   [
 40|     { meal: 'breakfast', items: [{ food: 'b-yogur-griego', grams: 170 }, { food: 'b-granola', grams: 30 }, { food: 'fr-fresas', grams: 100 }] },
 41|     { meal: 'lunch', items: [{ food: 'b-pavo-pechuga', grams: 120 }, { food: 'b-pasta', grams: 120 }, { food: 'b-tomate', grams: 100 }, { food: 'b-brocoli', grams: 80 }] },
 42|     { meal: 'snack', items: [{ food: 'b-leche-descremada', grams: 250 }, { food: 'fr-guineo-maduro', grams: 100 }] },
 43|     { meal: 'dinner', items: [{ food: 'b-atun-agua', grams: 100 }, { food: 'b-lentejas', grams: 150 }, { food: 'b-lechuga', grams: 50 }, { food: 'b-pepino', grams: 80 }] },
 44|   ],
 45| ];
 46| 
 47| /** «Aumento» eats more of the same, plus a small extra at the snack. */
 48| const BULK_FACTOR = 1.3;
 49| const BULK_EXTRA: GuideItem[] = [
 50|   { food: 'b-pan-integral', grams: 30 },
 51|   { food: 'b-mantequilla-mani', grams: 16 },
 52| ];
 53| 
 54| const round5 = (g: number) => Math.max(5, Math.round(g / 5) * 5);
 55| 
 56| /*
 57|  * Week 4 (days 22 to 28), written out day by day since the challenge lasts 28 days (owner, 7 Dec 2026): a progression,
 58|  * not a copy of week 1. Food: the same kind of plates (catalogue foods in grams, with Dominican staples such as
 59|  * habichuelas, plátano, yuca, auyama, batata and lechosa) and, for «Secado», about the same energy as week 3 (each day
 60|  * inside week 3's range, the week's average within 5 % of week 3's; a test checks it), so the change this week is in
 61|  * the training, not in eating less. «Aumento» is derived as in weeks 1 to 3 (× BULK_FACTOR and the snack extra) plus
 62|  * one small step up, a ripe banana at breakfast (WEEK4_BULK_EXTRA, a few percent more energy than week 3): weeks 1 to 3
 63|  * stay level and a small, gradual increase is the usual next step. Training: the same exercises (the challenge's own,
 64|  * with their videos) with a little more volume or density: one more set on the main moves, a few more repetitions,
 65|  * longer planks and a 30-minute walk on the rest day instead of 25 (WEEK4_ROUTINES).
 66|  */
 67| const WEEK4_MEALS: GuideMeal[][] = [
 68|   // Day 22
 69|   [
 70|     { meal: 'breakfast', items: [{ food: 'b-avena-cruda', grams: 40 }, { food: 'b-clara-huevo', grams: 100 }, { food: 'b-huevo-hervido', grams: 50 }, { food: 'fr-lechosa', grams: 150 }] },
 71|     { meal: 'lunch', items: [{ food: 'b-pechuga-plancha', grams: 130 }, { food: 'b-arroz-blanco-hervido', grams: 100 }, { food: 'do-habichuelas-rojas', grams: 100 }, { food: 'b-lechuga', grams: 50 }, { food: 'b-tomate', grams: 80 }] },
 72|     { meal: 'snack', items: [{ food: 'b-yogur-griego', grams: 170 }, { food: 'fr-fresas', grams: 100 }] },
 73|     { meal: 'dinner', items: [{ food: 'b-tilapia', grams: 150 }, { food: 'do-platano-verde-hervido', grams: 100 }, { food: 'b-brocoli', grams: 100 }] },
 74|   ],
 75|   // Day 23
 76|   [
 77|     { meal: 'breakfast', items: [{ food: 'b-pan-integral', grams: 60 }, { food: 'b-huevos-revueltos', grams: 100 }, { food: 'fr-pina', grams: 120 }] },
 78|     { meal: 'lunch', items: [{ food: 'b-res-magra', grams: 120 }, { food: 'do-yuca-hervida', grams: 120 }, { food: 'b-vainitas', grams: 100 }, { food: 'b-zanahoria', grams: 60 }] },
 79|     { meal: 'snack', items: [{ food: 'b-yogur-griego', grams: 170 }, { food: 'fr-manzana', grams: 150 }] },
 80|     { meal: 'dinner', items: [{ food: 'b-salmon', grams: 110 }, { food: 'b-arroz-integral', grams: 100 }, { food: 'b-pepino', grams: 80 }, { food: 'b-tomate', grams: 80 }] },
 81|   ],
 82|   // Day 24
 83|   [
 84|     { meal: 'breakfast', items: [{ food: 'b-yogur-griego', grams: 170 }, { food: 'b-avena-cruda', grams: 30 }, { food: 'fr-guineo-maduro', grams: 80 }] },
 85|     { meal: 'lunch', items: [{ food: 'b-pavo-pechuga', grams: 130 }, { food: 'b-pasta', grams: 100 }, { food: 'b-brocoli', grams: 100 }, { food: 'b-tomate', grams: 80 }] },
 86|     { meal: 'snack', items: [{ food: 'b-leche-descremada', grams: 250 }, { food: 'b-almendras', grams: 15 }] },
 87|     { meal: 'dinner', items: [{ food: 'b-atun-agua', grams: 100 }, { food: 'b-lentejas', grams: 150 }, { food: 'b-lechuga', grams: 50 }, { food: 'b-pepino', grams: 80 }] },
 88|   ],
 89|   // Day 25
 90|   [
 91|     { meal: 'breakfast', items: [{ food: 'b-avena-cruda', grams: 40 }, { food: 'b-huevo-hervido', grams: 100 }, { food: 'fr-mango', grams: 100 }] },
 92|     { meal: 'lunch', items: [{ food: 'b-pechuga-plancha', grams: 130 }, { food: 'do-batata-hervida', grams: 150 }, { food: 'b-auyama', grams: 100 }, { food: 'fr-aguacate', grams: 40 }] },
 93|     { meal: 'snack', items: [{ food: 'b-yogur-griego', grams: 170 }, { food: 'fr-pina', grams: 120 }] },
 94|     { meal: 'dinner', items: [{ food: 'b-tilapia', grams: 150 }, { food: 'b-arroz-integral', grams: 100 }, { food: 'b-repollo', grams: 80 }, { food: 'b-zanahoria', grams: 60 }] },
 95|   ],
 96|   // Day 26
 97|   [
 98|     { meal: 'breakfast', items: [{ food: 'b-pan-integral', grams: 60 }, { food: 'b-clara-huevo', grams: 120 }, { food: 'b-queso-blanco', grams: 30 }, { food: 'fr-lechosa', grams: 150 }] },
 99|     { meal: 'lunch', items: [{ food: 'b-res-magra', grams: 120 }, { food: 'b-arroz-blanco-hervido', grams: 100 }, { food: 'do-habichuelas-negras', grams: 100 }, { food: 'b-lechuga', grams: 50 }, { food: 'b-tomate', grams: 80 }] },
100|     { meal: 'snack', items: [{ food: 'b-almendras', grams: 10 }, { food: 'fr-manzana', grams: 150 }] },
101|     { meal: 'dinner', items: [{ food: 'b-salmon', grams: 110 }, { food: 'b-papa-hervida', grams: 120 }, { food: 'b-vainitas', grams: 100 }] },
102|   ],
103|   // Day 27
104|   [
105|     { meal: 'breakfast', items: [{ food: 'b-yogur-griego', grams: 170 }, { food: 'b-granola', grams: 30 }, { food: 'fr-fresas', grams: 100 }] },
106|     { meal: 'lunch', items: [{ food: 'b-pavo-pechuga', grams: 130 }, { food: 'do-platano-maduro-hervido', grams: 130 }, { food: 'b-brocoli', grams: 100 }, { food: 'b-tomate', grams: 80 }, { food: 'fr-aguacate', grams: 30 }] },
107|     { meal: 'snack', items: [{ food: 'b-leche-descremada', grams: 250 }, { food: 'fr-guineo-maduro', grams: 100 }] },
108|     { meal: 'dinner', items: [{ food: 'b-atun-agua', grams: 100 }, { food: 'b-arroz-integral', grams: 130 }, { food: 'b-lechuga', grams: 50 }, { food: 'b-pepino', grams: 80 }] },
109|   ],
110|   // Day 28 (active rest)
111|   [
112|     { meal: 'breakfast', items: [{ food: 'b-avena-cruda', grams: 40 }, { food: 'b-huevos-revueltos', grams: 100 }, { food: 'fr-pina', grams: 120 }] },
113|     { meal: 'lunch', items: [{ food: 'b-pechuga-plancha', grams: 130 }, { food: 'b-arroz-integral', grams: 120 }, { food: 'b-brocoli', grams: 100 }, { food: 'fr-aguacate', grams: 40 }] },
114|     { meal: 'snack', items: [{ food: 'b-yogur-griego', grams: 170 }, { food: 'fr-manzana', grams: 150 }] },
115|     { meal: 'dinner', items: [{ food: 'b-tilapia', grams: 150 }, { food: 'do-batata-hervida', grams: 120 }, { food: 'b-lechuga', grams: 50 }, { food: 'b-tomate', grams: 80 }] },
116|   ],
117| ];
118| 
119| /** First day of week 4, written out above. */
120| export const WEEK4_FIRST_DAY = 22;
121| /** «Aumento»'s small step up in week 4: added to breakfast. */
122| const WEEK4_BULK_EXTRA: GuideItem[] = [{ food: 'fr-guineo-maduro', grams: 80 }];
123| 
124| /** The same food twice in a meal becomes one item with the grams added (a meal lists each food once). */
125| function mergeSameFood(items: GuideItem[]): GuideItem[] {
126|   const out: GuideItem[] = [];
127|   for (const i of items) {
128|     const same = out.find((o) => o.food === i.food);
129|     if (same) same.grams += i.grams;
130|     else out.push({ ...i });
131|   }
132|   return out;
133| }
134| 
135| const toBulk = (meals: GuideMeal[], extraBreakfast: GuideItem[] = []): GuideMeal[] =>
136|   meals.map((m) => ({
137|     meal: m.meal,
138|     items: mergeSameFood([
139|       ...m.items.map((i) => ({ food: i.food, grams: round5(i.grams * BULK_FACTOR) })),
140|       ...(m.meal === 'snack' ? BULK_EXTRA : []),
141|       ...(m.meal === 'breakfast' ? extraBreakfast : []),
142|     ]),
143|   }));
144| 
145| function mealsFor(goal: GuideGoal, day: number): GuideMeal[] {
146|   if (day >= WEEK4_FIRST_DAY) {
147|     const base = WEEK4_MEALS[day - WEEK4_FIRST_DAY]!;
148|     return goal === 'cut' ? base : toBulk(base, WEEK4_BULK_EXTRA);
149|   }
150|   const base = DAY_TYPES[(day - 1) % DAY_TYPES.length]!;
151|   return goal === 'cut' ? base : toBulk(base);
152| }
153| 
154| /* ---------- exercises ---------- */
155| 
156| /**
157|  * `library`: the same exercise in the exercise library (src/lib/exerciseLibrary.ts), for its drawings,
158|  * muscles and steps. `easierLibrary`: the easier version the card can show on request (its own
159|  * exercise, named explicitly).
160|  */
161| export type Exercise = { id: string; name: LocalizedText; how: LocalizedText; library: string; easierLibrary?: string };
162| 
163| export const EXERCISES: Exercise[] = [
164|   {
165|     id: 'squat',
166|     library: 'bodyweight-squat',
167|     name: { es: 'Sentadilla', en: 'Squat' },
168|     how: {
169|       es: 'Pies al ancho de los hombros. Baja como si te sentaras en una silla, con el pecho arriba y las rodillas hacia donde apuntan los pies. Sube empujando con los talones.',
170|       en: 'Feet shoulder-width apart. Lower as if sitting on a chair, chest up and knees in line with your toes. Push through your heels to stand.',
171|     },
172|   },
173|   {
174|     id: 'glute_bridge',
175|     library: 'glute-bridge',
176|     name: { es: 'Puente de glúteos', en: 'Glute bridge' },
177|     how: {
178|       es: 'Boca arriba, rodillas dobladas y pies en el suelo. Sube la cadera apretando los glúteos hasta formar una línea de los hombros a las rodillas. Baja despacio.',
179|       en: 'Lie on your back, knees bent and feet on the floor. Lift your hips by squeezing your glutes until shoulders, hips and knees line up. Lower slowly.',
180|     },
181|   },
182|   {
183|     id: 'lunge',
184|     library: 'lunge',
185|     name: { es: 'Zancada', en: 'Lunge' },
186|     how: {
187|       es: 'Da un paso largo al frente y baja hasta que las dos rodillas queden cerca de un ángulo recto. Vuelve empujando con el pie de delante y cambia de pierna.',
188|       en: 'Take a long step forward and lower until both knees are close to a right angle. Push back with the front foot and switch legs.',
189|     },
190|   },
191|   {
192|     id: 'pushup',
193|     library: 'push-up',
194|     easierLibrary: 'knee-push-ups',
195|     name: { es: 'Flexiones', en: 'Push-ups' },
196|     how: {
197|       es: 'Manos un poco más abiertas que los hombros y el cuerpo recto. Baja el pecho hacia el suelo y vuelve a subir. Si cuesta, apoya las rodillas.',
198|       en: 'Hands slightly wider than your shoulders and body straight. Lower your chest toward the floor and push back up. If it is hard, rest on your knees.',
199|     },
200|   },
201|   {
202|     id: 'superman',
203|     library: 'superman',
204|     name: { es: 'Superman', en: 'Superman' },
205|     how: {
206|       es: 'Boca abajo, con los brazos al frente. Levanta a la vez los brazos y las piernas unos centímetros, aguanta dos segundos y baja.',
207|       en: 'Lie face down with your arms forward. Lift your arms and legs a few centimetres at once, hold for two seconds and lower.',
208|     },
209|   },
210|   {
211|     id: 'plank',
212|     library: 'plank',
213|     name: { es: 'Plancha', en: 'Plank' },
214|     how: {
215|       es: 'Apoya los antebrazos y la punta de los pies, con el cuerpo recto de la cabeza a los talones. Aprieta el abdomen y respira con calma.',
216|       en: 'Rest on your forearms and toes, body straight from head to heels. Brace your stomach and breathe calmly.',
217|     },
218|   },
219|   {
220|     id: 'jumping_jack',
221|     library: 'jumping-jacks',
222|     name: { es: 'Saltos de tijera', en: 'Jumping jacks' },
223|     how: {
224|       es: 'Salta abriendo las piernas y subiendo los brazos, y vuelve a cerrar. Sin salto: abre una pierna cada vez.',
225|       en: 'Jump while opening your legs and raising your arms, then close again. No-jump version: step one leg out at a time.',
226|     },
227|   },
228|   {
229|     id: 'walk',
230|     library: 'walking',
231|     name: { es: 'Caminata', en: 'Brisk walk' },
232|     how: {
233|       es: 'Camina a paso rápido: que puedas hablar, pero no cantar.',
234|       en: 'Walk at a brisk pace: you can talk, but not sing.',
235|     },
236|   },
237| ];
238| 
239| const exerciseById = new Map(EXERCISES.map((e) => [e.id, e]));
240| 
241| export function exercise(id: string): Exercise | undefined {
242|   return exerciseById.get(id);
243| }
244| 
245| /** One exercise of a routine: sets of repetitions, of seconds or of minutes. `perSide`: each leg or arm. */
246| export type RoutineItem = { exercise: string; sets: number; reps?: number; seconds?: number; minutes?: number; perSide?: boolean };
247| 
248| const ROUTINES: RoutineItem[][] = [
249|   [
250|     { exercise: 'squat', sets: 3, reps: 12 },
251|     { exercise: 'glute_bridge', sets: 3, reps: 15 },
252|     { exercise: 'lunge', sets: 3, reps: 10, perSide: true },
253|     { exercise: 'plank', sets: 3, seconds: 30 },
254|   ],
255|   [
256|     { exercise: 'pushup', sets: 3, reps: 10 },
257|     { exercise: 'superman', sets: 3, reps: 12 },
258|     { exercise: 'plank', sets: 3, seconds: 30 },
259|     { exercise: 'jumping_jack', sets: 3, seconds: 30 },
260|   ],
261|   [
262|     { exercise: 'jumping_jack', sets: 4, seconds: 30 },
263|     { exercise: 'squat', sets: 3, reps: 15 },
264|     { exercise: 'pushup', sets: 3, reps: 8 },
265|     { exercise: 'glute_bridge', sets: 3, reps: 15 },
266|   ],
267| ];
268| 
269| /** Every seventh day is active rest: a walk. */
270| const REST_ROUTINE: RoutineItem[] = [{ exercise: 'walk', sets: 1, minutes: 25 }];
271| 
272| /** Week 4: the same three routines in the same order, with a little more volume or density (see WEEK4_MEALS). */
273| const WEEK4_ROUTINES: RoutineItem[][] = [
274|   [
275|     { exercise: 'squat', sets: 4, reps: 12 },
276|     { exercise: 'glute_bridge', sets: 4, reps: 15 },
277|     { exercise: 'lunge', sets: 3, reps: 12, perSide: true },
278|     { exercise: 'plank', sets: 3, seconds: 40 },
279|   ],
280|   [
281|     { exercise: 'pushup', sets: 4, reps: 10 },
282|     { exercise: 'superman', sets: 3, reps: 15 },
283|     { exercise: 'plank', sets: 3, seconds: 40 },
284|     { exercise: 'jumping_jack', sets: 4, seconds: 30 },
285|   ],
286|   [
287|     { exercise: 'jumping_jack', sets: 5, seconds: 30 },
288|     { exercise: 'squat', sets: 4, reps: 15 },
289|     { exercise: 'pushup', sets: 3, reps: 10 },
290|     { exercise: 'glute_bridge', sets: 4, reps: 15 },
291|   ],
292| ];
293| const WEEK4_REST_ROUTINE: RoutineItem[] = [{ exercise: 'walk', sets: 1, minutes: 30 }];
294| 
295| function routineFor(day: number): RoutineItem[] {
296|   const week4 = day >= WEEK4_FIRST_DAY;
297|   if (day % 7 === 0) return week4 ? WEEK4_REST_ROUTINE : REST_ROUTINE;
298|   return (week4 ? WEEK4_ROUTINES : ROUTINES)[(day - 1) % ROUTINES.length]!;
299| }
300| 
301| /** One day of the example, the same in the app (guideDay) and in the Central's editor (exampleTemplate). */
302| function exampleDay(goal: GuideGoal, day: number): { rest: boolean; meals: GuideMeal[]; routine: RoutineItem[]; tip: DayTip } {
303|   return { rest: day % 7 === 0, meals: mealsFor(goal, day), routine: routineFor(day), tip: EXAMPLE_TIPS[goal][day - 1]! };
304| }
305| 
306| export type GuideDay = {
307|   day: number;
308|   rest: boolean;
309|   meals: GuideMeal[];
310|   routine: RoutineItem[];
311|   /** Marcos's message for this day, from the published challenge. */
312|   message?: string;
313|   /** The day's short tip (ES and EN; guideTips.ts), also sent as the 8:00 notification. Absent in a challenge published without tips. */
314|   tip?: DayTip;
315| };
316| 
317| export function isGuideDay(day: number): boolean {
318|   return Number.isInteger(day) && day >= 1 && day <= GUIDE_DAYS;
319| }
320| 
321| /**
322|  * The challenge Marcos published (src/lib/guideTemplate.ts), once its signature and shape were checked; null = the
323|  * example below. Set by guideTemplateSync.ts.
324|  */
325| let published: GuideTemplate | null = null;
326| 
327| export function setPublishedTemplate(t: GuideTemplate | null): void {
328|   published = t;
329| }
330| 
331| export function activeTemplateId(): string {
332|   return published?.id ?? EXAMPLE_TEMPLATE;
333| }
334| 
335| /** The example as a template, the starting point of the editor in Marcos's program. */
336| export function exampleTemplate(): GuideTemplate {
337|   const days = (goal: GuideGoal) => Array.from({ length: GUIDE_DAYS }, (_, i) => exampleDay(goal, i + 1));
338|   // Secado's days also carry Aumento's tip (tipBulk): the Central edits only these days and derives Aumento from them.
339|   const cut = days('cut').map((d, i) => ({ ...d, tipBulk: EXAMPLE_TIPS.bulk[i]! }));
340|   return { v: 1, id: EXAMPLE_TEMPLATE, title: 'Reto de 28 días (ejemplo)', cut, bulk: days('bulk') };
341| }
342| 
343| /** The ids a template may use: the built-in foods and the challenge's exercises. */
344| export function templateCatalog(): TemplateCatalog {
345|   return { foods: new Set(LOCAL_FOODS.map((f) => f.id)), exercises: new Set(EXERCISES.map((e) => e.id)) };
346| }
347| 
348| export function guideDay(goal: GuideGoal, day: number): GuideDay {
349|   if (!isGuideDay(day)) throw new Error(`guide_day:${day}`);
350|   if (published) {
351|     const own = goal === 'bulk' ? published.bulk : published.cut;
352|     const base = (own ?? published.cut)[day - 1]!;
353|     const meals = goal === 'bulk' && !published.bulk ? toBulk(base.meals) : base.meals;
354|     const message = published.messages?.[day - 1];
355|     // Aumento derived from Secado's days has its own tip on the same day (tipBulk); never the example's tips, which match other meals.
356|     const tip = goal === 'bulk' && !published.bulk ? base.tipBulk : base.tip;
357|     return { day, rest: base.rest, meals, routine: base.routine, ...(message ? { message } : {}), ...(tip ? { tip } : {}) };
358|   }
359|   return { day, ...exampleDay(goal, day) };
360| }
361| 
362| /* ---------- days and dates ---------- */
363| 
364| /** The guide day of `date` for a guide that started on `startDate` (below 1: not started; above GUIDE_DAYS: over). */
365| export function dayForDate(startDate: string, date: string): number {
366|   return daysBetween(startDate, date) + 1;
367| }
368| 
369| export function dateForDay(startDate: string, day: number): string {
370|   return addDays(startDate, day - 1);
371| }
372| 
373| /* ---------- food of a meal ---------- */
374| 
375| const localById = new Map(LOCAL_FOODS.map((f) => [f.id, f]));
376| 
377| export type GuideFood = { food: string; name: string; grams: number; totals: MacroTotals };
378| 
379| /** The meal's foods with their name and nutrients for `factor` × the template's grams (the portion). */
380| export function mealFoods(meal: GuideMeal, locale: Locale, factor = 1): GuideFood[] {
381|   return meal.items.map((i) => {
382|     const food = localById.get(i.food);
383|     if (!food) throw new Error(`guide_food:${i.food}`);
384|     const grams = Math.round(i.grams * factor);
385|     return { food: i.food, name: food.name[locale], grams, totals: nutrientsForGrams(food.per100g, grams) };
386|   });
387| }
388| 
389| export function mealTotals(meal: GuideMeal, locale: Locale, factor = 1): MacroTotals {
390|   return sumTotals(mealFoods(meal, locale, factor).map((f) => f.totals));
391| }
392| 
393| /** Portions «Lo comí» offers: less, the same or more than the template. */
394| export const PORTION_FACTORS = [0.5, 0.75, 1, 1.25, 1.5] as const;
395| 
396| /**
397|  * The diary entries «Lo comí» writes: a fixed copy of each food with its own nutrients, so changing the
398|  * template later never changes what was logged.
399|  */
400| export function mealEntries(meal: GuideMeal, date: string, locale: Locale, factor = 1): NewEntry[] {
401|   return mealFoods(meal, locale, factor).map((f) => {
402|     const food = localById.get(f.food)!;
403|     return {
404|       date,
405|       meal: meal.meal,
406|       foodKey: `local:${f.food}`,
407|       name: f.name,
408|       brand: null,
409|       grams: f.grams,
410|       servingLabel: `${f.grams} g`,
411|       quantity: 1,
412|       kcal: f.totals.kcal,
413|       protein: f.totals.protein,
414|       carbs: f.totals.carbs,
415|       fat: f.totals.fat,
416|       ...microsForGrams(food.per100g, f.grams),
417|     };
418|   });
419| }
420| 
421| /* ---------- targets of marks ---------- */
422| 
423| export const mealTarget = (day: number, meal: MealType) => `meal:${day}:${meal}`;
424| export const setTarget = (day: number, index: number, set: number) => `set:${day}:${index}:${set}`;
425| export const dayTarget = (day: number) => `day:${day}`;
```

### FILE: src/lib/guideProgress.ts (commit 03022ee6)
```ts
 1| import { dayTarget, GUIDE_DAYS, guideDay, mealTarget, setTarget } from './guideExample';
 2| import type { GuideGoal } from './plans';
 3| 
 4| /*
 5|  * The challenge's (28 days) rest timer and end-of-challenge summary (phase A2 leftovers, 5 October 2026).
 6|  * Pure functions: the guide screen (src/app/guide.tsx) shows them.
 7|  */
 8| 
 9| /** Rest between sets, in seconds: where the timer starts, how much «+15 s» adds and its ceiling. */
10| export const REST_SECONDS = 60;
11| export const REST_STEP = 15;
12| export const REST_MAX = 300;
13| 
14| /** Whole seconds left of a rest that ends at `endsAt` (ms), never below 0. From the clock, so a phone that sleeps loses nothing. */
15| export function restLeft(endsAt: number, now: number): number {
16|   return Math.max(0, Math.ceil((endsAt - now) / 1000));
17| }
18| 
19| /** «+15 s», without going past REST_MAX from now. */
20| export function restExtended(endsAt: number, now: number): number {
21|   return Math.min(Math.max(endsAt, now) + REST_STEP * 1000, now + REST_MAX * 1000);
22| }
23| 
24| /** 75 → «1:15». */
25| export function formatRest(seconds: number): string {
26|   const s = Math.max(0, Math.floor(seconds));
27|   return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
28| }
29| 
30| type Marks = Readonly<Record<string, { done: boolean } | undefined>>;
31| 
32| export type GuideSummary = {
33|   daysDone: number;
34|   mealsDone: number;
35|   mealsTotal: number;
36|   setsDone: number;
37|   setsTotal: number;
38|   /** The longest run of days marked as done, one after the other. */
39|   bestStreak: number;
40| };
41| 
42| /** What the person did in the challenge's days, from their marks. */
43| export function guideSummary(goal: GuideGoal, marks: Marks): GuideSummary {
44|   const summary: GuideSummary = { daysDone: 0, mealsDone: 0, mealsTotal: 0, setsDone: 0, setsTotal: 0, bestStreak: 0 };
45|   let streak = 0;
46|   for (let day = 1; day <= GUIDE_DAYS; day++) {
47|     const plan = guideDay(goal, day);
48|     for (const meal of plan.meals) {
49|       summary.mealsTotal++;
50|       if (marks[mealTarget(day, meal.meal)]?.done) summary.mealsDone++;
51|     }
52|     plan.routine.forEach((item, index) => {
53|       for (let set = 1; set <= item.sets; set++) {
54|         summary.setsTotal++;
55|         if (marks[setTarget(day, index, set)]?.done) summary.setsDone++;
56|       }
57|     });
58|     if (marks[dayTarget(day)]?.done) {
59|       summary.daysDone++;
60|       streak++;
61|       summary.bestStreak = Math.max(summary.bestStreak, streak);
62|     } else {
63|       streak = 0;
64|     }
65|   }
66|   return summary;
67| }
68| 
69| /** The summary shows once the challenge's days are over, or as soon as its last day is marked as done. */
70| export function showSummary(currentDay: number, marks: Marks): boolean {
71|   return currentDay > GUIDE_DAYS || !!marks[dayTarget(GUIDE_DAYS)]?.done;
72| }
```

### FILE: src/lib/guideTemplate.ts (commit 536ea546)
```ts
  1| import type { GuideMeal, RoutineItem } from './guideExample';
  2| import { parseDayTip, type DayTip } from './guideTips';
  3| import type { MealType } from './types';
  4| 
  5| /*
  6|  * The 28-day challenge (owner, 7 Dec 2026; it was 21) as Marcos writes it in his desktop program (docs/CENTRAL_COACH.md, batch C7): one day per
  7|  * entry with its meals (built-in foods and grams) and its routine (the challenge's exercises with sets and
  8|  * repetitions, seconds or minutes). The server publishes it signed with PLANS_SIGNING_KEY; the app checks the
  9|  * signature and this shape before using it instead of the example (guideExample.ts). «Aumento» is derived from
 10|  * these days as before (more of the same), unless the template brings its own.
 11|  */
 12| 
 13| export const TEMPLATE_DAYS = 28;
 14| /**
 15|  * A challenge published before it lasted 28 days has 21: the app no longer accepts it (it falls back to the example) and
 16|  * the Central opens it with days 22 to 28 filled from the example, for Marcos to review and publish again.
 17|  */
 18| export const LEGACY_TEMPLATE_DAYS = 21;
 19| export const TEMPLATE_SIGNED_PREFIX = 'come-feliz/guide-template/v1';
 20| const MEALS: readonly MealType[] = ['breakfast', 'lunch', 'snack', 'dinner'];
 21| 
 22| /**
 23|  * `tip`: the day's short tip (ES and EN, at most TIP_MAX_CHARS each; guideTips.ts), shown at the top of the day and sent as the
 24|  * 8:00 notification (retoTips.ts). `tipBulk`: Aumento's tip for this day when the template has no `bulk` of its own (Aumento is
 25|  * then derived from these days). Both optional: a challenge published before tips existed stays valid, without tips.
 26|  */
 27| export type TemplateDay = { rest: boolean; meals: GuideMeal[]; routine: RoutineItem[]; tip?: DayTip; tipBulk?: DayTip };
 28| /**
 29|  * `messages`: Marcos's message for each day (coaching improvement 3, «mensajes automáticos»), TEMPLATE_DAYS entries, '' for a day
 30|  * without one. The phone shows it on that day of the challenge, without Marcos having to be online.
 31|  */
 32| export type GuideTemplate = { v: 1; id: string; title: string; cut: TemplateDay[]; bulk?: TemplateDay[]; messages?: string[] };
 33| 
 34| export const TEMPLATE_MESSAGE_CHARS = 600;
 35| 
 36| export type TemplateCatalog = { foods: ReadonlySet<string>; exercises: ReadonlySet<string> };
 37| 
 38| const fail = (why: string): never => {
 39|   throw new Error(`bad_template:${why}`);
 40| };
 41| 
 42| const isInt = (v: unknown, min: number, max: number): v is number => Number.isInteger(v) && (v as number) >= min && (v as number) <= max;
 43| 
 44| function parseDay(raw: unknown, i: number, cat: TemplateCatalog): TemplateDay {
 45|   if (!raw || typeof raw !== 'object') return fail(`day${i}`);
 46|   const d = raw as Record<string, unknown>;
 47|   if (typeof d.rest !== 'boolean' || !Array.isArray(d.meals) || !Array.isArray(d.routine)) return fail(`day${i}`);
 48|   const seen = new Set<string>();
 49|   const meals = d.meals.map((m, j): GuideMeal => {
 50|     const meal = (m ?? {}) as Record<string, unknown>;
 51|     if (typeof meal.meal !== 'string' || !(MEALS as readonly string[]).includes(meal.meal) || seen.has(meal.meal)) fail(`day${i}.meal${j}`);
 52|     seen.add(meal.meal as string);
 53|     if (!Array.isArray(meal.items) || meal.items.length === 0 || meal.items.length > 12) fail(`day${i}.meal${j}.items`);
 54|     return {
 55|       meal: meal.meal as MealType,
 56|       items: (meal.items as unknown[]).map((it, k) => {
 57|         const item = (it ?? {}) as Record<string, unknown>;
 58|         if (typeof item.food !== 'string' || !cat.foods.has(item.food)) fail(`day${i}.meal${j}.food${k}`);
 59|         if (!isInt(item.grams, 1, 1000)) fail(`day${i}.meal${j}.grams${k}`);
 60|         return { food: item.food as string, grams: item.grams as number };
 61|       }),
 62|     };
 63|   });
 64|   if (meals.length === 0 || meals.length > 4) fail(`day${i}.meals`);
 65|   if (d.routine.length > 12) fail(`day${i}.routine`);
 66|   const routine = d.routine.map((r, j): RoutineItem => {
 67|     const it = (r ?? {}) as Record<string, unknown>;
 68|     if (typeof it.exercise !== 'string' || !cat.exercises.has(it.exercise)) fail(`day${i}.exercise${j}`);
 69|     if (!isInt(it.sets, 1, 10)) fail(`day${i}.sets${j}`);
 70|     const amounts = [it.reps, it.seconds, it.minutes].filter((v) => v !== undefined);
 71|     if (amounts.length !== 1) fail(`day${i}.amount${j}`);
 72|     const out: RoutineItem = { exercise: it.exercise as string, sets: it.sets as number };
 73|     if (it.reps !== undefined) out.reps = isInt(it.reps, 1, 100) ? it.reps : fail(`day${i}.reps${j}`);
 74|     if (it.seconds !== undefined) out.seconds = isInt(it.seconds, 5, 600) ? it.seconds : fail(`day${i}.seconds${j}`);
 75|     if (it.minutes !== undefined) out.minutes = isInt(it.minutes, 1, 120) ? it.minutes : fail(`day${i}.minutes${j}`);
 76|     if (it.perSide === true) out.perSide = true;
 77|     return out;
 78|   });
 79|   const tip = parseDayTip(d.tip);
 80|   if (tip === null) fail(`day${i}.tip`);
 81|   const tipBulk = parseDayTip(d.tipBulk);
 82|   if (tipBulk === null) fail(`day${i}.tipBulk`);
 83|   return {
 84|     rest: d.rest,
 85|     meals: meals.sort((a, b) => MEALS.indexOf(a.meal) - MEALS.indexOf(b.meal)),
 86|     routine,
 87|     ...(tip ? { tip } : {}),
 88|     ...(tipBulk ? { tipBulk } : {}),
 89|   };
 90| }
 91| 
 92| function parseDays(raw: unknown, cat: TemplateCatalog, field: string): TemplateDay[] {
 93|   if (!Array.isArray(raw) || raw.length !== TEMPLATE_DAYS) return fail(field);
 94|   return raw.map((d, i) => parseDay(d, i + 1, cat));
 95| }
 96| 
 97| /** The template, checked against the foods and exercises this app knows; throws saying which part is wrong. */
 98| export function parseGuideTemplate(raw: unknown, cat: TemplateCatalog): GuideTemplate {
 99|   if (!raw || typeof raw !== 'object') return fail('template');
100|   const t = raw as Record<string, unknown>;
101|   if (t.v !== 1) fail('version');
102|   if (typeof t.id !== 'string' || !/^[a-z0-9-]{3,40}$/.test(t.id)) fail('id');
103|   if (typeof t.title !== 'string' || t.title.trim() === '' || t.title.length > 80) fail('title');
104|   const cut = parseDays(t.cut, cat, 'cut');
105|   const bulk = t.bulk === undefined ? undefined : parseDays(t.bulk, cat, 'bulk');
106|   const messages = t.messages === undefined ? undefined : parseMessages(t.messages);
107|   return { v: 1, id: t.id as string, title: (t.title as string).trim(), cut, ...(bulk ? { bulk } : {}), ...(messages ? { messages } : {}) };
108| }
109| 
110| /** TEMPLATE_DAYS texts ('' = no message that day); left out when every day is empty. */
111| function parseMessages(raw: unknown): string[] | undefined {
112|   if (!Array.isArray(raw) || raw.length !== TEMPLATE_DAYS) return fail('messages');
113|   const out = raw.map((m, i) => {
114|     if (typeof m !== 'string' || m.length > TEMPLATE_MESSAGE_CHARS) return fail(`message${i + 1}`);
115|     return m.trim();
116|   });
117|   return out.some(Boolean) ? out : undefined;
118| }
119| 
120| /** The exact text the server signs: the prefix and the template's JSON as published (byte for byte). */
121| export const templateSignedText = (body: string) => `${TEMPLATE_SIGNED_PREFIX}\n${body}`;
122| 
123| /**
124|  * A challenge published when it lasted LEGACY_TEMPLATE_DAYS (21) days, made TEMPLATE_DAYS long with the missing days (and
125|  * Aumento's, if it has its own) taken from `example`, and no message on them; null when `raw` is not such a challenge. It
126|  * is only a starting point for the Central: the result still goes through parseGuideTemplate and must be published again.
127|  */
128| export function extendLegacyTemplate(raw: unknown, example: GuideTemplate): unknown {
129|   if (typeof raw !== 'object' || raw === null) return null;
130|   const t = raw as Record<string, unknown>;
131|   if (!Array.isArray(t.cut) || t.cut.length !== LEGACY_TEMPLATE_DAYS) return null;
132|   const pad = <T,>(days: readonly T[], from: readonly T[]): T[] => [...days, ...from.slice(days.length, TEMPLATE_DAYS)];
133|   return {
134|     ...t,
135|     cut: pad(t.cut, example.cut),
136|     ...(Array.isArray(t.bulk) ? { bulk: pad(t.bulk, example.bulk ?? example.cut) } : {}),
137|     ...(Array.isArray(t.messages) ? { messages: [...t.messages, ...Array.from({ length: TEMPLATE_DAYS - t.messages.length }, () => '')] } : {}),
138|   };
139| }
140| 
141| /**
142|  * The Central's starting point for a challenge published before the daily tips existed (no tip on any day): every day gets the
143|  * example's for that day (Secado's `tip`, Aumento's `tipBulk`, or the own Aumento day's `tip`), for Marcos to review before he
144|  * publishes again. `filled`: how many tips came from the example. The phone never does this: it shows only published tips.
145|  */
146| export function fillTipsFromExample(t: GuideTemplate, example: GuideTemplate): { template: GuideTemplate; filled: number } {
147|   // Published with tips: left as Marcos wrote it (a tip he cleared on purpose does not come back).
148|   if (t.cut.some((d) => d.tip || d.tipBulk) || t.bulk?.some((d) => d.tip)) return { template: t, filled: 0 };
149|   let filled = 0;
150|   const take = (tip: DayTip | undefined) => {
151|     if (tip) filled++;
152|     return tip;
153|   };
154|   const cut = t.cut.map((d, i): TemplateDay => {
155|     const ex = example.cut[i];
156|     const tip = d.tip ?? take(ex?.tip);
157|     const tipBulk = t.bulk ? d.tipBulk : (d.tipBulk ?? take(ex?.tipBulk ?? example.bulk?.[i]?.tip));
158|     return { ...d, ...(tip ? { tip } : {}), ...(tipBulk ? { tipBulk } : {}) };
159|   });
160|   const bulk = t.bulk?.map((d, i): TemplateDay => {
161|     const tip = d.tip ?? take(example.bulk?.[i]?.tip);
162|     return { ...d, ...(tip ? { tip } : {}) };
163|   });
164|   return { template: { ...t, cut, ...(bulk ? { bulk } : {}) }, filled };
165| }
```

### FILE: src/lib/guideTemplateRuntime.ts (commit 9770723f)
```ts
 1| import { API_URL, PLANS_PUBLIC_KEY } from '../config';
 2| import { kvGet, kvSet } from '../db/repo';
 3| import { setPublishedTemplate, templateCatalog } from './guideExample';
 4| import { verifyPublishedTemplate, type ServedTemplate } from './guideTemplateSync';
 5| 
 6| /*
 7|  * Keeps the challenge Marcos published (docs/CENTRAL_COACH.md, batch C7) on the phone: the last good one is stored
 8|  * and checked again on every start; a newer one is fetched when the challenge screens open. Without a published
 9|  * one, or offline, the app keeps the example or the last good one.
10|  */
11| 
12| const KV = 'guideTemplate';
13| let loaded = false;
14| 
15| export async function loadStoredTemplate(): Promise<void> {
16|   if (loaded) return;
17|   loaded = true;
18|   const stored = await kvGet<ServedTemplate>(KV).catch(() => null);
19|   const t = verifyPublishedTemplate(stored, PLANS_PUBLIC_KEY, templateCatalog());
20|   if (t) setPublishedTemplate(t);
21| }
22| 
23| export async function refreshTemplate(): Promise<void> {
24|   await loadStoredTemplate();
25|   if (!API_URL || !PLANS_PUBLIC_KEY) return;
26|   try {
27|     const res = await fetch(`${API_URL}/v1/content/guide-template`, { headers: { Accept: 'application/json' } });
28|     if (!res.ok) return;
29|     const served = (await res.json()) as ServedTemplate;
30|     const t = verifyPublishedTemplate(served, PLANS_PUBLIC_KEY, templateCatalog());
31|     if (!t) return;
32|     setPublishedTemplate(t);
33|     await kvSet(KV, { body: served.body, signature: served.signature });
34|   } catch {
35|     // Offline: what the phone has stays.
36|   }
37| }
```

### FILE: src/lib/guideTemplateSync.ts (commit 9770723f)
```ts
 1| import { ed25519 } from '@noble/curves/ed25519';
 2| 
 3| import { fromBase64Url } from './base64';
 4| import { parseGuideTemplate, templateSignedText, type GuideTemplate, type TemplateCatalog } from './guideTemplate';
 5| 
 6| /*
 7|  * Checking the challenge the server publishes (routes/content.ts): the signature with PLANS_PUBLIC_KEY over the body
 8|  * exactly as served, then every food and exercise. Anything off → null, and the app keeps what it had (the example or
 9|  * the last good one). Pure; the network and storage side is guideTemplateRuntime.ts.
10|  */
11| 
12| export type ServedTemplate = { body: string; signature: string; publishedAt?: number };
13| 
14| export function verifyPublishedTemplate(served: ServedTemplate | null | undefined, publicKey: string, catalog: TemplateCatalog): GuideTemplate | null {
15|   if (!served || typeof served.body !== 'string' || typeof served.signature !== 'string' || served.body.length > 300_000) return null;
16|   const key = fromBase64Url(publicKey);
17|   const sig = fromBase64Url(served.signature);
18|   if (!key || key.length !== 32 || !sig || sig.length !== 64) return null;
19|   try {
20|     if (!ed25519.verify(sig, new TextEncoder().encode(templateSignedText(served.body)), key)) return null;
21|     return parseGuideTemplate(JSON.parse(served.body), catalog);
22|   } catch {
23|     return null;
24|   }
25| }
```

### FILE: src/lib/guideTips.ts (commit 536ea546)
```ts
  1| import type { GuideGoal } from './plans';
  2| import type { LocalizedText } from './types';
  3| 
  4| /*
  5|  * The daily tip of each day of the 28-day challenge (owner request, 8 Dec 2026): one short message per day, in Spanish and
  6|  * English, shown at the top of the day and sent as a local notification at 8:00 (src/lib/retoTips.ts). These are the
  7|  * EXAMPLE's tips: they match the example's meals and routine day by day (guideExample.ts) and are pending Marcos's review
  8|  * (docs/RETOS-CONSEJOS-DIARIOS-PARA-REVISAR.md). A challenge Marcos publishes brings its own (or none).
  9|  *
 10|  * Rules (owner): at most EXAMPLE_TIP_CHARS characters, warm and practical; no medical claims, nothing «garantizado», no
 11|  * promised results, no extreme dieting, never skip meals nor train through pain. A test checks the length and the words.
 12|  */
 13| 
 14| /** A tip as the template carries it: both languages. */
 15| export type DayTip = LocalizedText;
 16| 
 17| /** Longest tip a published challenge may carry (server and app check it). */
 18| export const TIP_MAX_CHARS = 160;
 19| /** Longest tip of the example (shorter, so it fits a notification without being cut). */
 20| export const EXAMPLE_TIP_CHARS = 140;
 21| 
 22| const CUT: DayTip[] = [
 23|   // Week 1
 24|   {
 25|     es: '¡Arrancamos! Hoy hay proteína en cada comida: huevo, pollo, yogur y tilapia. En la sentadilla, pecho arriba y peso en los talones.',
 26|     en: 'Day one! Protein at every meal today: eggs, chicken, yogurt and tilapia. On squats, chest up and weight in your heels.',
 27|   },
 28|   {
 29|     es: 'Lleva una botella de agua y ve tomando durante el día. En las flexiones, cuerpo recto; si cuesta, apoya las rodillas.',
 30|     en: "Keep a water bottle with you and sip through the day. On push-ups keep your body straight; knees down is fine if it's hard.",
 31|   },
 32|   {
 33|     es: 'Hoy la cena es atún con lentejas: rápida y con buena proteína. En el puente de glúteos, aprieta arriba un segundo antes de bajar.',
 34|     en: "Tonight's dinner is tuna with lentils: quick and full of protein. On glute bridges, squeeze at the top for a second, then lower.",
 35|   },
 36|   {
 37|     es: 'Cocina pollo y arroz para dos o tres días de una vez: con la comida lista, cumplir es más fácil. En la zancada, rodilla sobre el tobillo.',
 38|     en: 'Cook chicken and rice for two or three days at once: with food ready, sticking to it is easier. On lunges, knee over ankle.',
 39|   },
 40|   {
 41|     es: 'Duerme de 7 a 9 horas si puedes: el descanso te ayuda a recuperarte y a tener energía. En el superman, sube despacio, sin tirones.',
 42|     en: 'Aim for 7 to 9 hours of sleep: rest helps you recover and gives you energy. On supermans, lift slowly, no jerking.',
 43|   },
 44|   {
 45|     es: 'La merienda de leche con guineo te da energía para entrenar. En los saltos de tijera, aterriza suave; sin salto también vale.',
 46|     en: 'The milk and banana snack gives you energy to train. On jumping jacks, land softly; the no-jump version counts too.',
 47|   },
 48|   {
 49|     es: '¡Primera semana completa! Hoy toca caminar 25 minutos a paso rápido. Celebra lo que lograste, aunque no haya sido perfecto.',
 50|     en: "First week done! Today is a 25-minute brisk walk. Celebrate what you did, even if it wasn't perfect.",
 51|   },
 52|   // Week 2
 53|   {
 54|     es: 'Semana 2: la constancia vale más que la perfección. En la plancha, abdomen apretado y respira con calma, sin aguantar el aire.',
 55|     en: "Week 2: consistency beats perfection. In the plank, brace your stomach and breathe calmly; don't hold your breath.",
 56|   },
 57|   {
 58|     es: 'Sirve primero la proteína y los vegetales en el plato. En la sentadilla de hoy (15 repeticiones), baja controlado y sube con fuerza.',
 59|     en: "Fill your plate with protein and vegetables first. On today's squats (15 reps), lower with control and drive up strong.",
 60|   },
 61|   {
 62|     es: 'Toma un vaso de agua con cada comida: es una forma fácil de llegar a tu meta. Si sientes dolor en algún ejercicio, para.',
 63|     en: "Drink a glass of water with each meal: it's an easy way to reach your goal. If any exercise hurts, stop.",
 64|   },
 65|   {
 66|     es: 'Las almendras de la merienda van medidas: 20 g son un puñito. En las flexiones, baja el pecho, no solo la cabeza.',
 67|     en: 'The snack almonds are measured: 20 g is a small handful. On push-ups, lower your chest, not just your head.',
 68|   },
 69|   {
 70|     es: 'Si comes fuera, busca una proteína a la plancha y vegetales. En los saltos, lleva un ritmo que puedas sostener los 30 segundos.',
 71|     en: 'Eating out? Look for a grilled protein and vegetables. On jumping jacks, keep a pace you can hold for the full 30 seconds.',
 72|   },
 73|   {
 74|     es: 'Anota en la app lo que comes, aunque no sea igual al plan. En el puente, empuja con los talones y no arquees la espalda.',
 75|     en: "Log what you eat in the app, even if it differs from the plan. On bridges, push through your heels and don't arch your back.",
 76|   },
 77|   {
 78|     es: '¡Dos semanas! Camina tus 25 minutos y aprovecha el día para preparar la comida de los próximos días.',
 79|     en: 'Two weeks in! Take your 25-minute walk and use the day to prep food for the next few days.',
 80|   },
 81|   // Week 3
 82|   {
 83|     es: 'Semana 3: el hábito ya va andando. Hoy hay pasta con pavo: mira la porción en la app y sirve lo que dice el plan.',
 84|     en: 'Week 3: the habit is rolling. Turkey and pasta today: check the portion in the app and serve what the plan says.',
 85|   },
 86|   {
 87|     es: 'Antes de dormir, deja listo el desayuno: avena y huevos hervidos. En la zancada, torso derecho y paso largo.',
 88|     en: 'Before bed, get breakfast ready: oats and boiled eggs. On lunges, keep your torso upright and take a long step.',
 89|   },
 90|   {
 91|     es: 'Si te da hambre antes de la merienda, adelántala un poco: no hace falta pasar hambre. En el superman, mira al suelo para cuidar el cuello.',
 92|     en: 'Hungry before your snack? Have it a little earlier: no need to go hungry. On supermans, look at the floor to protect your neck.',
 93|   },
 94|   {
 95|     es: 'Las lentejas aportan proteína y fibra, buena pareja del atún. En las flexiones, 8 bien hechas valen más que muchas a la carrera.',
 96|     en: "Lentils add protein and fiber, a great match for tuna. On today's 8 push-ups, good form beats speed.",
 97|   },
 98|   {
 99|     es: 'El aguacate del almuerzo es grasa buena: respeta los 40 g. En la plancha, cadera alineada, ni muy arriba ni caída.',
100|     en: 'The avocado at lunch is a healthy fat: stick to the 40 g. In the plank, hips in line, not too high and not sagging.',
101|   },
102|   {
103|     es: 'Comer despacio te ayuda a notar cuando ya estás satisfecho. Suelta el celular en la mesa y disfruta tu salmón.',
104|     en: "Eating slowly helps you notice when you're full. Put the phone down at the table and enjoy your salmon.",
105|   },
106|   {
107|     es: '¡Tres semanas! Camina 25 minutos. La semana que viene el entrenamiento sube un poco: descansa bien esta noche.',
108|     en: 'Three weeks! Walk 25 minutes. Next week training steps up a little, so get good rest tonight.',
109|   },
110|   // Week 4
111|   {
112|     es: 'Semana 4: una serie más en sentadilla y puente. Hoy almuerzas arroz, habichuelas y pollo, bien dominicano. ¡Dale!',
113|     en: "Week 4: one more set of squats and bridges. Today's lunch is rice, red beans and chicken, Dominican style. Let's go!",
114|   },
115|   {
116|     es: 'Hoy la yuca acompaña la res: mide los 120 g. La plancha sube a 40 segundos; si hace falta, apoya las rodillas un momento.',
117|     en: 'Yuca goes with the beef today: weigh the 120 g. Planks go up to 40 seconds; drop your knees for a moment if you need to.',
118|   },
119|   {
120|     es: 'Cinco series de saltos hoy: toma agua entre series. La merienda de leche con almendras te da proteína en la tarde.',
121|     en: 'Five sets of jumping jacks today: sip water between sets. The milk and almond snack brings protein in the afternoon.',
122|   },
123|   {
124|     es: 'La auyama y la batata le dan color y fibra al almuerzo. En la zancada (12 por lado), baja controlado y sin apuro.',
125|     en: 'Squash and sweet potato add color and fiber to lunch. On lunges (12 per side), lower with control, no rush.',
126|   },
127|   {
128|     es: 'Desayuno con claras y queso blanco: proteína desde temprano. En el superman (15), sube brazos y piernas a la vez y aguanta 2 segundos.',
129|     en: 'Egg whites and white cheese for breakfast: protein early on. On supermans (15), lift arms and legs together and hold 2 seconds.',
130|   },
131|   {
132|     es: 'Penúltimo día: mira cuánto has avanzado desde el día 1. Hoy hay plátano maduro en el almuerzo, ¡a disfrutarlo!',
133|     en: "Second-to-last day: look how far you've come since day 1. Ripe plantain at lunch today, enjoy it!",
134|   },
135|   {
136|     es: '¡Día 28, lo lograste! Camina tus 30 minutos y celebra. Mira tu resumen en la app y escoge qué hábitos te quedas.',
137|     en: "Day 28, you made it! Walk your 30 minutes and celebrate. Check your summary in the app and pick the habits you'll keep.",
138|   },
139| ];
140| 
141| const BULK: DayTip[] = [
142|   // Week 1
143|   {
144|     es: '¡Arranca tu Aumento! Hoy comes un poco más de lo mismo, con proteína en cada comida. En la sentadilla, pecho arriba y talones firmes.',
145|     en: 'Your bulk starts today! You eat a bit more of the same, with protein at every meal. On squats, chest up and heels down.',
146|   },
147|   {
148|     es: 'Si te cuesta terminar la comida, reparte el plato en dos ratos. En las flexiones, cuerpo recto; con las rodillas también vale.',
149|     en: 'If finishing a meal is hard, split the plate into two sittings. On push-ups keep your body straight; knees down counts too.',
150|   },
151|   {
152|     es: 'El pan con mantequilla de maní de la merienda suma energía fácil. En el puente, aprieta los glúteos arriba un segundo.',
153|     en: 'The bread with peanut butter at snack time adds easy energy. On bridges, squeeze your glutes at the top for a second.',
154|   },
155|   {
156|     es: 'Prepara pollo, arroz y batata para varios días: con la comida lista no se te queda ninguna. En la zancada, rodilla sobre el tobillo.',
157|     en: 'Prep chicken, rice and sweet potato for a few days so no meal gets missed. On lunges, keep your knee over your ankle.',
158|   },
159|   {
160|     es: 'Duerme de 7 a 9 horas si puedes: descansando es cuando te recuperas del entrenamiento. En el superman, sube sin tirones.',
161|     en: 'Aim for 7 to 9 hours of sleep: rest is when you recover from training. On supermans, lift without jerking.',
162|   },
163|   {
164|     es: 'La leche con guineo es una buena merienda antes o después de entrenar. En los saltos, aterriza suave sobre la punta de los pies.',
165|     en: 'Milk with banana is a good snack before or after training. On jumping jacks, land softly on the balls of your feet.',
166|   },
167|   {
168|     es: '¡Primera semana! Camina 25 minutos a paso rápido y come tus cuatro comidas, aunque sea un día suave.',
169|     en: 'First week done! Walk 25 minutes at a brisk pace and still eat all four meals, even on an easy day.',
170|   },
171|   // Week 2
172|   {
173|     es: 'Semana 2: lo que suma es repetir el plan día tras día. En la plancha, aprieta el abdomen y respira normal.',
174|     en: 'Week 2: what adds up is repeating the plan day after day. In the plank, brace your stomach and breathe normally.',
175|   },
176|   {
177|     es: 'Si sales, lleva la merienda: pan, mantequilla de maní y guineo viajan bien. En la sentadilla de 15, baja controlado.',
178|     en: 'Going out? Take your snack: bread, peanut butter and banana travel well. On the 15-rep squats, lower with control.',
179|   },
180|   {
181|     es: 'Toma agua durante el día, sobre todo si sudas mucho entrenando. Si sientes dolor en un ejercicio, para y descansa.',
182|     en: 'Drink water through the day, especially if you sweat a lot training. If an exercise hurts, stop and rest.',
183|   },
184|   {
185|     es: 'Pésate una vez por semana, a la misma hora, y anótalo en la app. En las flexiones, baja el pecho, no la cabeza.',
186|     en: 'Weigh in once a week at the same time and log it in the app. On push-ups, lower your chest, not your head.',
187|   },
188|   {
189|     es: 'Si comes fuera, pide una proteína y un acompañante como arroz o papa. En los saltos, ritmo constante los 30 segundos.',
190|     en: 'Eating out? Order a protein plus a side like rice or potato. On jumping jacks, keep a steady pace for 30 seconds.',
191|   },
192|   {
193|     es: 'Anota en la app lo que comes: así ves si llegas a lo del plan. En el puente, empuja con los talones sin arquear la espalda.',
194|     en: 'Log what you eat in the app so you can see if you reach the plan. On bridges, push through your heels without arching.',
195|   },
196|   {
197|     es: '¡Dos semanas! Camina 25 minutos y aprovecha el día para cocinar y dejar porciones listas en la nevera.',
198|     en: 'Two weeks in! Walk 25 minutes and use the day to cook and leave portions ready in the fridge.',
199|   },
200|   // Week 3
201|   {
202|     es: 'Semana 3: vas muy bien. Hoy hay pasta con pavo; si te llenas, guarda una parte para un rato después.',
203|     en: "Week 3: you're doing great. Turkey and pasta today; if you get full, save some for a little later.",
204|   },
205|   {
206|     es: 'Deja el desayuno listo la noche anterior: avena y huevos hervidos. En la zancada, torso derecho y paso largo.',
207|     en: 'Get breakfast ready the night before: oats and boiled eggs. On lunges, torso upright and a long step.',
208|   },
209|   {
210|     es: 'Entrena con calma y buena técnica: más rápido no es mejor. En el superman, mira al suelo para cuidar el cuello.',
211|     en: "Train calmly with good form: faster isn't better. On supermans, look at the floor to protect your neck.",
212|   },
213|   {
214|     es: 'Atún con lentejas en la cena: proteína y fibra en un plato. En las flexiones, pocas y bien hechas valen más que muchas a la carrera.',
215|     en: 'Tuna and lentils for dinner: protein and fiber on one plate. On push-ups, a few good ones beat many rushed ones.',
216|   },
217|   {
218|     es: 'El aguacate y la mantequilla de maní son grasas buenas que suman energía. En la plancha, cadera alineada con los hombros.',
219|     en: 'Avocado and peanut butter are healthy fats that add energy. In the plank, keep your hips in line with your shoulders.',
220|   },
221|   {
222|     es: 'Si tienes poco apetito, empieza por la proteína y sigue con el resto sin prisa. Disfruta tu salmón con arroz.',
223|     en: 'Low appetite? Start with the protein and finish the rest without rushing. Enjoy your salmon and rice.',
224|   },
225|   {
226|     es: '¡Tres semanas! Camina 25 minutos y descansa bien: la semana que viene suben un poco el entrenamiento y la comida.',
227|     en: 'Three weeks! Walk 25 minutes and rest well: next week training and food step up a little.',
228|   },
229|   // Week 4
230|   {
231|     es: 'Semana 4: guineo extra en el desayuno y una serie más en sentadilla y puente. Arroz, habichuelas y pollo, ¡bien criollo!',
232|     en: 'Week 4: an extra banana at breakfast and one more set of squats and bridges. Rice, beans and chicken, Dominican style!',
233|   },
234|   {
235|     es: 'Yuca con res en el almuerzo: buena energía para entrenar. La plancha sube a 40 segundos; apoya las rodillas si hace falta.',
236|     en: 'Yuca with beef at lunch: good fuel for training. Planks go up to 40 seconds; drop to your knees if you need to.',
237|   },
238|   {
239|     es: 'Hoy son cinco series de saltos: toma agua entre series. Tu merienda con leche te ayuda a recuperarte.',
240|     en: 'Five sets of jumping jacks today: sip water between sets. Your milk snack helps you recover.',
241|   },
242|   {
243|     es: 'Batata y auyama en el almuerzo: color, fibra y energía. En la zancada (12 por lado), baja controlado y sin apuro.',
244|     en: 'Sweet potato and squash at lunch: color, fiber and energy. On lunges (12 per side), lower with control, no rush.',
245|   },
246|   {
247|     es: 'Claras y queso blanco en el desayuno: proteína desde temprano. En el superman (15), aguanta 2 segundos arriba.',
248|     en: 'Egg whites and white cheese at breakfast: protein early on. On supermans (15), hold 2 seconds at the top.',
249|   },
250|   {
251|     es: 'Penúltimo día: compara cómo te sientes hoy con el día 1. Plátano maduro en el almuerzo, ¡disfrútalo!',
252|     en: 'Second-to-last day: compare how you feel today with day 1. Ripe plantain at lunch, enjoy it!',
253|   },
254|   {
255|     es: '¡Día 28, lo lograste! Camina 30 minutos y celebra. Revisa tu resumen en la app y decide cómo seguir.',
256|     en: 'Day 28, you made it! Walk 30 minutes and celebrate. Check your summary in the app and decide how to keep going.',
257|   },
258| ];
259| 
260| /** The example's tip for `day` (1 to 28) of each challenge. */
261| export const EXAMPLE_TIPS: Readonly<Record<GuideGoal, readonly DayTip[]>> = { cut: CUT, bulk: BULK };
262| 
263| /** A tip as published: both languages, trimmed, each at most TIP_MAX_CHARS; undefined when absent or both empty. */
264| export function parseDayTip(raw: unknown): DayTip | undefined | null {
265|   if (raw === undefined) return undefined;
266|   if (!raw || typeof raw !== 'object') return null;
267|   const t = raw as Record<string, unknown>;
268|   if (typeof t.es !== 'string' || typeof t.en !== 'string') return null;
269|   const es = t.es.trim();
270|   const en = t.en.trim();
271|   if (es.length > TIP_MAX_CHARS || en.length > TIP_MAX_CHARS) return null;
272|   if (!es && !en) return undefined;
273|   return { es, en };
274| }
275| 
276| /** The tip in `locale`, falling back to the other language when that one is empty. */
277| export const tipText = (tip: DayTip | undefined, locale: 'es' | 'en'): string => (tip ? tip[locale] || tip[locale === 'es' ? 'en' : 'es'] : '');
```

### FILE: src/lib/intakeDraft.ts (commit 5485cc10)
```ts
  1| import type { Question } from './intakeForm';
  2| import { INTAKE_LIMITS } from './intakeForm';
  3| 
  4| /*
  5|  * The in-progress answers of the health form, kept on this phone so leaving the screen does not lose them. They
  6|  * are health answers: on the phone the draft lives in the secure storage (src/lib/intakeDraftSecure.ts; older versions
  7|  * kept it in the kv table and it is moved from there once), on the web in the browser's storage under a DEVICE_ONLY_KV
  8|  * key (src/lib/backup.ts). It is never exported in a backup, never restored from one, and never sent anywhere (no
  9|  * analytics, no server). It is deleted when the form is sent. An unreadable or foreign draft is ignored, never an error.
 10|  *
 11|  * The answers are stored by question id; the choices are stored as the option text of the language the form was in.
 12|  * Opening a draft in the other language (or an older one, saved before the questions were translated) maps each stored
 13|  * option to the same position of the current question's options, through `others`: the same questions in other languages.
 14|  */
 15| 
 16| export const INTAKE_DRAFT_KV = 'intakeDraft';
 17| 
 18| export type IntakeDraftStore = {
 19|   get: (key: string) => Promise<unknown>;
 20|   set: (key: string, value: unknown) => Promise<void>;
 21|   remove: (key: string) => Promise<void>;
 22| };
 23| 
 24| export type IntakeDraft = { answers: Record<string, unknown>; step: number };
 25| 
 26| type Stored = { v: 1; serviceId: string; step: number; answers: Record<string, unknown> };
 27| 
 28| /** Keeps only what each question could hold, in the shape the form edits (raw, not yet cleaned). */
 29| function keepAnswers(questions: Question[], raw: unknown, others: Question[][] = []): Record<string, unknown> {
 30|   const out: Record<string, unknown> = {};
 31|   if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
 32|   const src = raw as Record<string, unknown>;
 33|   /** The option as the current question words it, or null when it is none of its options in any language. */
 34|   const option = (q: Question, v: unknown): string | null => {
 35|     if (typeof v !== 'string') return null;
 36|     if (q.opciones!.includes(v)) return v;
 37|     for (const list of others) {
 38|       const at = list.find((o) => o.id === q.id)?.opciones?.indexOf(v) ?? -1;
 39|       if (at >= 0 && q.opciones![at] !== undefined) return q.opciones![at];
 40|     }
 41|     return null;
 42|   };
 43|   for (const q of questions) {
 44|     const v = src[q.id];
 45|     if (v === undefined || v === null) continue;
 46|     switch (q.tipo) {
 47|       case 'una':
 48|         if (option(q, v) !== null) out[q.id] = option(q, v);
 49|         break;
 50|       case 'varias':
 51|         if (Array.isArray(v)) {
 52|           const picked = [...new Set(v.map((o) => option(q, o)))].filter((o): o is string => o !== null);
 53|           if (picked.length) out[q.id] = picked;
 54|         }
 55|         break;
 56|       case 'texto':
 57|         if (typeof v === 'string' && v) out[q.id] = v.slice(0, INTAKE_LIMITS.text);
 58|         break;
 59|       case 'numero':
 60|         if (typeof v === 'number' && Number.isFinite(v)) out[q.id] = v;
 61|         else if (typeof v === 'string' && v) out[q.id] = v.slice(0, 12);
 62|         break;
 63|       case 'si_no':
 64|         if (typeof v === 'boolean') out[q.id] = v;
 65|         break;
 66|     }
 67|   }
 68|   return out;
 69| }
 70| 
 71| /** Saves the draft of this service; nothing is kept while there is nothing to keep. Never throws. Resolves true only when the storage confirmed the write (or the removal), false when it failed. */
 72| export async function saveIntakeDraft(store: IntakeDraftStore, serviceId: string, questions: Question[], answers: Record<string, unknown>, step: number): Promise<boolean> {
 73|   try {
 74|     const kept = keepAnswers(questions, answers);
 75|     if (Object.keys(kept).length === 0) {
 76|       await store.remove(INTAKE_DRAFT_KV);
 77|       return true;
 78|     }
 79|     const stored: Stored = { v: 1, serviceId, step: Math.max(0, Math.min(questions.length, Math.trunc(step) || 0)), answers: kept };
 80|     await store.set(INTAKE_DRAFT_KV, stored);
 81|     return true;
 82|   } catch {
 83|     // The draft is a convenience: a failed save must not disturb the form; the caller learns it did not save.
 84|     return false;
 85|   }
 86| }
 87| 
 88| /** The draft of this service, or null when there is none, it is for another service, or it is corrupted. */
 89| export async function loadIntakeDraft(store: IntakeDraftStore, serviceId: string, questions: Question[], others: Question[][] = []): Promise<IntakeDraft | null> {
 90|   try {
 91|     const raw = (await store.get(INTAKE_DRAFT_KV)) as Partial<Stored> | null;
 92|     if (!raw || typeof raw !== 'object' || raw.v !== 1 || raw.serviceId !== serviceId) return null;
 93|     const answers = keepAnswers(questions, raw.answers, others);
 94|     if (Object.keys(answers).length === 0) return null;
 95|     const step = typeof raw.step === 'number' && Number.isFinite(raw.step) ? Math.max(0, Math.min(questions.length, Math.trunc(raw.step))) : 0;
 96|     return { answers, step };
 97|   } catch {
 98|     return null;
 99|   }
100| }
101| 
102| /** Deletes the draft (after a successful send). Never throws. */
103| export async function clearIntakeDraft(store: IntakeDraftStore): Promise<void> {
104|   try {
105|     await store.remove(INTAKE_DRAFT_KV);
106|   } catch {
107|     // Nothing to do: the next send or save replaces it.
108|   }
109| }
```

### FILE: src/lib/intakeDraftSecure.ts (commit b35325b7)
```ts
  1| import * as SecureStore from 'expo-secure-store';
  2| import { Platform } from 'react-native';
  3| 
  4| import { kvDelete, kvGet, kvSet } from '../db/repo';
  5| import { INTAKE_DRAFT_KV, type IntakeDraftStore } from './intakeDraft';
  6| 
  7| /*
  8|  * Where the in-progress health form (src/lib/intakeDraft.ts) is kept on the phone: the system's secure storage
  9|  * (Keychain / Android Keystore, this device only), never the SQLite file, which Android's own backup may copy
 10|  * (security audit of 7 December 2026, F1). SecureStore holds small values only, so the draft is cut into chunks behind
 11|  * a tiny pointer, like the chat outbox (src/lib/chatTextOutbox.ts): the chunks are written first, then the pointer,
 12|  * then the chunks of the previous version are deleted. Without a committed pointer there is no draft.
 13|  *
 14|  * Older versions kept the draft in the kv table (key `intakeDraft`). It is moved once: the first read (at app start,
 15|  * or when the form opens) copies it here, reads the copy back and only then deletes the kv row; if the secure write
 16|  * fails, the kv copy is kept and still used. On the web there is no secure storage: the browser's own storage (kv,
 17|  * device-only in backups) keeps it, as before.
 18|  */
 19| 
 20| export type SecureBackend = {
 21|   getItemAsync: (key: string) => Promise<string | null>;
 22|   setItemAsync: (key: string, value: string) => Promise<void>;
 23|   deleteItemAsync: (key: string) => Promise<void>;
 24| };
 25| 
 26| const INTAKE_POINTER = 'come-feliz.intake-draft.v1';
 27| // Some iOS versions limit the size of one value; the chunks are ASCII (see `encode`), so 1,800 characters are 1,800 bytes.
 28| export const DRAFT_CHUNK_SIZE = 1800;
 29| // 30 questions × 1,000 characters, every one escaped as \uXXXX, still fits (about 100 chunks).
 30| export const DRAFT_MAX_CHUNKS = 128;
 31| const ID = /^[a-z0-9]{12}$/;
 32| 
 33| type Pointer = { id: string; count: number };
 34| 
 35| /** JSON with every non-ASCII character escaped, so each chunk is plain ASCII and its size in bytes is known. */
 36| function encode(value: unknown): string {
 37|   return JSON.stringify(value).replace(/[\u007f-￿]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
 38| }
 39| 
 40| function newId(): string {
 41|   let id = '';
 42|   while (id.length < 12) id += Math.random().toString(36).slice(2);
 43|   return id.slice(0, 12);
 44| }
 45| 
 46| /**
 47|  * The draft store over a secure backend, moving the old kv copy (`legacy`) once. Every operation runs in call order.
 48|  * `opts` lets another draft (the weekly check-in, src/lib/checkinDraft.ts) use the same chunked storage under its own key
 49|  * and pointer; by default it is the health form's.
 50|  */
 51| export function createSecureDraftStore(secure: SecureBackend, legacy: IntakeDraftStore, opts: { key?: string; pointer?: string } = {}): IntakeDraftStore {
 52|   const KEY = opts.key ?? INTAKE_DRAFT_KV;
 53|   const POINTER = opts.pointer ?? INTAKE_POINTER;
 54|   const partKey = (id: string, index: number) => `${POINTER}.${id}.${index}`;
 55|   let tail: Promise<unknown> = Promise.resolve();
 56|   let legacyGone = false;
 57|   const serial = <T>(run: () => Promise<T>): Promise<T> => {
 58|     const current = tail.then(run);
 59|     tail = current.then(() => {}, () => {});
 60|     return current;
 61|   };
 62|   const only = (key: string) => {
 63|     if (key !== KEY) throw new Error('intake_draft_key');
 64|   };
 65| 
 66|   /** The committed pointer, or null when there is none or it is not one of ours. A failed read throws. */
 67|   const pointer = async (): Promise<Pointer | null> => {
 68|     const raw = await secure.getItemAsync(POINTER);
 69|     if (raw === null) return null;
 70|     try {
 71|       const p = JSON.parse(raw) as Partial<Pointer> | null;
 72|       if (p && typeof p.id === 'string' && ID.test(p.id) && Number.isInteger(p.count) && p.count! >= 1 && p.count! <= DRAFT_MAX_CHUNKS) return { id: p.id, count: p.count! };
 73|     } catch {
 74|       // Not ours: no draft.
 75|     }
 76|     return null;
 77|   };
 78| 
 79|   /** The stored text, or null when a chunk is missing or too long (an interrupted clean-up): no draft. */
 80|   const readText = async (p: Pointer): Promise<string | null> => {
 81|     let text = '';
 82|     for (let i = 0; i < p.count; i++) {
 83|       const part = await secure.getItemAsync(partKey(p.id, i));
 84|       if (part === null || part.length > DRAFT_CHUNK_SIZE) return null;
 85|       text += part;
 86|     }
 87|     return text;
 88|   };
 89| 
 90|   const deleteParts = (p: Pointer | null) =>
 91|     p ? Promise.allSettled(Array.from({ length: p.count }, (_, i) => secure.deleteItemAsync(partKey(p.id, i)))) : Promise.resolve([]);
 92| 
 93|   /** Writes a new version and returns its text; throws (leaving the previous version committed) when it could not. */
 94|   const write = async (value: unknown): Promise<string> => {
 95|     const text = encode(value);
 96|     const count = Math.ceil(text.length / DRAFT_CHUNK_SIZE);
 97|     if (count < 1 || count > DRAFT_MAX_CHUNKS) throw new Error('intake_draft_too_large');
 98|     const previous = await pointer();
 99|     const next: Pointer = { id: newId(), count };
100|     let pointerTried = false;
101|     try {
102|       for (let i = 0; i < count; i++) await secure.setItemAsync(partKey(next.id, i), text.slice(i * DRAFT_CHUNK_SIZE, (i + 1) * DRAFT_CHUNK_SIZE));
103|       pointerTried = true;
104|       await secure.setItemAsync(POINTER, JSON.stringify(next));
105|     } catch (error) {
106|       // A failed pointer write may still have landed: then both versions' chunks are kept, never a pointer to nothing.
107|       if (!pointerTried) await deleteParts(next);
108|       throw error;
109|     }
110|     if (previous && previous.id !== next.id) await deleteParts(previous);
111|     return text;
112|   };
113| 
114|   const forgetLegacy = async () => {
115|     if (legacyGone) return;
116|     await legacy.remove(KEY);
117|     legacyGone = true;
118|   };
119| 
120|   return {
121|     get: (key) =>
122|       serial(async () => {
123|         only(key);
124|         const p = await pointer();
125|         if (p) {
126|           const text = await readText(p);
127|           if (text === null) return null;
128|           try {
129|             return JSON.parse(text) as unknown;
130|           } catch {
131|             return null;
132|           }
133|         }
134|         if (legacyGone) return null;
135|         const old = await legacy.get(KEY);
136|         if (old === null || old === undefined) {
137|           legacyGone = true;
138|           return null;
139|         }
140|         try {
141|           const text = await write(old);
142|           const back = await pointer();
143|           // The kv row goes only once the secure copy reads back exactly.
144|           if (back && (await readText(back)) === text) await forgetLegacy();
145|         } catch {
146|           // The secure storage failed: the kv copy stays and is still the draft; the next read tries again.
147|         }
148|         return old;
149|       }),
150|     set: (key, value) =>
151|       serial(async () => {
152|         only(key);
153|         await write(value);
154|         // A copy left in kv by an earlier failed move must not outlive the new version.
155|         await forgetLegacy().catch(() => {});
156|       }),
157|     remove: (key) =>
158|       serial(async () => {
159|         only(key);
160|         const p = await pointer();
161|         if (p) {
162|           await secure.deleteItemAsync(POINTER);
163|           await deleteParts(p);
164|         }
165|         legacyGone = false;
166|         await forgetLegacy();
167|       }),
168|   };
169| }
170| 
171| const options = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
172| const legacyKv: IntakeDraftStore = { get: kvGet, set: kvSet, remove: kvDelete };
173| 
174| /** The store the form uses: secure storage on the phone, the browser's storage on the web. */
175| export const intakeDraftStore: IntakeDraftStore =
176|   Platform.OS === 'web'
177|     ? legacyKv
178|     : createSecureDraftStore(
179|         {
180|           getItemAsync: (key) => SecureStore.getItemAsync(key, options),
181|           setItemAsync: (key, value) => SecureStore.setItemAsync(key, value, options),
182|           deleteItemAsync: (key) => SecureStore.deleteItemAsync(key, options),
183|         },
184|         legacyKv,
185|       );
186| 
187| /** At app start: moves a draft an older version left in the kv table. Never throws. */
188| export async function migrateIntakeDraft(): Promise<void> {
189|   if (Platform.OS === 'web') return;
190|   try {
191|     await intakeDraftStore.get(INTAKE_DRAFT_KV);
192|   } catch {
193|     // Tried again when the form opens or at the next start.
194|   }
195| }
```

### FILE: src/lib/intakeForm.ts (commit 9770723f)
```ts
  1| /*
  2|  * The health form and the plan questionnaire a client fills before Marcos prepares a personalized plan
  3|  * (docs/FASE_C_PLAN_PERSONALIZADO.md). Shared by the app (it draws the form and encrypts the answers) and by
  4|  * Marcos's program (it opens and shows them). The questions come from a JSON reviewed by Marcos (package D of
  5|  * docs/INSTRUCTIVO_CHATGPT_2026-11-24.md); until then, the PROVISIONAL ones of src/lib/intakeQuestions.ts. No diagnoses or medicines.
  6|  */
  7| 
  8| export const QUESTION_TYPES = ['una', 'varias', 'texto', 'numero', 'si_no'] as const;
  9| export type QuestionType = (typeof QUESTION_TYPES)[number];
 10| 
 11| export type Question = { id: string; pregunta: string; tipo: QuestionType; opciones?: string[]; obligatoria: boolean; ayuda?: string };
 12| 
 13| export type Answer = string | string[] | number | boolean;
 14| 
 15| /** What travels encrypted (cf-box-v1) to Marcos: the questions as they were shown, and the answers. */
 16| export type IntakePayload = {
 17|   v: 1;
 18|   serviceId: string;
 19|   /** The exact question texts, so Marcos reads what the client read even if the questions change later. */
 20|   items: { id: string; pregunta: string; respuesta: Answer | null }[];
 21|   /** «Entiendo que Marcos no es médico ni nutricionista…», accepted at this time (ms). */
 22|   confirmedAt: number;
 23| };
 24| 
 25| export const INTAKE_LIMITS = { questions: 30, text: 1000, option: 120, options: 12 } as const;
 26| 
 27| const ID = /^[a-z0-9_]{2,40}$/;
 28| 
 29| /** Questions from the reviewed JSON, checked; throws saying which one is wrong. */
 30| export function parseQuestions(raw: unknown): Question[] {
 31|   if (!Array.isArray(raw) || raw.length === 0 || raw.length > INTAKE_LIMITS.questions) throw new Error('bad_questions');
 32|   const seen = new Set<string>();
 33|   return raw.map((r, i) => {
 34|     const q = (r ?? {}) as Record<string, unknown>;
 35|     if (typeof q.id !== 'string' || !ID.test(q.id) || seen.has(q.id)) throw new Error(`bad_question:${i}`);
 36|     seen.add(q.id);
 37|     if (typeof q.pregunta !== 'string' || !q.pregunta.trim() || q.pregunta.length > 300) throw new Error(`bad_question:${q.id}`);
 38|     if (!(QUESTION_TYPES as readonly unknown[]).includes(q.tipo)) throw new Error(`bad_question:${q.id}`);
 39|     const tipo = q.tipo as QuestionType;
 40|     let opciones: string[] | undefined;
 41|     if (tipo === 'una' || tipo === 'varias') {
 42|       if (!Array.isArray(q.opciones) || q.opciones.length < 2 || q.opciones.length > INTAKE_LIMITS.options) throw new Error(`bad_question:${q.id}`);
 43|       opciones = q.opciones.map((o) => {
 44|         if (typeof o !== 'string' || !o.trim() || o.length > INTAKE_LIMITS.option) throw new Error(`bad_question:${q.id}`);
 45|         return o.trim();
 46|       });
 47|     }
 48|     const ayuda = typeof q.ayuda === 'string' && q.ayuda.trim() ? q.ayuda.trim().slice(0, 300) : undefined;
 49|     return { id: q.id, pregunta: q.pregunta.trim(), tipo, ...(opciones ? { opciones } : {}), obligatoria: q.obligatoria === true, ...(ayuda ? { ayuda } : {}) };
 50|   });
 51| }
 52| 
 53| /** The answer to one question, cleaned; null when empty; throws when it doesn't fit the question. */
 54| export function cleanAnswer(q: Question, value: unknown): Answer | null {
 55|   if (value === undefined || value === null || value === '') return null;
 56|   switch (q.tipo) {
 57|     case 'una':
 58|       if (typeof value !== 'string' || !q.opciones!.includes(value)) throw new Error(`bad_answer:${q.id}`);
 59|       return value;
 60|     case 'varias': {
 61|       if (!Array.isArray(value)) throw new Error(`bad_answer:${q.id}`);
 62|       const picked = [...new Set(value)];
 63|       if (picked.some((v) => typeof v !== 'string' || !q.opciones!.includes(v))) throw new Error(`bad_answer:${q.id}`);
 64|       return picked.length ? (picked as string[]) : null;
 65|     }
 66|     case 'texto': {
 67|       if (typeof value !== 'string') throw new Error(`bad_answer:${q.id}`);
 68|       const t = value.trim().slice(0, INTAKE_LIMITS.text);
 69|       return t || null;
 70|     }
 71|     case 'numero': {
 72|       const n = typeof value === 'number' ? value : Number(String(value).replace(',', '.'));
 73|       if (!Number.isFinite(n) || n < 0 || n > 100000) throw new Error(`bad_answer:${q.id}`);
 74|       return n;
 75|     }
 76|     case 'si_no':
 77|       if (typeof value !== 'boolean') throw new Error(`bad_answer:${q.id}`);
 78|       return value;
 79|   }
 80| }
 81| 
 82| /** Builds the payload; throws `missing:<id>` for a required question without answer. */
 83| export function buildIntake(serviceId: string, questions: Question[], answers: Record<string, unknown>, confirmedAt: number): IntakePayload {
 84|   if (!(confirmedAt > 0)) throw new Error('not_confirmed');
 85|   const items = questions.map((q) => {
 86|     const respuesta = cleanAnswer(q, answers[q.id]);
 87|     if (respuesta === null && q.obligatoria) throw new Error(`missing:${q.id}`);
 88|     return { id: q.id, pregunta: q.pregunta, respuesta };
 89|   });
 90|   return { v: 1, serviceId, items, confirmedAt };
 91| }
 92| 
 93| /** Marcos's program: the payload it opened, checked (never trusted as it comes). */
 94| export function parseIntake(raw: unknown): IntakePayload {
 95|   const p = (raw ?? {}) as Record<string, unknown>;
 96|   if (p.v !== 1 || typeof p.serviceId !== 'string' || !Array.isArray(p.items) || p.items.length > INTAKE_LIMITS.questions || typeof p.confirmedAt !== 'number') throw new Error('bad_intake');
 97|   const items = p.items.map((it) => {
 98|     const o = (it ?? {}) as Record<string, unknown>;
 99|     if (typeof o.id !== 'string' || typeof o.pregunta !== 'string') throw new Error('bad_intake');
100|     const r = o.respuesta;
101|     const ok = r === null || typeof r === 'string' || typeof r === 'number' || typeof r === 'boolean' || (Array.isArray(r) && r.every((x) => typeof x === 'string'));
102|     if (!ok) throw new Error('bad_intake');
103|     return { id: o.id.slice(0, 40), pregunta: o.pregunta.slice(0, 300), respuesta: typeof r === 'string' ? r.slice(0, INTAKE_LIMITS.text) : (r as Answer | null) };
104|   });
105|   return { v: 1, serviceId: p.serviceId, items, confirmedAt: p.confirmedAt };
106| }
107| 
108| /** One answer as plain text, for the program and for the client's own summary. */
109| export function answerText(a: Answer | null): string {
110|   if (a === null) return '—';
111|   if (Array.isArray(a)) return a.join(', ');
112|   if (typeof a === 'boolean') return a ? 'Sí' : 'No';
113|   return String(a);
114| }
```

### FILE: src/lib/intakeQuestions.ts (commit 25ae1492)
```ts
 1| import { en } from '../i18n/en';
 2| import { es } from '../i18n/es';
 3| import type { Question, QuestionType } from './intakeForm';
 4| 
 5| /*
 6|  * The PROVISIONAL health questionnaire (package D1 of the ChatGPT instructions), pending Marcos's approval. The ids, the
 7|  * types, which ones are required and their order are fixed here; the texts live in the translations (intake.questions.*),
 8|  * so the form speaks one language. The English is a faithful translation of the Spanish, not a reviewed questionnaire.
 9|  *
10|  * TODO(Fase C): when Marcos approves the reviewed questionnaire (formulario-salud.json and cuestionario-plan.json), load it
11|  * with parseQuestions() instead of this list.
12|  */
13| 
14| export type IntakeLocale = 'es' | 'en';
15| 
16| type QuestionId = 'objetivo' | 'experiencia' | 'dias' | 'lugar' | 'comidas' | 'no_come' | 'alergias' | 'limitaciones';
17| 
18| const SHAPE: readonly { id: QuestionId; tipo: QuestionType; obligatoria: boolean }[] = [
19|   { id: 'objetivo', tipo: 'una', obligatoria: true },
20|   { id: 'experiencia', tipo: 'una', obligatoria: true },
21|   { id: 'dias', tipo: 'una', obligatoria: true },
22|   { id: 'lugar', tipo: 'una', obligatoria: true },
23|   { id: 'comidas', tipo: 'una', obligatoria: true },
24|   { id: 'no_come', tipo: 'texto', obligatoria: false },
25|   { id: 'alergias', tipo: 'si_no', obligatoria: true },
26|   { id: 'limitaciones', tipo: 'texto', obligatoria: false },
27| ];
28| 
29| type Texts = { q: string; help?: string; options?: string[] };
30| const TEXTS: Record<IntakeLocale, { questions: Record<QuestionId, Texts>; confirmation: string }> = {
31|   es: es.intake as unknown as { questions: Record<QuestionId, Texts>; confirmation: string },
32|   en: en.intake as unknown as { questions: Record<QuestionId, Texts>; confirmation: string },
33| };
34| 
35| /** The questionnaire in one language. */
36| export function provisionalQuestions(locale: IntakeLocale): Question[] {
37|   const texts = TEXTS[locale].questions;
38|   return SHAPE.map(({ id, tipo, obligatoria }) => {
39|     const t = texts[id];
40|     return { id, pregunta: t.q, tipo, ...(t.options ? { opciones: [...t.options] } : {}), obligatoria, ...(t.help ? { ayuda: t.help } : {}) };
41|   });
42| }
43| 
44| /** «Entiendo que Marcos es coach…», in one language. */
45| export function intakeConfirmation(locale: IntakeLocale): string {
46|   return TEXTS[locale].confirmation;
47| }
48| 
49| export const INTAKE_LOCALES: readonly IntakeLocale[] = ['es', 'en'];
50| 
51| /** Every language's version of the questionnaire, so a draft saved in one language opens in the other. */
52| export function allProvisionalQuestions(): Question[][] {
53|   return INTAKE_LOCALES.map(provisionalQuestions);
54| }
```

### FILE: src/lib/intakeSend.ts (commit 60ef4721)
```ts
 1| import { buildIntake, type Question } from './intakeForm';
 2| import { startChat, type ChatDeps } from './chatClient';
 3| import { seal, type SealedBox } from './e2e';
 4| 
 5| /*
 6|  * Sends the health form of a purchased plan (docs/FASE_C_PLAN_PERSONALIZADO.md). Pure: the chat's dependencies
 7|  * (keys, registration of the phone's key) and the server call come in as `deps`, so the screen passes the real
 8|  * ones and the tests pass fakes. The answers are checked and required ones are required BEFORE anything leaves
 9|  * the phone: a missing answer throws `missing:<id>` and nothing is sent.
10|  */
11| 
12| /** `intakeAt`: when the server first received this plan's form (the 2 business days count from it); older servers leave it out. */
13| export type PlansIntakeResult = { ok: boolean; state: string; serverTime: number; intakeAt?: number };
14| 
15| export type IntakeSendDeps = {
16|   /** The chat's dependencies: they give the coach's key and register this phone's key on the server. */
17|   chat: ChatDeps;
18|   /** POST /v1/plans/intake (src/lib/api.ts). */
19|   plansIntake: (serviceId: string, box: SealedBox) => Promise<PlansIntakeResult>;
20| };
21| 
22| export async function sendIntake(
23|   deps: IntakeSendDeps,
24|   serviceId: string,
25|   questions: Question[],
26|   answers: Record<string, unknown>,
27|   confirmedAt: number,
28| ): Promise<PlansIntakeResult> {
29|   // Throws `missing:<id>` or `not_confirmed` before any network call.
30|   const payload = buildIntake(serviceId, questions, answers, confirmedAt);
31|   const session = await startChat(deps.chat);
32|   const plaintext = new TextEncoder().encode(JSON.stringify(payload));
33|   // Sealed for Marcos and for this phone: the phone can read its own form again on a new install.
34|   const box = seal(plaintext, session.me, [session.coachKey, session.me.publicKey], deps.chat.random);
35|   return deps.plansIntake(serviceId, box);
36| }
```

### FILE: src/lib/photoAttempt.ts (commit 9770723f)
```ts
 1| /**
 2|  * The idempotency key of a photo sent for analysis, kept on the phone for 15 minutes while its answer is
 3|  * unknown (no connection, or still running). Sending the same photo again in that time, even after
 4|  * leaving the screen, reuses the key: the server repeats its answer instead of charging another credit
 5|  * (audit, 3 October 2026). Device-only (src/lib/backup.ts DEVICE_ONLY_KV): never in a backup.
 6|  */
 7| export const PHOTO_ATTEMPT_KV = 'photoAttempt';
 8| export const PHOTO_ATTEMPT_TTL_MS = 15 * 60_000;
 9| 
10| export type PhotoAttempt = { hash: string; key: string; at: number };
11| 
12| /** The stored key for this photo if it is still fresh, else null. */
13| export function reusableKey(stored: unknown, hash: string, now: number): string | null {
14|   if (!stored || typeof stored !== 'object') return null;
15|   const a = stored as Partial<PhotoAttempt>;
16|   if (a.hash !== hash || typeof a.key !== 'string' || typeof a.at !== 'number') return null;
17|   const age = now - a.at;
18|   return age >= 0 && age < PHOTO_ATTEMPT_TTL_MS ? a.key : null;
19| }
20| 
21| /** Whether an error leaves the answer unknown (the same key must be used again). */
22| export const answerUnknown = (code: string | null) => code === 'network' || code === 'in_progress';
```

### FILE: src/lib/photoCompress.ts (commit 9770723f)
```ts
 1| /**
 2|  * Prepares a meal photo for the AI analysis: JPEG, longest side at most 1024 px (never enlarged),
 3|  * aiming at ≤ 300 KB. Re-encoding also drops the photo's metadata (EXIF, location).
 4|  * 300 KB is a target, not a guarantee: quality and then size go down only within legible limits,
 5|  * and the caller still checks the server's hard limit.
 6|  */
 7| export const PHOTO_MAX_SIDE = 1024;
 8| export const PHOTO_TARGET_BYTES = 300 * 1024;
 9| /** The server's limit on the base64 text of the image (server/src/lib/validation.ts). */
10| export const SERVER_MAX_BASE64_CHARS = 2_000_000;
11| 
12| /** Tried in order until one fits the target. */
13| export const PHOTO_STEPS: readonly { side: number; quality: number }[] = [
14|   { side: 1024, quality: 0.8 },
15|   { side: 1024, quality: 0.65 },
16|   { side: 1024, quality: 0.5 },
17|   { side: 800, quality: 0.6 },
18|   { side: 800, quality: 0.45 },
19| ];
20| 
21| /** Bytes of the data behind a base64 string. */
22| export function base64Bytes(base64: string): number {
23|   const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
24|   return Math.floor((base64.length * 3) / 4) - padding;
25| }
26| 
27| export type CompressedPhoto = { base64: string; bytes: number; side: number; quality: number; fitsTarget: boolean };
28| 
29| /**
30|  * Runs the steps with `encode(maxSide, quality)` (which must never enlarge the image) and returns the
31|  * first result within the target, or the smallest one if none is.
32|  */
33| export async function compressForAnalysis(
34|   encode: (maxSide: number, quality: number) => Promise<string>,
35| ): Promise<CompressedPhoto> {
36|   let smallest: CompressedPhoto | null = null;
37|   for (const step of PHOTO_STEPS) {
38|     const base64 = await encode(step.side, step.quality);
39|     const bytes = base64Bytes(base64);
40|     const result = { base64, bytes, side: step.side, quality: step.quality, fitsTarget: bytes <= PHOTO_TARGET_BYTES };
41|     if (result.fitsTarget) return result;
42|     if (!smallest || bytes < smallest.bytes) smallest = result;
43|   }
44|   return smallest!;
45| }
46| 
47| /** Size to resize to so the longest side is at most `maxSide`, or null to keep the original size. */
48| export function resizeTarget(width: number, height: number, maxSide: number): { width: number } | { height: number } | null {
49|   if (width <= maxSide && height <= maxSide) return null;
50|   return width >= height ? { width: maxSide } : { height: maxSide };
51| }
```

### FILE: src/lib/photoStore.ts (commit 9770723f)
```ts
 1| import { Directory, File, Paths } from 'expo-file-system';
 2| import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
 3| 
 4| import { resizeTarget } from './photoCompress';
 5| 
 6| /**
 7|  * Private photos kept in a folder of the app, each with a row in the database: progress photos
 8|  * (improvement 5) and photos to log later (improvement 28). They never leave the phone: they are not
 9|  * sent anywhere and don't travel in backups (a backup is a text file; the photos would make it huge
10|  * and would expose them wherever the backup is kept). The copy is re-encoded, which drops the
11|  * metadata (EXIF, location). Deleting the app deletes them.
12|  */
13| export const PRIVATE_PHOTO_MAX_SIDE = 1600;
14| 
15| export type PhotoSource = { uri: string; width: number; height: number };
16| 
17| export function createPhotoStore<Row extends { id: number; file: string }>(options: {
18|   dirName: string;
19|   listRows: () => Promise<Row[]>;
20|   deleteRow: (id: number) => Promise<void>;
21| }) {
22|   /** Photos being saved right now: their file exists before their row, so the clean-up waits. */
23|   let saving = 0;
24| 
25|   const dir = () => {
26|     const d = new Directory(Paths.document, options.dirName);
27|     if (!d.exists) d.create({ intermediates: true });
28|     return d;
29|   };
30| 
31|   /**
32|    * Saves a copy (resized, without metadata) under a name that starts with `prefix`, then its row
33|    * with `insertRow(fileName)`.
34|    */
35|   async function add(source: PhotoSource, prefix: string, insertRow: (file: string) => Promise<number>): Promise<void> {
36|     saving++;
37|     try {
38|       let context = ImageManipulator.manipulate(source.uri);
39|       const size = resizeTarget(source.width, source.height, PRIVATE_PHOTO_MAX_SIDE);
40|       if (size) context = context.resize(size);
41|       const image = await context.renderAsync();
42|       const saved = await image.saveAsync({ compress: 0.8, format: SaveFormat.JPEG });
43|       const name = `${prefix}-${Date.now()}.jpg`;
44|       const target = new File(dir(), name);
45|       new File(saved.uri).move(target);
46|       try {
47|         await insertRow(name);
48|       } catch (error) {
49|         // No row, no file: nothing is left behind.
50|         if (target.exists) target.delete();
51|         throw error;
52|       }
53|     } finally {
54|       saving--;
55|     }
56|   }
57| 
58|   /**
59|    * The rows with their file's uri. Rows whose file is gone are removed, and files without a row are
60|    * deleted, so the list and the folder always match.
61|    */
62|   async function list(): Promise<(Row & { uri: string })[]> {
63|     const folder = dir();
64|     const rows = await options.listRows();
65|     const out: (Row & { uri: string })[] = [];
66|     const known = new Set<string>();
67|     for (const row of rows) {
68|       const file = new File(folder, row.file);
69|       if (!file.exists) {
70|         await options.deleteRow(row.id);
71|         continue;
72|       }
73|       known.add(row.file);
74|       out.push({ ...row, uri: file.uri });
75|     }
76|     if (saving === 0) {
77|       for (const entry of folder.list()) {
78|         if (entry instanceof File && !known.has(entry.name)) entry.delete();
79|       }
80|     }
81|     return out;
82|   }
83| 
84|   async function remove(photo: { id: number; uri: string }): Promise<void> {
85|     await options.deleteRow(photo.id);
86|     const file = new File(photo.uri);
87|     if (file.exists) file.delete();
88|   }
89| 
90|   return { add, list, remove };
91| }
```

### FILE: src/lib/planContent.ts (commit 79b9506b)
```ts
  1| /*
  2|  * A plan Marcos sends to one client from his desktop program (docs/CENTRAL_COACH.md, batch C6): a diet or a routine,
  3|  * written by him. It travels end-to-end encrypted (cf-box-v1) as this JSON; the app and the program both check it
  4|  * with parsePlanContent, so a broken or oversized plan is never shown. Plain text only: nothing is rendered as HTML.
  5|  */
  6| import { parsePdfHeader, type PdfHeader } from './chatPdf';
  7| 
  8| export const PLAN_KINDS = ['diet', 'routine'] as const;
  9| export type PlanKind = (typeof PLAN_KINDS)[number];
 10| 
 11| export type DietItem = { food: string; amount: string };
 12| export type DietMeal = { name: string; items: DietItem[]; note?: string };
 13| /** `exercise`: id in the app's own library (src/lib/ownExercises.ts), when Marcos picked one: «Anotar series» opens it. */
 14| export type RoutineExercise = { name: string; sets: string; reps: string; rest?: string; note?: string; exercise?: string };
 15| export type PlanDay = { label: string; meals?: DietMeal[]; exercises?: RoutineExercise[]; note?: string };
 16| 
 17| /**
 18|  * v:1 — a diet OR a routine (kind). v:2 (phase C, docs/FASE_C_PLAN_PERSONALIZADO.md) — one plan whose days carry
 19|  * meals AND exercises (kind 'full'), with its length in weeks. The app reads both; the program keeps writing v:1 to
 20|  * clients that may still have an older app.
 21|  */
 22| export type PlanContent =
 23|   | { v: 1; kind: PlanKind; title: string; notes?: string; days: PlanDay[] }
 24|   | {
 25|       v: 2;
 26|       kind: 'full';
 27|       title: string;
 28|       notes?: string;
 29|       weeks?: number;
 30|       /**
 31|        * Point 48 (new versions after delivery): which version this is (2, 3…; missing on the plan as first delivered)
 32|        * and Marcos's short note «Qué cambió». Both travel inside the sealed box; an older app ignores them.
 33|        */
 34|       version?: number;
 35|       changes?: string;
 36|       days: PlanDay[];
 37|       pdf?: PlanPdfRef;
 38|     };
 39| 
 40| /**
 41|  * The PDF of a plan (audit point 53): generated by the Central, sealed in parts like the chat's PDFs and fetched by «Mi
 42|  * plan» from /v1/chat/plan-file with this id. The header (size, parts, SHA-256) travels inside the sealed plan, so the
 43|  * phone checks the joined file against what the coach sealed. An older app drops the field.
 44|  */
 45| export type PlanPdfRef = PdfHeader & { id: string };
 46| 
 47| const PDF_ID = /^[A-Za-z0-9_-]{16,64}$/;
 48| 
 49| /** The plan's PDF reference, or undefined when missing or not valid (a broken reference never hides the plan itself). */
 50| export function parsePlanPdfRef(raw: unknown): PlanPdfRef | undefined {
 51|   if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
 52|   const id = (raw as Record<string, unknown>).id;
 53|   if (typeof id !== 'string' || !PDF_ID.test(id)) return undefined;
 54|   try {
 55|     return { id, ...parsePdfHeader(raw) };
 56|   } catch {
 57|     return undefined;
 58|   }
 59| }
 60| 
 61| export const PLAN_LIMITS = { title: 80, text: 120, note: 1000, notes: 3000, changes: 500, days: 31, meals: 8, items: 20, exercises: 20, versions: 30 } as const;
 62| 
 63| const fail = (why: string): never => {
 64|   throw new Error(`bad_plan:${why}`);
 65| };
 66| 
 67| function str(v: unknown, max: number, field: string, optional = false): string | undefined {
 68|   if (v === undefined || v === null || v === '') {
 69|     if (optional) return undefined;
 70|     fail(field);
 71|   }
 72|   if (typeof v !== 'string') return fail(field);
 73|   const s = v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
 74|   if (s === '') return optional ? undefined : fail(field);
 75|   if ([...s].length > max) fail(field);
 76|   return s;
 77| }
 78| 
 79| function list(v: unknown, max: number, field: string): unknown[] {
 80|   if (!Array.isArray(v) || v.length > max) fail(field);
 81|   return v as unknown[];
 82| }
 83| 
 84| const rec = (v: unknown, field: string): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : fail(field));
 85| 
 86| const EXERCISE_ID = /^[a-z0-9][a-z0-9_-]{1,59}$/;
 87| 
 88| function parseMeals(v: unknown, i: number): DietMeal[] {
 89|   return list(v, PLAN_LIMITS.meals, `day${i}.meals`).map((m, j) => {
 90|     const meal = rec(m, `meal${j}`);
 91|     const note = str(meal.note, PLAN_LIMITS.note, `meal${j}.note`, true);
 92|     return {
 93|       name: str(meal.name, PLAN_LIMITS.text, `meal${j}.name`)!,
 94|       items: list(meal.items, PLAN_LIMITS.items, `meal${j}.items`).map((it, k) => {
 95|         const item = rec(it, `item${k}`);
 96|         return { food: str(item.food, PLAN_LIMITS.text, `item${k}.food`)!, amount: str(item.amount, PLAN_LIMITS.text, `item${k}.amount`, true) ?? '' };
 97|       }),
 98|       ...(note ? { note } : {}),
 99|     };
100|   });
101| }
102| 
103| function parseExercises(v: unknown, i: number, withIds: boolean): RoutineExercise[] {
104|   return list(v, PLAN_LIMITS.exercises, `day${i}.exercises`).map((e, j) => {
105|     const ex = rec(e, `exercise${j}`);
106|     const rest = str(ex.rest, PLAN_LIMITS.text, `exercise${j}.rest`, true);
107|     const exNote = str(ex.note, PLAN_LIMITS.note, `exercise${j}.note`, true);
108|     let id: string | undefined;
109|     if (withIds && ex.exercise !== undefined) {
110|       if (typeof ex.exercise !== 'string' || !EXERCISE_ID.test(ex.exercise)) fail(`exercise${j}.id`);
111|       id = ex.exercise as string;
112|     }
113|     return {
114|       name: str(ex.name, PLAN_LIMITS.text, `exercise${j}.name`)!,
115|       sets: str(ex.sets, 20, `exercise${j}.sets`)!,
116|       reps: str(ex.reps, 40, `exercise${j}.reps`)!,
117|       ...(rest ? { rest } : {}),
118|       ...(exNote ? { note: exNote } : {}),
119|       ...(id ? { exercise: id } : {}),
120|     };
121|   });
122| }
123| 
124| /** The plan, cleaned and within limits, or an error saying which part is wrong. */
125| export function parsePlanContent(raw: unknown): PlanContent {
126|   const p = rec(raw, 'plan');
127|   if (p.v !== 1 && p.v !== 2) fail('version');
128|   const v2 = p.v === 2;
129|   const kind = p.kind;
130|   if (v2 ? kind !== 'full' : kind !== 'diet' && kind !== 'routine') return fail('kind');
131|   const days = list(p.days, PLAN_LIMITS.days, 'days').map((d, i): PlanDay => {
132|     const day = rec(d, `day${i}`);
133|     const label = str(day.label, PLAN_LIMITS.text, `day${i}.label`)!;
134|     const note = str(day.note, PLAN_LIMITS.note, `day${i}.note`, true);
135|     if (!v2) {
136|       return kind === 'diet' ? { label, meals: parseMeals(day.meals, i), ...(note ? { note } : {}) } : { label, exercises: parseExercises(day.exercises, i, false), ...(note ? { note } : {}) };
137|     }
138|     // v:2: meals, exercises or both; a day with neither (and no note) says nothing.
139|     const meals = day.meals === undefined ? [] : parseMeals(day.meals, i);
140|     const exercises = day.exercises === undefined ? [] : parseExercises(day.exercises, i, true);
141|     if (!meals.length && !exercises.length && !note) fail(`day${i}.empty`);
142|     return { label, ...(meals.length ? { meals } : {}), ...(exercises.length ? { exercises } : {}), ...(note ? { note } : {}) };
143|   });
144|   if (days.length === 0) fail('days');
145|   const notes = str(p.notes, PLAN_LIMITS.notes, 'notes', true);
146|   const title = str(p.title, PLAN_LIMITS.title, 'title')!;
147|   if (v2) {
148|     let weeks: number | undefined;
149|     if (p.weeks !== undefined) {
150|       if (!Number.isInteger(p.weeks) || (p.weeks as number) < 1 || (p.weeks as number) > 16) fail('weeks');
151|       weeks = p.weeks as number;
152|     }
153|     let version: number | undefined;
154|     if (p.version !== undefined) {
155|       if (!Number.isInteger(p.version) || (p.version as number) < 1 || (p.version as number) > PLAN_LIMITS.versions) fail('planVersion');
156|       version = p.version as number;
157|     }
158|     const changes = str(p.changes, PLAN_LIMITS.changes, 'changes', true);
159|     const pdf = parsePlanPdfRef(p.pdf);
160|     return { v: 2, kind: 'full', title, ...(notes ? { notes } : {}), ...(weeks ? { weeks } : {}), ...(version ? { version } : {}), ...(changes ? { changes } : {}), days, ...(pdf ? { pdf } : {}) };
161|   }
162|   return { v: 1, kind: kind as PlanKind, title, ...(notes ? { notes } : {}), days };
163| }
164| 
165| /**
166|  * The simple text Marcos writes in his program, one line per food: «Mangú — 1 taza» (or «Mangú: 1 taza», or just
167|  * «Mangú»). Empty lines are skipped.
168|  */
169| export function parseFoodLines(text: string): DietItem[] {
170|   return text
171|     .split(/\r?\n/)
172|     .map((l) => l.trim())
173|     .filter(Boolean)
174|     .map((l) => {
175|       const m = /^(.*?)\s*(?:—|–|-|:)\s+(.+)$/.exec(l);
176|       return m ? { food: m[1]!.trim(), amount: m[2]!.trim() } : { food: l, amount: '' };
177|     });
178| }
179| 
180| /** One exercise per line: «Sentadilla 4x12 descanso 60 s» → name, sets, reps and rest. */
181| export function parseExerciseLine(line: string): RoutineExercise | null {
182|   const l = line.trim();
183|   if (!l) return null;
184|   const m = /^(.*?)\s+(\d{1,2})\s*[x×]\s*([\w\-–/ ]+?)(?:\s+(?:descanso|rest)\s+(.+))?$/i.exec(l);
185|   if (!m) return { name: l, sets: '-', reps: '-' };
186|   return { name: m[1]!.trim(), sets: m[2]!, reps: m[3]!.trim(), ...(m[4] ? { rest: m[4].trim() } : {}) };
187| }
```

### FILE: src/lib/planDelivery.ts (commit f4f3a815)
```ts
  1| import { deliveryDeadline } from './refunds';
  2| 
  3| /*
  4|  * When a personalized plan is due (owner, 7 December 2026): within 2 business days (Monday to Friday) of the
  5|  * health form, in Dominican time. The working-day count is refunds.ts `deliveryDeadline` (one number for the
  6|  * promise, the «late» refund and the Central's countdown); this file only anchors it to the moment the server
  7|  * received the form (`plan_intakes.created_at`, which a corrected form does not move), to the 18:00 cut-off (a form
  8|  * received on a weekday at 18:00 or later counts from the next day: owner, 7 Dec 2026; on the weekend Monday is day 1: DM-06) and to the end of the coach's working day. Holidays DO count as working days (owner's decision, 7 Dec 2026): a weekday holiday is not
  9|  * skipped, so the 2 days run through it (pinned in planDelivery.test.ts). Pure: used by the phone and by the Central (coach-app).
 10|  */
 11| 
 12| /** The Dominican Republic is UTC−4 all year (no daylight saving time). */
 13| export const DR_OFFSET_MS = -4 * 3600 * 1000;
 14| 
 15| /**
 16|  * Coach hours (owner, 7 December 2026): Monday to Friday 9:00–18:00 and Saturday 9:00–12:00, Dominican time;
 17|  * Sunday off. Plan delivery still counts working days Monday to Friday only.
 18|  */
 19| export const COACH_HOURS = { firstDay: 1, lastDay: 5, open: 9, close: 18, saturday: { open: 9, close: 12 } } as const;
 20| 
 21| const HOUR_MS = 3600 * 1000;
 22| 
 23| /** The Dominican calendar day (YYYY-MM-DD) of a moment, wherever the device is. */
 24| export function drDateKey(ms: number): string {
 25|   return new Date(ms + DR_OFFSET_MS).toISOString().slice(0, 10);
 26| }
 27| 
 28| /** Forms received at or after this hour (18:00 Dominican time) count from the next day (owner, 7 Dec 2026). */
 29| export const FORM_CUTOFF_HOUR = COACH_HOURS.close;
 30| 
 31| /**
 32|  * The Dominican day a form counts from: the day it arrived, or the next calendar day when it arrived at 18:00 or later
 33|  * on a weekday (Monday 18:30 counts from Tuesday). «El lunes es el día 1» (owner, DM-06 option A, 8 Dec 2026): a form
 34|  * that arrives on Friday at 18:00 or later, or at any time on Saturday or Sunday, has Monday as its first working day,
 35|  * so it is due Tuesday; the cut-off never rolls a weekend day forward (Sunday 18:01 stays Sunday, not Monday).
 36|  * Holidays still count as days.
 37|  */
 38| export function formCountingDay(intakeAt: number): string {
 39|   const dr = new Date(intakeAt + DR_OFFSET_MS);
 40|   const day = dr.toISOString().slice(0, 10);
 41|   const weekday = dr.getUTCDay();
 42|   if (dr.getUTCHours() < FORM_CUTOFF_HOUR || weekday === 0 || weekday === 6) return day;
 43|   return new Date(Date.parse(`${day}T00:00:00Z`) + 24 * HOUR_MS).toISOString().slice(0, 10);
 44| }
 45| 
 46| /** The last day to deliver a plan whose form the server received at `intakeAt` (ms). */
 47| export function planDeliveryDate(intakeAt: number): string {
 48|   return deliveryDeadline(formCountingDay(intakeAt));
 49| }
 50| 
 51| /** The moment that day's working hours close (18:00 Dominican time). */
 52| export function planDeliveryDeadlineMs(intakeAt: number): number {
 53|   return Date.parse(`${planDeliveryDate(intakeAt)}T00:00:00Z`) + COACH_HOURS.close * HOUR_MS - DR_OFFSET_MS;
 54| }
 55| 
 56| export type DeliveryLevel = 'ok' | 'soon' | 'late';
 57| 
 58| /**
 59|  * For the Central's list: the deadline, the whole hours left (negative once late) and a level: «late» past the
 60|  * deadline, «soon» with 24 hours or less left, «ok» otherwise.
 61|  */
 62| export function deliveryCountdown(intakeAt: number, now: number): { date: string; deadlineMs: number; hoursLeft: number; level: DeliveryLevel } {
 63|   const deadlineMs = planDeliveryDeadlineMs(intakeAt);
 64|   const left = deadlineMs - now;
 65|   const hoursLeft = left >= 0 ? Math.floor(left / HOUR_MS) : -Math.ceil(-left / HOUR_MS);
 66|   const level: DeliveryLevel = left < 0 ? 'late' : left <= 24 * HOUR_MS ? 'soon' : 'ok';
 67|   return { date: planDeliveryDate(intakeAt), deadlineMs, hoursLeft, level };
 68| }
 69| 
 70| /** Whether the coach is in working hours at `now` (Dominican time): the chat says when an answer can be expected. */
 71| export function withinCoachHours(now: number): boolean {
 72|   const dr = new Date(now + DR_OFFSET_MS);
 73|   const day = dr.getUTCDay();
 74|   const hour = dr.getUTCHours();
 75|   if (day === 6) return hour >= COACH_HOURS.saturday.open && hour < COACH_HOURS.saturday.close;
 76|   return day >= COACH_HOURS.firstDay && day <= COACH_HOURS.lastDay && hour >= COACH_HOURS.open && hour < COACH_HOURS.close;
 77| }
 78| 
 79| /** The next time the coach's hours open, outside them: the moment (ms), its Dominican weekday (0 = Sunday) and whether it is today. */
 80| export type CoachOpening = { at: number; drDay: number; today: boolean };
 81| 
 82| /**
 83|  * When the coach's hours open next after `now` (decision of 8 Dec 2026, L2-06), or null within hours. Counted in
 84|  * Dominican time whatever the device's time zone: Friday 18:00 opens again on Saturday at 9:00, Saturday 12:00 and Sunday
 85|  * on Monday at 9:00, a weekday before 9:00 the same day. It says when the coach is back, never when an answer arrives.
 86|  */
 87| export function nextCoachOpening(now: number): CoachOpening | null {
 88|   if (withinCoachHours(now)) return null;
 89|   const todayStart = Date.parse(`${drDateKey(now)}T00:00:00Z`);
 90|   for (let i = 0; i < 8; i++) {
 91|     const dayStart = todayStart + i * 24 * HOUR_MS;
 92|     const drDay = new Date(dayStart).getUTCDay();
 93|     const open = drDay === 6 ? COACH_HOURS.saturday.open : drDay >= COACH_HOURS.firstDay && drDay <= COACH_HOURS.lastDay ? COACH_HOURS.open : null;
 94|     if (open === null) continue;
 95|     const at = dayStart + open * HOUR_MS - DR_OFFSET_MS;
 96|     if (at > now) return { at, drDay, today: i === 0 };
 97|   }
 98|   return null;
 99| }
100| 
101| /** kv key of the date a plan arrives at the latest (set when the form is sent), shown in Coach while it is prepared. */
102| export function planDueKey(serviceId: string): string {
103|   return `planDueBy:${serviceId}`;
104| }
```

### FILE: src/lib/planPdf.ts (commit 79b9506b)
```ts
  1| /*
  2|  * The PDF of a personalized plan (audit point 53): the HTML the Central prints to an A4 PDF (Electron
  3|  * webContents.printToPDF, coach-app/src/main.ts) when it delivers a plan. Pure and dependency-free, so it is tested
  4|  * here (src/lib/__tests__/planPdf.test.ts) and bundled into the Central as is. Every text that comes from the plan is
  5|  * escaped: the page is static HTML with no script (the window that prints it also runs without JavaScript).
  6|  *
  7|  * Content rules (docs/AUDITORIA-PLANES.md): the coaches are «coaches de fitness y de transformación», never doctors or
  8|  * dietitians; nothing is promised or «guaranteed»; no health claims. The texts of the page are in the client's
  9|  * language (es/en); the plan itself is printed as the coach wrote it.
 10|  */
 11| import { COACHES, teamNames, type CoachId } from './coaches';
 12| import { cleanPdfName } from './chatPdf';
 13| import type { PlanContent, PlanDay } from './planContent';
 14| 
 15| export type PlanPdfLocale = 'es' | 'en';
 16| 
 17| /** Brand colors of the app's light theme (src/theme/index.ts) and its two typefaces (assets/fonts). */
 18| export const PLAN_PDF_BRAND = {
 19|   green: '#183E33',
 20|   terracotta: '#B74426',
 21|   paper: '#F7F5F1',
 22|   sand: '#EFEAE3',
 23|   line: '#DED6C9',
 24|   muted: '#4F5F57',
 25|   serif: 'DM Serif Display',
 26|   sans: 'IBM Plex Sans',
 27| } as const;
 28| 
 29| const TEXTS = {
 30|   es: {
 31|     lang: 'es',
 32|     kicker: 'Plan personalizado',
 33|     weeks: (n: number) => (n === 1 ? '1 semana' : `${n} semanas`),
 34|     coach: (name: string) => `Tu coach: ${name}`,
 35|     client: (name: string) => `Para: ${name}`,
 36|     version: (date: string) => `Versión del ${date}`,
 37|     notes: 'Notas de tu coach',
 38|     meals: 'Alimentación',
 39|     routine: 'Rutina',
 40|     exercise: 'Ejercicio',
 41|     sets: 'Series',
 42|     reps: 'Repeticiones',
 43|     rest: 'Descanso',
 44|     dayNote: 'Nota',
 45|     role: 'Coaches de fitness y de transformación',
 46|     disclaimer:
 47|       'Marcos Feliz y Génesis Vargas son coaches de fitness y de transformación, no médicos ni nutricionistas. Este plan no sustituye la atención de un profesional de la salud: si tienes una condición médica, estás embarazada o tomas medicamentos, consulta a tu médico antes de empezar y ante cualquier molestia.',
 48|     months: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
 49|     fileStem: 'Plan Come Feliz',
 50|   },
 51|   en: {
 52|     lang: 'en',
 53|     kicker: 'Personalized plan',
 54|     weeks: (n: number) => (n === 1 ? '1 week' : `${n} weeks`),
 55|     coach: (name: string) => `Your coach: ${name}`,
 56|     client: (name: string) => `For: ${name}`,
 57|     version: (date: string) => `Version of ${date}`,
 58|     notes: 'Notes from your coach',
 59|     meals: 'Meals',
 60|     routine: 'Workout',
 61|     exercise: 'Exercise',
 62|     sets: 'Sets',
 63|     reps: 'Reps',
 64|     rest: 'Rest',
 65|     dayNote: 'Note',
 66|     role: 'Fitness and transformation coaches',
 67|     disclaimer:
 68|       'Marcos Feliz and Génesis Vargas are fitness and transformation coaches, not doctors or dietitians. This plan does not replace care from a health professional: if you have a medical condition, are pregnant or take medication, talk to your doctor before you start and if anything feels wrong.',
 69|     months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
 70|     fileStem: 'Come Feliz plan',
 71|   },
 72| } as const;
 73| 
 74| /** The footer of every page, as the owner asked for it (Spanish) and its English version. */
 75| export function planPdfFooterText(locale: PlanPdfLocale): string {
 76|   return `${teamNames(locale)} · ${TEXTS[locale].role}`;
 77| }
 78| 
 79| /** Text as HTML: the five characters that could open markup or an attribute are escaped. */
 80| export function escapeHtml(s: string): string {
 81|   return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
 82| }
 83| 
 84| /** «7 de diciembre de 2026» / «December 7, 2026» from YYYY-MM-DD (no Intl: the same on every PC). */
 85| export function planPdfDate(dateKey: string, locale: PlanPdfLocale): string {
 86|   const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
 87|   if (!m) return dateKey;
 88|   const month = TEXTS[locale].months[Number(m[2]) - 1];
 89|   if (!month) return dateKey;
 90|   const day = Number(m[3]);
 91|   return locale === 'en' ? `${month} ${day}, ${m[1]}` : `${day} de ${month} de ${m[1]}`;
 92| }
 93| 
 94| /** The file name the client downloads: «Plan Come Feliz - <title>.pdf» (safe characters, at most 80). */
 95| export function planPdfName(plan: Pick<PlanContent, 'title'>, locale: PlanPdfLocale): string {
 96|   // A slash in the title is a separator, not a folder: cleanPdfName would keep only what follows it.
 97|   return cleanPdfName(`${TEXTS[locale].fileStem} - ${plan.title.replace(/[\\/]/g, ' ')}`);
 98| }
 99| 
100| /**
101|  * The id of a plan's PDF on the server, fixed per plan (a retried delivery replaces the same file): «planpdf_<service>»
102|  * for the plan of a purchase (svcplan_<service>), so it stays within the 16–64 characters of an id.
103|  */
104| export function planPdfId(planId: string): string {
105|   const id = `planpdf_${planId.replace(/^svcplan_/, '')}`;
106|   if (!/^[A-Za-z0-9_-]{16,64}$/.test(id)) throw new Error('bad_plan_id');
107|   return id;
108| }
109| 
110| export type PlanPdfInput = {
111|   plan: PlanContent;
112|   locale: PlanPdfLocale;
113|   /** Who attends this plan (audit point 65). */
114|   coach: CoachId;
115|   /** The day this version is delivered, YYYY-MM-DD. */
116|   versionDate: string;
117|   /** The name the coach saved for the client in the Central, if any. */
118|   clientName?: string | null;
119|   /** The brand typefaces and logo, base64 (TTF, PNG). Without them the page falls back to system fonts and no logo. */
120|   assets?: { serif?: string; sans?: string; logo?: string };
121| };
122| 
123| const B64 = /^[A-Za-z0-9+/]+={0,2}$/;
124| const b64 = (v: string | undefined) => (v && B64.test(v) ? v : null);
125| 
126| function fontFaces(assets: PlanPdfInput['assets']): string {
127|   const out: string[] = [];
128|   const serif = b64(assets?.serif);
129|   const sans = b64(assets?.sans);
130|   if (serif) out.push(`@font-face{font-family:'${PLAN_PDF_BRAND.serif}';src:url(data:font/ttf;base64,${serif}) format('truetype');font-weight:400;}`);
131|   if (sans) out.push(`@font-face{font-family:'${PLAN_PDF_BRAND.sans}';src:url(data:font/ttf;base64,${sans}) format('truetype');font-weight:100 700;}`);
132|   return out.join('\n');
133| }
134| 
135| function css(assets: PlanPdfInput['assets']): string {
136|   const b = PLAN_PDF_BRAND;
137|   return `${fontFaces(assets)}
138| @page{size:A4;margin:16mm 15mm 18mm 15mm;}
139| *{box-sizing:border-box;}
140| html,body{margin:0;padding:0;}
141| body{font-family:'${b.sans}','Segoe UI',Arial,sans-serif;font-size:10.5pt;line-height:1.45;color:${b.green};-webkit-print-color-adjust:exact;print-color-adjust:exact;}
142| h1,h2,.brand{font-family:'${b.serif}',Georgia,'Times New Roman',serif;font-weight:400;margin:0;}
143| .top{display:flex;align-items:center;gap:10px;border-bottom:3px solid ${b.terracotta};padding-bottom:8px;margin-bottom:14px;}
144| .top img{width:34px;height:34px;border-radius:8px;}
145| .brand{font-size:17pt;color:${b.green};}
146| .kicker{margin-left:auto;font-size:8.5pt;letter-spacing:.12em;text-transform:uppercase;color:${b.terracotta};font-weight:700;}
147| h1{font-size:24pt;line-height:1.15;margin-bottom:6px;}
148| .meta{color:${b.muted};font-size:9.5pt;margin:0 0 14px;}
149| .meta span+span::before{content:' · ';}
150| .notes{background:${b.sand};border-left:4px solid ${b.green};border-radius:6px;padding:10px 12px;margin-bottom:16px;white-space:pre-wrap;}
151| .label{font-size:8.5pt;letter-spacing:.1em;text-transform:uppercase;font-weight:700;color:${b.terracotta};margin:0 0 4px;}
152| .day{border:1px solid ${b.line};border-radius:8px;padding:10px 12px 8px;margin-bottom:12px;break-inside:avoid-page;page-break-inside:avoid;}
153| .day h2{font-size:15pt;margin-bottom:6px;}
154| .meal{margin:0 0 8px;break-inside:avoid;page-break-inside:avoid;}
155| .meal strong{display:block;}
156| ul{margin:2px 0 0;padding-left:16px;}
157| li{margin:1px 0;}
158| .amount{color:${b.muted};}
159| .small{color:${b.muted};font-size:9pt;white-space:pre-wrap;}
160| table{width:100%;border-collapse:collapse;margin:2px 0 6px;font-size:9.8pt;}
161| th{text-align:left;font-weight:700;color:${b.muted};border-bottom:1px solid ${b.line};padding:3px 4px;}
162| td{border-bottom:1px solid ${b.line};padding:3px 4px;vertical-align:top;}
163| tr{break-inside:avoid;page-break-inside:avoid;}
164| .disclaimer{margin-top:16px;padding-top:8px;border-top:1px solid ${b.line};color:${b.muted};font-size:8.5pt;break-inside:avoid;}`;
165| }
166| 
167| function dayHtml(d: PlanDay, t: (typeof TEXTS)[PlanPdfLocale]): string {
168|   const parts: string[] = [`<h2>${escapeHtml(d.label)}</h2>`];
169|   if (d.meals?.length) {
170|     parts.push(`<p class="label">${t.meals}</p>`);
171|     for (const m of d.meals) {
172|       const items = m.items.map((it) => `<li>${escapeHtml(it.food)}${it.amount ? ` <span class="amount">— ${escapeHtml(it.amount)}</span>` : ''}</li>`).join('');
173|       parts.push(`<div class="meal"><strong>${escapeHtml(m.name)}</strong>${items ? `<ul>${items}</ul>` : ''}${m.note ? `<div class="small">${escapeHtml(m.note)}</div>` : ''}</div>`);
174|     }
175|   }
176|   if (d.exercises?.length) {
177|     parts.push(`<p class="label">${t.routine}</p>`);
178|     const rows = d.exercises
179|       .map((e) => {
180|         const note = e.note ? `<div class="small">${escapeHtml(e.note)}</div>` : '';
181|         const sets = e.sets === '-' ? '' : escapeHtml(e.sets);
182|         const reps = e.reps === '-' ? '' : escapeHtml(e.reps);
183|         return `<tr><td>${escapeHtml(e.name)}${note}</td><td>${sets}</td><td>${reps}</td><td>${e.rest ? escapeHtml(e.rest) : ''}</td></tr>`;
184|       })
185|       .join('');
186|     parts.push(`<table><thead><tr><th>${t.exercise}</th><th>${t.sets}</th><th>${t.reps}</th><th>${t.rest}</th></tr></thead><tbody>${rows}</tbody></table>`);
187|   }
188|   if (d.note) parts.push(`<div class="small"><strong>${t.dayNote}:</strong> ${escapeHtml(d.note)}</div>`);
189|   return `<section class="day">${parts.join('')}</section>`;
190| }
191| 
192| /** The whole page: brand header, title and data line, the coach's notes, every day, and the coach-role notice. */
193| export function planPdfHtml(input: PlanPdfInput): string {
194|   const t = TEXTS[input.locale];
195|   const { plan } = input;
196|   const weeks = plan.v === 2 && plan.weeks ? plan.weeks : null;
197|   const meta = [
198|     weeks ? t.weeks(weeks) : null,
199|     t.coach(COACHES[input.coach].name),
200|     input.clientName?.trim() ? t.client(input.clientName.trim()) : null,
201|     t.version(planPdfDate(input.versionDate, input.locale)),
202|   ].filter((x): x is string => x !== null);
203|   const logo = b64(input.assets?.logo);
204|   return `<!doctype html>
205| <html lang="${t.lang}">
206| <head>
207| <meta charset="utf-8">
208| <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; font-src data:; img-src data:">
209| <title>${escapeHtml(plan.title)}</title>
210| <style>${css(input.assets)}</style>
211| </head>
212| <body>
213| <header class="top">${logo ? `<img src="data:image/png;base64,${logo}" alt="">` : ''}<span class="brand">Come Feliz</span><span class="kicker">${t.kicker}</span></header>
214| <h1>${escapeHtml(plan.title)}</h1>
215| <p class="meta">${meta.map((m) => `<span>${escapeHtml(m)}</span>`).join('')}</p>
216| ${plan.notes ? `<p class="label">${t.notes}</p><div class="notes">${escapeHtml(plan.notes)}</div>` : ''}
217| ${plan.days.map((d) => dayHtml(d, t)).join('\n')}
218| <p class="disclaimer">${escapeHtml(t.disclaimer)}</p>
219| </body>
220| </html>`;
221| }
222| 
223| /**
224|  * The footer Chromium prints on every page (printToPDF footerTemplate): the coaches and their role, and the page
225|  * number. Chromium gives the template no styles of its own, so the font size is set here.
226|  */
227| export function planPdfFooterHtml(locale: PlanPdfLocale): string {
228|   const b = PLAN_PDF_BRAND;
229|   return `<div style="width:100%;margin:0 15mm;font-family:'${b.sans}',Arial,sans-serif;font-size:7.5pt;color:${b.muted};display:flex;justify-content:space-between;"><span>${escapeHtml(planPdfFooterText(locale))}</span><span><span class="pageNumber"></span>/<span class="totalPages"></span></span></div>`;
230| }
```

### FILE: src/lib/planPolicy.ts (commit 08d9ead4)
```ts
 1| /*
 2|  * Plan rules the owner decided that the app, the server and the Central share (one number each, no copies).
 3|  * Pure: no React Native imports, so the Worker (server/) and the Central (coach-app/) can import it.
 4|  */
 5| 
 6| /**
 7|  * Days a finished plan keeps the chat open for writing (owner, DM-02, 8 Dec 2026: «7 días»). The server's chat gate
 8|  * (server/src/lib/chat.ts) and the plan PDF's retention after the plan's last day (server/src/lib/usage.ts) use it, and
 9|  * the app's «Plan terminado» text and the privacy policy say it.
10|  */
11| export const CHAT_GRACE_DAYS = 7;
12| 
13| /**
14|  * The health form has no time limit (owner, DM-03, 8 Dec 2026: «sin límite»): it stays until «Borrar mis datos del plan»
15|  * or the account is deleted. But a new plan or renewal whose last form is older than this many calendar months asks for
16|  * a new form instead of reusing it («solicita rellenarlo después de 6 meses»), and the 2-business-day countdown starts
17|  * when the new form arrives.
18|  */
19| export const INTAKE_REFRESH_MONTHS = 6;
20| 
21| /**
22|  * Whether a form last sent at `formAt` (ms) is older than INTAKE_REFRESH_MONTHS calendar months at `at` (ms), counted in
23|  * UTC calendar months (a month without that day ends on its last day: 31 August + 6 months is 28/29 February). Exactly 6
24|  * months is not older; one millisecond more is.
25|  */
26| export function intakeTooOld(formAt: number, at: number, months: number = INTAKE_REFRESH_MONTHS): boolean {
27|   const d = new Date(formAt);
28|   const y = d.getUTCFullYear();
29|   const m = d.getUTCMonth() + months;
30|   const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
31|   const limit = Date.UTC(y, m, Math.min(d.getUTCDate(), lastDay), d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds(), d.getUTCMilliseconds());
32|   return at > limit;
33| }
```

### FILE: src/lib/planPush.ts (commit 60ef4721)
```ts
 1| import type { TFunction } from 'i18next';
 2| import { Alert } from 'react-native';
 3| 
 4| import { BRAND } from '../config';
 5| import { kvGet, kvSet } from '../db/repo';
 6| import { registerChatPush, type ChatPushResult } from './chatPush';
 7| import type { Locale } from './types';
 8| 
 9| /*
10|  * «Tu plan está listo» has to reach the person (audit point 57). Until now the phone registered its push token only
11|  * when the person turned on the chat switch (off by default), so the server's «plan» notice usually went nowhere.
12|  * Right after a successful purchase of a plan and right after sending the health form, the phone asks for permission
13|  * (the screen explains why) and registers the same token the chat switch uses. On success the chat switch is saved
14|  * as on too: the token and the switch must agree, or turning off the coach messages would remove the token
15|  * (pushPrefs.ts). A «no» changes nothing and is never asked again here: the person can still turn it on in the chat.
16|  */
17| 
18| export type PlanPushResult = ChatPushResult | 'already' | 'declined';
19| 
20| export type PlanPushDeps = {
21|   register: (locale: Locale) => Promise<ChatPushResult>;
22|   isOn: () => Promise<boolean>;
23|   markOn: () => Promise<void>;
24| };
25| 
26| const defaults: PlanPushDeps = {
27|   register: registerChatPush,
28|   isOn: async () => (await kvGet<unknown>('chatPush')) === true,
29|   markOn: () => kvSet('chatPush', true),
30| };
31| 
32| /** Asks for notifications for the plan's notices. Never throws: a failure only means no notice. */
33| export async function askPlanPush(locale: Locale, deps: PlanPushDeps = defaults): Promise<PlanPushResult> {
34|   try {
35|     if (await deps.isOn()) return 'already';
36|     const result = await deps.register(locale);
37|     if (result === 'on') await deps.markOn();
38|     return result;
39|   } catch {
40|     return 'failed';
41|   }
42| }
43| 
44| export type PlanPushTexts = { title: string; text: string; yes: string; no: string };
45| 
46| export const planPushTexts = (t: TFunction): PlanPushTexts => ({
47|   title: t('planPush.title'),
48|   text: t('planPush.text', { coach: BRAND.coachName }),
49|   yes: t('planPush.yes'),
50|   no: t('planPush.no'),
51| });
52| 
53| /** The explanation before the system's question: resolves true for «Activar avisos». */
54| export function confirmWithAlert(texts: PlanPushTexts): Promise<boolean> {
55|   return new Promise((resolve) => {
56|     Alert.alert(texts.title, texts.text, [
57|       { text: texts.no, style: 'cancel', onPress: () => resolve(false) },
58|       { text: texts.yes, onPress: () => resolve(true) },
59|     ], { cancelable: true, onDismiss: () => resolve(false) });
60|   });
61| }
62| 
63| /**
64|  * After paying for a plan or sending its form: says why (the notice «tu plan está listo», without content) and, on
65|  * «yes», asks the system. Nothing is asked when the notices are already on. Never throws.
66|  */
67| export async function offerPlanPush(
68|   texts: PlanPushTexts,
69|   locale: Locale,
70|   deps: PlanPushDeps & { confirm: (texts: PlanPushTexts) => Promise<boolean> } = { ...defaults, confirm: confirmWithAlert },
71| ): Promise<PlanPushResult> {
72|   try {
73|     if (await deps.isOn()) return 'already';
74|     if (!(await deps.confirm(texts))) return 'declined';
75|   } catch {
76|     return 'failed';
77|   }
78|   return askPlanPush(locale, deps);
79| }
```

