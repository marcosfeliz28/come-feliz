# Come Feliz — paquete 07-chat-cifrado-y-notificaciones: Chat cifrado y notificaciones

Candidato: `wt/cand18` (65185ba7). Parte 1 de 1 de esta área.
Formato: cada archivo va tras `### FILE: <ruta> (commit <sha del último cambio>)` y lleva numeración `  N| código`. Cita siempre `archivo:línea`. Si algo no está aquí, di «no está en el paquete».

Archivos de este paquete:
- src/app/(tabs)/coach.tsx
- src/app/chat.tsx
- src/app/coach-send.tsx
- src/app/reminders.tsx
- src/components/CheckInReminderCard.tsx
- src/components/CoachCard.tsx
- src/components/chatUnavailable.tsx
- src/components/chatView.tsx
- src/components/coachEditorial.tsx
- src/components/coachServicesEditorial.tsx
- src/data/coachTips.ts
- src/lib/chatAudio.ts
- src/lib/chatAudioSweep.ts
- src/lib/chatClient.ts
- src/lib/chatDeps.ts
- src/lib/chatFiles.ts
- src/lib/chatKeys.ts
- src/lib/chatPayload.ts
- src/lib/chatPdf.ts
- src/lib/chatPush.ts
- src/lib/chatTextOutbox.ts
- src/lib/checkinReminder.ts
- src/lib/checkinReminderSlot.ts
- src/lib/checkinReminderSource.ts
- src/lib/coachKeyPin.ts
- src/lib/coachLayout.ts
- src/lib/coachMessages.ts
- src/lib/coachRoutes.ts
- src/lib/coachTips.ts
- src/lib/coaches.ts
- src/lib/notifications.ts
- src/lib/pushPrefs.ts
- src/lib/reminderPlan.ts

---

### FILE: src/app/(tabs)/coach.tsx (commit 34634755)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { router, useFocusEffect, type Href } from 'expo-router';
  3| import { useCallback, useEffect, useRef, useState } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { Pressable, useWindowDimensions, View, type ImageSourcePropType } from 'react-native';
  6| import { Text } from '../../components/typography';
  7| 
  8| import { HIGGSFIELD_ICONS, HIGGSFIELD_OBJECTS, TANDA3_OBJECTS } from '../../components/approvedObjects';
  9| import { PAQUETE_OBJECTS } from '../../components/paqueteUnico';
 10| import { CoachHero, CoachIdentity, CoachRows, ServicesButton } from '../../components/coachEditorial';
 11| import { ED, EdScreen, EdSectionTitle } from '../../components/editorial';
 12| import { Avatar, Button, DecorImage, ErrorNote, SectionTitle, StatusPill } from '../../components/ui';
 13| import { applicationId } from 'expo-application';
 14| 
 15| import { BRAND, FEATURES } from '../../config';
 16| import { listBoughtServices, type PlanService } from '../../db/planRepo';
 17| import { kvGet } from '../../db/repo';
 18| import { currentLocale } from '../../i18n';
 19| import { getLinkedAccount } from '../../lib/accountState';
 20| import { cardTextColumn, coachScrollBottomInset, shouldStackCard } from '../../lib/coachLayout';
 21| import { toDateKey } from '../../lib/dates';
 22| import { formatDateLong, formatDateLongInline } from '../../lib/format';
 23| import { loadKeepingData } from '../../lib/loadGuard';
 24| import { messagesRowDestination, plansDestination, servicesDestination } from '../../lib/coachRoutes';
 25| import { PlanProgress, type PlanProgressView } from '../../components/seguimientoEditorial';
 26| import { planDueKey } from '../../lib/planDelivery';
 27| import { planCoachKey, planFormTooOldKey, planRenewalKey } from '../../lib/planSyncRunner';
 28| import { COACHES, maybeCoachId, teamNames, type CoachId } from '../../lib/coaches';
 29| import { productKind } from '../../lib/plans';
 30| import { coachTimeActive } from '../../lib/tiers';
 31| import { useAccess } from '../../store/access';
 32| import { useApp } from '../../store/app';
 33| import { relief } from '../../lib/relief';
 34| import { CONTENT_MAX_WIDTH, font, radius, spacing, useColors, useIsLight } from '../../theme';
 35| 
 36| /**
 37|  * The coach (redesign of 2 October 2026, COA01 and COA02): who the coach is (initials until there
 38|  * is an approved photo), what can be sent and how it's reviewed first, plans and codes. Nothing is
 39|  * sent from here: every message goes through the review screen (src/app/coach-send.tsx).
 40|  */
 41| export default function CoachScreen() {
 42|   const { t } = useTranslation();
 43|   const c = useColors();
 44|   const locale = currentLocale();
 45|   // The retired «Coach» tier is never sold again (L2-16): the old WhatsApp path is decided by the access union, and stays
 46|   // only for whoever already bought that tier (legacyCoachWhatsApp). A plan's follow-up is the app chat, never WhatsApp.
 47|   const access = useAccess();
 48|   const coachUntil = useApp((s) => s.coachUntil);
 49|   const [howOpen, setHowOpen] = useState(false);
 50|   // Measured height of the fixed «Ver servicios» block (grows with large text): the scroll content ends that far plus a gap above it.
 51|   const [servicesHeight, setServicesHeight] = useState<number | null>(null);
 52|   const unlocked = access.legacyCoachWhatsApp;
 53|   const messagesHref = messagesRowDestination(FEATURES);
 54|   const codeActive = !!coachUntil && coachTimeActive(coachUntil);
 55|   const coachFirst = BRAND.coachName.split(' ')[0];
 56|   // The role is in capitals: at narrow widths the avatar goes above the text so no word breaks in the middle («TRANSFORMACI/ÓN»).
 57|   const { width, fontScale } = useWindowDimensions();
 58|   const roleTracking = 1.4;
 59|   const stackCoach = shouldStackCard(
 60|     cardTextColumn(Math.min(width, CONTENT_MAX_WIDTH), ED.margin, spacing.xl, 56 * 2 + spacing.sm, spacing.lg),
 61|     [{ text: t('coach.roleTeam'), size: font.meta, tracking: roleTracking }],
 62|     fontScale,
 63|   );
 64| 
 65|   return (
 66|     <View style={{ flex: 1 }}>
 67|     <EdScreen contentStyle={{ paddingTop: 0, paddingBottom: coachScrollBottomInset(servicesHeight, ED.group) }}>
 68|       <CoachHero title={t('tabs.coach')} subtitle={t('editorial.coachSubtitleLight')} />
 69| 
 70|       {/* Coach is for follow-up; catalog browsing stays in Planes. */}
 71|       <View style={{ paddingHorizontal: ED.margin, gap: ED.gap }}>
 72|         <CoachIdentity />
 73|         <CoachRows
 74|           rows={[
 75|             { icon: 'planes', photo: TANDA3_OBJECTS.inv25.row, title: t('tabs.plans'), text: locale.startsWith('en') ? 'Browse available options in Plans.' : 'Consulta las opciones disponibles en Planes.', onPress: () => router.push(plansDestination(unlocked, FEATURES)) },
 76|             { icon: 'mensajes', photo: HIGGSFIELD_ICONS.mensajes, title: t('editorial.coachMessages'), text: t('coachS2.messagesText'), onPress: messagesHref ? () => router.push(messagesHref) : null },
 77|             // «Enviar chequeo» (approved redesign; QA encargo 32 step 3): only where it can be sent (chat on) or in the
 78|             // internal QA app, so a store build never offers an action that cannot work.
 79|             ...(FEATURES.chat || applicationId === 'com.marcosfeliz.comefeliz.qa'
 80|               ? [{ icon: 'mensajes' as const, photo: HIGGSFIELD_ICONS.resumenEnviar, title: t('checkin.open'), text: t('checkin.rowText', { coach: BRAND.coachName }), onPress: () => router.push({ pathname: '/checkin', params: { from: 'coach' } }) }]
 81|               : []),
 82|           ]}
 83|         />
 84|         <RoleNote />
 85|       </View>
 86| 
 87|       {/* What the app already offered on this screen (who the coach is, plans, what is shared and how), kept below the design. */}
 88|       <View style={{ paddingHorizontal: ED.margin, paddingTop: ED.group - ED.gap, gap: spacing.xl }}>
 89|       <EdSectionTitle>
 90|         {t('editorial.coachMore')}
 91|       </EdSectionTitle>
 92| 
 93|       <View style={{ flexDirection: stackCoach ? 'column' : 'row', alignItems: stackCoach ? 'flex-start' : 'center', gap: spacing.lg, padding: spacing.xl, borderRadius: radius.xl, backgroundColor: c.inverse }}>
 94|         {/* Audit point 65: the two coaches who attend the plans. */}
 95|         <View style={{ flexDirection: 'row', gap: spacing.sm }}>
 96|           <Avatar initials={COACHES.marcos.initials} size={56} onDark />
 97|           <Avatar initials={COACHES.genesis.initials} size={56} onDark />
 98|         </View>
 99|         <View style={stackCoach ? { alignSelf: 'stretch', gap: spacing.xs } : { flex: 1, gap: spacing.xs }}>
100|           <Text style={{ color: c.onInverse, fontSize: font.title, fontWeight: '600' }}>{teamNames(locale)}</Text>
101|           <Text style={{ color: c.onInverseMuted, fontSize: font.meta, fontWeight: '600', letterSpacing: roleTracking, textTransform: 'uppercase' }}>{t('coach.roleTeam')}</Text>
102|           <View style={{ marginTop: spacing.xs, paddingLeft: spacing.md, borderLeftWidth: 2, borderLeftColor: c.onInverseMuted }}>
103|             <Text style={{ color: c.onInverse, fontSize: font.body }}>{t('coach.tagline')}</Text>
104|           </View>
105|         </View>
106|       </View>
107| 
108| 
109|       <PersonalPlans />
110| 
111|       {unlocked && codeActive && <StatusPill tone="sage" icon="checkmark-circle-outline" label={t('coach.codeActive', { date: formatDateLong(toDateKey(new Date(coachUntil!)), locale) })} />}
112| 
113|       <View style={{ gap: spacing.sm }}>
114|         <SoftRow image={HIGGSFIELD_ICONS.resumenEnviar} title={t('coach.reviewTitle')} text={t('coach.reviewText')} href={{ pathname: '/coach-send', params: { kind: 'week' } }} />
115|         <SoftRow image={HIGGSFIELD_ICONS.eligesCompartir} title={t('coach.chooseTitle')} text={t('coach.chooseText')} href={{ pathname: '/coach-send', params: { kind: 'today' } }} />
116|         {/* A discreet way into Suplementos (audit point 43): food first, the catalog only informs. */}
117|         <SoftRow image={HIGGSFIELD_OBJECTS.supplements} title={t('supplements.title')} text={t('supplements.coachRowText')} href="/supplements" />
118|       </View>
119| 
120|       {FEATURES.chat && <Button title={t('chat.title', { coach: BRAND.coachName })} icon="chatbubbles-outline" onPress={() => router.push('/chat')} />}
121|       {FEATURES.chat && <Button title={t('myPlan.title')} icon="clipboard-outline" image={PAQUETE_OBJECTS.planPdf.row} variant="secondary" onPress={() => router.push('/my-plan')} />}
122| 
123|       {unlocked ? (
124|         <>
125|           <Button title={t('coach.chat', { coach: coachFirst })} icon="logo-whatsapp" onPress={() => router.push({ pathname: '/coach-send', params: { kind: 'hello' } })} />
126|           {FEATURES.codeRedemption && <Button title={t('coach.redeemNext')} icon="pricetag-outline" variant="secondary" onPress={() => router.push('/redeem')} />}
127|         </>
128|       ) : (
129|         <>
130|           <Button title={t('common.seePlans')} icon="star" image={HIGGSFIELD_ICONS.verPlanes} onPress={() => router.push(servicesDestination(FEATURES))} />
131|           {FEATURES.codeRedemption && <Button title={t('coach.haveCode')} icon="pricetag-outline" image={HIGGSFIELD_ICONS.codigo} variant="secondary" onPress={() => router.push('/redeem')} />}
132|         </>
133|       )}
134| 
135|       <View style={{ borderRadius: radius.lg, backgroundColor: c.surfaceAlt }}>
136|         <Pressable
137|           onPress={() => setHowOpen((v) => !v)}
138|           accessibilityRole="button"
139|           accessibilityState={{ expanded: howOpen }}
140|           accessibilityLabel={`${t('coach.howTitle')}. ${t('coach.howText')}`}
141|           accessibilityHint={t('editorial.coachHowHint')}
142|           style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg, opacity: pressed ? 0.7 : 1 })}
143|         >
144|           <DecorImage source={HIGGSFIELD_ICONS.comoFunciona} />
145|           <View style={{ flex: 1, gap: 2 }}>
146|             <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{t('coach.howTitle')}</Text>
147|             <Text style={{ color: c.textMuted, fontSize: font.meta }}>{t('coach.howText')}</Text>
148|           </View>
149|           <Ionicons name={howOpen ? 'chevron-up' : 'chevron-down'} size={20} color={c.textMuted} accessibilityElementsHidden importantForAccessibility="no" />
150|         </Pressable>
151|         {howOpen && (
152|           <View style={{ gap: spacing.md, paddingHorizontal: spacing.lg, paddingBottom: spacing.lg }}>
153|             {(t('coach.howSteps', { returnObjects: true, coach: BRAND.coachName }) as string[]).map((step, i) => (
154|               <View key={step} style={{ flexDirection: 'row', gap: spacing.md }}>
155|                 <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' }}>
156|                   <Text style={{ color: c.brand, fontSize: font.small, fontWeight: '600' }}>{i + 1}</Text>
157|                 </View>
158|                 <Text style={{ flex: 1, color: c.text, fontSize: font.body }}>{step}</Text>
159|               </View>
160|             ))}
161|           </View>
162|         )}
163|       </View>
164|       </View>
165|     </EdScreen>
166|     <ServicesButton
167|       onPress={() => router.push(servicesDestination(FEATURES))}
168|       onLayout={(e) => { const h = Math.ceil(e.nativeEvent.layout.height); setServicesHeight((prev) => (prev === h ? prev : h)); }}
169|     />
170|     </View>
171|   );
172| }
173| 
174| /** What Marcos is and is not: a fitness and transformation coach, never a doctor or a dietitian. */
175| function RoleNote() {
176|   const { t } = useTranslation();
177|   const c = useColors();
178|   return <Text style={{ color: c.edMuted, fontSize: font.body, lineHeight: Math.round(font.body * 1.4) }}>{t('coachS2.roleNote')}</Text>;
179| }
180| 
181| /*
182|  * The personal plans bought (docs/FASE_C_PLAN_PERSONALIZADO.md): one card per plan, by where it is. The states come
183|  * from the server (planSync); this only shows them and opens the next step.
184|  */
185| function PersonalPlans() {
186|   const { t } = useTranslation();
187|   const [plans, setPlans] = useState<PlanService[]>([]);
188|   /** Reading the plans bought failed: they are not hidden as if there were none; the note offers to try again. */
189|   const [loadError, setLoadError] = useState(false);
190|   const focused = useRef(false);
191|   const load = useCallback(() => {
192|     void loadKeepingData(
193|       async () => {
194|         const account = await getLinkedAccount();
195|         return account ? listBoughtServices(account.appUserId) : [];
196|       },
197|       (list) => setPlans(list.filter((s) => productKind(s.product) === 'plan')),
198|       setLoadError,
199|       () => focused.current,
200|     );
201|   }, []);
202| 
203|   useFocusEffect(
204|     useCallback(() => {
205|       focused.current = true;
206|       load();
207|       return () => {
208|         focused.current = false;
209|       };
210|     }, [load]),
211|   );
212| 
213|   if (!(FEATURES.plansStore || FEATURES.plansPreview)) return null;
214|   if (plans.length === 0 && loadError) return <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />;
215|   if (plans.length === 0) return null;
216|   return (
217|     <View style={{ gap: spacing.sm }}>
218|       <SectionTitle>{t('planStatus.sectionTitle')}</SectionTitle>
219|       <StatusPill icon="person-outline" tone="sage" label={t('plans.hub.directCheck')} />
220|       {loadError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />}
221|       {plans.map((p) => (
222|         <PersonalPlanCard key={p.id} service={p} />
223|       ))}
224|     </View>
225|   );
226| }
227| 
228| /** What each state of a plan says, and the one button it may have. No button for «not_viable» or «refunded». */
229| const PLAN_VIEW: Record<string, PlanProgressView> = {
230|   form_pending: 'formPending',
231|   in_review: 'inReview',
232|   delivered: 'delivered',
233|   active: 'delivered',
234|   paused: 'delivered',
235|   finished: 'finished',
236|   not_viable: 'notViable',
237|   refunded: 'refunded',
238| };
239| 
240| function PersonalPlanCard({ service }: { service: PlanService }) {
241|   const { t } = useTranslation();
242|   const { noAds } = useAccess();
243|   const view = PLAN_VIEW[service.state];
244|   // The date shown when the form was sent (src/app/intake.tsx): «Llega a más tardar el …».
245|   const [dueBy, setDueBy] = useState<string | null>(null);
246|   useEffect(() => {
247|     if (view !== 'inReview') return;
248|     let alive = true;
249|     kvGet<unknown>(planDueKey(service.id))
250|       .then((v) => {
251|         if (alive && typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) setDueBy(v);
252|       })
253|       .catch(() => undefined);
254|     return () => {
255|       alive = false;
256|     };
257|   }, [service.id, view]);
258|   // Who attends this plan (audit point 65), as the last sync said (src/lib/planSyncRunner.ts).
259|   const [coach, setCoach] = useState<CoachId | null>(null);
260|   useEffect(() => {
261|     let alive = true;
262|     kvGet<unknown>(planCoachKey(service.id))
263|       .then((v) => {
264|         if (alive) setCoach(maybeCoachId(v));
265|       })
266|       .catch(() => undefined);
267|     return () => {
268|       alive = false;
269|     };
270|   }, [service.id]);
271|   // A renewal reuses the earlier form; if that form was deleted the server asks for it again (form_pending): say why.
272|   // DM-03: a renewal whose last form is more than 6 months old asks for a new one: say that instead.
273|   const [renewal, setRenewal] = useState(false);
274|   const [formTooOld, setFormTooOld] = useState(false);
275|   useEffect(() => {
276|     if (view !== 'formPending') return;
277|     let alive = true;
278|     kvGet<unknown>(planRenewalKey(service.id))
279|       .then((v) => {
280|         if (alive) setRenewal(v === true);
281|       })
282|       .catch(() => undefined);
283|     kvGet<unknown>(planFormTooOldKey(service.id))
284|       .then((v) => {
285|         if (alive) setFormTooOld(v === true);
286|       })
287|       .catch(() => undefined);
288|     return () => {
289|       alive = false;
290|     };
291|   }, [service.id, view]);
292|   if (!view) return null;
293|   const form = { pathname: '/intake' as const, params: { serviceId: service.id } };
294|   const coachText = coach ? t('planStatus.coachLine', { name: COACHES[coach].name }) : undefined;
295|   const dueText = dueBy ? t('planStatus.inReview.dueBy', { date: formatDateLongInline(dueBy, currentLocale()) }) : undefined;
296|   // «Seguimiento» as approved on 27 Nov 2026 (aprobados/sesion-2-62-pantallas-27, 33, 34 and 60).
297|   const formAgainText = view !== 'formPending' ? undefined : formTooOld ? t('planStatus.formPending.formTooOld') : renewal ? t('planStatus.formPending.renewalAgain') : undefined;
298|   // L2-19: «Plan terminado» says what stays and what ends; the ads line only if nothing else keeps them off.
299|   const afterEndText = view === 'finished' ? [t('myPlan.run.afterEnd'), noAds ? '' : t('myPlan.run.afterEndAds')].filter(Boolean).join(' ') : undefined;
300|   return <PlanProgress view={view} dueText={dueText} coachText={coachText} noteText={formAgainText ?? afterEndText} onFillForm={() => router.push(form)} onOpenPlan={() => router.push('/my-plan')} />;
301| }
302| 
303| function SoftRow({ image, title, text, href }: { image: ImageSourcePropType; title: string; text: string; href: Href }) {
304|   const c = useColors();
305|   const light = useIsLight();
306|   return (
307|     <Pressable
308|       onPress={() => router.push(href)}
309|       accessibilityRole="button"
310|       accessibilityLabel={`${title}. ${text}`}
311|       style={({ pressed }) => ({
312|         flexDirection: 'row',
313|         alignItems: 'center',
314|         gap: spacing.md,
315|         minHeight: 64,
316|         padding: spacing.lg,
317|         borderRadius: radius.lg,
318|         backgroundColor: c.surfaceAlt,
319|         ...relief('neutral', pressed, light),
320|       })}
321|     >
322|       <DecorImage source={image} />
323|       <View style={{ flex: 1, gap: 2 }}>
324|         <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{title}</Text>
325|         <Text style={{ color: c.textMuted, fontSize: font.meta }}>{text}</Text>
326|       </View>
327|       <Ionicons name="chevron-forward" size={20} color={c.textMuted} accessibilityElementsHidden importantForAccessibility="no" />
328|     </Pressable>
329|   );
330| }
```

### FILE: src/app/chat.tsx (commit f4f3a815)
```tsx
  1| import { useAudioRecorder, useAudioRecorderState } from 'expo-audio';
  2| import { router, Stack, useFocusEffect } from 'expo-router';
  3| import { useCallback, useEffect, useRef, useState } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { Linking, Platform } from 'react-native';
  6| 
  7| import { ChatUnavailable } from '../components/chatUnavailable';
  8| import { ChatView, type ChatAudioNote, type ChatPdfNote, type ChatViewState } from '../components/chatView';
  9| import { coachKeyNotice } from '../lib/coachKeyPin';
 10| import { BRAND, FEATURES } from '../config';
 11| import { COACHES, type CoachId } from '../lib/coaches';
 12| import { currentLocale } from '../i18n';
 13| import { getLinkedAccount, subscribeLinkedAccount } from '../lib/accountState';
 14| import { isAccountIdentityEpochCurrent, readAccountIdentityEpoch, subscribeAccountIdentityEpoch, type AccountIdentityEpoch } from '../lib/accountIdentityEpoch';
 15| import { servicesDestination } from '../lib/coachRoutes';
 16| import { ApiError } from '../lib/api';
 17| import {
 18|   askMicrophone,
 19|   cancelChatRecording,
 20|   CHAT_RECORDING,
 21|   checkRecording,
 22|   finishChatRecording,
 23|   playChatAudio,
 24|   reachedLimit,
 25|   secondsElapsed,
 26|   secondsLeft,
 27|   startChatRecording,
 28|   stopChatAudio,
 29|   type MicAccess,
 30| } from '../lib/chatAudio';
 31| import { chatDeps as deps } from '../lib/chatDeps';
 32| import { clearChatPdfCache, saveChatPdf, viewChatPdf } from '../lib/chatFiles';
 33| import { fetchChatPdf, loadNewChat, loadOlderChat, loadRecentChat, markChatRead, mergeChat, sendChatAudio, prepareChatText, sendPendingChatText, startChat, type ChatMessage, type ChatSession } from '../lib/chatClient';
 34| import { confirmChatOutbox, readChatOutbox, reserveChatOutbox } from '../lib/chatTextOutbox';
 35| import { AUDIO_MAX_SECONDS } from '../lib/chatPayload';
 36| import { registerChatPush } from '../lib/chatPush';
 37| import { kvGet, kvSet } from '../db/repo';
 38| import { nextCoachOpening } from '../lib/planDelivery';
 39| import { turnOffPushPref } from '../lib/pushPrefs';
 40| 
 41| /*
 42|  * Chat with the coach (docs/CENTRAL_COACH.md, batch C3). End-to-end encrypted: only this phone and Marcos's program
 43|  * can read it. Needs a linked account (the history belongs to the account) and FEATURES.chat. Text and voice notes
 44|  * (up to 2 minutes; recording stops at 110 s). The microphone is asked for only when the person taps «Grabar audio».
 45|  * The notifications for a reply are off until the person turns their switch on (SwitchRow). On the web there is no
 46|  * microphone or notification here: voice notes are heard in the phone app.
 47|  */
 48| 
 49| const POLL_MS = 15_000;
 50| /** How often the out-of-hours line checks the time again. */
 51| const CLOCK_MS = 60_000;
 52| 
 53| type AudioNote = ChatAudioNote;
 54| type VoiceScope = { owner: string; identityEpoch: AccountIdentityEpoch; viewEpoch: number; focusEpoch: number; session: ChatSession };
 55| 
 56| /**
 57|  * With FEATURES.chat off, /chat is the «Chat no disponible» status screen (no polling, no account, no conversation).
 58|  * «Volver a Servicios» uses the same destination as «Ver servicios» on the Coach tab (servicesDestination).
 59|  */
 60| export default function ChatRoute() {
 61|   return FEATURES.chat ? <ChatScreen /> : <ChatOff />;
 62| }
 63| 
 64| function ChatOff() {
 65|   return (
 66|     <>
 67|       <Stack.Screen options={{ headerShown: false }} />
 68|       <ChatUnavailable onServices={() => router.replace(servicesDestination(FEATURES))} />
 69|     </>
 70|   );
 71| }
 72| 
 73| function ChatScreen() {
 74|   const { t } = useTranslation();
 75|   const locale = currentLocale();
 76|   const [state, setState] = useState<ChatViewState>('loading');
 77|   /** The clock for the out-of-hours line (L2-06), read on focus and once a minute while the chat is open. */
 78|   const [now, setNow] = useState(() => Date.now());
 79|   const [keyNotice, setKeyNotice] = useState<ReturnType<typeof coachKeyNotice>>(null);
 80|   const [messages, setMessages] = useState<ChatMessage[]>([]);
 81|   // The chat opens with the most recent window; each poll asks only for what is after the newest seq shown; older history on demand.
 82|   const loaded = useRef<ChatMessage[]>([]);
 83|   const [hasOlder, setHasOlder] = useState(false);
 84|   // True while the chat screen has the focus: a PDF that finishes downloading after the person left is not opened.
 85|   const focused = useRef(false);
 86|   const focusEpoch = useRef(0);
 87|   const [text, setText] = useState('');
 88|   const draft = useRef({ value: '', revision: 0 });
 89|   const submitted = useRef<{ id: string; revision: number } | null>(null);
 90|   const outboxLoaded = useRef<ChatSession | null>(null);
 91|   const [hasPendingText, setHasPendingText] = useState(false);
 92|   const textBusy = useRef<object | null>(null);
 93|   const chatEpoch = useRef(0);
 94|   const chatOwner = useRef<string | null>(null);
 95|   const [sending, setSending] = useState(false);
 96|   const [sendError, setSendError] = useState(false);
 97|   const session = useRef<ChatSession | null>(null);
 98| 
 99|   // Voice notes.
100|   const recorder = useAudioRecorder(CHAT_RECORDING);
101|   const recState = useAudioRecorderState(recorder, 250);
102|   const [recording, setRecording] = useState(false);
103|   const recordingRef = useRef(false);
104|   const voiceScope = useRef<VoiceScope | null>(null);
105|   const startingVoice = useRef(false);
106|   const stopping = useRef(false);
107|   const discardingVoice = useRef(false);
108|   const elapsedRef = useRef(0);
109|   const [micAccess, setMicAccess] = useState<MicAccess | null>(null);
110|   const [audioNote, setAudioNote] = useState<AudioNote>(null);
111|   const [playingSeq, setPlayingSeq] = useState<number | null>(null);
112|   const [pdfBusySeq, setPdfBusySeq] = useState<number | null>(null);
113|   const [pdfNote, setPdfNote] = useState<ChatPdfNote>(null);
114|   /** Who attends this client (audit point 65), once the server said; the header falls back to BRAND.coachName. */
115|   const [coachId, setCoachId] = useState<CoachId | null>(null);
116|   // The notification switch: off by default, read from the saved value when the screen opens.
117|   const [chatPush, setChatPush] = useState(false);
118|   const [pushNote, setPushNote] = useState<'denied' | 'failed' | null>(null);
119|   // False once the screen is gone: a send that ends after that must not update its state.
120|   const mounted = useRef(true);
121|   const isWeb = Platform.OS === 'web';
122| 
123|   const discardRecording = useCallback(() => {
124|     voiceScope.current = null;
125|     if (!recordingRef.current) return;
126|     recordingRef.current = false;
127|     setRecording(false);
128|     discardingVoice.current = true;
129|     void cancelChatRecording(recorder).catch(() => {}).finally(() => {
130|       discardingVoice.current = false;
131|     });
132|   }, [recorder]);
133| 
134|   const currentVoice = useCallback((scope: VoiceScope) =>
135|     mounted.current && focused.current && isAccountIdentityEpochCurrent(scope.identityEpoch)
136|     && chatEpoch.current === scope.viewEpoch && focusEpoch.current === scope.focusEpoch
137|     && chatOwner.current === scope.owner && session.current === scope.session,
138|   []);
139| 
140|   const refresh = useCallback(async () => {
141|     const epoch = chatEpoch.current;
142|     const identity = readAccountIdentityEpoch();
143|     if (!identity) return;
144|     const isCurrent = () => mounted.current && chatEpoch.current === epoch && isAccountIdentityEpochCurrent(identity);
145|     try {
146|       const owner = (await getLinkedAccount())?.appUserId;
147|       if (!isCurrent()) return;
148|       if (!owner) return setState('no_account');
149|       chatOwner.current = owner;
150|       const activeSession = session.current ?? await startChat(deps);
151|       if ((await getLinkedAccount())?.appUserId !== owner || !isCurrent() || chatOwner.current !== owner) return;
152|       session.current = activeSession;
153|       setCoachId(activeSession.coach ?? null);
154|       if (outboxLoaded.current !== activeSession) {
155|         const pending = await readChatOutbox(owner, activeSession.me.publicKey);
156|         if (!isCurrent() || chatOwner.current !== owner || session.current !== activeSession) return;
157|         outboxLoaded.current = activeSession;
158|         setHasPendingText(pending !== null);
159|         setSendError(pending !== null);
160|       }
161|       let all: ChatMessage[];
162|       let older: boolean | undefined;
163|       if (loaded.current.length === 0) {
164|         const recent = await loadRecentChat(deps, session.current);
165|         all = mergeChat(loaded.current, recent.messages);
166|         if (loaded.current.length === 0) older = recent.hasOlder;
167|       } else {
168|         const fresh = await loadNewChat(deps, session.current, loaded.current[loaded.current.length - 1]!.seq);
169|         all = fresh.length ? mergeChat(loaded.current, fresh) : loaded.current;
170|       }
171|       if ((await getLinkedAccount())?.appUserId !== owner || !isCurrent() || chatOwner.current !== owner) return;
172|       if (older !== undefined) setHasOlder(older);
173|       loaded.current = all;
174|       setMessages(all);
175|       setState('ready');
176|       await markChatRead(deps, all).catch(() => {});
177|     } catch (e) {
178|       if (!isCurrent()) return;
179|       if (e instanceof ApiError && e.code === 'plan_required') return setState('plan_required');
180|       // The server offered a coach key this phone does not trust: nothing was registered, sealed or sent.
181|       const notice = coachKeyNotice(e);
182|       if (notice) {
183|         setKeyNotice(notice);
184|         return setState('key_changed');
185|       }
186|       setState(e instanceof ApiError && (e.code === 'not_enabled' || e.code === 'not_configured') ? 'off' : 'error');
187|     }
188|   }, []);
189| 
190|   const loadOlder = async () => {
191|     if (!session.current || loaded.current.length === 0) return;
192|     const epoch = chatEpoch.current;
193|     try {
194|       const older = await loadOlderChat(deps, session.current, loaded.current[0]!.seq);
195|       if (!mounted.current || chatEpoch.current !== epoch) return;
196|       loaded.current = mergeChat(older.messages, loaded.current);
197|       setMessages(loaded.current);
198|       setHasOlder(older.hasOlder);
199|     } catch {
200|       // The button stays: the person can try again.
201|     }
202|   };
203| 
204|   useFocusEffect(
205|     useCallback(() => {
206|       focused.current = true;
207|       void refresh();
208|       const timer = setInterval(() => void refresh(), POLL_MS);
209|       setNow(Date.now());
210|       const clock = setInterval(() => setNow(Date.now()), CLOCK_MS);
211|       return () => {
212|         focused.current = false;
213|         focusEpoch.current++;
214|         clearInterval(timer);
215|         clearInterval(clock);
216|         // Leaving the chat: a clip stops and a recording still running is thrown away, never left going.
217|         stopChatAudio();
218|         clearChatPdfCache();
219|         discardRecording();
220|       };
221|     }, [refresh, discardRecording]),
222|   );
223| 
224|   useEffect(() => {
225|     mounted.current = true;
226|     kvGet<unknown>('chatPush')
227|       .then((v) => {
228|         if (mounted.current) setChatPush(v === true);
229|       })
230|       .catch(() => {});
231|     return () => {
232|       mounted.current = false;
233|     };
234|   }, []);
235| 
236|   useEffect(() => {
237|     const resetOwner = (next: ChatViewState) => {
238|       chatEpoch.current++;
239|       chatOwner.current = null;
240|       session.current = null;
241|       outboxLoaded.current = null;
242|       submitted.current = null;
243|       textBusy.current = null;
244|       loaded.current = [];
245|       draft.current = { value: '', revision: draft.current.revision + 1 };
246|       discardRecording();
247|       stopChatAudio();
248|       setMicAccess(null);
249|       setAudioNote(null);
250|       setMessages([]);
251|       setHasOlder(false);
252|       setText('');
253|       setHasPendingText(false);
254|       setSendError(false);
255|       setSending(false);
256|       setState(next);
257|     };
258|     const unsubscribeLinked = subscribeLinkedAccount((account) => {
259|       if (chatOwner.current === account?.appUserId) return;
260|       resetOwner(account ? 'loading' : 'no_account');
261|     });
262|     const unsubscribeIdentity = subscribeAccountIdentityEpoch((identity) => {
263|       if (!identity) resetOwner('loading');
264|       else if (focused.current) void refresh();
265|     });
266|     return () => {
267|       unsubscribeLinked();
268|       unsubscribeIdentity();
269|     };
270|   }, [discardRecording, refresh]);
271| 
272|   // Turning the switch on asks for permission and registers the token; turning it off applies the rule in pushPrefs.ts.
273|   const toggleChatPush = async (on: boolean) => {
274|     setPushNote(null);
275|     if (!on) {
276|       setChatPush(false);
277|       try {
278|         await turnOffPushPref('chat');
279|       } catch {
280|         setPushNote('failed');
281|       }
282|       return;
283|     }
284|     const result = await registerChatPush(locale);
285|     if (result === 'on') {
286|       await kvSet('chatPush', true);
287|       setChatPush(true);
288|       return;
289|     }
290|     setChatPush(false);
291|     setPushNote(result === 'denied' ? 'denied' : 'failed');
292|   };
293| 
294|   useEffect(() => {
295|     elapsedRef.current = recState.durationMillis;
296|   }, [recState.durationMillis]);
297| 
298|   const stopAndSend = useCallback(async () => {
299|     const scope = voiceScope.current;
300|     if (!recordingRef.current || stopping.current) return;
301|     if (!scope || !currentVoice(scope)) {
302|       discardRecording();
303|       return;
304|     }
305|     const isCurrent = () => currentVoice(scope);
306|     stopping.current = true;
307|     recordingRef.current = false;
308|     voiceScope.current = null;
309|     setRecording(false);
310|     setSending(true);
311|     setAudioNote(null);
312|     let note: AudioNote = null;
313|     let recorded: Uint8Array | null = null;
314|     try {
315|       const seconds = Math.min(AUDIO_MAX_SECONDS, Math.round(elapsedRef.current / 1000));
316|       const bytes = await finishChatRecording(recorder, isCurrent);
317|       if (bytes !== 'too_big') recorded = bytes;
318|       if (!isCurrent()) return;
319|       if (bytes === 'too_big') {
320|         note = 'too_big';
321|         return;
322|       }
323|       const problem = checkRecording(seconds, bytes.length);
324|       if (problem !== 'ok') {
325|         note = problem;
326|         return;
327|       }
328|       if ((await getLinkedAccount())?.appUserId !== scope.owner || !isCurrent()) return;
329|       await sendChatAudio(deps, scope.session, { type: 'audio/mp4', seconds, bytes }, { appUserId: scope.owner, isCurrent });
330|       if (isCurrent()) await refresh();
331|     } catch {
332|       note = 'error';
333|     } finally {
334|       recorded?.fill(0);
335|       stopping.current = false;
336|       // A blur can invalidate a send without changing owner; clear busy without applying the stale message/error.
337|       if (mounted.current && chatEpoch.current === scope.viewEpoch && session.current === scope.session) {
338|         setSending(false);
339|         if (isCurrent() && note) setAudioNote(note);
340|       }
341|     }
342|   }, [currentVoice, discardRecording, recorder, refresh]);
343| 
344|   // The limit (110 s): the recording stops and is sent by itself. Deferred one tick, so the effect itself sets no state.
345|   useEffect(() => {
346|     if (!recording || !reachedLimit(recState.durationMillis)) return;
347|     const timer = setTimeout(() => void stopAndSend(), 0);
348|     return () => clearTimeout(timer);
349|   }, [recording, recState.durationMillis, stopAndSend]);
350| 
351|   const startRecording = async () => {
352|     const owner = chatOwner.current;
353|     const activeSession = session.current;
354|     const identityEpoch = readAccountIdentityEpoch();
355|     if (!owner || !activeSession || !identityEpoch || startingVoice.current || discardingVoice.current
356|       || stopping.current || recordingRef.current || textBusy.current) return;
357|     const scope: VoiceScope = { owner, session: activeSession, identityEpoch, viewEpoch: chatEpoch.current, focusEpoch: focusEpoch.current };
358|     const isCurrent = () => currentVoice(scope);
359|     startingVoice.current = true;
360|     setAudioNote(null);
361|     let needsCleanup = false;
362|     try {
363|       if ((await getLinkedAccount())?.appUserId !== owner || !isCurrent()) return;
364|       const access = await askMicrophone(isCurrent).catch((): MicAccess => 'denied');
365|       if (!isCurrent()) return;
366|       setMicAccess(access === 'granted' ? null : access);
367|       if (access !== 'granted') return;
368|       needsCleanup = true;
369|       await startChatRecording(recorder, isCurrent);
370|       if (!isCurrent()) return;
371|       voiceScope.current = scope;
372|       recordingRef.current = true;
373|       setRecording(true);
374|       needsCleanup = false;
375|     } catch {
376|       if (isCurrent()) setAudioNote('error');
377|     } finally {
378|       if (needsCleanup) await cancelChatRecording(recorder).catch(() => {});
379|       startingVoice.current = false;
380|     }
381|   };
382| 
383|   const listen = async (m: ChatMessage) => {
384|     if (!m.audio) return;
385|     if (playingSeq === m.seq) return stopChatAudio();
386|     setAudioNote(null);
387|     setPlayingSeq(m.seq);
388|     try {
389|       await playChatAudio(m.audio, () => setPlayingSeq((cur) => (cur === m.seq ? null : cur)));
390|     } catch {
391|       setPlayingSeq(null);
392|       setAudioNote('error');
393|     }
394|   };
395| 
396|   // «Ver» and «Guardar» on a PDF: download its parts, open and check them, then hand the file to the system.
397|   const pdfAction = async (m: ChatMessage, action: 'view' | 'save') => {
398|     if (!m.pdf || !session.current || pdfBusySeq !== null) return;
399|     setPdfNote(null);
400|     setPdfBusySeq(m.seq);
401|     try {
402|       const bytes = await fetchChatPdf(deps, session.current, m.id, m.pdf);
403|       // Left the chat while it downloaded: nothing is written or opened (the decrypted copy is made only when it can be shown).
404|       if (!focused.current) return;
405|       const title = t('chat.pdfTitle');
406|       const done = action === 'view' ? await viewChatPdf(m.pdf.name, bytes, title) : await saveChatPdf(m.pdf.name, bytes, title);
407|       if (mounted.current) setPdfNote(done === 'unavailable' ? 'unavailable' : action === 'save' && done === 'ok' && Platform.OS === 'android' ? 'saved' : null);
408|     } catch {
409|       if (mounted.current) setPdfNote('error');
410|     } finally {
411|       if (mounted.current) setPdfBusySeq(null);
412|     }
413|   };
414| 
415|   const send = async () => {
416|     const activeSession = session.current;
417|     const owner = chatOwner.current;
418|     const identity = readAccountIdentityEpoch();
419|     const snapshot = draft.current;
420|     if (!activeSession || !owner || !identity || (!snapshot.value.trim() && !hasPendingText && !sendError)
421|       || textBusy.current || startingVoice.current || stopping.current || recordingRef.current || discardingVoice.current) return;
422|     const operation = {};
423|     textBusy.current = operation;
424|     const ownsOperation = () => mounted.current && textBusy.current === operation && chatOwner.current === owner
425|       && session.current === activeSession && isAccountIdentityEpochCurrent(identity);
426|     const stillCurrent = () => ownsOperation() && focused.current;
427|     setSending(true);
428|     setSendError(false);
429|     try {
430|       if ((await getLinkedAccount())?.appUserId !== owner || !stillCurrent()) return;
431|       const reservation = await reserveChatOutbox(owner, activeSession.me.publicKey,
432|         () => snapshot.value.trim() ? prepareChatText(deps, activeSession, snapshot.value, owner) : null, stillCurrent);
433|       if (!ownsOperation()) return;
434|       if (!reservation) {
435|         setHasPendingText(false);
436|         return;
437|       }
438|       const { pending, created } = reservation;
439|       if (created) submitted.current = { id: pending.id, revision: snapshot.revision };
440|       setHasPendingText(true);
441|       if ((await getLinkedAccount())?.appUserId !== owner || !stillCurrent()) {
442|         if (ownsOperation()) setSendError(true);
443|         return;
444|       }
445|       await sendPendingChatText(deps, pending);
446|       // Record a confirmed result for this exact owner's envelope even if the view left meanwhile.
447|       await confirmChatOutbox(owner, pending.id);
448|       if (!ownsOperation()) return;
449|       setHasPendingText(false);
450|       if (submitted.current?.id === pending.id && draft.current.revision === submitted.current.revision) {
451|         draft.current = { value: '', revision: draft.current.revision + 1 };
452|         setText('');
453|       }
454|       submitted.current = null;
455|       if (stillCurrent()) await refresh();
456|     } catch {
457|       if (ownsOperation()) setSendError(true);
458|     } finally {
459|       if (ownsOperation()) {
460|         textBusy.current = null;
461|         setSending(false);
462|       }
463|     }
464|   };
465| 
466|   return (
467|     <ChatView
468|       state={state}
469|       coachName={coachId ? COACHES[coachId].name : undefined}
470|       keyNotice={keyNotice}
471|       messages={messages}
472|       locale={locale}
473|       text={text}
474|       onChangeText={(value) => {
475|         if (value === draft.current.value) return;
476|         draft.current = { value, revision: draft.current.revision + 1 };
477|         setText(value);
478|       }}
479|       sending={sending}
480|       sendError={sendError}
481|       hasPendingText={hasPendingText}
482|       canRecord={!isWeb}
483|       canNotify={!isWeb}
484|       recording={recording}
485|       recordingLine={t('chat.recording', { seconds: secondsElapsed(recState.durationMillis), left: secondsLeft(recState.durationMillis) })}
486|       micAccess={micAccess}
487|       audioNote={audioNote}
488|       playingSeq={playingSeq}
489|       pdfBusySeq={pdfBusySeq}
490|       pdfNote={pdfNote}
491|       chatPush={chatPush}
492|       pushNote={pushNote}
493|       onSend={() => void send()}
494|       onRetryLoad={() => void refresh()}
495|       onGoSettings={() => router.push('/settings')}
496|       onWhatsApp={() => void Linking.openURL(`https://wa.me/${BRAND.whatsappNumber.replace(/\D/g, '')}`)}
497|       onCheckin={() => router.push({ pathname: '/checkin', params: { from: 'chat' } })}
498|       onTogglePush={(on) => void toggleChatPush(on)}
499|       onRecord={() => void startRecording()}
500|       onStopSend={() => void stopAndSend()}
501|       onCancelRecording={discardRecording}
502|       onListen={(m) => void listen(m)}
503|       onViewPdf={(m) => void pdfAction(m, 'view')}
504|       onSavePdf={(m) => void pdfAction(m, 'save')}
505|       hasOlder={hasOlder}
506|       onLoadOlder={() => void loadOlder()}
507|       onGoPlans={() => router.push(servicesDestination(FEATURES))}
508|       onOpenPhoneSettings={() => void Linking.openSettings()}
509|       nextOpening={nextCoachOpening(now)}
510|     />
511|   );
512| }
```

### FILE: src/app/coach-send.tsx (commit e703f5c1)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { router, useLocalSearchParams } from 'expo-router';
  3| import { useEffect, useRef, useState } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { Linking, View } from 'react-native';
  6| import { Text } from '../components/typography';
  7| 
  8| import { HIGGSFIELD_ICONS } from '../components/approvedObjects';
  9| import { Avatar, Button, Card, Divider, ErrorNote, InfoNote, PageHeader, Screen, SectionTitle, Segmented, SwitchRow } from '../components/ui';
 10| import { BRAND, FEATURES } from '../config';
 11| import { servicesDestination } from '../lib/coachRoutes';
 12| import { getDailyTotals, getWaterRange, kvGet, kvSet, listWeights, type DayTotals } from '../db/repo';
 13| import { currentLocale } from '../i18n';
 14| import { lastNDays, todayKey } from '../lib/dates';
 15| import { formatDateShort, formatNumber } from '../lib/format';
 16| import { buildSummary, SUMMARY_PARTS, whatsappUrl, type SummaryInclude } from '../lib/summary';
 17| import { useAccess } from '../store/access';
 18| import { useApp } from '../store/app';
 19| import { font, radius, spacing, useColors } from '../theme';
 20| 
 21| type Kind = 'hello' | 'today' | 'week';
 22| const KINDS: Kind[] = ['hello', 'today', 'week'];
 23| type Data = { days: DayTotals[]; water: { date: string; ml: number }[]; weights: { date: string; kg: number }[]; from: string; to: string; periodDays: number };
 24| 
 25| /** Weight is the most sensitive figure: off until the person turns it on. */
 26| const DEFAULT_INCLUDE: SummaryInclude = { name: true, dates: true, nutrition: true, daysLogged: true, water: true, weight: false };
 27| const INCLUDE_KEY = 'coachShareInclude';
 28| 
 29| /**
 30|  * Sending to the coach (redesign of 2 October 2026, COA02): nothing leaves the app when this screen
 31|  * opens. The person picks the message and what goes in it, reads the exact text, sees where it goes,
 32|  * and only then opens WhatsApp, an outside app where they still decide whether to send it.
 33|  */
 34| export default function CoachSendScreen() {
 35|   const { t } = useTranslation();
 36|   const c = useColors();
 37|   const locale = currentLocale();
 38|   const params = useLocalSearchParams<{ kind?: string }>();
 39|   // The retired «Coach» tier is never sold again (L2-16): the old WhatsApp path is decided by the access union, and stays
 40|   // only for whoever already bought that tier (legacyCoachWhatsApp). A plan's follow-up is the app chat, never WhatsApp.
 41|   const access = useAccess();
 42|   const profile = useApp((s) => s.profile);
 43|   const goals = useApp((s) => s.goals);
 44|   const unlocked = access.legacyCoachWhatsApp;
 45|   const name = profile?.name?.trim() || undefined;
 46|   const coachFirst = BRAND.coachName.split(' ')[0];
 47| 
 48|   const [kind, setKind] = useState<Kind>(KINDS.includes(params.kind as Kind) ? (params.kind as Kind) : 'week');
 49|   const [include, setInclude] = useState<SummaryInclude>(DEFAULT_INCLUDE);
 50|   const [data, setData] = useState<Partial<Record<'today' | 'week', Data>>>({});
 51|   const [loadError, setLoadError] = useState(false);
 52|   const [openError, setOpenError] = useState(false);
 53|   const [opening, setOpening] = useState(false);
 54|   const openingRef = useRef(false);
 55| 
 56|   useEffect(() => {
 57|     kvGet<Partial<SummaryInclude>>(INCLUDE_KEY)
 58|       .then((saved) => {
 59|         if (!saved) return;
 60|         const next = { ...DEFAULT_INCLUDE };
 61|         for (const part of SUMMARY_PARTS) if (typeof saved[part] === 'boolean') next[part] = saved[part];
 62|         setInclude(next);
 63|       })
 64|       .catch(() => {});
 65|   }, []);
 66| 
 67|   // Reads the period's data once (and again after «Reintentar»); state only changes when the reads answer.
 68|   useEffect(() => {
 69|     if (kind === 'hello' || data[kind] || loadError) return;
 70|     const period = kind;
 71|     const keys = period === 'today' ? [todayKey()] : lastNDays(todayKey(), 7);
 72|     const from = keys[0];
 73|     const to = keys[keys.length - 1];
 74|     Promise.all([getDailyTotals(from, to), getWaterRange(from, to), listWeights(from, to)])
 75|       .then(([days, water, weights]) => setData((d) => ({ ...d, [period]: { days, water, weights, from, to, periodDays: keys.length } })))
 76|       .catch((e) => {
 77|         console.warn('Coach summary', e);
 78|         setLoadError(true);
 79|       });
 80|   }, [kind, data, loadError]);
 81| 
 82|   const setPart = (part: keyof SummaryInclude, on: boolean) => {
 83|     const next = { ...include, [part]: on };
 84|     setInclude(next);
 85|     kvSet(INCLUDE_KEY, next).catch(() => {});
 86|   };
 87| 
 88|   const hello = name ? t('coach.greetingNamed', { coach: coachFirst, name }) : t('coach.greeting', { coach: coachFirst });
 89|   const period = kind === 'hello' ? null : data[kind];
 90|   const text =
 91|     kind === 'hello'
 92|       ? hello.trim()
 93|       : period && goals
 94|         ? buildSummary(
 95|             { name, ...period, goals, units: profile?.units ?? 'metric', include },
 96|             {
 97|               title: (n, from, to) => {
 98|                 const base = kind === 'today' ? 'coach.summary.titleToday' : 'coach.summary.title';
 99|                 return t(`${base}${n ? 'Named' : ''}${from ? '' : 'NoDates'}`, { name: n, from, to });
100|               },
101|               avgCalories: kind === 'today' ? t('coach.summary.avgCalories') : t('coach.summary.avgCaloriesWeek'),
102|               goal: t('coach.summary.goal'),
103|               protein: t('macros.protein'),
104|               carbs: t('macros.carbs'),
105|               fat: t('macros.fat'),
106|               daysLogged: t('coach.summary.daysLogged'),
107|               water: t('coach.summary.water'),
108|               weight: t('coach.summary.weight'),
109|               noWeight: t('coach.summary.noWeight'),
110|               footer: t('coach.summary.footer'),
111|               formatDate: (k) => formatDateShort(k, locale),
112|               formatNumber: (n, d) => formatNumber(n, locale, d),
113|             },
114|           )
115|         : null;
116| 
117|   const openWhatsApp = async () => {
118|     if (!text || openingRef.current) return;
119|     openingRef.current = true;
120|     setOpening(true);
121|     setOpenError(false);
122|     try {
123|       await Linking.openURL(whatsappUrl(BRAND.whatsappNumber, text));
124|     } catch {
125|       setOpenError(true);
126|     } finally {
127|       openingRef.current = false;
128|       setOpening(false);
129|     }
130|   };
131| 
132|   return (
133|     <Screen>
134|       <PageHeader title={t('coachSend.title')} />
135|       <Segmented<Kind>
136|         value={kind}
137|         onChange={(k) => {
138|           setKind(k);
139|           setLoadError(false);
140|           setOpenError(false);
141|         }}
142|         options={KINDS.map((k) => ({ value: k, label: t(`coachSend.kind.${k}`) }))}
143|       />
144| 
145|       {kind !== 'hello' && (
146|         <Card style={{ gap: spacing.xs }}>
147|           <SectionTitle>{t('coachSend.includeTitle')}</SectionTitle>
148|           {/* Without a name in the profile there is nothing to leave out. */}
149|           {SUMMARY_PARTS.filter((part) => part !== 'name' || name).map((part, i) => (
150|             <View key={part}>
151|               {i > 0 && <Divider />}
152|               <SwitchRow
153|                 title={t(`coachSend.part.${part}`)}
154|                 subtitle={part === 'weight' ? t('coachSend.weightHint') : undefined}
155|                 value={include[part]}
156|                 onValueChange={(on) => setPart(part, on)}
157|               />
158|             </View>
159|           ))}
160|         </Card>
161|       )}
162| 
163|       <View style={{ gap: spacing.sm }}>
164|         <SectionTitle>{t('coachSend.previewTitle')}</SectionTitle>
165|         {loadError ? (
166|           <ErrorNote text={t('coachSend.loadError')} onRetry={() => setLoadError(false)} retryLabel={t('common.retry')} />
167|         ) : (
168|           <View
169|             accessible
170|             accessibilityLabel={`${t('coachSend.previewTitle')}: ${text ?? t('common.loading')}`}
171|             style={{ padding: spacing.lg, borderRadius: radius.lg, borderTopLeftRadius: radius.sm, backgroundColor: c.surfaceAlt, minHeight: 72 }}
172|           >
173|             <Text style={{ color: c.text, fontSize: font.body, lineHeight: font.body * 1.45 }}>{text ?? t('common.loading')}</Text>
174|           </View>
175|         )}
176|       </View>
177| 
178|       <Card style={{ gap: spacing.md }}>
179|         <SectionTitle>{t('coachSend.toTitle')}</SectionTitle>
180|         <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
181|           <Avatar initials={BRAND.coachInitials} size={44} />
182|           <View style={{ flex: 1, gap: 2 }}>
183|             <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{BRAND.coachName}</Text>
184|             <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
185|               <Ionicons name="logo-whatsapp" size={16} color={c.brand} accessibilityElementsHidden importantForAccessibility="no" />
186|               <Text style={{ color: c.textMuted, fontSize: font.meta }}>{BRAND.whatsappDisplay}</Text>
187|             </View>
188|           </View>
189|         </View>
190|         <Text style={{ color: c.textMuted, fontSize: font.meta }}>{t('coachSend.toNote', { coach: BRAND.coachName })}</Text>
191|       </Card>
192| 
193|       {unlocked ? (
194|         <>
195|           <InfoNote icon="open-outline" title={t('coachSend.leaveTitle')} text={t('coachSend.leaveText')} />
196|           {openError && <ErrorNote text={t('coachSend.openError')} onRetry={openWhatsApp} retryLabel={t('common.retry')} />}
197|           <Button title={t('coachSend.open')} icon="logo-whatsapp" loading={opening} disabled={!text || opening} onPress={openWhatsApp} />
198|         </>
199|       ) : (
200|         <>
201|           <InfoNote tone="peach" icon="star-outline" image={HIGGSFIELD_ICONS.avisoCoach} title={t('coachSend.lockedTitle')} text={t('coachSend.lockedText', { coach: BRAND.coachName })} />
202|           <Button title={t('common.seePlans')} icon="star" onPress={() => router.push(servicesDestination(FEATURES))} />
203|         </>
204|       )}
205|       <Button title={t('common.cancel')} variant="ghost" onPress={() => (router.canGoBack() ? router.back() : router.replace('/coach'))} />
206|     </Screen>
207|   );
208| }
```

### FILE: src/app/reminders.tsx (commit ffab79de)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { useFocusEffect } from 'expo-router';
  3| import { useCallback, useMemo, useState, type ReactNode } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { Linking, Pressable, Switch, View, type ImageSourcePropType } from 'react-native';
  6| import { Text } from '../components/typography';
  7| 
  8| import { TANDA3_OBJECTS } from '../components/approvedObjects';
  9| import { FEATURES } from '../config';
 10| import { Button, Card, Chip, DecorImage, Divider, ErrorNote, IconButton, InfoNote, PageHeader, Screen, SectionTitle, Small, SWITCH_THUMB, type IconName } from '../components/ui';
 11| import { currentLocale } from '../i18n';
 12| import { formatTime } from '../lib/format';
 13| import { useForeground } from '../lib/foreground';
 14| import {
 15|   applyReminders,
 16|   deviceTimeZone,
 17|   ensurePermission,
 18|   loadPlannedInfo,
 19|   notificationAccess,
 20|   reminderTexts,
 21|   type NotificationAccess,
 22|   type PlannedInfo,
 23| } from '../lib/notifications';
 24| import { inQuietHours, WATER_EVERY, WATER_FROM, WATER_TO } from '../lib/reminderPlan';
 25| import { retoTipMinutes } from '../lib/retoTips';
 26| import { useApp, type ReminderSettings } from '../store/app';
 27| import { font, radius, spacing, typeSize, useColors } from '../theme';
 28| 
 29| const MEALS = ['breakfast', 'lunch', 'dinner'] as const;
 30| type Meal = (typeof MEALS)[number];
 31| /** The picture of each meal's reminder row (tanda 3, inventory 43). */
 32| const MEAL_OBJECT = { breakfast: TANDA3_OBJECTS.inv43a, lunch: TANDA3_OBJECTS.inv43b, dinner: TANDA3_OBJECTS.inv43c };
 33| 
 34| type Row = Meal | 'water' | 'quiet';
 35| /** Monday first, as on Dominican calendars (0 is Sunday). */
 36| const WEEK = [1, 2, 3, 4, 5, 6, 0];
 37| const DAY_MINUTES = 24 * 60;
 38| 
 39| const hm = (minutes: number) => formatTime(Math.floor(minutes / 60), minutes % 60);
 40| const wrap = (minutes: number) => (minutes + DAY_MINUTES) % DAY_MINUTES;
 41| 
 42| /**
 43|  * Reminders (redesign of 2 October 2026, REC01 and REC02): whether the phone lets them go off, each
 44|  * meal with its time, water with its frequency, a rest time and the days of the week. A switch that
 45|  * is on is only a choice: the top card says how many reminders are really scheduled, and a row says
 46|  * when it won't go off (no permission, inside the rest time, or the web version).
 47|  */
 48| export default function RemindersScreen() {
 49|   const { t } = useTranslation();
 50|   const c = useColors();
 51|   const locale = currentLocale();
 52|   const reminders = useApp((s) => s.reminders);
 53|   const setReminders = useApp((s) => s.setReminders);
 54|   const [access, setAccess] = useState<NotificationAccess | null>(null);
 55|   const [planned, setPlanned] = useState<PlannedInfo | null>(null);
 56|   const [open, setOpen] = useState<Row | null>(null);
 57|   const [failed, setFailed] = useState(false);
 58|   const [asking, setAsking] = useState(false);
 59|   const [helpOpen, setHelpOpen] = useState(false);
 60| 
 61|   const refresh = useCallback(() => {
 62|     notificationAccess().then(setAccess);
 63|     loadPlannedInfo()
 64|       .then(setPlanned)
 65|       .catch(() => setPlanned(null));
 66|   }, []);
 67|   useFocusEffect(refresh);
 68|   useForeground(refresh);
 69| 
 70|   const schedule = async (next: ReminderSettings) => {
 71|     try {
 72|       await applyReminders(next, reminderTexts(t));
 73|       setFailed(false);
 74|     } catch (e) {
 75|       console.warn('Reminders', e);
 76|       setFailed(true);
 77|     }
 78|     setPlanned(await loadPlannedInfo().catch(() => null));
 79|   };
 80| 
 81|   /** Saves the choice first (it is kept even without permission), then asks and schedules. */
 82|   const apply = async (next: ReminderSettings, turningOn: boolean) => {
 83|     await setReminders(next);
 84|     if (access === 'unavailable') return;
 85|     if (turningOn && access !== 'granted') {
 86|       await ensurePermission().catch(() => false);
 87|       setAccess(await notificationAccess());
 88|     }
 89|     await schedule(next);
 90|   };
 91| 
 92|   const askPermission = async () => {
 93|     setAsking(true);
 94|     try {
 95|       await ensurePermission().catch(() => false);
 96|       const now = await notificationAccess();
 97|       setAccess(now);
 98|       if (now === 'granted') await schedule(reminders);
 99|     } finally {
100|       setAsking(false);
101|     }
102|   };
103| 
104|   const anyOn = reminders.breakfast.enabled || reminders.lunch.enabled || reminders.dinner.enabled || reminders.water.enabled;
105|   const dayNames = useMemo(() => {
106|     // 4 October 2026 is a Sunday: day d of the week is the 4th + d.
107|     const of = (style: 'short' | 'long') => WEEK.map((d) => new Intl.DateTimeFormat(locale, { weekday: style }).format(new Date(2026, 9, 4 + d)));
108|     return { short: of('short'), long: of('long') };
109|   }, [locale]);
110| 
111|   /** Why a reminder that is on won't go off, or null when it will. */
112|   const blockedReason = (minutes: number | null): string | null => {
113|     if (access === 'unavailable') return t('reminders.status.web');
114|     if (access && access !== 'granted') return t('reminders.status.noPermission');
115|     if (minutes !== null && inQuietHours(minutes, reminders.quiet)) return t('reminders.status.inQuiet');
116|     return null;
117|   };
118| 
119|   const shiftMeal = (meal: Meal, delta: number) => {
120|     const r = reminders[meal];
121|     const total = wrap(r.hour * 60 + r.minute + delta);
122|     apply({ ...reminders, [meal]: { ...r, hour: Math.floor(total / 60), minute: total % 60 } }, false);
123|   };
124|   const shiftQuiet = (edge: 'start' | 'end', delta: number) =>
125|     apply({ ...reminders, quiet: { ...reminders.quiet, [edge]: wrap(reminders.quiet[edge] + delta) } }, false);
126|   const toggleDay = (day: number) => {
127|     const has = reminders.days.includes(day);
128|     if (has && reminders.days.length === 1) return;
129|     const days = has ? reminders.days.filter((d) => d !== day) : [...reminders.days, day].sort((a, b) => a - b);
130|     apply({ ...reminders, days }, false);
131|   };
132| 
133|   return (
134|     <Screen>
135|       <PageHeader title={t('reminders.title')} subtitle={t('reminders.subtitle')} />
136| 
137|       <AccessCard access={access} anyOn={anyOn} planned={planned} asking={asking} onAsk={askPermission} />
138|       {failed && <ErrorNote text={t('reminders.scheduleError')} onRetry={() => schedule(reminders)} retryLabel={t('common.retry')} />}
139| 
140|       <SectionTitle
141|         right={
142|           // As on board 5: opens the first meal's time; each row also opens its own.
143|           <Pressable
144|             onPress={() => setOpen(MEALS[0])}
145|             accessibilityRole="button"
146|             style={({ pressed }) => ({ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 2, opacity: pressed ? 0.6 : 1 })}
147|           >
148|             <Text style={{ color: c.primary, fontSize: typeSize('label'), fontWeight: '600' }}>{t('reminders.editTimes')}</Text>
149|             <Ionicons name="chevron-forward" size={16} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
150|           </Pressable>
151|         }
152|       >
153|         {t('reminders.meals')}
154|       </SectionTitle>
155|       <Card style={{ paddingVertical: spacing.xs }}>
156|         {MEALS.map((meal, i) => {
157|           const r = reminders[meal];
158|           const name = t(`meals.${meal}`);
159|           return (
160|             <View key={meal}>
161|               {i > 0 && <Divider />}
162|               <ReminderRow
163|                 icon="restaurant-outline"
164|                 image={MEAL_OBJECT[meal].row}
165|                 title={name}
166|                 value={formatTime(r.hour, r.minute)}
167|                 on={r.enabled}
168|                 warning={r.enabled ? blockedReason(r.hour * 60 + r.minute) : null}
169|                 switchLabel={t('reminders.mealA11y', { meal: name })}
170|                 onToggle={(on) => apply({ ...reminders, [meal]: { ...r, enabled: on } }, on)}
171|                 editLabel={t('reminders.editTime', { what: name })}
172|                 expanded={open === meal}
173|                 onExpand={() => setOpen(open === meal ? null : meal)}
174|               >
175|                 <TimeStepper
176|                   label={t('reminders.time')}
177|                   value={formatTime(r.hour, r.minute)}
178|                   earlierLabel={t('reminders.earlier', { meal: name })}
179|                   laterLabel={t('reminders.later', { meal: name })}
180|                   onEarlier={() => shiftMeal(meal, -15)}
181|                   onLater={() => shiftMeal(meal, 15)}
182|                 />
183|               </ReminderRow>
184|             </View>
185|           );
186|         })}
187|       </Card>
188| 
189|       <SectionTitle>{t('reminders.water')}</SectionTitle>
190|       <Card style={{ paddingVertical: spacing.xs }}>
191|         <ReminderRow
192|           icon="water-outline"
193|           image={TANDA3_OBJECTS.inv21.row}
194|           title={t('macros.water')}
195|           value={t('reminders.waterValue', { hours: reminders.water.everyHours, from: formatTime(WATER_FROM, 0), to: formatTime(WATER_TO, 0) })}
196|           on={reminders.water.enabled}
197|           warning={reminders.water.enabled ? blockedReason(null) : null}
198|           switchLabel={t('reminders.waterA11y')}
199|           onToggle={(on) => apply({ ...reminders, water: { ...reminders.water, enabled: on } }, on)}
200|           editLabel={t('reminders.editWater')}
201|           expanded={open === 'water'}
202|           onExpand={() => setOpen(open === 'water' ? null : 'water')}
203|         >
204|           <View style={{ gap: spacing.sm }}>
205|             <Text style={{ color: c.text, fontSize: font.small, fontWeight: '600' }}>{t('reminders.frequency')}</Text>
206|             <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
207|               {WATER_EVERY.map((h) => (
208|                 <Chip
209|                   key={h}
210|                   label={t('reminders.everyHours', { hours: h })}
211|                   selected={reminders.water.everyHours === h}
212|                   onPress={() => apply({ ...reminders, water: { ...reminders.water, everyHours: h } }, false)}
213|                 />
214|               ))}
215|             </View>
216|             <Small>{t('reminders.waterStops')}</Small>
217|           </View>
218|         </ReminderRow>
219|       </Card>
220| 
221|       {(FEATURES.plansPreview || FEATURES.plansStore) && (
222|         <>
223|           <SectionTitle>{t('reminders.reto')}</SectionTitle>
224|           <Card style={{ paddingVertical: spacing.xs }}>
225|             {/* The running challenge's tip each day at 8:00 (src/lib/retoTips.ts); on by default, asks like the others. */}
226|             <ReminderRow
227|               icon="trophy-outline"
228|               title={t('reminders.retoTips')}
229|               value={t('reminders.retoTipsValue', { time: hm(retoTipMinutes(reminders.quiet)) })}
230|               on={reminders.retoTips}
231|               warning={reminders.retoTips ? blockedReason(null) : null}
232|               switchLabel={t('reminders.retoTipsA11y')}
233|               onToggle={(on) => apply({ ...reminders, retoTips: on }, on)}
234|             />
235|           </Card>
236|         </>
237|       )}
238| 
239|       <Card style={{ paddingVertical: spacing.xs }}>
240|         <ReminderRow
241|           icon="moon-outline"
242|           image={TANDA3_OBJECTS.inv45.row}
243|           title={t('reminders.quiet')}
244|           value={`${hm(reminders.quiet.start)} – ${hm(reminders.quiet.end)}`}
245|           on={reminders.quiet.enabled}
246|           warning={null}
247|           switchLabel={t('reminders.quietA11y')}
248|           onToggle={(on) => apply({ ...reminders, quiet: { ...reminders.quiet, enabled: on } }, false)}
249|           editLabel={t('reminders.editQuiet')}
250|           expanded={open === 'quiet'}
251|           onExpand={() => setOpen(open === 'quiet' ? null : 'quiet')}
252|         >
253|           <View style={{ gap: spacing.sm }}>
254|             <TimeStepper
255|               label={t('reminders.quietStart')}
256|               value={hm(reminders.quiet.start)}
257|               earlierLabel={t('reminders.quietEarlier', { edge: t('reminders.quietStart') })}
258|               laterLabel={t('reminders.quietLater', { edge: t('reminders.quietStart') })}
259|               onEarlier={() => shiftQuiet('start', -30)}
260|               onLater={() => shiftQuiet('start', 30)}
261|             />
262|             <TimeStepper
263|               label={t('reminders.quietEnd')}
264|               value={hm(reminders.quiet.end)}
265|               earlierLabel={t('reminders.quietEarlier', { edge: t('reminders.quietEnd') })}
266|               laterLabel={t('reminders.quietLater', { edge: t('reminders.quietEnd') })}
267|               onEarlier={() => shiftQuiet('end', -30)}
268|               onLater={() => shiftQuiet('end', 30)}
269|             />
270|             <Small>{t('reminders.quietHint')}</Small>
271|           </View>
272|         </ReminderRow>
273|       </Card>
274| 
275|       <SectionTitle>{t('reminders.days')}</SectionTitle>
276|       <Card style={{ gap: spacing.md }}>
277|         <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
278|           {WEEK.map((d, i) => (
279|             <Chip key={d} label={dayNames.short[i]} selected={reminders.days.includes(d)} onPress={() => toggleDay(d)} accessibilityLabel={dayNames.long[i]} />
280|           ))}
281|         </View>
282|         <Small>{reminders.days.length === 7 ? t('reminders.daysAll') : t('reminders.daysSome')}</Small>
283|       </Card>
284| 
285|       <InfoNote icon="time-outline" image={TANDA3_OBJECTS.inv46.row} title={t('reminders.routineTitle')} text={t('reminders.routineText')} />
286| 
287|       <View style={{ gap: spacing.sm }}>
288|         <Pressable
289|           onPress={() => setHelpOpen((v) => !v)}
290|           accessibilityRole="button"
291|           accessibilityState={{ expanded: helpOpen }}
292|           style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 48, opacity: pressed ? 0.6 : 1 })}
293|         >
294|           <Ionicons name="help-circle-outline" size={20} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
295|           <Text style={{ flex: 1, color: c.primary, fontSize: font.body, fontWeight: '600' }}>{t('reminders.howTitle')}</Text>
296|           <Ionicons name={helpOpen ? 'chevron-up' : 'chevron-down'} size={18} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
297|         </Pressable>
298|         {helpOpen && (
299|           <Card style={{ gap: spacing.sm }}>
300|             {(t('reminders.how', { returnObjects: true, zone: (planned?.zone ?? deviceTimeZone()).replace(/_/g, ' ') }) as string[]).map((line) => (
301|               <View key={line} style={{ flexDirection: 'row', gap: spacing.sm }}>
302|                 <Text style={{ color: c.textMuted, fontSize: font.body }}>•</Text>
303|                 <Text style={{ flex: 1, color: c.textMuted, fontSize: font.body }}>{line}</Text>
304|               </View>
305|             ))}
306|           </Card>
307|         )}
308|       </View>
309|     </Screen>
310|   );
311| }
312| 
313| /** Top card: can reminders go off on this phone, and how many are really scheduled. */
314| function AccessCard({
315|   access,
316|   anyOn,
317|   planned,
318|   asking,
319|   onAsk,
320| }: {
321|   access: NotificationAccess | null;
322|   anyOn: boolean;
323|   planned: PlannedInfo | null;
324|   asking: boolean;
325|   onAsk: () => void;
326| }) {
327|   const { t } = useTranslation();
328|   const c = useColors();
329|   if (access === null) return null;
330|   if (access === 'unavailable') return <InfoNote tone="peach" icon="notifications-off-outline" title={t('reminders.access.webTitle')} text={t('reminders.access.webText')} />;
331|   if (access === 'granted') {
332|     const text = !anyOn ? t('reminders.access.noneOn') : planned && planned.count > 0 ? t('reminders.access.planned', { count: planned.count }) : t('reminders.access.nothingPlanned');
333|     return <InfoNote icon="notifications-outline" title={t('reminders.access.grantedTitle')} text={text} />;
334|   }
335|   const blocked = access === 'blocked';
336|   return (
337|     <View style={{ gap: spacing.md, padding: spacing.lg, borderRadius: radius.xl, backgroundColor: c.primarySoft }} accessibilityLiveRegion="polite">
338|       <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center' }}>
339|         <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' }}>
340|           <Ionicons name={blocked ? 'notifications-off-outline' : 'notifications-outline'} size={24} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
341|         </View>
342|         <View style={{ flex: 1, gap: 2 }}>
343|           <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>
344|             {t(blocked ? 'reminders.access.blockedTitle' : 'reminders.access.offTitle')}
345|           </Text>
346|           <Text style={{ color: c.textMuted, fontSize: font.meta }}>{t(blocked ? 'reminders.access.blockedText' : 'reminders.access.offText')}</Text>
347|         </View>
348|       </View>
349|       {blocked ? (
350|         <Button title={t('reminders.access.openSettings')} icon="settings-outline" onPress={() => Linking.openSettings().catch(() => {})} />
351|       ) : (
352|         <Button title={t('reminders.access.activate')} icon="notifications-outline" loading={asking} disabled={asking} onPress={onAsk} />
353|       )}
354|     </View>
355|   );
356| }
357| 
358| function ReminderRow({
359|   icon,
360|   image,
361|   title,
362|   value,
363|   on,
364|   warning,
365|   switchLabel,
366|   onToggle,
367|   editLabel,
368|   expanded,
369|   onExpand,
370|   children,
371| }: {
372|   icon: IconName;
373|   /** An approved object picture (decorative, 56 dp) in place of the icon. */
374|   image?: ImageSourcePropType;
375|   title: string;
376|   value: string;
377|   on: boolean;
378|   /** Why it won't go off even though it's on. */
379|   warning: string | null;
380|   switchLabel: string;
381|   onToggle: (on: boolean) => void;
382|   /** Without them, the row has only its switch (nothing to edit). */
383|   editLabel?: string;
384|   expanded?: boolean;
385|   onExpand?: () => void;
386|   children?: ReactNode;
387| }) {
388|   const c = useColors();
389|   return (
390|     <View style={{ paddingVertical: spacing.sm, gap: spacing.sm }}>
391|       <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 56 }}>
392|         {image ? (
393|           <DecorImage source={image} />
394|         ) : (
395|           <Ionicons name={icon} size={24} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
396|         )}
397|         <View style={{ flex: 1, gap: 2, marginLeft: image ? 0 : spacing.xs }}>
398|           <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{title}</Text>
399|           <Text style={{ color: c.textMuted, fontSize: font.meta }}>{value}</Text>
400|           {warning && (
401|             <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
402|               <Ionicons name="alert-circle-outline" size={14} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
403|               <Text style={{ flex: 1, color: c.primary, fontSize: font.small, fontWeight: '600' }}>{warning}</Text>
404|             </View>
405|           )}
406|         </View>
407|         <Switch
408|           value={on}
409|           onValueChange={onToggle}
410|           trackColor={{ true: c.primary, false: c.border }}
411|           {...SWITCH_THUMB}
412|           accessibilityLabel={[switchLabel, value, warning].filter(Boolean).join(', ')}
413|         />
414|         {editLabel && onExpand && (
415|           <IconButton icon={expanded ? 'chevron-up' : 'chevron-forward'} label={editLabel} color={c.textMuted} size={20} onPress={onExpand} />
416|         )}
417|       </View>
418|       {expanded && children && <View style={{ paddingLeft: spacing.xl + spacing.xs, paddingBottom: spacing.sm }}>{children}</View>}
419|     </View>
420|   );
421| }
422| 
423| function TimeStepper({
424|   label,
425|   value,
426|   earlierLabel,
427|   laterLabel,
428|   onEarlier,
429|   onLater,
430| }: {
431|   label: string;
432|   value: string;
433|   earlierLabel: string;
434|   laterLabel: string;
435|   onEarlier: () => void;
436|   onLater: () => void;
437| }) {
438|   const c = useColors();
439|   return (
440|     <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
441|       <Text style={{ flex: 1, color: c.text, fontSize: font.small, fontWeight: '600' }}>{label}</Text>
442|       <IconButton icon="remove-circle-outline" label={earlierLabel} onPress={onEarlier} />
443|       <Text accessibilityLiveRegion="polite" style={{ color: c.text, fontSize: font.large, fontWeight: '600', minWidth: 64, textAlign: 'center' }}>
444|         {value}
445|       </Text>
446|       <IconButton icon="add-circle-outline" label={laterLabel} onPress={onLater} />
447|     </View>
448|   );
449| }
```

### FILE: src/components/CheckInReminderCard.tsx (commit f58d2c93)
```tsx
  1| import { useEffect, useMemo, useRef, useState } from 'react';
  2| import { useTranslation } from 'react-i18next';
  3| import { Switch, View } from 'react-native';
  4| 
  5| import { currentLocale } from '../i18n';
  6| import { checkinReminderPlan, loadCheckinReminder, saveCheckinReminder } from '../lib/checkinReminderSource';
  7| import { DEFAULT_CHECKIN_REMINDER, outsideQuiet, type CheckinReminder } from '../lib/checkinReminder';
  8| import { formatTime } from '../lib/format';
  9| import { applyReminders, ensurePermission, notificationAccess, reminderTexts, type NotificationAccess } from '../lib/notifications';
 10| import { inQuietHours } from '../lib/reminderPlan';
 11| import { useApp } from '../store/app';
 12| import { spacing, type, useColors } from '../theme';
 13| import { Text } from './typography';
 14| import { Card, Chip, IconButton, Small } from './ui';
 15| 
 16| const DAY = 24 * 60;
 17| const WEEK = [1, 2, 3, 4, 5, 6, 0];
 18| 
 19| /**
 20|  * «Recordatorio semanal» of the check-in (audit point 60): on by default, on the plan's start weekday at 10:00; the
 21|  * client picks another day and time. It never goes off in the rest time (it moves to its end, and the card says so).
 22|  * A local notification with no content; saved on this phone only.
 23|  */
 24| export function CheckInReminderCard() {
 25|   const { t } = useTranslation();
 26|   const c = useColors();
 27|   const locale = currentLocale();
 28|   const quiet = useApp((s) => s.reminders.quiet);
 29|   const [settings, setSettings] = useState<CheckinReminder | null>(null);
 30|   const [access, setAccess] = useState<NotificationAccess | null>(null);
 31|   const [planned, setPlanned] = useState<boolean | null>(null);
 32|   const alive = useRef(true);
 33| 
 34|   useEffect(() => {
 35|     alive.current = true;
 36|     void loadCheckinReminder()
 37|       .then((s) => alive.current && setSettings(s))
 38|       .catch(() => alive.current && setSettings({ ...DEFAULT_CHECKIN_REMINDER }));
 39|     void notificationAccess().then((a) => alive.current && setAccess(a));
 40|     return () => {
 41|       alive.current = false;
 42|     };
 43|   }, []);
 44| 
 45|   useEffect(() => {
 46|     if (!settings) return;
 47|     void checkinReminderPlan(new Date(), quiet)
 48|       .then((times) => alive.current && setPlanned(times.length > 0 || !settings.enabled))
 49|       .catch(() => alive.current && setPlanned(null));
 50|   }, [settings, quiet]);
 51| 
 52|   const dayNames = useMemo(() => {
 53|     // 4 October 2026 is a Sunday: day d of the week is the 4th + d.
 54|     const of = (style: 'short' | 'long') => WEEK.map((d) => new Intl.DateTimeFormat(locale, { weekday: style }).format(new Date(2026, 9, 4 + d)));
 55|     return { short: of('short'), long: of('long') };
 56|   }, [locale]);
 57| 
 58|   if (!settings) return null;
 59| 
 60|   const apply = async (next: CheckinReminder, ask: boolean) => {
 61|     setSettings(next);
 62|     try {
 63|       await saveCheckinReminder(next);
 64|       if (ask && next.enabled && access === 'undetermined') setAccess((await ensurePermission()) ? 'granted' : await notificationAccess());
 65|       await applyReminders(useApp.getState().reminders, reminderTexts(t));
 66|     } catch {
 67|       // The setting is kept; the next planning (app start, diary change) schedules it.
 68|     }
 69|   };
 70| 
 71|   const shift = (delta: number) => {
 72|     const total = (settings.hour * 60 + settings.minute + delta + DAY) % DAY;
 73|     void apply({ ...settings, hour: Math.floor(total / 60), minute: total % 60 }, false);
 74|   };
 75| 
 76|   const minutes = settings.hour * 60 + settings.minute;
 77|   const moved = inQuietHours(minutes, quiet) ? outsideQuiet(new Date(2026, 0, 5, settings.hour, settings.minute), quiet) : null;
 78|   const warning =
 79|     access === 'unavailable'
 80|       ? t('checkin.reminder.web')
 81|       : access === 'blocked'
 82|         ? t('checkin.reminder.noPermission')
 83|         : moved
 84|           ? t('checkin.reminder.inQuiet', { time: formatTime(moved.getHours(), moved.getMinutes()) })
 85|           : null;
 86| 
 87|   return (
 88|     <Card style={{ gap: spacing.sm }}>
 89|       <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
 90|         <View style={{ flex: 1, gap: 2 }}>
 91|           <Text style={{ color: c.text, ...type.bodyStrong }} accessibilityRole="header">
 92|             {t('checkin.reminder.title')}
 93|           </Text>
 94|           <Small>{t('checkin.reminder.hint')}</Small>
 95|         </View>
 96|         <Switch value={settings.enabled} onValueChange={(on) => void apply({ ...settings, enabled: on }, on)} accessibilityLabel={t('checkin.reminder.on')} />
 97|       </View>
 98|       {settings.enabled && (
 99|         <>
100|           <Text style={{ color: c.text, ...type.label }}>{t('checkin.reminder.day')}</Text>
101|           <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
102|             <Chip label={t('checkin.reminder.planDay')} selected={settings.weekday === null} onPress={() => void apply({ ...settings, weekday: null }, false)} accessibilityLabel={t('checkin.reminder.planDayA11y')} />
103|             {WEEK.map((d, i) => (
104|               <Chip key={d} label={dayNames.short[i]!} selected={settings.weekday === d} onPress={() => void apply({ ...settings, weekday: d }, false)} accessibilityLabel={dayNames.long[i]} />
105|             ))}
106|           </View>
107|           <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
108|             <Text style={{ flex: 1, color: c.text, ...type.label }}>{t('checkin.reminder.time')}</Text>
109|             <IconButton icon="remove-circle-outline" label={t('checkin.reminder.earlier')} onPress={() => shift(-15)} />
110|             <Text accessibilityLiveRegion="polite" style={{ color: c.text, ...type.numMd, minWidth: 64, textAlign: 'center' }}>
111|               {formatTime(settings.hour, settings.minute)}
112|             </Text>
113|             <IconButton icon="add-circle-outline" label={t('checkin.reminder.later')} onPress={() => shift(15)} />
114|           </View>
115|           {warning ? <Small>{warning}</Small> : null}
116|           {planned === false && <Small>{t('checkin.reminder.noPlan')}</Small>}
117|         </>
118|       )}
119|     </Card>
120|   );
121| }
```

### FILE: src/components/CoachCard.tsx (commit b81cd5c0)
```tsx
 1| import { useTranslation } from 'react-i18next';
 2| import { StyleSheet, View } from 'react-native';
 3| import { Text } from './typography';
 4| 
 5| import { BRAND } from '../config';
 6| import { currentLocale } from '../i18n';
 7| import type { LiveMessage } from '../lib/coachMessages';
 8| import { toDateKey } from '../lib/dates';
 9| import { formatDateLong } from '../lib/format';
10| import { font, radius, spacing, useColors } from '../theme';
11| import { TANDA3_OBJECTS } from './approvedObjects';
12| import { Avatar, Button, DecorImage } from './ui';
13| 
14| /**
15|  * A message the coach sent from his panel, with his name, the «MF» badge (until there is a photo he
16|  * approves) and the date. It can be closed. Shown only when the feature is on and there is a message.
17|  */
18| export function CoachMessageCard({ message, onClose }: { message: LiveMessage; onClose: () => void }) {
19|   const { t } = useTranslation();
20|   const c = useColors();
21|   const date = formatDateLong(toDateKey(new Date(message.createdAt)), currentLocale());
22|   return (
23|     <View
24|       style={{
25|         backgroundColor: c.surface,
26|         borderRadius: radius.xl,
27|         borderWidth: StyleSheet.hairlineWidth,
28|         borderColor: c.border,
29|         padding: spacing.lg + 4,
30|         gap: spacing.md,
31|       }}
32|     >
33|       <View accessible accessibilityLabel={`${t('coachMsg.from', { name: BRAND.coachName })}, ${date}. ${message.text}`} style={{ gap: spacing.md }}>
34|         <Text style={{ color: c.textMuted, fontSize: font.meta, fontWeight: '600', letterSpacing: 1.4, textTransform: 'uppercase' }}>{t('coachMsg.eyebrow')}</Text>
35|         <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
36|           <Avatar initials={BRAND.coachInitials} size={44} />
37|           <View style={{ flex: 1 }}>
38|             <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{BRAND.coachName}</Text>
39|             <Text style={{ color: c.textMuted, fontSize: font.meta }}>{date}</Text>
40|           </View>
41|         </View>
42|         <Text style={{ color: c.text, fontSize: font.large, lineHeight: Math.round(font.large * 1.4) }}>{message.text}</Text>
43|       </View>
44|       <Button title={t('coachMsg.close')} variant="secondary" small onPress={onClose} style={{ alignSelf: 'flex-start' }} />
45|     </View>
46|   );
47| }
48| 
49| /** The reserve message of the day (when the coach didn't send one). */
50| export function CoachTipCard({ text }: { text: string }) {
51|   const { t } = useTranslation();
52|   const c = useColors();
53|   return (
54|     <View
55|       accessible
56|       accessibilityLabel={`${t('coachMsg.tipTitle')}. ${text}`}
57|       style={{
58|         flexDirection: 'row',
59|         gap: spacing.md,
60|         alignItems: 'flex-start',
61|         backgroundColor: c.surface,
62|         borderRadius: radius.xl,
63|         borderWidth: StyleSheet.hairlineWidth,
64|         borderColor: c.border,
65|         padding: spacing.lg,
66|       }}
67|     >
68|       <DecorImage source={TANDA3_OBJECTS.inv02.row} size={48} />
69|       <View style={{ flex: 1, gap: 2 }}>
70|         <Text style={{ color: c.primary, fontSize: font.small, fontWeight: '700', letterSpacing: 0.6, textTransform: 'uppercase' }}>{t('coachMsg.tipTitle')}</Text>
71|         <Text style={{ color: c.text, fontSize: font.body }}>{text}</Text>
72|       </View>
73|     </View>
74|   );
75| }
```

### FILE: src/components/chatUnavailable.tsx (commit b81cd5c0)
```tsx
  1| import { useTranslation } from 'react-i18next';
  2| import { Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
  3| import { useSafeAreaInsets } from 'react-native-safe-area-context';
  4| import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop, G, Text as SvgText } from 'react-native-svg';
  5| import { useState } from 'react';
  6| 
  7| import { edType, type, typeSize, useColors, useIsLight } from '../theme';
  8| import { DisplayText } from './editorial';
  9| import { ServiceBackBar } from './coachServicesEditorial';
 10| import { TANDA3_OBJECTS } from './approvedObjects';
 11| import { Text } from './typography';
 12| import { DecorImage } from './ui';
 13| 
 14| /**
 15|  * «Chat no disponible»: the status screen /chat shows while FEATURES.chat is off. Design by ChatGPT, approved by Marcos
 16|  * 28 Nov 2026 (assets/ui/editorial-premium-v1/chat-unavailable/). It promises no date, account, messages or purchase.
 17|  * The emblem is drawn here (SVG), not an image and not a conversation. Colors are the `ed*` tokens; only the emblem plate
 18|  * keeps the design's own mat greens.
 19|  */
 20| 
 21| const BUBBLE = 'M18 9h55c6 0 10 4 10 10v31c0 6-4 10-10 10H43L29 72V60H18c-6 0-10-4-10-10V19c0-6 4-10 10-10Z';
 22| 
 23| /** Two speech bubbles on a mat plate with a «−» badge: the design's emblem (146 box; 122 when compact). */
 24| export function ChatEmblem({ size }: { size: number }) {
 25|   const c = useColors();
 26|   const light = useIsLight();
 27|   const plate = light ? ['#faf5e7', '#e4e7d8', '#cbd4c4'] : ['#4a6153', '#263c33', '#1e322b'];
 28|   const lip = light ? '#a1afa0' : '#10231b';
 29|   const rim = light ? '#ffffffb8' : '#82938766';
 30|   const rearFill = light ? '#e4e7d8' : '#263b32';
 31|   const rearStroke = light ? '#75907b' : '#75907b';
 32|   const k = 74 / 92; // the bubbles are drawn on a 92 x 78 grid and shown at 74 x 64
 33|   return (
 34|     <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ alignSelf: 'center', width: size, height: size + 6 }}>
 35|       <Svg width={size} height={size + 6} viewBox="0 0 146 152">
 36|         <Defs>
 37|           <LinearGradient id="plate" x1="0" y1="0" x2="1" y2="1">
 38|             <Stop offset="0" stopColor={plate[0]} />
 39|             <Stop offset="0.64" stopColor={plate[1]} />
 40|             <Stop offset="1" stopColor={plate[2]} />
 41|           </LinearGradient>
 42|         </Defs>
 43|         <G rotation={-3} origin="73, 73">
 44|           <Rect x="0" y="4" width="146" height="146" rx="42" fill={lip} />
 45|           <Rect x="0.5" y="0.5" width="145" height="145" rx="41.5" fill="url(#plate)" stroke={rim} />
 46|           {/* inner light, top left */}
 47|           <Path d="M20 6h46" stroke="#ffffff" strokeOpacity={light ? 0.6 : 0.2} strokeWidth="2" strokeLinecap="round" />
 48|           <G x="19" y="21.5">
 49|             <G rotation={-8} origin={`${4 + 37}, ${9 + 32}`} x="4" y="9">
 50|               <Path d={BUBBLE} transform={`scale(${k})`} fill={rearFill} stroke={rearStroke} strokeWidth={5} strokeLinejoin="round" />
 51|             </G>
 52|             <G x="34" y="26">
 53|               <Path d={BUBBLE} transform={`translate(0 2) scale(${k})`} fill="#10271c" fillOpacity={0.2} />
 54|               <Path d={BUBBLE} transform={`scale(${k})`} fill={c.edCard} stroke={c.text} strokeWidth={5} strokeLinejoin="round" />
 55|             </G>
 56|             <Circle cx="92" cy="72" r="14" fill={c.edPeach} stroke={c.edCard} strokeWidth="2" />
 57|             <SvgText x="92" y="79" fontSize="21" fontWeight="600" fill={light ? c.edCard : c.edBackground} textAnchor="middle">
 58|               −
 59|             </SvgText>
 60|           </G>
 61|         </G>
 62|       </Svg>
 63|     </View>
 64|   );
 65| }
 66| 
 67| export function ChatUnavailable({ onServices }: { onServices: () => void }) {
 68|   const { t } = useTranslation();
 69|   const c = useColors();
 70|   const light = useIsLight();
 71|   const insets = useSafeAreaInsets();
 72|   const { width } = useWindowDimensions();
 73|   const compact = width < 340;
 74|   // The two serif titles are the h1 and h2 roles (h1 a little smaller on the narrowest phones).
 75|   const h1 = typeSize('h1');
 76|   const [focused, setFocused] = useState(false);
 77|   const [pressed, setPressed] = useState(false);
 78|   const buttonBg = light ? c.text : c.edPeach;
 79|   const buttonInk = light ? c.edCard : c.edBackground;
 80|   const lip = light ? '#0d2a23' : '#a47362';
 81| 
 82|   return (
 83|     <View style={{ flex: 1, backgroundColor: c.edBackground, paddingTop: insets.top }}>
 84|       <ServiceBackBar />
 85|       <ScrollView
 86|         style={{ flex: 1 }}
 87|         contentContainerStyle={{ paddingHorizontal: compact ? 16 : 22, paddingTop: compact ? 21 : 28, paddingBottom: 26 }}
 88|       >
 89|         <Text accessible={false} style={[{ color: c.edPeach, textTransform: 'uppercase', marginBottom: 10 }, edType('overline')]}>
 90|           {t('chatUnavailable.eyebrow')}
 91|         </Text>
 92|         <DisplayText accessibilityRole="header" style={[{ color: c.text }, type.h1, { fontSize: compact ? Math.round(h1 * (37 / 43)) : h1, paddingBottom: 0, marginBottom: 13 }]}>
 93|           {t('chatUnavailable.title')}
 94|         </DisplayText>
 95|         <Text style={[{ color: c.edMuted, marginBottom: 27 }, edType('body')]}>{t('chatUnavailable.lede')}</Text>
 96| 
 97|         <View
 98|           style={{
 99|             borderRadius: 23,
100|             borderWidth: 1,
101|             borderColor: c.edBorder,
102|             backgroundColor: c.edCard,
103|             paddingTop: compact ? 18 : 22,
104|             paddingHorizontal: compact ? 17 : 21,
105|             paddingBottom: compact ? 17 : 18,
106|             minHeight: compact ? 383 : 392,
107|             overflow: 'hidden',
108|             boxShadow: light ? `inset 0 1px 0 #ffffff99, 0 2px 0 ${c.edBorder}, 0 11px 25px #183e3314` : 'inset 0 1px 0 #ffffff22, 0 2px 0 #0a1511, 0 12px 26px #0005',
109|           }}
110|         >
111|           <View style={{ marginTop: 2, marginBottom: compact ? 17 : 18 }}>
112|             <View style={{ alignSelf: 'center' }}>
113|               <DecorImage source={TANDA3_OBJECTS.inv27.empty.size2x} size={compact ? 122 : 146} />
114|             </View>
115|           </View>
116|           <Text style={[{ color: c.edPeach, textTransform: 'uppercase', marginBottom: 7 }, edType('overline')]}>{t('chatUnavailable.stateLabel')}</Text>
117|           <DisplayText accessibilityRole="header" style={[{ color: c.text, marginBottom: 9 }, type.h2]}>
118|             {t('chatUnavailable.stateTitle')}
119|           </DisplayText>
120|           <Text style={[{ color: c.edMuted, marginBottom: 15 }, edType('note')]}>{t('chatUnavailable.detail')}</Text>
121|           <View style={{ height: 1, backgroundColor: c.edBorder, marginBottom: 12 }} />
122|           <View accessible style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: 12 }}>
123|             <Text style={[{ color: c.text }, edType('label')]}>{t('chatUnavailable.featureLabel')}</Text>
124|             <Text style={[{ color: c.edPeach, textAlign: 'right', fontWeight: '600' }, edType('label')]}>{t('chatUnavailable.featureValue')}</Text>
125|           </View>
126|         </View>
127|       </ScrollView>
128| 
129|       <View
130|         style={{
131|           borderTopWidth: 1,
132|           borderTopColor: c.edBorder,
133|           backgroundColor: c.edBackground,
134|           paddingHorizontal: compact ? 16 : 22,
135|           paddingTop: compact ? 12 : 14,
136|           paddingBottom: (compact ? 15 : 19) + insets.bottom,
137|         }}
138|       >
139|         <Pressable
140|           onPress={onServices}
141|           onPressIn={() => setPressed(true)}
142|           onPressOut={() => setPressed(false)}
143|           onFocus={() => setFocused(true)}
144|           onBlur={() => setFocused(false)}
145|           accessibilityRole="button"
146|           accessibilityLabel={t('chatUnavailable.button')}
147|           style={{
148|             minHeight: 56,
149|             borderRadius: 15,
150|             backgroundColor: buttonBg,
151|             borderWidth: 1,
152|             borderColor: lip,
153|             borderBottomWidth: pressed ? 2 : 4,
154|             marginTop: pressed ? 2 : 0,
155|             paddingHorizontal: 17,
156|             paddingVertical: 12,
157|             flexDirection: 'row',
158|             alignItems: 'center',
159|             justifyContent: 'center',
160|             gap: 8,
161|             outlineWidth: focused ? 3 : 0,
162|             outlineStyle: 'solid',
163|             outlineColor: c.edPeach,
164|             outlineOffset: 3,
165|           }}
166|         >
167|           <Svg width={19} height={19} viewBox="0 0 24 24" fill="none" stroke={buttonInk} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
168|             <Path d="m14 5-7 7 7 7" />
169|           </Svg>
170|           <Text style={[{ color: buttonInk, textAlign: 'center', flexShrink: 1 }, type.button, { fontWeight: '600' }]}>{t('chatUnavailable.button')}</Text>
171|         </Pressable>
172|       </View>
173|     </View>
174|   );
175| }
```

### FILE: src/components/chatView.tsx (commit f4f3a815)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { useState, type ReactNode } from 'react';
  3| import { useTranslation } from 'react-i18next';
  4| import { ActivityIndicator, Pressable, ScrollView, useWindowDimensions, View, type StyleProp, type ViewStyle } from 'react-native';
  5| 
  6| import type { MicAccess } from '../lib/chatAudio';
  7| import type { ChatMessage } from '../lib/chatClient';
  8| import { TEXT_MAX_CHARS } from '../lib/chatPayload';
  9| import { formatSize } from '../lib/chatPdf';
 10| import { checkInDisplayText } from '../lib/checkin';
 11| import { COACH_HOURS, type CoachOpening } from '../lib/planDelivery';
 12| import { BRAND } from '../config';
 13| import { CONTENT_MAX_WIDTH, font, readingWidth, screenPadding, type, typeSize, useColors, useIsLight } from '../theme';
 14| import { DisplayText } from './editorial';
 15| import { Text, TextInput } from './typography';
 16| import { SwitchRow } from './ui';
 17| 
 18| /*
 19|  * Look of the chat with the coach (approved screens 35, 36, 46 to 50 and 61 of Session 2, 27 Nov 2026): flat editorial page,
 20|  * a «Privacidad y avisos» row, rounded bubbles, a field and two buttons. This file only draws; the logic (encryption,
 21|  * polling, sending, voice notes) stays in src/app/chat.tsx and src/lib/chat*.ts. Colors come from the theme's `ed*` tokens.
 22|  */
 23| 
 24| export type ChatViewState = 'loading' | 'no_account' | 'plan_required' | 'off' | 'ready' | 'error' | 'key_changed';
 25| /** What the last tap on a PDF ended in: shown under the conversation. */
 26| export type ChatPdfNote = 'error' | 'unavailable' | 'saved' | null;
 27| export type ChatAudioNote = 'error' | 'empty' | 'too_long' | 'too_big' | null;
 28| 
 29| export type ChatViewProps = {
 30|   state: ChatViewState;
 31|   /** Who attends this client (audit point 65: Marcos or Génesis), as the server says; else BRAND.coachName. */
 32|   coachName?: string;
 33|   /** With state 'key_changed': which warning (i18n key) and the safety code of the key the server offered. */
 34|   keyNotice?: { text: string; code: string | null } | null;
 35|   messages: ChatMessage[];
 36|   locale: string;
 37|   text: string;
 38|   onChangeText: (value: string) => void;
 39|   sending: boolean;
 40|   sendError: boolean;
 41|   /** A sealed retry can be resumed after restart even with an empty composer. */
 42|   hasPendingText?: boolean;
 43|   /** Voice notes and notifications exist only in the phone app, not on the web. */
 44|   canRecord: boolean;
 45|   canNotify: boolean;
 46|   recording: boolean;
 47|   recordingLine: string;
 48|   micAccess: MicAccess | null;
 49|   audioNote: ChatAudioNote;
 50|   playingSeq: number | null;
 51|   /** The PDF being downloaded (its seq), and how the last PDF action ended. */
 52|   pdfBusySeq: number | null;
 53|   pdfNote: ChatPdfNote;
 54|   chatPush: boolean;
 55|   pushNote: 'denied' | 'failed' | null;
 56|   onSend: () => void;
 57|   onRetryLoad: () => void;
 58|   onGoSettings: () => void;
 59|   onWhatsApp: () => void;
 60|   onCheckin: () => void;
 61|   onTogglePush: (on: boolean) => void;
 62|   onRecord: () => void;
 63|   onStopSend: () => void;
 64|   onCancelRecording: () => void;
 65|   onListen: (m: ChatMessage) => void;
 66|   onViewPdf: (m: ChatMessage) => void;
 67|   onSavePdf: (m: ChatMessage) => void;
 68|   /** Older history is loaded on demand (the chat opens with the most recent window only). */
 69|   hasOlder?: boolean;
 70|   onLoadOlder?: () => void;
 71|   onGoPlans: () => void;
 72|   onOpenPhoneSettings: () => void;
 73|   /** Outside coach hours (L2-06): when they open again (src/lib/planDelivery.ts, nextCoachOpening); null within hours. */
 74|   nextOpening?: CoachOpening | null;
 75| };
 76| 
 77| type Tone = 'primary' | 'secondary' | 'quiet';
 78| 
 79| /** A button of the chat: ink (primary), outlined (secondary) or an underlined link (quiet). At least 52 high. */
 80| function ChatButton({
 81|   title,
 82|   onPress,
 83|   tone = 'primary',
 84|   icon,
 85|   disabled,
 86|   busy,
 87|   style,
 88|   accessibilityLabel,
 89| }: {
 90|   title: string;
 91|   onPress: () => void;
 92|   tone?: Tone;
 93|   icon?: keyof typeof Ionicons.glyphMap;
 94|   disabled?: boolean;
 95|   busy?: boolean;
 96|   style?: StyleProp<ViewStyle>;
 97|   accessibilityLabel?: string;
 98| }) {
 99|   const c = useColors();
100|   const light = useIsLight();
101|   const edge = light ? '#0F3028' : '#D1C9BB';
102|   const off = !!disabled && !busy;
103|   const bg = off ? c.edChart : tone === 'primary' ? c.text : tone === 'secondary' ? c.edCard : 'transparent';
104|   const fg = off ? c.edMuted : tone === 'primary' ? c.edBackground : c.text;
105|   const border = off ? c.edBorder : tone === 'primary' ? edge : tone === 'secondary' ? c.controlBorder : 'transparent';
106|   return (
107|     <Pressable
108|       onPress={onPress}
109|       disabled={disabled || busy}
110|       accessibilityRole="button"
111|       accessibilityLabel={accessibilityLabel ?? title}
112|       accessibilityState={{ disabled: !!disabled || !!busy, busy: !!busy }}
113|       style={({ pressed }) => [
114|         {
115|           minHeight: tone === 'quiet' ? 52 : 54,
116|           paddingHorizontal: 16,
117|           paddingVertical: 13,
118|           borderRadius: 13,
119|           borderWidth: 1,
120|           borderBottomWidth: tone === 'quiet' || off ? 1 : 2,
121|           borderColor: border,
122|           backgroundColor: bg,
123|           flexDirection: 'row',
124|           alignItems: 'center',
125|           justifyContent: 'center',
126|           gap: 9,
127|           opacity: pressed ? 0.8 : 1,
128|         },
129|         style,
130|       ]}
131|     >
132|       {busy ? <ActivityIndicator color={fg} /> : icon ? <Ionicons name={icon} size={22} color={fg} /> : null}
133|       <Text
134|         style={[
135|           { color: fg, ...type.button, textAlign: 'center', flexShrink: 1 },
136|           tone === 'quiet' ? { textDecorationLine: 'underline' } : null,
137|         ]}
138|       >
139|         {title}
140|       </Text>
141|     </Pressable>
142|   );
143| }
144| 
145| /** A note with a terracotta rule on its left, as in the approved designs. `error` also colors the text. */
146| function Notice({ children, error }: { children: ReactNode; error?: boolean }) {
147|   const c = useColors();
148|   return (
149|     <View
150|       accessibilityRole={error ? 'alert' : undefined}
151|       style={{ paddingVertical: 12, paddingLeft: 14, borderLeftWidth: 2, borderLeftColor: c.edPeach }}
152|     >
153|       <Text style={{ color: error ? c.edPeach : c.edMuted, ...type.body }}>{children}</Text>
154|     </View>
155|   );
156| }
157| 
158| /** The page title and the coach line under it. */
159| function Head({ coachName, nextOpening }: { coachName: string; nextOpening?: CoachOpening | null }) {
160|   const { t } = useTranslation();
161|   const c = useColors();
162|   const { width } = useWindowDimensions();
163|   const k = font.body / 16;
164|   const size = Math.round((width < 340 ? 32 : 36) * k);
165|   return (
166|     <View style={{ gap: 7, marginBottom: 22 }}>
167|       <DisplayText accessibilityRole="header" style={{ color: c.text, fontSize: size, lineHeight: Math.round(size * 1.1), letterSpacing: -0.025 * size }}>
168|         {t('chat.headTitle')}
169|       </DisplayText>
170|       <Text style={{ color: c.edMuted, ...type.body }}>{`${coachName} · ${t('coach.role')}`}</Text>
171|       {/* Coach hours (owner, 7 December 2026): the client knows when an answer can be expected. */}
172|       <Text style={{ color: c.edMuted, ...type.caption }}>{t('chat.hours')}</Text>
173|       {/* Outside hours (L2-06): when the coach is back, in Dominican time. It never promises when the answer arrives. */}
174|       {nextOpening ? (
175|         <Text testID="chat-off-hours" style={{ color: c.text, ...type.caption }}>
176|           {t('chat.offHours', {
177|             when: nextOpening.today ? t('chat.offHoursToday') : t(`chat.offHoursDay${nextOpening.drDay}`),
178|             time: `${nextOpening.drDay === 6 ? COACH_HOURS.saturday.open : COACH_HOURS.open}:00`,
179|           })}
180|         </Text>
181|       ) : null}
182|     </View>
183|   );
184| }
185| 
186| /** Icon tile, title, text and one action: «Próximamente», «Vincula tu cuenta» and «No se pudo cargar el chat». */
187| function StateBlock({ icon, title, text, action }: { icon: keyof typeof Ionicons.glyphMap; title: string; text: string; action: ReactNode }) {
188|   const c = useColors();
189|   return (
190|     <View style={{ gap: 12, marginTop: 26, alignItems: 'stretch' }}>
191|       <View
192|         accessibilityElementsHidden
193|         importantForAccessibility="no-hide-descendants"
194|         style={{ height: 42, width: 42, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: c.edBorder, borderRadius: 12, backgroundColor: c.edCard }}
195|       >
196|         <Ionicons name={icon} size={24} color={c.edPeach} />
197|       </View>
198|       <DisplayText accessibilityRole="header" style={{ color: c.text, fontSize: Math.round(25 * (font.body / 16)), lineHeight: Math.round(30 * (font.body / 16)), letterSpacing: -0.6 }}>
199|         {title}
200|       </DisplayText>
201|       <Text style={{ color: c.edMuted, ...type.body }}>{text}</Text>
202|       <View style={{ marginTop: 6 }}>{action}</View>
203|     </View>
204|   );
205| }
206| 
207| function Skeleton({ mine, children }: { mine?: boolean; children?: ReactNode }) {
208|   const c = useColors();
209|   return (
210|     <View
211|       style={{
212|         width: mine ? '66%' : '80%',
213|         alignSelf: mine ? 'flex-end' : 'flex-start',
214|         padding: 15,
215|         borderWidth: 1,
216|         borderColor: c.edBorder,
217|         borderRadius: 15,
218|         borderBottomRightRadius: mine ? 5 : 15,
219|         borderBottomLeftRadius: mine ? 15 : 5,
220|         backgroundColor: mine ? c.edChart : c.edCard,
221|       }}
222|     >
223|       {children}
224|     </View>
225|   );
226| }
227| 
228| function Bar({ width = '100%', mine }: { width?: `${number}%`; mine?: boolean }) {
229|   const c = useColors();
230|   return <View style={{ height: 16, width, borderRadius: 6, backgroundColor: mine ? c.controlBorder : c.edChart, marginTop: 8 }} />;
231| }
232| 
233| /** The collapsible «Privacidad y avisos» row: the end-to-end encryption notice and, in the phone app, the reply-notification switch. */
234| function PrivacyRow(p: Pick<ChatViewProps, 'canNotify' | 'chatPush' | 'pushNote' | 'onTogglePush' | 'onOpenPhoneSettings'> & { coachName: string }) {
235|   const { t } = useTranslation();
236|   const c = useColors();
237|   const [open, setOpen] = useState(false);
238|   return (
239|     <View style={{ borderBottomWidth: 1, borderBottomColor: c.edBorder }}>
240|       <Pressable
241|         onPress={() => setOpen((v) => !v)}
242|         accessibilityRole="button"
243|         accessibilityState={{ expanded: open }}
244|         accessibilityLabel={t('chat.privacyRow')}
245|         style={({ pressed }) => ({ minHeight: 54, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', gap: 12, opacity: pressed ? 0.7 : 1 })}
246|       >
247|         <Ionicons name="lock-closed-outline" size={26} color={c.text} />
248|         <Text style={{ flex: 1, color: c.text, ...type.bodyStrong }}>{t('chat.privacyRow')}</Text>
249|         <Text accessibilityElementsHidden importantForAccessibility="no" style={{ color: c.edPeach, fontSize: 26, lineHeight: 28, fontWeight: '400' }}>
250|           {open ? '−' : '+'}
251|         </Text>
252|       </Pressable>
253|       {open && (
254|         <View style={{ paddingBottom: 18, gap: 4 }}>
255|           <Text style={{ color: c.edMuted, ...type.body }}>{t('chat.private', { coach: p.coachName })}</Text>
256|           {p.canNotify && (
257|             <>
258|               <SwitchRow
259|                 icon="notifications-outline"
260|                 title={t('chat.pushLabel', { coach: p.coachName })}
261|                 subtitle={t('chat.pushHint')}
262|                 value={p.chatPush}
263|                 onValueChange={p.onTogglePush}
264|               />
265|               {p.pushNote === 'denied' && (
266|                 <View style={{ gap: 12 }}>
267|                   <Notice>{t('chat.pushDenied')}</Notice>
268|                   <ChatButton title={t('chat.openSettings')} tone="secondary" icon="settings-outline" onPress={p.onOpenPhoneSettings} />
269|                 </View>
270|               )}
271|               {p.pushNote === 'failed' && <Notice error>{t('chat.pushFailed')}</Notice>}
272|             </>
273|           )}
274|         </View>
275|       )}
276|     </View>
277|   );
278| }
279| 
280| type BubbleProps = {
281|   m: ChatMessage;
282|   coachName: string;
283|   locale: string;
284|   playing: boolean;
285|   canRecord: boolean;
286|   pdfBusy: boolean;
287|   onListen: (m: ChatMessage) => void;
288|   onViewPdf: (m: ChatMessage) => void;
289|   onSavePdf: (m: ChatMessage) => void;
290| };
291| 
292| function Bubble({ m, coachName, locale, playing, canRecord, pdfBusy, onListen, onViewPdf, onSavePdf }: BubbleProps) {
293|   const { t } = useTranslation();
294|   const c = useColors();
295|   const mine = m.sender === 'client';
296|   // A weekly check-in shows its readable lines; the data line is for Marcos's program.
297|   const shown = m.text !== undefined ? checkInDisplayText(m.text) : undefined;
298|   const hasAudio = m.ok && m.audio !== undefined;
299|   const pdf = m.ok ? m.pdf : undefined;
300|   const audioSeconds = Math.round(m.audio?.seconds ?? 0);
301|   const who = mine ? t('chat.you') : coachName;
302|   const pdfLine = pdf ? t('chat.pdfLine', { name: pdf.name, size: formatSize(pdf.size, locale) }) : '';
303|   const label = `${who}: ${m.ok ? (pdf ? pdfLine : (shown ?? t('chat.audio', { seconds: audioSeconds }))) : t('chat.unreadable')}`;
304|   const when = new Date(m.createdAt).toLocaleString(locale === 'en' ? 'en-US' : 'es-DO', { dateStyle: 'short', timeStyle: 'short' });
305|   const listenLabel = playing ? t('chat.stopListen') : t('chat.listen', { seconds: audioSeconds });
306|   return (
307|     <View
308|       // A bubble with a button inside is not one accessible element: the button must stay reachable.
309|       accessible={!hasAudio && !pdf}
310|       accessibilityLabel={hasAudio || pdf ? undefined : label}
311|       style={{
312|         alignSelf: mine ? 'flex-end' : 'flex-start',
313|         maxWidth: '92%',
314|         paddingVertical: 14,
315|         paddingHorizontal: 15,
316|         borderRadius: 15,
317|         borderBottomRightRadius: mine ? 5 : 15,
318|         borderBottomLeftRadius: mine ? 15 : 5,
319|         backgroundColor: mine ? c.edChart : c.edCard,
320|         borderWidth: 1,
321|         borderColor: c.edBorder,
322|         gap: 7,
323|       }}
324|     >
325|       <Text style={{ color: c.text, ...type.body, maxWidth: readingWidth(typeSize('body')) }} accessibilityLabel={hasAudio || pdf ? label : undefined}>
326|         {!m.ok
327|           ? t('chat.unreadable')
328|           : pdf
329|             ? pdfLine
330|             : hasAudio && !canRecord
331|             ? t('chat.audioOnPhone', { seconds: audioSeconds })
332|             : shown !== undefined
333|               ? shown
334|               : t('chat.audio', { seconds: audioSeconds })}
335|       </Text>
336|       {hasAudio && m.audio && canRecord && (
337|         <ChatButton title={listenLabel} icon={playing ? 'stop-outline' : 'play-outline'} tone="secondary" onPress={() => onListen(m)} />
338|       )}
339|       {pdf && (
340|         <View style={{ flexDirection: 'row', gap: 12 }}>
341|           <ChatButton title={t('chat.pdfView')} icon="document-text-outline" tone="secondary" busy={pdfBusy} onPress={() => onViewPdf(m)} style={{ flex: 1 }} />
342|           <ChatButton title={t('chat.pdfSave')} icon="download-outline" tone="secondary" disabled={pdfBusy} onPress={() => onSavePdf(m)} style={{ flex: 1 }} />
343|         </View>
344|       )}
345|       <Text style={{ color: c.edMuted, ...type.body }}>{`${who} · ${when}`}</Text>
346|     </View>
347|   );
348| }
349| 
350| /** The whole chat screen for each of its states. Pure: everything it shows and does comes from props. */
351| export function ChatView(p: ChatViewProps) {
352|   const { t } = useTranslation();
353|   const c = useColors();
354|   const { width } = useWindowDimensions();
355|   const pad = screenPadding(width);
356|   const [focused, setFocused] = useState(false);
357|   const coach = p.coachName || BRAND.coachName;
358|   const audioNoteText: Record<Exclude<ChatAudioNote, null>, string> = {
359|     error: t('chat.audioError'),
360|     empty: t('chat.audioEmpty'),
361|     too_long: t('chat.audioTooLong'),
362|     too_big: t('chat.audioTooBig'),
363|   };
364| 
365|   let body: ReactNode;
366|   if (p.state === 'loading') {
367|     body = (
368|       <View accessibilityState={{ busy: true }} accessibilityLabel={t('chat.loading')} style={{ gap: 16 }}>
369|         <Text accessibilityLiveRegion="polite" style={{ color: c.edMuted, ...type.body }}>
370|           {t('chat.loading')}
371|         </Text>
372|         <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ gap: 12 }}>
373|           <Skeleton>
374|             <Bar />
375|             <Bar width="63%" />
376|           </Skeleton>
377|           <Skeleton mine>
378|             <Bar mine />
379|           </Skeleton>
380|         </View>
381|       </View>
382|     );
383|   } else if (p.state === 'no_account') {
384|     body = (
385|       <StateBlock
386|         icon="lock-closed-outline"
387|         title={t('chat.linkTitle')}
388|         text={t('chat.needAccount')}
389|         action={<ChatButton title={t('chat.goToSettings')} icon="person-circle-outline" onPress={p.onGoSettings} />}
390|       />
391|     );
392|   } else if (p.state === 'plan_required') {
393|     body = (
394|       <StateBlock
395|         icon="lock-closed-outline"
396|         title={t('chat.planTitle')}
397|         text={`${t('chat.planText', { coach: BRAND.coachName })}\n\n${t('chat.planRetoText')} ${t('chat.planRetoGroupWarning')}`}
398|         action={
399|           <>
400|             <ChatButton title={t('chat.seePlans')} icon="albums-outline" onPress={p.onGoPlans} />
401|             <ChatButton title={t('chat.whatsappWrite')} tone="secondary" onPress={p.onWhatsApp} />
402|           </>
403|         }
404|       />
405|     );
406|   } else if (p.state === 'off') {
407|     body = (
408|       <StateBlock
409|         icon="chatbox-ellipses-outline"
410|         title={t('chat.soon')}
411|         text={t('chat.off')}
412|         action={<ChatButton title={t('chat.whatsappWrite')} tone="secondary" onPress={p.onWhatsApp} />}
413|       />
414|     );
415|   } else if (p.state === 'key_changed') {
416|     body = (
417|       <StateBlock
418|         icon="shield-outline"
419|         title={t('coachKey.title')}
420|         text={[t(p.keyNotice?.text ?? 'coachKey.changed'), p.keyNotice?.code ? t('coachKey.code', { code: p.keyNotice.code }) : ''].filter(Boolean).join('\n\n')}
421|         action={
422|           <>
423|             <ChatButton title={t('chat.whatsappWrite')} onPress={p.onWhatsApp} />
424|             <ChatButton title={t('common.retry')} tone="secondary" onPress={p.onRetryLoad} />
425|           </>
426|         }
427|       />
428|     );
429|   } else if (p.state === 'error') {
430|     body = (
431|       <StateBlock
432|         icon="alert-circle-outline"
433|         title={t('chat.errorTitle')}
434|         text={t('chat.errorText')}
435|         action={<ChatButton title={t('common.retry')} onPress={p.onRetryLoad} />}
436|       />
437|     );
438|   } else {
439|     const canSend = (p.text.trim().length > 0 || p.hasPendingText || p.sendError) && !p.recording;
440|     body = (
441|       <>
442|         <PrivacyRow coachName={coach} canNotify={p.canNotify} chatPush={p.chatPush} pushNote={p.pushNote} onTogglePush={p.onTogglePush} onOpenPhoneSettings={p.onOpenPhoneSettings} />
443|         {p.messages.length === 0 ? (
444|           <Text style={{ color: c.edMuted, ...type.body, marginTop: 38 }}>{t('chat.noMessages')}</Text>
445|         ) : (
446|           <View accessibilityRole="list" accessibilityLabel={t('chat.messagesLabel')} style={{ gap: 12, marginTop: 20 }}>
447|             {p.hasOlder && p.onLoadOlder ? <ChatButton title={t('chat.olderMessages')} tone="secondary" onPress={p.onLoadOlder} /> : null}
448|             {p.messages.map((m) => (
449|               <Bubble
450|                 key={m.seq}
451|                 m={m}
452|                 coachName={coach}
453|                 locale={p.locale}
454|                 playing={p.playingSeq === m.seq}
455|                 canRecord={p.canRecord}
456|                 pdfBusy={p.pdfBusySeq === m.seq}
457|                 onListen={p.onListen}
458|                 onViewPdf={p.onViewPdf}
459|                 onSavePdf={p.onSavePdf}
460|               />
461|             ))}
462|           </View>
463|         )}
464| 
465|         <View style={{ gap: 12, marginTop: 23 }}>
466|           <View style={{ gap: 7 }}>
467|             <Text style={{ color: c.text, ...type.bodyStrong }}>{t('chat.write')}</Text>
468|             <TextInput
469|               value={p.text}
470|               onChangeText={p.onChangeText}
471|               multiline
472|               maxLength={TEXT_MAX_CHARS}
473|               placeholder={t('chat.placeholder')}
474|               placeholderTextColor={c.edMuted}
475|               accessibilityLabel={t('chat.write')}
476|               onFocus={() => setFocused(true)}
477|               onBlur={() => setFocused(false)}
478|               style={[
479|                 {
480|                   minHeight: 100,
481|                   paddingVertical: 13,
482|                   paddingHorizontal: 14,
483|                   borderRadius: 11,
484|                   borderWidth: focused ? 2 : 1,
485|                   borderColor: focused ? c.edPeach : c.controlBorder,
486|                   backgroundColor: c.edCard,
487|                   color: c.text,
488|                   ...type.body,
489|                   textAlignVertical: 'top',
490|                 },
491|                 // Web: the box shows the focus, not the browser's own ring around the inner text.
492|                 { outlineStyle: 'none' } as object,
493|               ]}
494|             />
495|           </View>
496|           {p.sendError && (
497|             <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={{ color: c.edPeach, ...type.body }}>
498|               {t(p.hasPendingText ? 'chat.pendingRetry' : 'chat.sendErrorDraft')}
499|             </Text>
500|           )}
501| 
502|           {p.recording ? (
503|             <View style={{ gap: 12 }}>
504|               <Text accessibilityLiveRegion="polite" style={{ color: c.text, ...type.body }}>
505|                 {p.recordingLine}
506|               </Text>
507|               <ChatButton title={t('chat.stopSend')} icon="stop-circle-outline" onPress={p.onStopSend} />
508|               <ChatButton title={t('chat.cancelRecording')} icon="close-outline" tone="quiet" onPress={p.onCancelRecording} />
509|             </View>
510|           ) : (
511|             <View style={{ flexDirection: 'row', gap: 12 }}>
512|               <ChatButton
513|                 title={p.sending ? t('chat.sending') : p.sendError ? t('common.retry') : t('chat.send')}
514|                 onPress={p.onSend}
515|                 disabled={!canSend || p.sending}
516|                 busy={p.sending}
517|                 style={{ flex: 1 }}
518|               />
519|               {p.canRecord && <ChatButton title={t('chat.recordAudio')} tone="secondary" onPress={p.onRecord} disabled={p.sending} style={{ flex: 1 }} />}
520|             </View>
521|           )}
522| 
523|           {p.micAccess === 'denied' && <Notice>{t('chat.micDenied')}</Notice>}
524|           {p.micAccess === 'blocked' && (
525|             <>
526|               <Notice>{t('chat.micBlocked')}</Notice>
527|               <ChatButton title={t('chat.openSettings')} tone="secondary" icon="settings-outline" onPress={p.onOpenPhoneSettings} />
528|             </>
529|           )}
530|           {p.audioNote && <Notice error>{audioNoteText[p.audioNote]}</Notice>}
531|           {p.pdfNote === 'error' && <Notice error>{t('chat.pdfError')}</Notice>}
532|           {p.pdfNote === 'unavailable' && <Notice>{t('chat.pdfUnavailable')}</Notice>}
533|           {p.pdfNote === 'saved' && <Notice>{t('chat.pdfSaved')}</Notice>}
534|         </View>
535| 
536|         <View style={{ gap: 12, marginTop: 24 }}>
537|           <ChatButton title={t('chat.whatsapp')} tone="quiet" onPress={p.onWhatsApp} />
538|           <ChatButton title={t('checkin.open')} tone="secondary" icon="clipboard-outline" onPress={p.onCheckin} />
539|         </View>
540|       </>
541|     );
542|   }
543| 
544|   return (
545|     <ScrollView
546|       style={{ flex: 1, backgroundColor: c.edBackground }}
547|       contentContainerStyle={{ padding: pad, paddingTop: 20, paddingBottom: 48, width: '100%', maxWidth: CONTENT_MAX_WIDTH + pad * 2, alignSelf: 'center' }}
548|       keyboardShouldPersistTaps="handled"
549|     >
550|       <Head coachName={coach} nextOpening={p.state === 'ready' ? p.nextOpening : null} />
551|       {body}
552|     </ScrollView>
553|   );
554| }
```

### FILE: src/components/coachEditorial.tsx (commit 79b9506b)
```tsx
  1| import type { ReactNode } from 'react';
  2| import { useTranslation } from 'react-i18next';
  3| import { Pressable, useWindowDimensions, View, type ImageSourcePropType, type LayoutChangeEvent } from 'react-native';
  4| import { useSafeAreaInsets } from 'react-native-safe-area-context';
  5| 
  6| import { COACHES, teamNames } from '../lib/coaches';
  7| import { ED_RADIUS, edType, isWide, type, useColors } from '../theme';
  8| import { CoverPhoto, DisplayText, ED, EdBrand, useColumnWidth } from './editorial';
  9| import { ED_PHOTOS } from './editorialPhotos';
 10| import { ListRow, type ListIcon } from './coachServicesEditorial';
 11| import { Text } from './typography';
 12| 
 13| /**
 14|  * «Coach» as approved on 27 Nov 2026 (Sesión 2, designs 21, 22 and 51): brand, title, «Acompañamiento a tu ritmo.», the
 15|  * illustrative consultation scene with «Escena ilustrativa» under it (fictitious people, never Marcos), Marcos's identity,
 16|  * the three rows and, pinned above the tab bar, «Ver servicios».
 17|  */
 18| export function CoachHero({ title, subtitle, right }: { title: string; subtitle: string; right?: ReactNode }) {
 19|   const { t } = useTranslation();
 20|   const c = useColors();
 21|   const insets = useSafeAreaInsets();
 22|   const column = useColumnWidth();
 23|   const { width } = useWindowDimensions();
 24|   const title1 = edType('screenTitle', { wide: isWide(width) });
 25|   const photo = ED_PHOTOS.coachPortrait;
 26|   return (
 27|     <View style={{ gap: 12 }}>
 28|       <View style={{ height: insets.top + 5 }} />
 29|       <View style={{ gap: 5 }}>
 30|         <EdBrand look="split" right={right} />
 31|         <View style={{ paddingHorizontal: ED.inset, gap: 2 }}>
 32|           <DisplayText accessibilityRole="header" numberOfLines={2} style={[{ color: c.text }, title1, { lineHeight: Math.round(Number(title1.fontSize) * 1.02) }]}>
 33|             {title}
 34|           </DisplayText>
 35|           <Text style={[{ color: c.edMuted }, edType('body'), { lineHeight: Math.round(Number(edType('body').fontSize) * 1.25) }]}>{subtitle}</Text>
 36|         </View>
 37|       </View>
 38|       <View>
 39|         <View accessible accessibilityRole="image" accessibilityLabel={t('editorial.coachPhotoAlt')} testID="coach-hero-photo" style={{ height: Math.round(column / photo.ratio), marginHorizontal: ED.margin, borderRadius: ED.photoRadius, overflow: 'hidden', backgroundColor: c.edTile }}>
 40|           <CoverPhoto source={photo.large} ratio={photo.ratio} />
 41|         </View>
 42|       </View>
 43|     </View>
 44|   );
 45| }
 46| 
 47| /** Marcos Feliz: the circle with his initials (his photo comes later), the name and the role (never «médico» or «nutricionista»). */
 48| export function CoachIdentity() {
 49|   const { t, i18n } = useTranslation();
 50|   const c = useColors();
 51|   // Audit point 65: Marcos and Génesis attend the plans together (their photo is the hero above).
 52|   const names = teamNames(i18n.language ?? 'es');
 53|   return (
 54|     <View accessible accessibilityLabel={`${names}. ${t('coach.roleTeam')}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
 55|       <View style={{ flexDirection: 'row' }}>
 56|         {[COACHES.marcos, COACHES.genesis].map((who, i) => (
 57|           <View
 58|             key={who.initials}
 59|             style={{ width: 52, height: 52, borderRadius: 26, marginLeft: i === 0 ? 0 : -12, backgroundColor: c.edChart, borderWidth: 1, borderColor: c.edBorder, alignItems: 'center', justifyContent: 'center' }}
 60|           >
 61|             <DisplayText style={[{ color: c.text }, type.title, { letterSpacing: 0 }]}>{who.initials}</DisplayText>
 62|           </View>
 63|         ))}
 64|       </View>
 65|       <View style={{ flex: 1, gap: 2 }}>
 66|         <DisplayText style={[{ color: c.text }, type.title]}>{names}</DisplayText>
 67|         <Text style={[{ color: c.edMuted }, edType('body')]}>{t('coach.roleTeam')}</Text>
 68|       </View>
 69|     </View>
 70|   );
 71| }
 72| 
 73| export type CoachRowIcon = ListIcon;
 74| type Row = { icon: CoachRowIcon; photo?: ImageSourcePropType; title: string; text: string; onPress: (() => void) | null };
 75| 
 76| /** «Planes» (opens the plan), «Retos» and «Mensajes» («Pronto», not buttons): rows between hairlines. */
 77| export function CoachRows({ rows }: { rows: Row[] }) {
 78|   const { t } = useTranslation();
 79|   return (
 80|     <View>
 81|       {rows.map((r, i) => (
 82|         <ListRow
 83|           key={r.title}
 84|           first={i === 0}
 85|           icon={r.icon}
 86|           photo={r.photo}
 87|           title={r.title}
 88|           text={r.text}
 89|           end={r.onPress ? undefined : t('editorial.coachSoonShort')}
 90|           onPress={r.onPress}
 91|           hint={r.onPress ? t('editorial.opensScreen') : undefined}
 92|           label={r.onPress ? undefined : `${r.title}. ${t('editorial.comingSoon')}`}
 93|         />
 94|       ))}
 95|     </View>
 96|   );
 97| }
 98| 
 99| /** «Ver servicios»: the wide button pinned above the tab bar (ink in light, cream in dark), with a hairline over it. */
100| export function ServicesButton({ onPress, onLayout }: { onPress: () => void; onLayout?: (event: LayoutChangeEvent) => void }) {
101|   const { t } = useTranslation();
102|   const c = useColors();
103|   return (
104|     <View testID="coach-services-bar" onLayout={onLayout} style={{ borderTopWidth: 1, borderTopColor: c.edBorder, backgroundColor: c.edBackground, paddingHorizontal: ED.margin, paddingVertical: 12 }}>
105|       <Pressable
106|         onPress={onPress}
107|         accessibilityRole="button"
108|         accessibilityLabel={t('editorial.coachServices')}
109|         style={({ pressed }) => ({ minHeight: 54, borderRadius: ED_RADIUS.button, backgroundColor: c.text, borderBottomWidth: 3, borderBottomColor: c.edMint, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, opacity: pressed ? 0.85 : 1 })}
110|       >
111|         <Text style={[{ color: c.edBackground }, edType('button')]}>{t('editorial.coachServices')}</Text>
112|       </Pressable>
113|     </View>
114|   );
115| }
```

### FILE: src/components/coachServicesEditorial.tsx (commit 5481177c)
```tsx
  1| import { MaterialCommunityIcons } from '@expo/vector-icons';
  2| import { router } from 'expo-router';
  3| import { useState, type ReactNode } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { Pressable, View, useWindowDimensions, type ImageSourcePropType } from 'react-native';
  6| import { useSafeAreaInsets } from 'react-native-safe-area-context';
  7| import Svg, { Path } from 'react-native-svg';
  8| 
  9| import { DENSITY, edType, type, useColors, useScheme } from '../theme';
 10| import { DisplayText, ED, EdBrand, EdScreen } from './editorial';
 11| import { useStackedHeader } from './useStackedHeader';
 12| import { Text } from './typography';
 13| import { useDense } from './ui';
 14| import { ScreenImage } from './ScreenImage';
 15| 
 16| /**
 17|  * Building blocks of «Retos y planes», «Reto de 28 días» and «Plan personalizado» (Sesión 2 designs 23 to 28, 56 to 58):
 18|  * a plain editorial page with a back bar, an eyebrow, a serif title, hairline-separated rows, bullet lists, a collapsible
 19|  * block and the expected price. Colors are the `ed*` tokens, so light and dark share one layout.
 20|  */
 21| 
 22| /** «‹ Atrás» on the left, the brand on the right, a hairline under the bar. */
 23| export function ServiceBackBar() {
 24|   const { t } = useTranslation();
 25|   const c = useColors();
 26|   const stacked = useStackedHeader();
 27|   return (
 28|     <View
 29|       style={
 30|         stacked
 31|           ? { alignItems: 'flex-start', borderBottomWidth: 1, borderBottomColor: c.edBorder }
 32|           : { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 56, borderBottomWidth: 1, borderBottomColor: c.edBorder }
 33|       }
 34|     >
 35|       <Pressable
 36|         onPress={() => (router.canGoBack() ? router.back() : router.replace('/coach'))}
 37|         accessibilityRole="button"
 38|         accessibilityLabel={t('common.back')}
 39|         style={({ pressed }) => ({ minHeight: 48, minWidth: 48, paddingLeft: ED.inset, flexDirection: 'row', alignItems: 'center', gap: 4, opacity: pressed ? 0.6 : 1 })}
 40|       >
 41|         <MaterialCommunityIcons name="chevron-left" size={28} color={c.text} />
 42|         <Text style={[{ color: c.text }, edType('label')]}>{t('common.back')}</Text>
 43|       </Pressable>
 44|       {stacked ? (
 45|         // Large text: the brand goes on a second row under «Atrás».
 46|         <View style={{ minHeight: 48, justifyContent: 'center', marginTop: 8 }}>
 47|           <EdBrand look="split" />
 48|         </View>
 49|       ) : (
 50|         <EdBrand look="split" />
 51|       )}
 52|     </View>
 53|   );
 54| }
 55| 
 56| /** The scrolling page: back bar first, then the content in the 20 pt column. */
 57| export function ServicePage({ children }: { children: ReactNode }) {
 58|   const insets = useSafeAreaInsets();
 59|   return (
 60|     <EdScreen contentStyle={{ paddingTop: insets.top, gap: 0, paddingBottom: ED.group + insets.bottom }}>
 61|       <ServiceBackBar />
 62|       <View style={{ paddingHorizontal: ED.margin, paddingTop: 22, gap: 22 }}>{children}</View>
 63|     </EdScreen>
 64|   );
 65| }
 66| 
 67| /** Eyebrow in capitals, serif title and the subtitle in the secondary ink. */
 68| export function ServiceHeading({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
 69|   const c = useColors();
 70|   const { width } = useWindowDimensions();
 71|   const narrow = width < 340;
 72|   // On a dense screen (owner, Dec 2026) the title is one step smaller (36 → 30) and the gaps 4.
 73|   const dense = useDense();
 74|   const size = dense ? (narrow ? 27 : 30) : narrow ? 31 : 36;
 75|   return (
 76|     <View style={{ gap: dense ? DENSITY.header : 6 }}>
 77|       <Text style={[{ color: c.edPeach, textTransform: 'uppercase' }, edType('overline')]}>{eyebrow}</Text>
 78|       <DisplayText accessibilityRole="header" style={[{ color: c.text }, edType('screenTitle'), { fontSize: size, lineHeight: size + 4 }]}>
 79|         {title}
 80|       </DisplayText>
 81|       <Text style={[{ color: c.edMuted }, edType('body')]}>{subtitle}</Text>
 82|     </View>
 83|   );
 84| }
 85| 
 86| /** «Vista previa» in the action color, then «Compra no disponible» (no purchase in this build). */
 87| export function PreviewLine() {
 88|   const { t } = useTranslation();
 89|   const c = useColors();
 90|   return (
 91|     <Text accessible style={[{ color: c.edMuted }, edType('label')]}>
 92|       <Text style={{ color: c.edPeach, fontWeight: '600' }}>{`${t('plans.hub.previewChip')}  `}</Text>
 93|       {t('coachS2.buyOff')}
 94|     </Text>
 95|   );
 96| }
 97| 
 98| /** The heading of a block (Objetivo, Qué incluye): serif 26. */
 99| export function BlockTitle({ children }: { children: string }) {
100|   const c = useColors();
101|   return (
102|     <DisplayText accessibilityRole="header" style={[{ color: c.text }, type.h2]}>
103|       {children}
104|     </DisplayText>
105|   );
106| }
107| 
108| /** A block: heading, then its content. */
109| export function Block({ title, children }: { title: string; children: ReactNode }) {
110|   return (
111|     <View style={{ gap: 12 }}>
112|       <BlockTitle>{title}</BlockTitle>
113|       {children}
114|     </View>
115|   );
116| }
117| 
118| /** Bullet list, 16 on 24. */
119| export function Bullets({ items }: { items: string[] }) {
120|   const c = useColors();
121|   return (
122|     <View style={{ gap: 10 }}>
123|       {items.map((text) => (
124|         <View key={text} style={{ flexDirection: 'row', gap: 12, paddingLeft: 8 }}>
125|           <Text accessibilityElementsHidden importantForAccessibility="no" style={[{ color: c.text }, edType('body')]}>
126|             •
127|           </Text>
128|           <Text style={[{ color: c.text, flex: 1 }, edType('body')]}>{text}</Text>
129|         </View>
130|       ))}
131|     </View>
132|   );
133| }
134| 
135| /** Two-by-two (or two) selection buttons: the selected one is ink with the page color; the others have an outline and an edge. */
136| export function Segmented({ options, selected, onSelect, label }: { options: { key: string; label: string }[]; selected: string; onSelect: (key: string) => void; label: string }) {
137|   const c = useColors();
138|   return (
139|     <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
140|       {options.map((o) => {
141|         const on = o.key === selected;
142|         return (
143|           <Pressable
144|             key={o.key}
145|             onPress={() => onSelect(o.key)}
146|             accessibilityRole="radio"
147|             accessibilityState={{ selected: on }}
148|             aria-checked={on}
149|             style={({ pressed }) => ({
150|               flexGrow: 1,
151|               flexBasis: '45%',
152|               minHeight: 52,
153|               borderRadius: 14,
154|               borderWidth: 1.5,
155|               borderBottomWidth: 3,
156|               borderColor: on ? c.text : c.edBorder,
157|               backgroundColor: on ? c.text : c.edCard,
158|               alignItems: 'center',
159|               justifyContent: 'center',
160|               paddingHorizontal: 10,
161|               opacity: pressed ? 0.85 : 1,
162|             })}
163|           >
164|             <Text style={[{ color: on ? c.edBackground : c.text, textAlign: 'center' }, edType('button')]}>{o.label}</Text>
165|           </Pressable>
166|         );
167|       })}
168|     </View>
169|   );
170| }
171| 
172| /** A collapsible block between hairlines (Qué necesitas, Devoluciones), closed at first, with a + / − on the right. */
173| export function Disclosure({ title, children }: { title: string; children: ReactNode }) {
174|   const c = useColors();
175|   const [open, setOpen] = useState(false);
176|   return (
177|     <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.edBorder }}>
178|       <Pressable
179|         onPress={() => setOpen((v) => !v)}
180|         accessibilityRole="button"
181|         accessibilityLabel={title}
182|         accessibilityState={{ expanded: open }}
183|         style={({ pressed }) => ({ minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, opacity: pressed ? 0.7 : 1 })}
184|       >
185|         <DisplayText style={[{ color: c.text, flex: 1 }, edType('cardTitle')]}>{title}</DisplayText>
186|         <MaterialCommunityIcons name={open ? 'minus' : 'plus'} size={26} color={c.edPeach} />
187|       </Pressable>
188|       {open && <View style={{ paddingBottom: 16 }}>{children}</View>}
189|     </View>
190|   );
191| }
192| 
193| /**
194|  * The expected price: label, big figure, «Verás el precio en la tienda antes de pagar.». Never a real store price. Only in
195|  * preview builds: the figure comes from src/lib/plansPreviewContent.ts (PREVIEW_CONTENT), which store builds do not carry.
196|  */
197| export function PriceBlock({ label, price, note }: { label: string; price: { text: string; a11y: string } | null; note: string }) {
198|   const c = useColors();
199|   if (!price) return null;
200|   return (
201|     <View style={{ gap: 4 }}>
202|       <Text style={[{ color: c.edMuted }, edType('label')]}>{label}</Text>
203|       <Text accessibilityLabel={price.a11y} style={[{ color: c.text }, edType('dataMain')]}>{price.text}</Text>
204|       <Text style={[{ color: c.edMuted }, edType('body')]}>{note}</Text>
205|     </View>
206|   );
207| }
208| 
209| const ICONS = {
210|   planes: 'M5 5h17v24H5zM10 5V3h7v2M9 12h8M9 18h9M9 24h6',
211|   retos: 'M6 5h22v7c0 7-5 11-11 11S6 19 6 12V5ZM6 8H2c0 5 2 8 6 8M28 8h4c0 5-2 8-6 8M17 23v6m-7 2h14',
212|   mensajes: 'M4 5h28v19H17L9 30v-6H4V5ZM10 14h2m4 0h2m4 0h2',
213| } as const;
214| export type ListIcon = keyof typeof ICONS;
215| 
216| /**
217|  * A row of the plain lists (Coach and Servicios): icon, bold title, helper text, and on the right an arrow, a state word or nothing.
218|  * Rows share their hairlines: each has a top line, and the list closes with `ListEnd`.
219|  * A `photo` (decorative, the title sits next to it) takes the place of the line icon.
220|  */
221| export function ListRow({ icon, photo, photoTile = false, photoBare = false, title, text, end, onPress, hint, label, first = true }: { icon: ListIcon; photo?: ImageSourcePropType; /** Transparent art (e.g. the approved trophy) sits on a tile: cream in light, as in the approved Servicios V3 mockup; the soft dark surface in dark. */ photoTile?: boolean; /** Art with its own silhouette (the glutes emblem) shows with no tile, a little larger, as in the mockup. */ photoBare?: boolean; title: string; text?: string; end?: 'arrow' | string; onPress?: (() => void) | null; hint?: string; label?: string; first?: boolean }) {
222|   const c = useColors();
223|   const dark = useScheme() === 'dark';
224|   const { fontScale } = useWindowDimensions();
225|   const state = end && end !== 'arrow' ? end : undefined;
226|   // With large text the state word goes under the helper text: its narrow right column would break it mid-word.
227|   const stateBelow = fontScale > 1.3;
228|   const stateText = state ? <Text style={[{ color: c.edPeach }, stateBelow ? null : { textAlign: 'right', maxWidth: 110 }, edType('button'), { fontWeight: '600' }]}>{state}</Text> : null;
229|   const body = (
230|     <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 74, paddingVertical: 12, borderTopWidth: first ? 1 : 0, borderBottomWidth: 1, borderColor: c.edBorder }}>
231|       {/* One 56 cell for photos and line icons, so the texts of mixed rows line up. */}
232|       <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: 56, alignItems: 'center' }}>
233|         {photo && photoTile ? (
234|           // Cream tile in light (approved mockup); in dark a cream square read as a white box on the phone (PC, 30 Nov), so it takes the soft dark surface.
235|           <View style={{ width: 56, height: 56, borderRadius: 16, backgroundColor: dark ? c.surfaceAlt : '#F7F5F1', borderWidth: 1, borderColor: c.edBorder, alignItems: 'center', justifyContent: 'center' }}>
236|             <ScreenImage resizeMethod="resize" source={photo} accessible={false} resizeMode="contain" style={{ width: 43, height: 43 }} />
237|           </View>
238|         ) : photo && photoBare ? (
239|           <ScreenImage resizeMethod="resize" source={photo} accessible={false} resizeMode="contain" style={{ width: 52, height: 52 }} />
240|         ) : photo ? (
241|           <ScreenImage resizeMethod="resize" source={photo} accessible={false} style={{ width: 56, height: 56, borderRadius: 14 }} />
242|         ) : (
243|           <Svg width={30} height={30} viewBox="0 0 34 34">
244|             <Path d={ICONS[icon]} stroke={c.edPeach} strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
245|           </Svg>
246|         )}
247|       </View>
248|       <View style={{ flex: 1, gap: 3 }}>
249|         <Text style={[{ color: c.text }, type.button, { fontWeight: '600' }]}>{title}</Text>
250|         {text ? <Text style={[{ color: c.edMuted }, edType('body')]}>{text}</Text> : null}
251|         {stateBelow ? stateText : null}
252|       </View>
253|       {end === 'arrow' ? <MaterialCommunityIcons name="arrow-right" size={24} color={c.edPeach} /> : stateBelow ? null : stateText}
254|     </View>
255|   );
256|   return onPress ? (
257|     <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label ?? [title, text].filter(Boolean).join('. ')} accessibilityHint={hint} style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
258|       {body}
259|     </Pressable>
260|   ) : (
261|     <View accessible accessibilityLabel={label ?? [title, text, state].filter(Boolean).join('. ')}>
262|       {body}
263|     </View>
264|   );
265| }
```

### FILE: src/data/coachTips.ts (commit 9770723f)
```ts
  1| /**
  2|  * The 200 reserve messages of the coach (the owner's decision, 2 October 2026): when Marcos doesn't
  3|  * send a message, Today shows one of these, one per day for everybody, in order. Drafted by Claude
  4|  * in the coach's voice and reviewed by him (the owner, 3 October 2026; docs/CONSEJOS_COACH.md): no
  5|  * medical claims, no promises of results, nothing that blames. When they run out, they start again
  6|  * until the next 200 arrive.
  7|  */
  8| export type CoachTip = { topic: CoachTipTopic; es: string; en: string };
  9| 
 10| export type CoachTipTopic = 'protein' | 'veg' | 'water' | 'local' | 'habit' | 'mind' | 'social' | 'prep' | 'hunger' | 'move';
 11| 
 12| export const COACH_TIPS: CoachTip[] = [
 13|   { topic: 'protein', es: 'Empieza el día con proteína: dos huevos, queso blanco o yogur griego te ayudan a llegar con menos hambre al almuerzo.', en: 'Start the day with protein: two eggs, white cheese or Greek yogurt help you get to lunch less hungry.' },
 14|   { topic: 'protein', es: 'Arma tu plato empezando por la proteína: pollo, pescado, huevos, carne magra o habichuelas. Lo demás se acomoda alrededor.', en: 'Build your plate starting with protein: chicken, fish, eggs, lean meat or beans. Everything else fits around it.' },
 15|   { topic: 'protein', es: 'Un pedazo de pollo del tamaño de la palma de tu mano tiene unos 25 a 30 g de proteína. Usa tu mano como medida.', en: 'A piece of chicken the size of your palm has about 25 to 30 g of protein. Use your hand as a guide.' },
 16|   { topic: 'protein', es: '¿Merienda? Prueba yogur griego, un huevo hervido o queso blanco antes que galletas. Llenan más.', en: 'Snack time? Try Greek yogurt, a boiled egg or white cheese before cookies. They fill you up more.' },
 17|   { topic: 'protein', es: 'Las habichuelas también aportan proteína y fibra. Un buen cucharón al lado del arroz suma.', en: 'Beans also bring protein and fiber. A good ladle next to your rice adds up.' },
 18|   { topic: 'protein', es: 'Si cenas tarde, que la proteína sea la protagonista: pescado, pollo o huevos con vegetales.', en: 'If you have dinner late, make protein the star: fish, chicken or eggs with vegetables.' },
 19|   { topic: 'protein', es: 'Repartir la proteína en el día ayuda más que comerla toda en una sola comida.', en: 'Spreading protein through the day helps more than eating it all in one meal.' },
 20|   { topic: 'protein', es: 'El atún en agua es proteína rápida y barata: con ensalada o en un sándwich integral, resuelve.', en: 'Tuna in water is quick, cheap protein: with a salad or in a whole-wheat sandwich, it does the job.' },
 21|   { topic: 'protein', es: 'Cocina una bandeja de pechugas el domingo y tendrás proteína lista para varios días.', en: 'Cook a tray of chicken breasts on Sunday and you’ll have protein ready for several days.' },
 22|   { topic: 'protein', es: 'Mira en Hoy cuánta proteína llevas. Si vas corto a media tarde, una merienda con proteína te pone al día.', en: 'Check on Today how much protein you have. If you’re short by mid-afternoon, a protein snack catches you up.' },
 23|   { topic: 'protein', es: 'El queso de freír es sabroso, pero tiene mucha grasa y sal. Prueba el queso blanco a la plancha.', en: 'Frying cheese is tasty but has a lot of fat and salt. Try grilled white cheese.' },
 24|   { topic: 'protein', es: 'Los huevos son de las proteínas más completas y baratas: hervidos, revueltos o en tortilla con vegetales.', en: 'Eggs are among the most complete and affordable proteins: boiled, scrambled or in an omelet with vegetables.' },
 25|   { topic: 'protein', es: 'Si no te gusta el pescado frito, pruébalo al horno con limón, ajo y orégano.', en: 'If you don’t like fried fish, try it baked with lime, garlic and oregano.' },
 26|   { topic: 'protein', es: 'Un vaso de leche o un yogur también suman proteína. Cuentan más de lo que parece.', en: 'A glass of milk or a yogurt also adds protein. They count more than it seems.' },
 27|   { topic: 'protein', es: 'Cuando comas fuera, pide más proteína y vegetales en vez de doble arroz.', en: 'When eating out, ask for more protein and vegetables instead of double rice.' },
 28|   { topic: 'protein', es: 'Los embutidos (salami, salchichas) son proteína procesada: mejor de vez en cuando, no todos los días.', en: 'Cured meats (salami, sausages) are processed protein: better once in a while, not every day.' },
 29|   { topic: 'protein', es: 'Lentejas, garbanzos y guandules también son proteína. Un guiso de legumbres es comida completa.', en: 'Lentils, chickpeas and pigeon peas are protein too. A legume stew is a complete meal.' },
 30|   { topic: 'protein', es: 'Un batido de proteína no es magia: ayuda si no llegas con la comida, pero la comida de verdad va primero.', en: 'A protein shake isn’t magic: it helps if your meals fall short, but real food comes first.' },
 31|   { topic: 'protein', es: 'Si tu meta de proteína te parece alta, súbela poco a poco: una porción más al día ya es un avance.', en: 'If your protein goal feels high, work up to it: one more serving a day is already progress.' },
 32|   { topic: 'protein', es: 'Proteína en el desayuno, el almuerzo y la cena: tres oportunidades al día para llegar a tu meta.', en: 'Protein at breakfast, lunch and dinner: three chances a day to reach your goal.' },
 33|   { topic: 'veg', es: 'Llena la mitad de tu plato con vegetales: ensalada, berenjena, tayota, brócoli o vainitas.', en: 'Fill half your plate with vegetables: salad, eggplant, chayote, broccoli or green beans.' },
 34|   { topic: 'veg', es: 'Las frutas de aquí son una joya: lechosa, piña, chinola, guayaba. Una al día endulza sin culpa.', en: 'Our local fruits are a treasure: papaya, pineapple, passion fruit, guava. One a day sweetens without guilt.' },
 35|   { topic: 'veg', es: 'Mejor la fruta entera que el jugo: la fibra te llena y el azúcar entra más despacio.', en: 'Whole fruit beats juice: the fiber fills you up and the sugar goes in more slowly.' },
 36|   { topic: 'veg', es: 'Agrega vegetales a lo que ya comes: ají y cebolla al huevo, zanahoria al arroz, tayota al guiso.', en: 'Add vegetables to what you already eat: peppers and onion in your eggs, carrot in your rice, chayote in stews.' },
 37|   { topic: 'veg', es: 'Una ensalada antes del almuerzo te ayuda a comer con más calma y menos hambre.', en: 'A salad before lunch helps you eat more calmly and less hungry.' },
 38|   { topic: 'veg', es: 'Ten vegetales cortados en la nevera. Si están listos, se comen.', en: 'Keep cut vegetables in the fridge. If they’re ready, they get eaten.' },
 39|   { topic: 'veg', es: 'Los vegetales congelados cuentan igual. Son prácticos y duran más.', en: 'Frozen vegetables count just the same. They’re practical and last longer.' },
 40|   { topic: 'veg', es: 'La auyama es dulce, llena y tiene muchas vitaminas. Pruébala hervida o en crema.', en: 'Squash is sweet, filling and full of vitamins. Try it boiled or in a soup.' },
 41|   { topic: 'veg', es: 'El aguacate es grasa buena, pero tiene calorías: una tajada acompaña bien.', en: 'Avocado is a good fat, but it has calories: one slice goes a long way.' },
 42|   { topic: 'veg', es: 'Prueba un vegetal nuevo esta semana. La variedad trae más vitaminas.', en: 'Try a new vegetable this week. Variety brings more vitamins.' },
 43|   { topic: 'veg', es: 'Colores en el plato: verde, rojo, naranja. Mientras más colores, más nutrientes.', en: 'Colors on your plate: green, red, orange. The more colors, the more nutrients.' },
 44|   { topic: 'veg', es: 'Los batidos de fruta son ricos, pero mejor sin azúcar añadida. La fruta ya es dulce.', en: 'Fruit shakes are tasty, but better without added sugar. Fruit is already sweet.' },
 45|   { topic: 'veg', es: 'Guineo maduro con un poquito de maní: una merienda sencilla, dominicana y que llena.', en: 'A ripe banana with a few peanuts: a simple, Dominican, filling snack.' },
 46|   { topic: 'veg', es: 'La ensalada no tiene que ser aburrida: tomate, pepino, cebolla, limón, sal y un chin de aceite de oliva.', en: 'Salad doesn’t have to be boring: tomato, cucumber, onion, lime, salt and a little olive oil.' },
 47|   { topic: 'veg', es: 'Cuida los aderezos: dos cucharadas de mayonesa pueden tener más calorías que toda la ensalada.', en: 'Watch the dressings: two spoons of mayo can have more calories than the whole salad.' },
 48|   { topic: 'veg', es: 'Si te gusta el sancocho, ponle más auyama y vegetales y un poco menos de víveres.', en: 'If you love sancocho, add more squash and vegetables and a few less starchy roots.' },
 49|   { topic: 'veg', es: 'Lleva una fruta en la cartera o en el carro. Es tu merienda de emergencia.', en: 'Keep a piece of fruit in your bag or your car. It’s your emergency snack.' },
 50|   { topic: 'veg', es: 'Las sopas de vegetales llenan mucho con pocas calorías. Buena opción para la cena.', en: 'Vegetable soups are very filling with few calories. A good dinner option.' },
 51|   { topic: 'veg', es: 'El Plato Come Feliz: proteína, vegetales y una grasa; víveres y granos en porción pequeña.', en: 'The Come Feliz plate: protein, vegetables and a fat; roots and grains in a small portion.' },
 52|   { topic: 'veg', es: '¿No te gustan los vegetales hervidos? Pruébalos asados al horno con ajo. Cambian mucho.', en: 'Don’t like boiled vegetables? Try them roasted with garlic. It changes everything.' },
 53|   { topic: 'water', es: 'Empieza el día con un vaso de agua antes del café.', en: 'Start the day with a glass of water before your coffee.' },
 54|   { topic: 'water', es: 'Muchas veces la sed se siente como hambre. Toma agua y espera unos minutos.', en: 'Thirst often feels like hunger. Drink some water and wait a few minutes.' },
 55|   { topic: 'water', es: 'Ten una botella de agua a la vista. Lo que ves, lo usas.', en: 'Keep a water bottle where you can see it. What you see, you use.' },
 56|   { topic: 'water', es: 'Anota el agua en Hoy con un toque. Verla subir motiva.', en: 'Log your water on Today with one tap. Watching it go up keeps you going.' },
 57|   { topic: 'water', es: 'Los refrescos y jugos con azúcar suman calorías que no llenan. El agua no.', en: 'Sodas and sugary juices add calories that don’t fill you up. Water doesn’t.' },
 58|   { topic: 'water', es: 'Agua con limón, pepino u hojas de menta: sabor sin azúcar.', en: 'Water with lime, cucumber or mint leaves: flavor without sugar.' },
 59|   { topic: 'water', es: 'Con el calor de aquí se suda más: toma agua aunque no tengas sed.', en: 'In our heat you sweat more: drink water even when you’re not thirsty.' },
 60|   { topic: 'water', es: 'Un vaso de agua con cada comida es una forma fácil de llegar a tu meta.', en: 'A glass of water with each meal is an easy way to reach your goal.' },
 61|   { topic: 'water', es: 'El café cuenta como líquido, pero con azúcar suma calorías. Prueba con un poquito menos de azúcar cada semana.', en: 'Coffee counts as a liquid, but with sugar it adds calories. Try a little less sugar each week.' },
 62|   { topic: 'water', es: 'Si haces ejercicio, toma agua antes, durante y después.', en: 'If you exercise, drink water before, during and after.' },
 63|   { topic: 'water', es: 'El agua de coco es rica, pero tiene calorías. El agua sola sigue siendo la mejor.', en: 'Coconut water is tasty but has calories. Plain water is still the best.' },
 64|   { topic: 'water', es: '¿Te cuesta tomar agua? Activa los recordatorios de agua: te avisan hasta que llegues a tu meta.', en: 'Finding it hard to drink water? Turn on water reminders: they nudge you until you reach your goal.' },
 65|   { topic: 'water', es: 'El alcohol deshidrata y suma calorías. Si tomas, alterna cada trago con un vaso de agua.', en: 'Alcohol dehydrates you and adds calories. If you drink, alternate each drink with a glass of water.' },
 66|   { topic: 'water', es: 'La orina clarita es una buena señal de que estás tomando suficiente agua.', en: 'Pale urine is a good sign you’re drinking enough water.' },
 67|   { topic: 'water', es: 'Toma agua a sorbos durante el día; no hace falta tomarla toda de una vez.', en: 'Sip water through the day; no need to drink it all at once.' },
 68|   { topic: 'local', es: 'El mangú se disfruta mejor con medida: una taza con huevo y cebollita es un desayuno completo.', en: 'Mangú is best in moderation: one cup with egg and onions is a complete breakfast.' },
 69|   { topic: 'local', es: 'La bandera dominicana sí cabe en tu plan: menos arroz, más habichuelas y más ensalada.', en: 'The Dominican “bandera” fits your plan: less rice, more beans and more salad.' },
 70|   { topic: 'local', es: 'Una taza de arroz cocido tiene unas 200 kcal. Sírvete con una taza para saber cuánto comes.', en: 'A cup of cooked rice has about 200 kcal. Serve it with a cup so you know how much you eat.' },
 71|   { topic: 'local', es: 'El concón es rico, pero lleva más aceite. Un pedacito para el gusto, no un plato.', en: 'Concón is delicious but has more oil. A little piece for the taste, not a full plate.' },
 72|   { topic: 'local', es: 'Los víveres hervidos (yuca, plátano, batata) son mejor opción que fritos. Mismo sabor de casa, menos aceite.', en: 'Boiled roots (cassava, plantain, sweet potato) are a better choice than fried. Same home taste, less oil.' },
 73|   { topic: 'local', es: 'Los tostones absorben mucho aceite. Si los haces, escúrrelos bien en papel.', en: 'Tostones soak up a lot of oil. If you make them, drain them well on paper.' },
 74|   { topic: 'local', es: 'Usa menos aceite al cocinar: una cucharada tiene unas 120 kcal. Mide en vez de echar a ojo.', en: 'Use less oil when cooking: one tablespoon has about 120 kcal. Measure instead of eyeballing.' },
 75|   { topic: 'local', es: 'El pollo guisado sin piel tiene mucha menos grasa y queda igual de sabroso.', en: 'Stewed chicken without the skin has much less fat and tastes just as good.' },
 76|   { topic: 'local', es: 'El moro ya trae arroz y habichuelas: acompáñalo con ensalada y proteína, no con más arroz.', en: 'Moro already has rice and beans: pair it with salad and protein, not more rice.' },
 77|   { topic: 'local', es: 'El casabe es un acompañante ligero. Anótalo como cualquier pan.', en: 'Cassava bread is a light side. Log it like any bread.' },
 78|   { topic: 'local', es: 'La habichuela con dulce es tradición. Disfrútala en Semana Santa y anótala sin culpa.', en: 'Habichuelas con dulce is tradition. Enjoy it at Easter and log it without guilt.' },
 79|   { topic: 'local', es: '¿Pica pollo? Quítale el empanizado a la mitad de los pedazos y acompáñalo con ensalada.', en: 'Fried chicken? Take the breading off half the pieces and have it with a salad.' },
 80|   { topic: 'local', es: 'El sazón de la casa (ajo, cebolla, ají, orégano, cilantro) da sabor casi sin calorías. Úsalo sin miedo.', en: 'Home seasoning (garlic, onion, peppers, oregano, cilantro) adds flavor with almost no calories. Use it freely.' },
 81|   { topic: 'local', es: 'Los cubitos y sobres de sazón tienen mucha sal. Prueba con la mitad y más hierbas frescas.', en: 'Bouillon cubes and seasoning packets have a lot of salt. Try half and more fresh herbs.' },
 82|   { topic: 'local', es: 'Un plato hondo de sancocho puede pasar de 500 kcal. Anótalo con la porción real.', en: 'A deep bowl of sancocho can go over 500 kcal. Log it with the real serving.' },
 83|   { topic: 'local', es: 'La avena con leche es un buen desayuno; cuida el azúcar y deja que la canela haga el resto.', en: 'Oatmeal with milk is a good breakfast; go easy on the sugar and let the cinnamon do the rest.' },
 84|   { topic: 'local', es: 'El pan de la mañana: uno con huevo y vegetales llena más que tres solos.', en: 'Your morning bread: one with egg and vegetables fills you more than three on their own.' },
 85|   { topic: 'local', es: 'El morir soñando es delicioso, pero es postre. Disfrútalo de vez en cuando.', en: 'Morir soñando is delicious, but it’s dessert. Enjoy it once in a while.' },
 86|   { topic: 'local', es: 'Los espaguetis a la dominicana llenan mucho: sírvete una porción y agrega ensalada.', en: 'Dominican-style spaghetti is very filling: serve one portion and add a salad.' },
 87|   { topic: 'local', es: '¿Locrio? Ponle más vegetales y pollo, y sírvelo en un plato más pequeño.', en: 'Locrio? Add more vegetables and chicken, and serve it on a smaller plate.' },
 88|   { topic: 'local', es: 'La berenjena guisada y la tayota son acompañantes dominicanos ligeros. Aprovéchalos.', en: 'Stewed eggplant and chayote are light Dominican sides. Make the most of them.' },
 89|   { topic: 'local', es: 'Las frituras del colmado (quipes, pastelitos) suman rápido. Una, no tres, y anótala.', en: 'Fried snacks from the colmado (quipes, pastelitos) add up fast. One, not three, and log it.' },
 90|   { topic: 'local', es: 'El pescado con coco es sabroso; la leche de coco tiene grasa, así que la porción importa.', en: 'Fish in coconut sauce is tasty; coconut milk has fat, so the portion matters.' },
 91|   { topic: 'local', es: 'Los platos de la abuela caben en tu plan. Se trata de porciones y frecuencia, no de prohibir.', en: 'Grandma’s dishes fit your plan. It’s about portions and how often, not about forbidding.' },
 92|   { topic: 'local', es: 'Sirve en la cocina y lleva el plato a la mesa: la olla en la mesa invita a repetir.', en: 'Serve in the kitchen and bring your plate to the table: the pot on the table invites seconds.' },
 93|   { topic: 'habit', es: 'Anota la comida apenas la termines. Si lo dejas para la noche, se te olvida.', en: 'Log your food right after eating. If you leave it for the evening, you forget.' },
 94|   { topic: 'habit', es: 'No tiene que ser perfecto: anotar aproximado es mucho mejor que no anotar.', en: 'It doesn’t have to be perfect: logging roughly is far better than not logging.' },
 95|   { topic: 'habit', es: '¿No tienes tiempo? Toma una foto del plato con «Foto para después» y anótala luego.', en: 'No time? Take a photo of your plate with “Photo for later” and log it afterwards.' },
 96|   { topic: 'habit', es: 'Guarda tus comidas de siempre y anótalas con un toque.', en: 'Save your usual meals and log them with one tap.' },
 97|   { topic: 'habit', es: 'Un mal día no borra tu progreso. Mañana sigues, sin castigarte.', en: 'A bad day doesn’t erase your progress. Tomorrow you keep going, without punishing yourself.' },
 98|   { topic: 'habit', es: 'Tu racha es por anotar, no por comer perfecto. Anota también los días difíciles.', en: 'Your streak is for logging, not for eating perfectly. Log the hard days too.' },
 99|   { topic: 'habit', es: 'Marca el día como completo cuando hayas anotado todo. Así tus resúmenes son más fiables.', en: 'Mark the day as complete when you’ve logged everything. It makes your summaries more reliable.' },
100|   { topic: 'habit', es: 'Pésate a la misma hora, antes de comer y después de ir al baño. Así comparas lo mismo.', en: 'Weigh yourself at the same time, before eating and after using the bathroom. That way you compare the same thing.' },
101|   { topic: 'habit', es: 'El peso sube y baja cada día por el agua y la sal. Mira la tendencia de la semana, no el número de hoy.', en: 'Weight goes up and down every day with water and salt. Look at the weekly trend, not today’s number.' },
102|   { topic: 'habit', es: 'La constancia le gana a la perfección. Pasos pequeños, todos los días.', en: 'Consistency beats perfection. Small steps, every day.' },
103|   { topic: 'habit', es: 'Revisa tu semana en Progreso: ¿qué salió bien? Repítelo la próxima.', en: 'Check your week in Progress: what went well? Do it again next week.' },
104|   { topic: 'habit', es: 'Si te equivocaste en una porción, edítala. Tu diario es tuyo y se puede corregir.', en: 'If you got a serving wrong, edit it. Your diary is yours and can be corrected.' },
105|   { topic: 'habit', es: 'Anotar los fines de semana es donde más se aprende. Inténtalo este sábado.', en: 'Logging on weekends is where you learn the most. Try it this Saturday.' },
106|   { topic: 'habit', es: 'Copia la comida de ayer si repetiste: un toque y listo.', en: 'Copy yesterday’s meal if you had the same: one tap and done.' },
107|   { topic: 'habit', es: 'Ponte un recordatorio para las comidas que más se te olvidan.', en: 'Set a reminder for the meals you forget most.' },
108|   { topic: 'habit', es: 'Cada vez que anotas aprendes cuánto comes de verdad. Ese es el primer paso.', en: 'Every time you log, you learn how much you really eat. That’s the first step.' },
109|   { topic: 'habit', es: 'No compares tu progreso con el de otra persona. Tu cuerpo y tu vida son distintos.', en: 'Don’t compare your progress with someone else’s. Your body and your life are different.' },
110|   { topic: 'habit', es: 'Celebra lo que no sale en la balanza: más energía, mejor sueño, la ropa más cómoda.', en: 'Celebrate what the scale doesn’t show: more energy, better sleep, clothes fitting better.' },
111|   { topic: 'habit', es: 'Si llevas varios días sin anotar, empieza hoy con una sola comida. Lo demás vuelve solo.', en: 'If you’ve gone days without logging, start today with just one meal. The rest comes back.' },
112|   { topic: 'habit', es: 'Tu meta es una guía, no un examen. Unos días quedarás arriba, otros abajo. Está bien.', en: 'Your goal is a guide, not an exam. Some days you’ll be over, some under. That’s fine.' },
113|   { topic: 'mind', es: 'No hay comidas prohibidas: hay porciones y frecuencias. Disfruta sin culpa y anótalo.', en: 'No food is forbidden: there are portions and frequencies. Enjoy without guilt and log it.' },
114|   { topic: 'mind', es: 'Come despacio: el cuerpo tarda unos 20 minutos en avisar que ya está lleno.', en: 'Eat slowly: your body takes about 20 minutes to let you know you’re full.' },
115|   { topic: 'mind', es: 'Escucha tu hambre: come cuando tengas hambre y para cuando estés satisfecho, no lleno.', en: 'Listen to your hunger: eat when you’re hungry and stop when you’re satisfied, not stuffed.' },
116|   { topic: 'mind', es: 'Los cambios que duran son los que puedes mantener. Mejor poco y siempre.', en: 'The changes that last are the ones you can keep up. Better a little and always.' },
117|   { topic: 'mind', es: 'Si te pasaste hoy, no compenses dejando de comer mañana. Vuelve a tu plan de siempre.', en: 'If you went over today, don’t make up for it by skipping meals tomorrow. Go back to your usual plan.' },
118|   { topic: 'mind', es: 'Piensa en lo que agregas (proteína, vegetales, agua), no solo en lo que quitas.', en: 'Think about what you add (protein, vegetables, water), not only what you take away.' },
119|   { topic: 'mind', es: 'Comer frente a la televisión hace que comas más sin darte cuenta. Prueba comer en la mesa.', en: 'Eating in front of the TV makes you eat more without noticing. Try eating at the table.' },
120|   { topic: 'mind', es: 'Tu valor no depende de un número en la balanza. Cuida tu salud porque te quieres.', en: 'Your worth doesn’t depend on a number on the scale. Take care of your health because you love yourself.' },
121|   { topic: 'mind', es: 'Ponte metas de hábitos, no solo de peso: «esta semana como ensalada 4 días».', en: 'Set habit goals, not just weight goals: “this week I’ll eat salad 4 days.”' },
122|   { topic: 'mind', es: 'Si algo no te funciona, cámbialo. Tu plan se ajusta a tu vida, no al revés.', en: 'If something isn’t working, change it. Your plan fits your life, not the other way around.' },
123|   { topic: 'mind', es: 'El estrés da hambre. Antes de buscar comida, respira hondo o sal a caminar 5 minutos.', en: 'Stress makes you hungry. Before reaching for food, take a deep breath or walk for 5 minutes.' },
124|   { topic: 'mind', es: 'Ningún alimento por sí solo te hace subir o bajar de peso: cuenta lo que haces la mayoría de los días.', en: 'No single food makes you gain or lose weight: what you do most days is what counts.' },
125|   { topic: 'mind', es: 'Háblate bonito. Lo que te dices influye en lo que haces.', en: 'Talk kindly to yourself. What you tell yourself shapes what you do.' },
126|   { topic: 'mind', es: 'Busca apoyo: cuéntale a alguien de confianza lo que estás haciendo.', en: 'Find support: tell someone you trust what you’re doing.' },
127|   { topic: 'mind', es: 'El progreso no es una línea recta. Habrá semanas lentas y está bien.', en: 'Progress isn’t a straight line. There will be slow weeks and that’s fine.' },
128|   { topic: 'mind', es: 'Antes de repetir plato, espera 10 minutos y toma agua. Si sigues con hambre, sírvete poquito.', en: 'Before going back for seconds, wait 10 minutes and drink water. If you’re still hungry, serve a little.' },
129|   { topic: 'mind', es: 'Prepárate para los días difíciles: ten a mano opciones fáciles que te gusten.', en: 'Get ready for hard days: keep easy options you like at hand.' },
130|   { topic: 'mind', es: 'Comer bien también es disfrutar: busca recetas sanas que de verdad te gusten.', en: 'Eating well is also about enjoying: find healthy recipes you truly like.' },
131|   { topic: 'mind', es: 'Recuerda por qué empezaste. Escríbelo y léelo cuando te falten las ganas.', en: 'Remember why you started. Write it down and read it when motivation runs low.' },
132|   { topic: 'mind', es: 'Cada comida es una nueva oportunidad. No esperes al lunes para retomar.', en: 'Every meal is a new chance. Don’t wait until Monday to get back on track.' },
133|   { topic: 'social', es: '¿Fiesta hoy? Come algo con proteína antes de salir para no llegar con mucha hambre.', en: 'Party tonight? Eat something with protein before going out so you don’t arrive starving.' },
134|   { topic: 'social', es: 'En el buffet, mira todo primero y luego elige. Llena la mitad del plato con ensalada.', en: 'At a buffet, look at everything first and then choose. Fill half your plate with salad.' },
135|   { topic: 'social', es: 'El fin de semana no es para «portarse mal»: es para disfrutar con medida.', en: 'The weekend isn’t for “being bad”: it’s for enjoying in moderation.' },
136|   { topic: 'social', es: 'En el restaurante, pide la salsa y el aderezo aparte. Así tú decides cuánto.', en: 'At restaurants, ask for sauce and dressing on the side. That way you decide how much.' },
137|   { topic: 'social', es: 'Comparte el postre: la mitad del dulce, todo el gusto.', en: 'Share dessert: half the sweets, all the enjoyment.' },
138|   { topic: 'social', es: 'En Navidad disfruta el puerco y el moro, pero sírvete un plato y no repitas tres veces.', en: 'At Christmas, enjoy the roast pork and the moro, but serve one plate and don’t go back three times.' },
139|   { topic: 'social', es: 'Las bebidas de la fiesta suman mucho: cerveza, ron con refresco, ponche. Anótalas también.', en: 'Party drinks add a lot: beer, rum and soda, eggnog. Log them too.' },
140|   { topic: 'social', es: 'Pide a la plancha, al horno o guisado en vez de frito. Casi todos los lugares lo tienen.', en: 'Order grilled, baked or stewed instead of fried. Almost every place has it.' },
141|   { topic: 'social', es: 'En la comida rápida, elige el tamaño pequeño y cambia las papas por ensalada si puedes.', en: 'At fast food places, choose the small size and swap the fries for a salad if you can.' },
142|   { topic: 'social', es: 'Después de una fiesta, vuelve a tu rutina en la próxima comida. No hace falta «compensar».', en: 'After a party, go back to your routine at the next meal. No need to “make up for it.”' },
143|   { topic: 'social', es: 'Si te invitan a comer, no tienes que limpiar el plato. Está bien dejar comida.', en: 'If you’re invited to eat, you don’t have to clean your plate. It’s okay to leave food.' },
144|   { topic: 'social', es: 'En el cumpleaños, un pedazo de bizcocho anotado y disfrutado. Sin culpa.', en: 'At a birthday, one slice of cake, logged and enjoyed. No guilt.' },
145|   { topic: 'social', es: 'En la comida familiar del domingo, sírvete primero ensalada y proteína, después el arroz.', en: 'At Sunday family lunch, serve yourself salad and protein first, then the rice.' },
146|   { topic: 'social', es: '¿Vas a la playa? Lleva agua, frutas y algo con proteína. Así no dependes de las frituras.', en: 'Going to the beach? Bring water, fruit and something with protein. That way you don’t depend on fried snacks.' },
147|   { topic: 'social', es: 'En el colmado, mejor una fruta, maní o un yogur que un paquete de papitas.', en: 'At the colmado, a fruit, peanuts or a yogurt are better than a bag of chips.' },
148|   { topic: 'social', es: 'Cuando pidas delivery, revisa el menú con calma y elige antes de tener mucha hambre.', en: 'When ordering delivery, look at the menu calmly and choose before you get very hungry.' },
149|   { topic: 'social', es: 'Un trago de ron tiene unas 100 kcal; con refresco, el doble. El agua mineral con limón acompaña bien.', en: 'A shot of rum has about 100 kcal; with soda, double. Sparkling water with lime is a good companion.' },
150|   { topic: 'social', es: 'De viaje, camina mucho y elige al menos una comida ligera al día.', en: 'When traveling, walk a lot and choose at least one light meal a day.' },
151|   { topic: 'social', es: 'En la oficina, lleva tu almuerzo de la casa: tú controlas la porción y el aceite.', en: 'At work, bring lunch from home: you control the portion and the oil.' },
152|   { topic: 'social', es: 'Si sabes que la cena será grande, haz un almuerzo más ligero con proteína y vegetales.', en: 'If you know dinner will be big, have a lighter lunch with protein and vegetables.' },
153|   { topic: 'prep', es: 'Haz la lista de compras sin hambre: compras mejor y gastas menos.', en: 'Make your shopping list when you’re not hungry: you buy better and spend less.' },
154|   { topic: 'prep', es: 'En el súper, compra primero frutas, vegetales y proteínas. Los paquetes, al final y pocos.', en: 'At the supermarket, buy fruit, vegetables and protein first. Packaged foods last, and few of them.' },
155|   { topic: 'prep', es: 'Lee la etiqueta: mira la porción y las calorías por porción, no solo el paquete.', en: 'Read the label: check the serving and the calories per serving, not just the package.' },
156|   { topic: 'prep', es: 'Prepara proteína y vegetales el domingo para tener comidas listas en la semana.', en: 'Prep protein and vegetables on Sunday to have meals ready during the week.' },
157|   { topic: 'prep', es: 'Huevos hervidos en la nevera: desayuno o merienda en segundos.', en: 'Boiled eggs in the fridge: breakfast or a snack in seconds.' },
158|   { topic: 'prep', es: 'Usa envases de un mismo tamaño: te ayudan a servir porciones parecidas cada día.', en: 'Use containers of one size: they help you serve similar portions every day.' },
159|   { topic: 'prep', es: 'Lo que no está en la casa no se come a escondidas. Compra los dulces de vez en cuando, no todas las semanas.', en: 'What isn’t in the house doesn’t get eaten in secret. Buy sweets once in a while, not every week.' },
160|   { topic: 'prep', es: 'Una olla de habichuelas rinde mucho: cocina una vez y congela por porciones.', en: 'A pot of beans goes a long way: cook once and freeze it in portions.' },
161|   { topic: 'prep', es: 'Cocinar al horno o a la plancha ahorra aceite. Prueba el pollo al horno con limón.', en: 'Baking or grilling saves oil. Try baked chicken with lime.' },
162|   { topic: 'prep', es: 'Usa un spray o una brocha para el aceite: con muy poco cubres el caldero.', en: 'Use a spray or a brush for the oil: very little covers the pot.' },
163|   { topic: 'prep', es: 'Compra frutas de temporada: más baratas y más sabrosas.', en: 'Buy fruit in season: cheaper and tastier.' },
164|   { topic: 'prep', es: 'Ten meriendas sanas en la casa: yogur, frutas, maní, huevos hervidos.', en: 'Keep healthy snacks at home: yogurt, fruit, peanuts, boiled eggs.' },
165|   { topic: 'prep', es: 'Congela guineos maduros: licuados con leche hacen un batido dulce sin azúcar.', en: 'Freeze ripe bananas: blended with milk they make a sweet shake with no added sugar.' },
166|   { topic: 'prep', es: 'Crea tus recetas en la app una vez y anótalas con un toque desde entonces.', en: 'Create your recipes in the app once and log them with one tap from then on.' },
167|   { topic: 'prep', es: 'Usa platos más pequeños: la misma comida se ve más y te llena igual.', en: 'Use smaller plates: the same food looks like more and fills you just the same.' },
168|   { topic: 'prep', es: 'Cocina doble y guarda una porción para el día siguiente. Menos tiempo, menos tentación.', en: 'Cook double and save a portion for the next day. Less time, less temptation.' },
169|   { topic: 'prep', es: 'El arroz de ayer recalentado sirve igual: no hace falta cocinar arroz nuevo cada día.', en: 'Yesterday’s rice reheated works just as well: no need to cook new rice every day.' },
170|   { topic: 'prep', es: 'Ten especias a mano: comino, pimienta, orégano, ajo en polvo. Cambian cualquier comida sencilla.', en: 'Keep spices at hand: cumin, pepper, oregano, garlic powder. They transform any simple meal.' },
171|   { topic: 'prep', es: 'Planifica tres cenas fáciles para la semana. Cuando llegues cansado, ya sabes qué hacer.', en: 'Plan three easy dinners for the week. When you get home tired, you already know what to make.' },
172|   { topic: 'prep', es: 'Las ensaladas duran más si guardas el aderezo aparte.', en: 'Salads last longer if you keep the dressing separate.' },
173|   { topic: 'hunger', es: '¿Antojo de dulce? Prueba primero una fruta o un yogur. Si sigue, come un poquito y disfrútalo.', en: 'Sweet craving? Try a fruit or a yogurt first. If it’s still there, have a little and enjoy it.' },
174|   { topic: 'hunger', es: 'La proteína y la fibra llenan más. Si te da hambre rápido, revisa si tu comida las tenía.', en: 'Protein and fiber are more filling. If you get hungry fast, check whether your meal had them.' },
175|   { topic: 'hunger', es: 'Saltarte comidas suele terminar en comer de más después. Mejor comidas regulares.', en: 'Skipping meals usually ends in overeating later. Regular meals work better.' },
176|   { topic: 'hunger', es: 'Ten horarios de comida más o menos fijos. El cuerpo se acostumbra y pide menos entre horas.', en: 'Keep fairly regular mealtimes. Your body gets used to them and asks for less in between.' },
177|   { topic: 'hunger', es: 'Si comes por aburrimiento, ocupa las manos en otra cosa: caminar, llamar a alguien, ordenar algo.', en: 'If you eat out of boredom, keep your hands busy: take a walk, call someone, tidy something up.' },
178|   { topic: 'hunger', es: 'El hambre de verdad llega poco a poco y acepta cualquier comida. El antojo llega de golpe y pide algo específico.', en: 'Real hunger builds slowly and accepts any food. A craving hits suddenly and wants something specific.' },
179|   { topic: 'hunger', es: 'Sirve las meriendas en un platito en vez de comer directo del paquete.', en: 'Serve snacks on a small plate instead of eating straight from the bag.' },
180|   { topic: 'hunger', es: 'Dormir poco aumenta el hambre al otro día. Descansar también es parte del plan.', en: 'Sleeping little increases hunger the next day. Rest is part of the plan too.' },
181|   { topic: 'hunger', es: 'Una merienda a media tarde evita llegar con mucha hambre a la cena.', en: 'An afternoon snack keeps you from arriving starving at dinner.' },
182|   { topic: 'hunger', es: 'Unos cuadritos de chocolate oscuro son un buen postre: poquito y lo disfrutas.', en: 'A few small squares of dark chocolate make a good dessert: a little, and you enjoy it.' },
183|   { topic: 'hunger', es: 'Mastica bien y suelta el tenedor entre bocados. Te sentirás lleno con menos.', en: 'Chew well and put your fork down between bites. You’ll feel full with less.' },
184|   { topic: 'hunger', es: 'Si te da hambre de noche, prueba algo con proteína: yogur, queso blanco o un huevo.', en: 'If you get hungry at night, try something with protein: yogurt, white cheese or an egg.' },
185|   { topic: 'hunger', es: 'Las bebidas con azúcar no quitan el hambre. Mejor come algo que llene.', en: 'Sugary drinks don’t satisfy hunger. Better to eat something filling.' },
186|   { topic: 'hunger', es: 'Los antojos pasan. Espera 15 minutos, toma agua y decide después.', en: 'Cravings pass. Wait 15 minutes, drink water and decide afterwards.' },
187|   { topic: 'hunger', es: 'No vayas al súper ni a la fiesta con hambre. Todo se ve más apetitoso.', en: 'Don’t go to the supermarket or a party hungry. Everything looks more appetizing.' },
188|   { topic: 'hunger', es: 'Una fruta con un puñito de maní o almendras es una merienda que llena por horas.', en: 'A fruit with a small handful of peanuts or almonds is a snack that keeps you full for hours.' },
189|   { topic: 'hunger', es: 'Si siempre tienes hambre, quizá tu meta está muy baja. Revísala o habla con tu coach o con un profesional.', en: 'If you’re always hungry, your goal may be too low. Review it or talk to your coach or a professional.' },
190|   { topic: 'hunger', es: 'Comer más vegetales te deja comer más cantidad con menos calorías.', en: 'Eating more vegetables lets you eat more food with fewer calories.' },
191|   { topic: 'hunger', es: 'Una sopa o un caldo antes del plato fuerte te ayuda a llegar con menos hambre.', en: 'A soup or a broth before the main course helps you get there less hungry.' },
192|   { topic: 'hunger', es: 'Un gusto planificado es mejor que resistir toda la semana y terminar comiendo de más.', en: 'A planned treat is better than holding out all week and ending up overeating.' },
193|   { topic: 'move', es: 'Caminar 30 minutos al día ayuda más de lo que parece. Empieza con 10 y ve sumando.', en: 'Walking 30 minutes a day helps more than it seems. Start with 10 and build up.' },
194|   { topic: 'move', es: 'Después de comer, una caminata corta de 10 minutos ayuda a la digestión.', en: 'After eating, a short 10-minute walk helps digestion.' },
195|   { topic: 'move', es: 'Sube por las escaleras cuando puedas. Cada paso cuenta.', en: 'Take the stairs when you can. Every step counts.' },
196|   { topic: 'move', es: 'Dormir de 7 a 8 horas ayuda a controlar el hambre y el ánimo.', en: 'Sleeping 7 to 8 hours helps you keep hunger and mood in check.' },
197|   { topic: 'move', es: 'Apaga las pantallas un rato antes de dormir. El descanso empieza antes de acostarte.', en: 'Turn off screens a while before bed. Rest starts before you lie down.' },
198|   { topic: 'move', es: 'Elige un movimiento que disfrutes: bailar merengue y bachata también es ejercicio.', en: 'Choose movement you enjoy: dancing merengue and bachata is exercise too.' },
199|   { topic: 'move', es: 'Los ejercicios de fuerza ayudan a mantener el músculo mientras bajas de peso.', en: 'Strength exercises help you keep muscle while you lose weight.' },
200|   { topic: 'move', es: 'Si pasas mucho tiempo sentado, levántate cada hora y estírate un poco.', en: 'If you sit for long periods, stand up every hour and stretch a little.' },
201|   { topic: 'move', es: 'El ejercicio no es un castigo por lo que comiste: es para sentirte mejor.', en: 'Exercise isn’t punishment for what you ate: it’s to feel better.' },
202|   { topic: 'move', es: 'Un día de descanso también es parte del entrenamiento.', en: 'A rest day is part of training too.' },
203|   { topic: 'move', es: 'Si vas a empezar a hacer ejercicio, ve poco a poco y consulta a tu médico si tienes alguna condición.', en: 'If you’re starting to exercise, go gradually and check with your doctor if you have a health condition.' },
204|   { topic: 'move', es: 'Camina mientras hablas por teléfono: pasos sin darte cuenta.', en: 'Walk while you talk on the phone: steps without noticing.' },
205|   { topic: 'move', es: 'Sacar al perro, jugar con los niños, caminar al colmado: el movimiento de cada día suma.', en: 'Walking the dog, playing with the kids, walking to the colmado: everyday movement adds up.' },
206|   { topic: 'move', es: 'El estrés y dormir mal hacen más difícil bajar de peso. Cuidarte también es descansar.', en: 'Stress and poor sleep make losing weight harder. Taking care of yourself also means resting.' },
207|   { topic: 'move', es: 'Después del ejercicio, una comida con proteína te ayuda a recuperarte.', en: 'After exercise, a meal with protein helps you recover.' },
208|   { topic: 'move', es: 'No necesitas gimnasio: en casa, con tu propio peso, puedes hacer sentadillas, flexiones y planchas.', en: 'You don’t need a gym: at home, with your own body weight, you can do squats, push-ups and planks.' },
209|   { topic: 'move', es: 'Ponte una meta de pasos que puedas cumplir y súbela poco a poco.', en: 'Set a step goal you can reach and raise it little by little.' },
210|   { topic: 'move', es: 'Estírate unos minutos al despertar. Empiezas el día con más energía.', en: 'Stretch for a few minutes when you wake up. You start the day with more energy.' },
211|   { topic: 'move', es: 'Una siesta corta, de unos 20 minutos, recarga sin quitarte el sueño de la noche.', en: 'A short nap, about 20 minutes, recharges you without spoiling your night’s sleep.' },
212|   { topic: 'move', es: 'Muévete por salud y por gusto, no solo por la balanza. Tu cuerpo te lo agradece.', en: 'Move for your health and for fun, not just for the scale. Your body will thank you.' },
213| ];
```

### FILE: src/lib/chatAudio.ts (commit a7aa58e3)
```ts
  1| import {
  2|   AudioQuality,
  3|   createAudioPlayer,
  4|   getRecordingPermissionsAsync,
  5|   IOSOutputFormat,
  6|   requestRecordingPermissionsAsync,
  7|   setAudioModeAsync,
  8|   type AudioPlayer,
  9|   type AudioRecorder,
 10|   type RecordingOptions,
 11| } from 'expo-audio';
 12| import { File, Paths } from 'expo-file-system';
 13| 
 14| import { AUDIO_MAX_BYTES, AUDIO_MAX_SECONDS, type AudioPayload, type AudioType } from './chatPayload';
 15| 
 16| /*
 17|  * Voice notes for the chat with the coach (docs/CENTRAL_COACH.md, batch C3). The microphone is asked for only when the
 18|  * person taps «Grabar audio», and the recording is a small mono AAC/m4a (about 24 kbps: two minutes stay under the
 19|  * 400 KB the box allows). The file lives in the cache folder only while it is needed and is deleted afterwards.
 20|  *
 21|  * Everything that touches the device (expo-audio, expo-file-system) is in this file; the arithmetic and the names
 22|  * below are pure and are the part the tests check.
 23|  */
 24| 
 25| /** The recording stops by itself here: 110 s, a margin under the 2 minutes the server accepts. */
 26| export const RECORD_LIMIT_SECONDS = 110;
 27| 
 28| /** Recording settings: voice, mono, AAC in an m4a container, 24 kbps. */
 29| export const CHAT_RECORDING: RecordingOptions = {
 30|   extension: '.m4a',
 31|   sampleRate: 22050,
 32|   numberOfChannels: 1,
 33|   bitRate: 24_000,
 34|   android: { extension: '.m4a', outputFormat: 'mpeg4', audioEncoder: 'aac' },
 35|   ios: { extension: '.m4a', outputFormat: IOSOutputFormat.MPEG4AAC, audioQuality: AudioQuality.LOW },
 36|   web: { mimeType: 'audio/mp4', bitsPerSecond: 24_000 },
 37| };
 38| 
 39| const EXTENSIONS: Record<AudioType, string> = {
 40|   'audio/mp4': 'm4a',
 41|   'audio/aac': 'aac',
 42|   'audio/mpeg': 'mp3',
 43|   'audio/webm': 'webm',
 44|   'audio/ogg': 'ogg',
 45| };
 46| 
 47| /** Seconds still allowed, rounded up, from the milliseconds recorded so far (never below 0). */
 48| export function secondsLeft(elapsedMs: number, maxSeconds = RECORD_LIMIT_SECONDS): number {
 49|   const elapsed = Number.isFinite(elapsedMs) ? Math.max(0, elapsedMs) : 0;
 50|   return Math.max(0, Math.ceil(maxSeconds - elapsed / 1000));
 51| }
 52| 
 53| /** Whole seconds recorded so far, for the on-screen counter. */
 54| export function secondsElapsed(elapsedMs: number): number {
 55|   return Number.isFinite(elapsedMs) && elapsedMs > 0 ? Math.floor(elapsedMs / 1000) : 0;
 56| }
 57| 
 58| /** Whether a recording is over the time limit: it stops by itself at that point. */
 59| export const reachedLimit = (elapsedMs: number, maxSeconds = RECORD_LIMIT_SECONDS) => secondsLeft(elapsedMs, maxSeconds) === 0;
 60| 
 61| /** Checks a finished recording before it is sent; the reason says which limit it breaks. */
 62| export function checkRecording(seconds: number, bytes: number): 'ok' | 'empty' | 'too_long' | 'too_big' {
 63|   if (!(seconds > 0) || !(bytes > 0)) return 'empty';
 64|   if (seconds > AUDIO_MAX_SECONDS) return 'too_long';
 65|   if (bytes > AUDIO_MAX_BYTES) return 'too_big';
 66|   return 'ok';
 67| }
 68| 
 69| /** The cache file name for a clip: only letters and digits in the token, the extension from the type. */
 70| export function tempAudioName(type: AudioType, token: string): string {
 71|   if (!/^[a-z0-9]{6,40}$/.test(token)) throw new Error('bad_token');
 72|   return `come-feliz-chat-${token}.${EXTENSIONS[type]}`;
 73| }
 74| 
 75| /** A random token for a temporary file name. */
 76| export const newTempToken = (): string => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
 77| 
 78| /* ---------- microphone permission (asked only from «Grabar audio») ---------- */
 79| 
 80| /** granted: may record; denied: asked and refused now (can ask again); blocked: refused before, only the phone's settings can change it. */
 81| export type MicAccess = 'granted' | 'denied' | 'blocked';
 82| 
 83| function assertVoiceOwner(isCurrent?: () => boolean): void {
 84|   if (isCurrent && !isCurrent()) throw new Error('account_changed');
 85| }
 86| 
 87| export async function askMicrophone(isCurrent?: () => boolean): Promise<MicAccess> {
 88|   assertVoiceOwner(isCurrent);
 89|   const current = await getRecordingPermissionsAsync();
 90|   assertVoiceOwner(isCurrent);
 91|   if (current.granted) return 'granted';
 92|   if (!current.canAskAgain) return 'blocked';
 93|   const asked = await requestRecordingPermissionsAsync();
 94|   assertVoiceOwner(isCurrent);
 95|   if (asked.granted) return 'granted';
 96|   return asked.canAskAgain ? 'denied' : 'blocked';
 97| }
 98| 
 99| /* ---------- recording ---------- */
100| 
101| export async function startChatRecording(recorder: AudioRecorder, isCurrent?: () => boolean): Promise<void> {
102|   assertVoiceOwner(isCurrent);
103|   await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
104|   assertVoiceOwner(isCurrent);
105|   await recorder.prepareToRecordAsync();
106|   assertVoiceOwner(isCurrent);
107|   recorder.record();
108| }
109| 
110| /**
111|  * Stops, reads the recorded file and deletes it, also when stopping fails. A file over the server's limit is not read:
112|  * the result is 'too_big' instead.
113|  */
114| export async function finishChatRecording(recorder: AudioRecorder, isCurrent?: () => boolean): Promise<Uint8Array | 'too_big'> {
115|   const uri = recorder.uri;
116|   const file = uri ? new File(uri) : null;
117|   try {
118|     await recorder.stop();
119|     await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true }).catch(() => {});
120|     assertVoiceOwner(isCurrent);
121|     if (!file) throw new Error('no_recording');
122|     if (typeof file.size === 'number' && file.size > AUDIO_MAX_BYTES) return 'too_big';
123|     const bytes = new Uint8Array(await file.arrayBuffer());
124|     if (isCurrent && !isCurrent()) {
125|       bytes.fill(0);
126|       assertVoiceOwner(isCurrent);
127|     }
128|     return bytes;
129|   } finally {
130|     if (file) deleteQuietly(file);
131|   }
132| }
133| 
134| /** Stops and throws the recording away. */
135| export async function cancelChatRecording(recorder: AudioRecorder): Promise<void> {
136|   const uri = recorder.uri;
137|   await recorder.stop().catch(() => {});
138|   await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true }).catch(() => {});
139|   if (uri) deleteQuietly(new File(uri));
140| }
141| 
142| /* ---------- playback ---------- */
143| 
144| let playing: { player: AudioPlayer; file: File; onEnd: () => void } | null = null;
145| 
146| /**
147|  * Plays one clip: its bytes go to a temporary file in the cache, which is deleted when the clip ends or when another
148|  * clip starts or the screen calls stopChatAudio(). onEnd runs once the clip is over (also when it was stopped).
149|  */
150| export async function playChatAudio(audio: AudioPayload, onEnd: () => void): Promise<void> {
151|   stopChatAudio();
152|   const file = new File(Paths.cache, tempAudioName(audio.type, newTempToken()));
153|   if (file.exists) file.delete();
154|   file.create({ overwrite: true });
155|   file.write(audio.bytes);
156|   try {
157|     await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
158|     const player = createAudioPlayer(file.uri);
159|     const current = { player, file, onEnd };
160|     playing = current;
161|     player.addListener('playbackStatusUpdate', (status) => {
162|       if (status.didJustFinish && playing === current) stopChatAudio();
163|     });
164|     player.play();
165|   } catch (e) {
166|     deleteQuietly(file);
167|     throw e;
168|   }
169| }
170| 
171| /** Stops the clip that is playing, if any, and deletes its temporary file. */
172| export function stopChatAudio(): void {
173|   const current = playing;
174|   if (!current) return;
175|   playing = null;
176|   try {
177|     current.player.remove();
178|   } catch {
179|     // Already released.
180|   }
181|   deleteQuietly(current.file);
182|   current.onEnd();
183| }
184| 
185| function deleteQuietly(file: File) {
186|   try {
187|     if (file.exists) file.delete();
188|   } catch {
189|     // Nothing else to do: the cache is cleared by the system.
190|   }
191| }
```

### FILE: src/lib/chatAudioSweep.ts (commit 5485cc10)
```ts
 1| import { Directory, File, Paths } from 'expo-file-system';
 2| 
 3| /*
 4|  * Decrypted voice notes of the chat left in the cache by an app that was closed in the middle of a clip (security audit
 5|  * of 7 December 2026, F2). Playback writes `come-feliz-chat-<token>.<ext>` to the cache root (src/lib/chatAudio.ts) and
 6|  * the recorder writes `recording-<uuid>.<ext>` to `Audio/` (Android) or `ExpoAudio/` (iOS); both are normally deleted
 7|  * when the clip ends. This runs once at app start, before the chat can play or record anything, and only deletes files
 8|  * with exactly those names that are older than a few minutes. The folders themselves are left alone.
 9|  */
10| 
11| /** A file younger than this is left alone, even at start. */
12| export const CHAT_AUDIO_STALE_MS = 5 * 60_000;
13| 
14| const PLAYBACK = /^come-feliz-chat-[a-z0-9]{6,40}\.(m4a|aac|mp3|webm|ogg)$/;
15| const RECORDING = /^recording-[A-Za-z0-9-]{8,64}\.(m4a|aac|mp3|webm|ogg|3gp|wav|caf)$/;
16| /** The recorder's folders inside the cache: Android (expo-audio AudioRecorder.kt) and iOS (AudioUtils.swift). */
17| export const RECORDER_FOLDERS = ['Audio', 'ExpoAudio'] as const;
18| 
19| /**
20|  * Whether a cache file is a leftover clip to delete. `where` is the folder it was found in. A file whose age is unknown
21|  * counts as old: this only runs at start, before any clip of this run exists.
22|  */
23| export function isStaleChatAudio(name: string, where: 'root' | 'recorder', modifiedAt: number | null | undefined, now: number): boolean {
24|   if (!(where === 'root' ? PLAYBACK : RECORDING).test(name)) return false;
25|   if (typeof modifiedAt !== 'number' || !Number.isFinite(modifiedAt)) return true;
26|   return now - modifiedAt >= CHAT_AUDIO_STALE_MS;
27| }
28| 
29| function sweepFolder(dir: Directory, where: 'root' | 'recorder', now: number): number {
30|   let removed = 0;
31|   if (!dir.exists) return 0;
32|   for (const entry of dir.list()) {
33|     if (!(entry instanceof File)) continue;
34|     try {
35|       if (isStaleChatAudio(entry.name, where, entry.modificationTime, now)) {
36|         entry.delete();
37|         removed++;
38|       }
39|     } catch {
40|       // One file that cannot be read or deleted does not stop the rest.
41|     }
42|   }
43|   return removed;
44| }
45| 
46| /** At app start: deletes the leftover clips. Returns how many were deleted. Never throws. */
47| export function sweepChatAudioLeftovers(now = Date.now()): number {
48|   let removed = 0;
49|   try {
50|     removed += sweepFolder(Paths.cache, 'root', now);
51|   } catch {
52|     // The system clears the cache anyway.
53|   }
54|   for (const folder of RECORDER_FOLDERS) {
55|     try {
56|       removed += sweepFolder(new Directory(Paths.cache, folder), 'recorder', now);
57|     } catch {
58|       // As above.
59|     }
60|   }
61|   return removed;
62| }
```

### FILE: src/lib/chatClient.ts (commit 79b9506b)
```ts
  1| import { toBase64Url } from './base64';
  2| import { decodePdfHeader, joinPdf, type PdfHeader } from './chatPdf';
  3| import { decodeAudio, decodeText, encodeAudio, encodeText, type AudioPayload } from './chatPayload';
  4| import { maybeCoachId, type CoachId } from './coaches';
  5| import { verifyCoachKey, type CoachKeyPin } from './coachKeyPin';
  6| import { open, seal, type BoxKeys, type Random, type SealedBox } from './e2e';
  7| import { parsePlanContent, type PlanContent, type PlanPdfRef } from './planContent';
  8| 
  9| /*
 10|  * The client's side of the chat with the coach (docs/CENTRAL_COACH.md, batch C3). Pure, with its network and storage
 11|  * passed in, like planSyncRunner.ts. The phone keeps its own X25519 key (chatKeys.ts); every message is sealed for the
 12|  * coach and for the phone itself, so the history can be read again on this phone.
 13|  */
 14| 
 15| export type ChatKind = 'text' | 'audio' | 'pdf';
 16| 
 17| /** A message as the server sends it (server/src/routes/chat.ts). */
 18| export type ChatWireMessage = { seq: number; id: string; sender: 'client' | 'coach'; kind: ChatKind; box: SealedBox; createdAt: number; readAt: number | null };
 19| 
 20| export type ChatDeps = {
 21|   random: Random;
 22|   keys: () => Promise<BoxKeys>;
 23|   /** `coach`: who attends this client (audit point 65); an older server leaves it out. */
 24|   info: () => Promise<{ coachBoxKey: string; myKey: string | null; coach?: { id?: unknown; name?: unknown } }>;
 25|   registerKey: (publicKey: string) => Promise<unknown>;
 26|   send: (id: string, kind: 'text' | 'audio', box: SealedBox, expectedOwner?: string, isCurrent?: () => boolean) => Promise<{ seq: number; createdAt: number }>;
 27|   /** `after`: forward from a cursor (more = newer exist). `latest` / `before`: the newest page / the page before a message, oldest first (more = older exist). */
 28|   list: (after: number, window?: { latest?: boolean; before?: number }) => Promise<{ messages: ChatWireMessage[]; more: boolean }>;
 29|   read: (upTo: number) => Promise<unknown>;
 30|   /** One sealed part of a PDF of this conversation (POST /v1/chat/file). */
 31|   file: (id: string, idx: number) => Promise<{ box: SealedBox; total: number }>;
 32|   /** The coach key the phone trusts (pinned in the build, or the first one seen): a different one from the server is refused. */
 33|   coachKeyPin: CoachKeyPin;
 34| };
 35| 
 36| export type ChatMessage = {
 37|   seq: number;
 38|   id: string;
 39|   sender: 'client' | 'coach';
 40|   kind: ChatKind;
 41|   createdAt: number;
 42|   readAt: number | null;
 43|   /** False when the box did not open (an old key of this phone, or changed on the way). */
 44|   ok: boolean;
 45|   text?: string;
 46|   audio?: AudioPayload;
 47|   /** A PDF from the coach: only its header here; the file is fetched when the person taps «Ver» or «Guardar». */
 48|   pdf?: PdfHeader;
 49| };
 50| 
 51| /** `coach`: who attends this client, when the server said (audit point 65); the screens fall back to BRAND.coachName. */
 52| export type ChatSession = { coachKey: string; me: BoxKeys; coach?: CoachId };
 53| 
 54| /** The attending coach from /v1/chat/info, only if it is one of the team (anything else: not said). */
 55| function coachOfInfo(info: { coach?: { id?: unknown } }): { coach?: CoachId } {
 56|   const id = maybeCoachId(info.coach?.id);
 57|   return id ? { coach: id } : {};
 58| }
 59| 
 60| /**
 61|  * Gets the coach's key and makes sure the server has this phone's key (registers it once, or again if it changed). The
 62|  * server's coach key is checked first (src/lib/coachKeyPin.ts): a key that is not the pinned or first-seen one throws a
 63|  * CoachKeyError, and then nothing is registered, sealed or sent.
 64|  */
 65| export async function startChat(deps: ChatDeps): Promise<ChatSession> {
 66|   const me = await deps.keys();
 67|   const info = await deps.info();
 68|   const coachKey = await verifyCoachKey(info.coachBoxKey, deps.coachKeyPin);
 69|   if (info.myKey !== me.publicKey) await deps.registerKey(me.publicKey);
 70|   return { coachKey, me, ...coachOfInfo(info) };
 71| }
 72| 
 73| /** The keys needed to open the diets Marcos delivered: never registers the phone's key, so it works without chat access. Same key check. */
 74| export async function planSession(deps: ChatDeps): Promise<ChatSession> {
 75|   const me = await deps.keys();
 76|   const info = await deps.info();
 77|   return { coachKey: await verifyCoachKey(info.coachBoxKey, deps.coachKeyPin), me, ...coachOfInfo(info) };
 78| }
 79| 
 80| export function openChatMessage(m: ChatWireMessage, s: ChatSession): ChatMessage {
 81|   const base = { seq: m.seq, id: m.id, sender: m.sender, kind: m.kind, createdAt: m.createdAt, readAt: m.readAt };
 82|   try {
 83|     const plain = open(m.box, s.me, m.sender === 'coach' ? s.coachKey : s.me.publicKey);
 84|     if (m.kind === 'text') return { ...base, ok: true, text: decodeText(plain) };
 85|     if (m.kind === 'pdf') {
 86|       // Only the coach sends files: one that claims to come from the phone itself is not shown.
 87|       if (m.sender !== 'coach') throw new Error('bad_pdf');
 88|       return { ...base, ok: true, pdf: decodePdfHeader(plain) };
 89|     }
 90|     return { ...base, ok: true, audio: decodeAudio(plain) };
 91|   } catch {
 92|     return { ...base, ok: false };
 93|   }
 94| }
 95| 
 96| /** Every message after `after`, page by page, opened. */
 97| export async function loadChat(deps: ChatDeps, s: ChatSession, after = 0): Promise<ChatMessage[]> {
 98|   const out: ChatMessage[] = [];
 99|   let cursor = after;
100|   for (let page = 0; page < 50; page++) {
101|     const res = await deps.list(cursor);
102|     out.push(...res.messages.map((m) => openChatMessage(m, s)));
103|     if (!res.more || res.messages.length === 0) break;
104|     cursor = res.messages[res.messages.length - 1]!.seq;
105|   }
106|   return out;
107| }
108| 
109| /** Opening a chat: the most recent window only (never the whole history). `hasOlder` tells whether «Ver mensajes anteriores» applies. */
110| export async function loadRecentChat(deps: ChatDeps, s: ChatSession): Promise<{ messages: ChatMessage[]; hasOlder: boolean }> {
111|   const res = await deps.list(0, { latest: true });
112|   return { messages: res.messages.map((m) => openChatMessage(m, s)), hasOlder: res.more };
113| }
114| 
115| /** Older history, one page on demand: the page before `beforeSeq`, oldest first. */
116| export async function loadOlderChat(deps: ChatDeps, s: ChatSession, beforeSeq: number): Promise<{ messages: ChatMessage[]; hasOlder: boolean }> {
117|   const res = await deps.list(0, { before: beforeSeq });
118|   return { messages: res.messages.map((m) => openChatMessage(m, s)), hasOlder: res.more };
119| }
120| 
121| /**
122|  * Each poll: only what is new after the cursor (the newest seq already shown). Only the new boxes are opened, never
123|  * the history again. The server pages forward from the cursor, so nothing newer can be left out.
124|  */
125| export function loadNewChat(deps: ChatDeps, s: ChatSession, lastSeq: number): Promise<ChatMessage[]> {
126|   return loadChat(deps, s, lastSeq);
127| }
128| 
129| /** Joins two lists of messages by seq, oldest first, without repeats (the second wins). */
130| export function mergeChat(a: readonly ChatMessage[], b: readonly ChatMessage[]): ChatMessage[] {
131|   const bySeq = new Map<number, ChatMessage>();
132|   for (const m of a) bySeq.set(m.seq, m);
133|   for (const m of b) bySeq.set(m.seq, m);
134|   return [...bySeq.values()].sort((x, y) => x.seq - y.seq);
135| }
136| 
137| const newId = (random: Random) => toBase64Url(random(18));
138| 
139| export type PendingChatText = { id: string; box: SealedBox; owner?: string };
140| 
141| export function prepareChatText(deps: ChatDeps, s: ChatSession, text: string, owner: string): PendingChatText & { owner: string };
142| export function prepareChatText(deps: ChatDeps, s: ChatSession, text: string): PendingChatText;
143| export function prepareChatText(deps: ChatDeps, s: ChatSession, text: string, owner?: string): PendingChatText {
144|   return { id: newId(deps.random), box: seal(encodeText(text), s.me, [s.coachKey, s.me.publicKey], deps.random), owner };
145| }
146| 
147| export function sendPendingChatText(deps: ChatDeps, pending: PendingChatText) {
148|   return deps.send(pending.id, 'text', pending.box, pending.owner);
149| }
150| 
151| export function sendChatText(deps: ChatDeps, s: ChatSession, text: string) {
152|   return sendPendingChatText(deps, prepareChatText(deps, s, text));
153| }
154| 
155| export function sendChatAudio(deps: ChatDeps, s: ChatSession, audio: AudioPayload, owner: { appUserId: string; isCurrent: () => boolean }) {
156|   if (!owner.isCurrent()) throw new Error('account_changed');
157|   const id = newId(deps.random);
158|   const box = seal(encodeAudio(audio), s.me, [s.coachKey, s.me.publicKey], deps.random);
159|   if (!owner.isCurrent()) throw new Error('account_changed');
160|   return deps.send(id, 'audio', box, owner.appUserId, owner.isCurrent);
161| }
162| 
163| /** Downloads, opens and checks every part of a PDF; throws if any part is missing, changed or not from the coach. */
164| export async function fetchChatPdf(deps: ChatDeps, s: ChatSession, id: string, h: PdfHeader, onPart?: (done: number, total: number) => void): Promise<Uint8Array> {
165|   return fetchSealedPdf(deps.file, s, id, h, onPart);
166| }
167| 
168| /**
169|  * The PDF of a delivered plan (audit point 53), from /v1/chat/plan-file: the same sealed parts and checks as a chat
170|  * PDF, against the header that came inside the sealed plan.
171|  */
172| export function fetchPlanPdf(file: ChatDeps['file'], s: ChatSession, ref: PlanPdfRef, onPart?: (done: number, total: number) => void): Promise<Uint8Array> {
173|   return fetchSealedPdf(file, s, ref.id, ref, onPart);
174| }
175| 
176| async function fetchSealedPdf(file: ChatDeps['file'], s: ChatSession, id: string, h: PdfHeader, onPart?: (done: number, total: number) => void): Promise<Uint8Array> {
177|   const parts: Uint8Array[] = [];
178|   for (let idx = 0; idx < h.parts; idx++) {
179|     const res = await file(id, idx);
180|     if (res.total !== h.parts) throw new Error('bad_pdf');
181|     parts.push(open(res.box, s.me, s.coachKey));
182|     onPart?.(idx + 1, h.parts);
183|   }
184|   return joinPdf(parts, h);
185| }
186| 
187| /** Marks the coach's messages read up to the newest one shown. */
188| export async function markChatRead(deps: ChatDeps, messages: readonly ChatMessage[]): Promise<void> {
189|   const last = [...messages].reverse().find((m) => m.sender === 'coach' && m.readAt === null);
190|   if (last) await deps.read(last.seq);
191| }
192| 
193| /** `version`: 1 for a plan as first delivered, 2, 3… for each new version Marcos delivered after it (point 48). */
194| export type CoachPlan = { id: string; updatedAt: number; version: number; ok: boolean; plan?: PlanContent };
195| 
196| const versionOf = (v: unknown) => (typeof v === 'number' && Number.isInteger(v) && v >= 1 ? v : 1);
197| 
198| function openCoachPlan(p: { id: string; box: SealedBox; updatedAt: number; version?: number }, s: ChatSession): CoachPlan {
199|   const version = versionOf(p.version);
200|   try {
201|     const plan = parsePlanContent(JSON.parse(new TextDecoder().decode(open(p.box, s.me, s.coachKey))));
202|     return { id: p.id, updatedAt: p.updatedAt, version, ok: true, plan };
203|   } catch {
204|     return { id: p.id, updatedAt: p.updatedAt, version, ok: false };
205|   }
206| }
207| 
208| /** Opens the plans the coach sent: only from the coach's key, only if they pass the same checks as in his program. */
209| export function openCoachPlans(plans: readonly { id: string; box: SealedBox; updatedAt: number; version?: number }[], s: ChatSession): CoachPlan[] {
210|   return plans.map((p) => openCoachPlan(p, s));
211| }
212| 
213| /** One earlier version of a plan (POST /v1/chat/plan-version), opened with the same checks; shown read only. */
214| export function openPlanVersion(id: string, v: { version: number; box: SealedBox; createdAt: number }, s: ChatSession): CoachPlan {
215|   return openCoachPlan({ id, box: v.box, updatedAt: v.createdAt, version: v.version }, s);
216| }
217| 
218| /** The «Qué cambió» note of a version, only when the plan says it is that version (the server can't add one). */
219| export function planChanges(p: CoachPlan): string | null {
220|   if (!p.ok || !p.plan || p.plan.v !== 2 || !p.plan.changes) return null;
221|   return p.plan.changes;
222| }
223| 
```

### FILE: src/lib/chatDeps.ts (commit 5485cc10)
```ts
 1| import { chatFile, chatInfo, chatList, chatRead, chatRegisterKey, chatSend } from './api';
 2| import { chatKeys, chatRandom, coachKeyPin } from './chatKeys';
 3| import type { ChatDeps } from './chatClient';
 4| 
 5| /** The phone's real chat dependencies (server calls, SecureStore key, expo-crypto), shared by the chat screens. */
 6| export const chatDeps: ChatDeps = {
 7|   random: chatRandom,
 8|   keys: chatKeys,
 9|   info: chatInfo,
10|   registerKey: chatRegisterKey,
11|   send: chatSend,
12|   list: chatList,
13|   read: chatRead,
14|   file: chatFile,
15|   coachKeyPin,
16| };
17| 
18| /** Scoped transport for a mounted check-in; other chat routes keep their contract. */
19| export function checkInChatDeps(isCurrent: () => boolean): ChatDeps {
20|   return {
21|     ...chatDeps,
22|     info: () => chatInfo(isCurrent),
23|     registerKey: (key) => chatRegisterKey(key, isCurrent),
24|     send: (id, kind, box) => chatSend(id, kind, box, isCurrent),
25|   };
26| }
```

### FILE: src/lib/chatFiles.ts (commit 33b50202)
```ts
  1| import { Directory, File, Paths } from 'expo-file-system';
  2| import * as Sharing from 'expo-sharing';
  3| import { Platform } from 'react-native';
  4| 
  5| import { cleanPdfName } from './chatPdf';
  6| import { withHeavyMediaReleased } from './heavyMedia';
  7| 
  8| /*
  9|  * Opening and saving the PDFs Marcos sends (docs/CHAT_PLANES_PDF.md). Everything that touches the device is here.
 10|  * Phone: the decrypted file is written to a folder of the cache and handed to the system (share sheet: on iPhone it
 11|  * previews the PDF and «Guardar en Archivos» is in it; on Android it offers the apps that open PDFs). «Guardar» on
 12|  * Android asks for a folder (Descargas, Documentos…) and writes the file there. Web: the browser opens or downloads it.
 13|  * The decrypted copy is deleted as soon as the share/preview finishes (iPhone; on Android the viewer may still be
 14|  * reading it, so it goes when the person leaves the chat) and, as a fallback, at the next start of the app
 15|  * (clearChatPdfCache). A clean-up asked while a file is still being handed to the system waits for it to end.
 16|  */
 17| 
 18| export type PdfAction = 'ok' | 'cancelled' | 'unavailable';
 19| 
 20| const FOLDER = 'chat-pdf';
 21| 
 22| function cacheFile(name: string): File {
 23|   const dir = new Directory(Paths.cache, FOLDER);
 24|   if (!dir.exists) dir.create({ intermediates: true });
 25|   const file = new File(dir, cleanPdfName(name));
 26|   if (file.exists) file.delete();
 27|   file.create({ overwrite: true });
 28|   return file;
 29| }
 30| 
 31| /** Files being handed to the system right now, and a clean-up that arrived meanwhile and waits for them. */
 32| let active = 0;
 33| let clearWanted = false;
 34| 
 35| function sweep(): void {
 36|   try {
 37|     const dir = new Directory(Paths.cache, FOLDER);
 38|     if (dir.exists) dir.delete();
 39|   } catch {
 40|     // The system clears the cache anyway.
 41|   }
 42| }
 43| 
 44| /** The phone's «Ver»: share sheet / system viewer. The decrypted copy is deleted when the sheet is done. */
 45| async function share(name: string, bytes: Uint8Array, title: string): Promise<PdfAction> {
 46|   active++;
 47|   let file: File | null = null;
 48|   try {
 49|     // Nothing is written if the phone cannot open it.
 50|     if (!(await Sharing.isAvailableAsync())) return 'unavailable';
 51|     file = cacheFile(name);
 52|     file.write(bytes);
 53|     const uri = file.uri;
 54|     await withHeavyMediaReleased(() => Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: title }));
 55|     return 'ok';
 56|   } finally {
 57|     // Android's viewer may still be reading the file when the call returns: it is removed on leaving the chat or at the next start.
 58|     if (file && Platform.OS !== 'android') {
 59|       try {
 60|         if (file.exists) file.delete();
 61|       } catch {
 62|         // Swept at the next start.
 63|       }
 64|     }
 65|     active--;
 66|     if (active === 0 && clearWanted) {
 67|       clearWanted = false;
 68|       sweep();
 69|     }
 70|   }
 71| }
 72| 
 73| function webBlobUrl(bytes: Uint8Array): string {
 74|   return URL.createObjectURL(new Blob([bytes as Uint8Array<ArrayBuffer>], { type: 'application/pdf' }));
 75| }
 76| 
 77| /** Opens the PDF: the system viewer on the phone, a new tab on the web. */
 78| export async function viewChatPdf(name: string, bytes: Uint8Array, title: string): Promise<PdfAction> {
 79|   if (Platform.OS === 'web') {
 80|     const url = webBlobUrl(bytes);
 81|     window.open(url, '_blank', 'noopener');
 82|     setTimeout(() => URL.revokeObjectURL(url), 60_000);
 83|     return 'ok';
 84|   }
 85|   return share(name, bytes, title);
 86| }
 87| 
 88| /** Saves the PDF: a folder the person picks on Android, «Guardar en Archivos» in the share sheet on iPhone, a download on the web. */
 89| export async function saveChatPdf(name: string, bytes: Uint8Array, title: string): Promise<PdfAction> {
 90|   if (Platform.OS === 'web') {
 91|     const url = webBlobUrl(bytes);
 92|     const link = document.createElement('a');
 93|     link.href = url;
 94|     link.download = cleanPdfName(name);
 95|     link.click();
 96|     setTimeout(() => URL.revokeObjectURL(url), 60_000);
 97|     return 'ok';
 98|   }
 99|   if (Platform.OS === 'android') {
100|     let dir: Directory;
101|     try {
102|       dir = await Directory.pickDirectoryAsync();
103|     } catch {
104|       return 'cancelled';
105|     }
106|     dir.createFile(cleanPdfName(name).replace(/\.pdf$/i, ''), 'application/pdf').write(bytes);
107|     return 'ok';
108|   }
109|   return share(name, bytes, title);
110| }
111| 
112| /**
113|  * Deletes the decrypted copies kept for the viewer: on leaving the chat and at the start of the app. If a file is being
114|  * handed to the system at this moment it is left alone and removed as soon as that ends. Files the person saved on
115|  * purpose (Android folder, «Guardar en Archivos») are never in this folder.
116|  */
117| export function clearChatPdfCache(): void {
118|   if (active > 0) {
119|     clearWanted = true;
120|     return;
121|   }
122|   sweep();
123| }
```

### FILE: src/lib/chatKeys.ts (commit 4fd46ded)
```ts
 1| import { getRandomBytes } from 'expo-crypto';
 2| import * as SecureStore from 'expo-secure-store';
 3| 
 4| import { COACH_BOX_PUBLIC_KEY } from '../config';
 5| import type { CoachKeyPin } from './coachKeyPin';
 6| import { generateBoxKeys, publicKeyOf, type BoxKeys } from './e2e';
 7| 
 8| /*
 9|  * This phone's chat key (X25519, docs/CENTRAL_COACH.md), created on first use and kept in the secure storage, never
10|  * in backups (like the device key, identity.ts). A new phone gets a new key: the history it can read starts there.
11|  */
12| 
13| const KEY = 'come-feliz.chat-box-key.v1';
14| let cached: BoxKeys | null = null;
15| 
16| export const chatRandom = (n: number) => getRandomBytes(n);
17| 
18| export async function chatKeys(): Promise<BoxKeys> {
19|   if (cached) return cached;
20|   const stored = await SecureStore.getItemAsync(KEY);
21|   if (stored) {
22|     try {
23|       cached = { secretKey: stored, publicKey: publicKeyOf(stored) };
24|       return cached;
25|     } catch {
26|       // Unreadable: a new key below.
27|     }
28|   }
29|   const fresh = generateBoxKeys(chatRandom);
30|   await SecureStore.setItemAsync(KEY, fresh.secretKey, { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY });
31|   cached = fresh;
32|   return fresh;
33| }
34| 
35| /*
36|  * The coach's key as this install first saw it (src/lib/coachKeyPin.ts), in the secure storage like the phone's own key:
37|  * never in a backup, so a restored copy on another phone starts its own first use. Ignored when the build pins the key.
38|  */
39| const COACH_SEEN = 'come-feliz.coach-box-key-seen.v1';
40| const seenOptions = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
41| 
42| export const coachKeyPin: CoachKeyPin = {
43|   pinned: COACH_BOX_PUBLIC_KEY,
44|   get: () => SecureStore.getItemAsync(COACH_SEEN, seenOptions),
45|   set: (key) => SecureStore.setItemAsync(COACH_SEEN, key, seenOptions),
46| };
47| 
48| /**
49|  * «Borrar todos mis datos de este teléfono» (src/lib/deleteAllData.ts): this phone's chat key and the coach key it
50|  * first saw are removed from the secure storage and from memory. A new key is made on the next use of the chat.
51|  */
52| export async function forgetChatKeys(): Promise<void> {
53|   cached = null;
54|   const results = await Promise.allSettled([SecureStore.deleteItemAsync(KEY), SecureStore.deleteItemAsync(COACH_SEEN, seenOptions)]);
55|   const failed = results.find((r) => r.status === 'rejected');
56|   if (failed) throw (failed as PromiseRejectedResult).reason;
57| }
```

### FILE: src/lib/chatPayload.ts (commit 9770723f)
```ts
 1| /*
 2|  * What goes inside each chat box (cf-box-v1, src/lib/e2e.ts), the same for the app and the coach's desktop program
 3|  * (docs/CENTRAL_COACH.md). A text is its UTF-8. An audio is a small header (2-byte length, then JSON with the format
 4|  * and the length in seconds) followed by the audio bytes, so the player knows what it is without guessing.
 5|  */
 6| 
 7| export const AUDIO_MAX_SECONDS = 120;
 8| export const AUDIO_MAX_BYTES = 400 * 1024;
 9| export const TEXT_MAX_CHARS = 4000;
10| export const AUDIO_TYPES = ['audio/mp4', 'audio/aac', 'audio/mpeg', 'audio/webm', 'audio/ogg'] as const;
11| export type AudioType = (typeof AUDIO_TYPES)[number];
12| 
13| export type AudioPayload = { type: AudioType; seconds: number; bytes: Uint8Array };
14| 
15| export function encodeText(text: string): Uint8Array {
16|   const clean = text.trim();
17|   if (clean === '' || [...clean].length > TEXT_MAX_CHARS) throw new Error('bad_text');
18|   return new TextEncoder().encode(clean);
19| }
20| 
21| export function decodeText(bytes: Uint8Array): string {
22|   return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
23| }
24| 
25| export function encodeAudio(a: AudioPayload): Uint8Array {
26|   if (!(AUDIO_TYPES as readonly string[]).includes(a.type)) throw new Error('bad_audio_type');
27|   if (!(a.seconds > 0 && a.seconds <= AUDIO_MAX_SECONDS)) throw new Error('bad_audio_length');
28|   if (a.bytes.length === 0 || a.bytes.length > AUDIO_MAX_BYTES) throw new Error('bad_audio_size');
29|   const header = new TextEncoder().encode(JSON.stringify({ type: a.type, seconds: Math.round(a.seconds * 10) / 10 }));
30|   const out = new Uint8Array(2 + header.length + a.bytes.length);
31|   out[0] = header.length >> 8;
32|   out[1] = header.length & 0xff;
33|   out.set(header, 2);
34|   out.set(a.bytes, 2 + header.length);
35|   return out;
36| }
37| 
38| export function decodeAudio(data: Uint8Array): AudioPayload {
39|   if (data.length < 3) throw new Error('bad_audio');
40|   const length = ((data[0] ?? 0) << 8) | (data[1] ?? 0);
41|   if (length === 0 || 2 + length >= data.length) throw new Error('bad_audio');
42|   const header = JSON.parse(new TextDecoder().decode(data.subarray(2, 2 + length))) as { type?: unknown; seconds?: unknown };
43|   if (typeof header.type !== 'string' || !(AUDIO_TYPES as readonly string[]).includes(header.type)) throw new Error('bad_audio_type');
44|   const seconds = typeof header.seconds === 'number' && header.seconds > 0 && header.seconds <= AUDIO_MAX_SECONDS ? header.seconds : 0;
45|   if (!seconds) throw new Error('bad_audio_length');
46|   return { type: header.type as AudioType, seconds, bytes: data.slice(2 + length) };
47| }
48| 
49| /** The ready-made reply that sends the client to WhatsApp (number in BRAND.whatsappNumber). */
50| export function whatsappReply(number: string, locale: 'es' | 'en' = 'es'): string {
51|   const link = `https://wa.me/${number.replace(/\D/g, '')}`;
52|   return locale === 'en' ? `Let's continue on WhatsApp: ${link}` : `Sigamos por WhatsApp: ${link}`;
53| }
```

### FILE: src/lib/chatPdf.ts (commit 79b9506b)
```ts
 1| import { sha256 } from '@noble/hashes/sha256';
 2| 
 3| import { toBase64Url } from './base64';
 4| 
 5| /*
 6|  * PDF files in the chat with the coach (docs/CHAT_PLANES_PDF.md). Pure and shared by the app and Marcos's desktop
 7|  * program. The server only sees ciphertext, so the checks that need the content (it is a PDF, it is the size and the
 8|  * hash it says) live here: Marcos's program runs them before sealing and the phone runs them after opening.
 9|  *
10|  * A message of kind «pdf» carries a small header (name, size, number of parts, SHA-256 of the whole file). The file is
11|  * cut into parts of PDF_PART_BYTES; each part is its own cf-box-v1 (a D1 row holds at most 2 MB) fetched one by one.
12|  */
13| 
14| export const PDF_MAX_BYTES = 10 * 1024 * 1024;
15| export const PDF_PART_BYTES = 384 * 1024;
16| export const PDF_MAX_PARTS = 28;
17| export const PDF_NAME_MAX = 80;
18| 
19| export type PdfHeader = { name: string; size: number; parts: number; sha256: string };
20| 
21| const MAGIC = [0x25, 0x50, 0x44, 0x46, 0x2d]; // %PDF-
22| 
23| /** Whether the bytes start like a PDF. */
24| export function isPdf(bytes: Uint8Array): boolean {
25|   return bytes.length >= MAGIC.length + 1 && MAGIC.every((b, i) => bytes[i] === b);
26| }
27| 
28| /** A safe file name: no folders or control characters, at most 80 characters, always ending in «.pdf». */
29| export function cleanPdfName(raw: string): string {
30|   const base = (raw.split(/[\\/]/).pop() ?? '').replace(/[\u0000-\u001f\u007f<>:"|?*]/g, ' ').replace(/\s+/g, ' ').trim();
31|   const stem = base.replace(/\.pdf$/i, '').trim().slice(0, PDF_NAME_MAX - 4).trim() || 'Dieta';
32|   return `${stem}.pdf`;
33| }
34| 
35| const hex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
36| 
37| /** The header for a file; throws 'not_pdf', 'empty' or 'too_big' with a reason the screen can explain. */
38| export function pdfHeaderFor(name: string, bytes: Uint8Array): PdfHeader {
39|   if (bytes.length === 0) throw new Error('empty');
40|   if (bytes.length > PDF_MAX_BYTES) throw new Error('too_big');
41|   if (!isPdf(bytes)) throw new Error('not_pdf');
42|   return { name: cleanPdfName(name), size: bytes.length, parts: Math.ceil(bytes.length / PDF_PART_BYTES), sha256: hex(sha256(bytes)) };
43| }
44| 
45| export function splitPdf(bytes: Uint8Array): Uint8Array[] {
46|   const out: Uint8Array[] = [];
47|   for (let at = 0; at < bytes.length; at += PDF_PART_BYTES) out.push(bytes.subarray(at, at + PDF_PART_BYTES));
48|   return out;
49| }
50| 
51| export function encodePdfHeader(h: PdfHeader): Uint8Array {
52|   return new TextEncoder().encode(JSON.stringify(h));
53| }
54| 
55| export function decodePdfHeader(data: Uint8Array): PdfHeader {
56|   return parsePdfHeader(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(data)));
57| }
58| 
59| /** A header already parsed from JSON (also the PDF a plan carries, src/lib/planContent.ts); throws 'bad_pdf'. */
60| export function parsePdfHeader(value: unknown): PdfHeader {
61|   if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('bad_pdf');
62|   const { name, size, parts, sha256: hash } = value as Record<string, unknown>;
63|   if (typeof name !== 'string' || name !== cleanPdfName(name)) throw new Error('bad_pdf');
64|   if (typeof size !== 'number' || !Number.isInteger(size) || size < 1 || size > PDF_MAX_BYTES) throw new Error('bad_pdf');
65|   if (typeof parts !== 'number' || parts !== Math.ceil(size / PDF_PART_BYTES) || parts > PDF_MAX_PARTS) throw new Error('bad_pdf');
66|   if (typeof hash !== 'string' || !/^[0-9a-f]{64}$/.test(hash)) throw new Error('bad_pdf');
67|   return { name, size, parts, sha256: hash };
68| }
69| 
70| /** Puts the opened parts together and checks size, hash and that it is a PDF. Throws 'bad_pdf' on any difference. */
71| export function joinPdf(parts: readonly Uint8Array[], h: PdfHeader): Uint8Array {
72|   if (parts.length !== h.parts) throw new Error('bad_pdf');
73|   const out = new Uint8Array(parts.reduce((s, p) => s + p.length, 0));
74|   if (out.length !== h.size) throw new Error('bad_pdf');
75|   let at = 0;
76|   for (const p of parts) {
77|     out.set(p, at);
78|     at += p.length;
79|   }
80|   if (hex(sha256(out)) !== h.sha256 || !isPdf(out)) throw new Error('bad_pdf');
81|   return out;
82| }
83| 
84| /** «1,2 MB» / «340 KB» (the decimal comma of Spanish; a point in English). */
85| export function formatSize(bytes: number, locale: string): string {
86|   const mark = (n: string) => (locale === 'en' ? n : n.replace('.', ','));
87|   if (bytes >= 1024 * 1024) return `${mark((bytes / (1024 * 1024)).toFixed(1))} MB`;
88|   return `${Math.max(1, Math.round(bytes / 1024))} KB`;
89| }
90| 
91| export const newPdfId = (random: (n: number) => Uint8Array) => toBase64Url(random(18));
```

### FILE: src/lib/chatPush.ts (commit 9770723f)
```ts
 1| import Constants from 'expo-constants';
 2| import * as Notifications from 'expo-notifications';
 3| import { router } from 'expo-router';
 4| import { Platform } from 'react-native';
 5| 
 6| import { FEATURES } from '../config';
 7| import { registerPushToken } from './api';
 8| import { ensurePermission } from './notifications';
 9| import type { Locale } from './types';
10| 
11| /*
12|  * «Marcos te respondió» (docs/CENTRAL_COACH.md, batch C3). The server sends the notification without the text
13|  * (server/src/routes/chat.ts, notifyClient) with data.type 'chat', 'plan' or 'status'. The phone asks for permission
14|  * and registers its Expo token only when the person turns on the switch in the chat (off by default). The token is
15|  * the same one the coach messages use (coachMessages.ts); its switch and this one are kept apart in pushPrefs.ts.
16|  */
17| 
18| /** A tap older than this is not opened again at startup (the person has moved on since). */
19| const RECENT_TAP_MS = 24 * 60 * 60 * 1000;
20| 
21| /** Where a tap on a notification of the chat or the coach goes; null for any other notification. */
22| export function pushRouteFor(type: unknown): '/chat' | '/coach' | null {
23|   if (type === 'chat') return '/chat';
24|   if (type === 'plan' || type === 'status') return '/coach';
25|   return null;
26| }
27| 
28| export type ChatPushResult = 'on' | 'denied' | 'failed' | 'off';
29| 
30| /** Asks for notification permission and registers this phone's token. Only called when the person turns the chat switch on. */
31| export async function registerChatPush(locale: Locale): Promise<ChatPushResult> {
32|   if (!FEATURES.chat || Platform.OS === 'web') return 'off';
33|   try {
34|     if (!(await ensurePermission())) return 'denied';
35|     const projectId = (Constants.expoConfig?.extra as { eas?: { projectId?: string } } | undefined)?.eas?.projectId;
36|     const { data: token } = await Notifications.getExpoPushTokenAsync(projectId ? { projectId } : undefined);
37|     await registerPushToken(token, locale);
38|     return 'on';
39|   } catch {
40|     return 'failed';
41|   }
42| }
43| 
44| /**
45|  * Opens the screen a tapped notification points to. Returns the cleanup for the listener. The root layout installs it
46|  * once, so a tap works on any screen while the app is running.
47|  */
48| export function listenChatPushTaps(): () => void {
49|   if (Platform.OS === 'web') return () => {};
50|   const sub = Notifications.addNotificationResponseReceivedListener((response) => {
51|     const route = pushRouteFor(response.notification.request.content.data?.type);
52|     if (route) router.navigate(route);
53|   });
54|   return () => sub.remove();
55| }
56| 
57| /**
58|  * At startup, opens the screen of the notification the app was opened from (the app was closed when it was tapped).
59|  * Only a recent notification of the chat, the plan or the status counts. Never throws.
60|  */
61| export async function openLastChatPushTap(now = Date.now()): Promise<void> {
62|   if (Platform.OS === 'web') return;
63|   try {
64|     const last = await Notifications.getLastNotificationResponseAsync();
65|     if (!last) return;
66|     const sentAt = last.notification.date;
67|     if (typeof sentAt !== 'number' || !Number.isFinite(sentAt) || now - sentAt > RECENT_TAP_MS || sentAt > now + 60_000) return;
68|     const route = pushRouteFor(last.notification.request.content.data?.type);
69|     if (route) router.navigate(route);
70|   } catch {
71|     // The phone can't tell how the app was opened: it stays on its first screen.
72|   }
73| }
```

### FILE: src/lib/chatTextOutbox.ts (commit 4fd46ded)
```ts
  1| import * as SecureStore from 'expo-secure-store';
  2| 
  3| import { APP_USER_ID_RE } from './accountState';
  4| import type { PendingChatText } from './chatClient';
  5| import type { SealedBox } from './e2e';
  6| 
  7| type OwnedText = PendingChatText & { owner: string };
  8| type Pointer = { id: string; count: number };
  9| 
 10| // SecureStore has small per-value limits on some iOS versions. The sealed JSON is ASCII.
 11| const CHUNK_SIZE = 1500;
 12| const MAX_CHUNKS = 16; // Holds even 4,000 four-byte Unicode code points plus the sealed header.
 13| const ID = /^[A-Za-z0-9_-]{24}$/;
 14| const KEY = /^[A-Za-z0-9_-]{43}$/;
 15| const NONCE = /^[A-Za-z0-9_-]{32}$/;
 16| const URL_BYTES = /^[A-Za-z0-9_-]+$/;
 17| const options = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
 18| let tail = Promise.resolve();
 19| 
 20| function serial<T>(run: () => Promise<T>): Promise<T> {
 21|   const current = tail.then(run);
 22|   tail = current.then(() => {}, () => {});
 23|   return current;
 24| }
 25| 
 26| const invalid = () => new Error('chat_pending_unavailable');
 27| 
 28| function ownerSlot(owner: string): string {
 29|   if (!APP_USER_ID_RE.test(owner)) throw invalid();
 30|   return 'come-feliz.chat-text-outbox.v1.' + owner;
 31| }
 32| 
 33| const partKey = (slot: string, id: string, index: number) => slot + '.' + id + '.' + index;
 34| 
 35| async function pointer(slot: string): Promise<Pointer | null> {
 36|   const value = await SecureStore.getItemAsync(slot, options);
 37|   if (value === null) return null;
 38|   const p = JSON.parse(value) as Partial<Pointer> | null;
 39|   if (!p || typeof p.id !== 'string' || !ID.test(p.id) || !Number.isInteger(p.count) || p.count! < 1 || p.count! > MAX_CHUNKS) throw invalid();
 40|   return { id: p.id, count: p.count! };
 41| }
 42| 
 43| function validBox(box: SealedBox | undefined, ownPublicKey: string): boolean {
 44|   return !!box && box.v === 1 && box.from === ownPublicKey && KEY.test(box.from)
 45|     && KEY.test(box.eph) && NONCE.test(box.nonce) && typeof box.ct === 'string' && URL_BYTES.test(box.ct)
 46|     && Array.isArray(box.keys) && box.keys.length >= 1 && box.keys.length <= 2
 47|     && box.keys.some((item) => item?.to === ownPublicKey)
 48|     && box.keys.every((item) => item && KEY.test(item.to) && NONCE.test(item.nonce) && URL_BYTES.test(item.key));
 49| }
 50| 
 51| async function load(slot: string, owner: string, ownPublicKey: string): Promise<OwnedText | null> {
 52|   const p = await pointer(slot);
 53|   if (!p) return null;
 54|   let value = '';
 55|   for (let i = 0; i < p.count; i++) {
 56|     const part = await SecureStore.getItemAsync(partKey(slot, p.id, i), options);
 57|     if (!part || part.length > CHUNK_SIZE) throw invalid();
 58|     value += part;
 59|   }
 60|   const saved = JSON.parse(value) as Partial<OwnedText> | null;
 61|   if (!saved || saved.id !== p.id || saved.owner !== owner || !validBox(saved.box, ownPublicKey)) throw invalid();
 62|   return { id: p.id, owner, box: saved.box! };
 63| }
 64| 
 65| export function readChatOutbox(owner: string, ownPublicKey: string): Promise<OwnedText | null> {
 66|   return serial(() => load(ownerSlot(owner), owner, ownPublicKey));
 67| }
 68| 
 69| /** One unresolved text per owner. Chunks precede the pointer; without the committed pointer nothing may be sent. */
 70| export function reserveChatOutbox(
 71|   owner: string,
 72|   ownPublicKey: string,
 73|   prepare: () => OwnedText | null,
 74|   isCurrent: () => boolean,
 75| ): Promise<{ pending: OwnedText; created: boolean } | null> {
 76|   return serial(async () => {
 77|     if (!isCurrent()) throw invalid();
 78|     const slot = ownerSlot(owner);
 79|     const existing = await load(slot, owner, ownPublicKey);
 80|     if (!isCurrent()) throw invalid();
 81|     if (existing) return { pending: existing, created: false };
 82| 
 83|     const pending = prepare();
 84|     if (!pending) return null;
 85|     if (pending.owner !== owner || !ID.test(pending.id) || !validBox(pending.box, ownPublicKey)) throw invalid();
 86|     const value = JSON.stringify({ id: pending.id, owner, box: pending.box });
 87|     const count = Math.ceil(value.length / CHUNK_SIZE);
 88|     if (count < 1 || count > MAX_CHUNKS) throw invalid();
 89|     let pointerMayExist = false;
 90|     try {
 91|       for (let i = 0; i < count; i++) {
 92|         if (!isCurrent()) throw invalid();
 93|         await SecureStore.setItemAsync(partKey(slot, pending.id, i), value.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE), options);
 94|       }
 95|       if (!isCurrent()) throw invalid();
 96|       pointerMayExist = true;
 97|       await SecureStore.setItemAsync(slot, JSON.stringify({ id: pending.id, count }), options);
 98|       return { pending, created: true };
 99|     } catch (error) {
100|       // If the native store reports an uncertain pointer write, keep its chunks for a future exact retry.
101|       if (!pointerMayExist) {
102|         await Promise.allSettled(Array.from({ length: count }, (_, i) => SecureStore.deleteItemAsync(partKey(slot, pending.id, i), options)));
103|       }
104|       throw error;
105|     }
106|   });
107| }
108| 
109| /** A stale acknowledgement may never delete a different envelope. No drafts are written to this store. */
110| export function confirmChatOutbox(owner: string, id: string): Promise<void> {
111|   return serial(async () => {
112|     const slot = ownerSlot(owner);
113|     const p = await pointer(slot);
114|     if (!p || p.id !== id) return;
115|     await SecureStore.deleteItemAsync(slot, options);
116|     // The ciphertext is unreachable once the tiny pointer is gone, even if cleanup is interrupted.
117|     await Promise.allSettled(Array.from({ length: p.count }, (_, i) => SecureStore.deleteItemAsync(partKey(slot, id, i), options)));
118|   });
119| }
120| 
121| /**
122|  * «Borrar todos mis datos de este teléfono»: removes the unsent sealed text of each owner this phone has had, whatever
123|  * state it is in (an unreadable pointer is deleted too: the chunks are unreachable without it). Owners that are not
124|  * valid ids are skipped. Reports a failure only after trying every owner.
125|  */
126| export function forgetChatOutbox(owners: readonly string[]): Promise<void> {
127|   return serial(async () => {
128|     let failure: unknown = null;
129|     for (const owner of new Set(owners)) {
130|       if (!APP_USER_ID_RE.test(owner)) continue;
131|       const slot = ownerSlot(owner);
132|       try {
133|         const p = await pointer(slot).catch(() => null);
134|         await SecureStore.deleteItemAsync(slot, options);
135|         if (p) await Promise.allSettled(Array.from({ length: p.count }, (_, i) => SecureStore.deleteItemAsync(partKey(slot, p.id, i), options)));
136|       } catch (error) {
137|         failure = error;
138|       }
139|     }
140|     if (failure) throw failure;
141|   });
142| }
```

### FILE: src/lib/checkinReminder.ts (commit f58d2c93)
```ts
  1| import { inQuietHours, type QuietHours } from './reminderPlan';
  2| 
  3| /*
  4|  * The weekly check-in reminder (docs/AUDITORIA-PLANES.md, point 60). A local notification on the client's phone, on
  5|  * the day and time the client chose; by default the weekday of the plan's day 1 (so the first one is 7 days after the
  6|  * plan starts) at 10:00. Nothing goes to the server. It never goes off inside the rest time: it moves to the end of it.
  7|  * It is only planned while a plan runs (active, with its day 1), never before its first week is over or after it ends,
  8|  * and not in a week whose check-in was already sent. Pure: the phone side is checkinReminderSource.ts.
  9|  */
 10| 
 11| export type CheckinReminder = {
 12|   enabled: boolean;
 13|   /** 0 Sunday … 6 Saturday; null: the weekday of the plan's day 1. */
 14|   weekday: number | null;
 15|   hour: number;
 16|   minute: number;
 17| };
 18| 
 19| export const DEFAULT_CHECKIN_REMINDER: CheckinReminder = { enabled: true, weekday: null, hour: 10, minute: 0 };
 20| 
 21| /** How many weeks ahead are scheduled each time the reminders are planned (2 keeps iOS well under its 64). */
 22| export const CHECKIN_WEEKS_AHEAD = 2;
 23| 
 24| const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
 25| const intIn = (v: unknown, min: number, max: number): v is number => Number.isInteger(v) && (v as number) >= min && (v as number) <= max;
 26| 
 27| /** The stored setting, or the default for anything that is not valid. */
 28| export function sanitizeCheckinReminder(raw: unknown): CheckinReminder {
 29|   if (!isObj(raw)) return { ...DEFAULT_CHECKIN_REMINDER };
 30|   return {
 31|     enabled: raw.enabled !== false,
 32|     weekday: intIn(raw.weekday, 0, 6) ? raw.weekday : null,
 33|     hour: intIn(raw.hour, 0, 23) ? raw.hour : DEFAULT_CHECKIN_REMINDER.hour,
 34|     minute: intIn(raw.minute, 0, 59) && raw.minute % 15 === 0 ? raw.minute : DEFAULT_CHECKIN_REMINDER.minute,
 35|   };
 36| }
 37| 
 38| const DATE = /^\d{4}-\d{2}-\d{2}$/;
 39| const localDate = (key: string, hour = 12, minute = 0) => {
 40|   const [y = NaN, m = NaN, d = NaN] = key.split('-').map(Number);
 41|   return new Date(y, m - 1, d, hour, minute, 0, 0);
 42| };
 43| 
 44| /** The weekday (0–6) the reminder uses: the one chosen, or that of the plan's day 1. */
 45| export function checkinWeekday(settings: CheckinReminder, startDate: string): number {
 46|   return settings.weekday ?? localDate(startDate).getDay();
 47| }
 48| 
 49| /**
 50|  * The moment a reminder set for `at` really goes off: if it falls in the rest time, at the end of it (the same day,
 51|  * or the next morning when the rest time crosses midnight).
 52|  */
 53| export function outsideQuiet(at: Date, quiet: QuietHours | undefined): Date {
 54|   const minutes = at.getHours() * 60 + at.getMinutes();
 55|   if (!quiet || !inQuietHours(minutes, quiet)) return at;
 56|   const out = new Date(at.getFullYear(), at.getMonth(), at.getDate(), Math.floor(quiet.end / 60), quiet.end % 60, 0, 0);
 57|   // Inside a rest time that crosses midnight, before midnight: it ends the next morning.
 58|   if (quiet.start > quiet.end && minutes >= quiet.start) out.setDate(out.getDate() + 1);
 59|   return out;
 60| }
 61| 
 62| /** Monday of the week of a local date, as 'YYYY-MM-DD' (the week a check-in is about, src/lib/checkin.ts). */
 63| function mondayOf(d: Date): string {
 64|   const t = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);
 65|   t.setDate(t.getDate() - ((t.getDay() + 6) % 7));
 66|   return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
 67| }
 68| 
 69| /**
 70|  * The next reminders (at most CHECKIN_WEEKS_AHEAD), soonest first. `startDate`: the plan's day 1; `endDate`: its last
 71|  * day (none after it); `sentWeek`: the Monday of the week whose check-in was already sent (that week is skipped).
 72|  */
 73| export function checkinReminderTimes(input: {
 74|   settings: CheckinReminder;
 75|   startDate: string | null;
 76|   endDate?: string | null;
 77|   now: Date;
 78|   quiet?: QuietHours;
 79|   sentWeek?: string | null;
 80| }): Date[] {
 81|   const { settings, startDate, now } = input;
 82|   if (!settings.enabled || !startDate || !DATE.test(startDate)) return [];
 83|   const weekday = checkinWeekday(settings, startDate);
 84|   // Never before the first week of the plan is over.
 85|   const first = localDate(startDate, settings.hour, settings.minute);
 86|   first.setDate(first.getDate() + 7);
 87|   const lastDay = input.endDate && DATE.test(input.endDate) ? localDate(input.endDate, 23, 59) : null;
 88|   let day = new Date(Math.max(first.getTime(), new Date(now.getFullYear(), now.getMonth(), now.getDate(), settings.hour, settings.minute).getTime()));
 89|   day = new Date(day.getFullYear(), day.getMonth(), day.getDate(), settings.hour, settings.minute, 0, 0);
 90|   while (day.getDay() !== weekday) day.setDate(day.getDate() + 1);
 91|   const out: Date[] = [];
 92|   for (let i = 0; i < 8 && out.length < CHECKIN_WEEKS_AHEAD; i++, day.setDate(day.getDate() + 7)) {
 93|     if (lastDay && day > lastDay) break;
 94|     const at = outsideQuiet(new Date(day), input.quiet);
 95|     if (at <= now) continue;
 96|     if (input.sentWeek && mondayOf(day) === input.sentWeek) continue;
 97|     out.push(at);
 98|   }
 99|   return out;
100| }
```

### FILE: src/lib/checkinReminderSlot.ts (commit 47ee01c5)
```ts
 1| import type { QuietHours } from './reminderPlan';
 2| 
 3| /**
 4|  * When the next weekly check-in reminders go off (point 60). Set once at start (startup.ts) with
 5|  * checkinReminderSource.ts, which reads the plans' database; notifications.ts only reads it here, so it never opens
 6|  * that database itself. Until it is set no check-in reminder is planned.
 7|  */
 8| export type CheckinReminderSource = (now: Date, quiet: QuietHours | undefined) => Promise<Date[]>;
 9| 
10| let source: CheckinReminderSource | null = null;
11| 
12| export function setCheckinReminderSource(next: CheckinReminderSource | null): void {
13|   source = next;
14| }
15| 
16| export function checkinReminderSource(): CheckinReminderSource | null {
17|   return source;
18| }
```

### FILE: src/lib/checkinReminderSource.ts (commit f58d2c93)
```ts
 1| import { FEATURES } from '../config';
 2| import { listBoughtServices } from '../db/planRepo';
 3| import { kvGet, kvSet } from '../db/repo';
 4| import { getLinkedAccount } from './accountState';
 5| import { checkinReminderTimes, sanitizeCheckinReminder, type CheckinReminder } from './checkinReminder';
 6| import { productKind } from './plans';
 7| import type { QuietHours } from './reminderPlan';
 8| 
 9| /*
10|  * The phone side of the weekly check-in reminder (point 60): the setting, which week was already sent, and the plan
11|  * that is running. Both kv keys stay on this phone (backup.ts, DEVICE_ONLY_KV). Read by notifications.ts each time the
12|  * reminders are planned; nothing here touches the network.
13|  */
14| 
15| export const CHECKIN_REMINDER_KV = 'checkinReminder';
16| export const CHECKIN_SENT_KV = 'checkinSent';
17| 
18| export async function loadCheckinReminder(): Promise<CheckinReminder> {
19|   return sanitizeCheckinReminder(await kvGet<unknown>(CHECKIN_REMINDER_KV).catch(() => null));
20| }
21| 
22| export async function saveCheckinReminder(settings: CheckinReminder): Promise<void> {
23|   await kvSet(CHECKIN_REMINDER_KV, sanitizeCheckinReminder(settings));
24| }
25| 
26| /** Remembers that this account sent the check-in of `week` (its Monday): that week's reminder is no longer needed. */
27| export async function markCheckinSent(owner: string, week: string): Promise<void> {
28|   await kvSet(CHECKIN_SENT_KV, { owner, week });
29| }
30| 
31| /** The personalized plan that is running for the linked account (active, with its day 1), if any. */
32| async function runningPlan(): Promise<{ owner: string; startDate: string; endDate: string | null } | null> {
33|   if (!FEATURES.chat || !FEATURES.plansStore) return null;
34|   const account = await getLinkedAccount();
35|   if (!account) return null;
36|   const running = (await listBoughtServices(account.appUserId)).find((s) => productKind(s.product) === 'plan' && s.state === 'active' && s.startDate);
37|   return running?.startDate ? { owner: account.appUserId, startDate: running.startDate, endDate: running.endDate } : null;
38| }
39| 
40| /** When the next check-in reminders go off, or none (no plan running, the reminder off). */
41| export async function checkinReminderPlan(now: Date, quiet: QuietHours | undefined): Promise<Date[]> {
42|   const settings = await loadCheckinReminder();
43|   if (!settings.enabled) return [];
44|   const plan = await runningPlan();
45|   if (!plan) return [];
46|   const sent = await kvGet<{ owner?: unknown; week?: unknown }>(CHECKIN_SENT_KV).catch(() => null);
47|   const sentWeek = sent && sent.owner === plan.owner && typeof sent.week === 'string' ? sent.week : null;
48|   return checkinReminderTimes({ settings, startDate: plan.startDate, endDate: plan.endDate, now, quiet, sentWeek });
49| }
```

### FILE: src/lib/coachKeyPin.ts (commit 5485cc10)
```ts
 1| import { safetyCode } from './e2e';
 2| 
 3| /*
 4|  * The coach's chat key (X25519, docs/CENTRAL_COACH.md) as the phone trusts it (security audit of 7 December 2026, B1).
 5|  * The server hands it over in /v1/chat/info, so whoever controls the server could swap it and read what the phone
 6|  * seals. Two defences, checked before anything is sealed or the phone's own key is registered:
 7|  *
 8|  *  - Pinned: the build carries the key (COACH_BOX_PUBLIC_KEY in src/config.ts, from EXPO_PUBLIC_COACH_BOX_KEY). Any
 9|  *    other key from the server is refused. The pin wins over anything remembered, so a new build can follow a new key.
10|  *  - Trust on first use: without a pin, the first key this install sees is remembered in the secure storage, and a
11|  *    different one later is refused with a warning. Nothing is sent to an unknown key in either case.
12|  *
13|  * Every doubt fails closed: a malformed pin, a malformed key from the server, or a secure storage that cannot be read
14|  * or written stops the chat, the form and the plans with a CoachKeyError; it never trusts the new key.
15|  */
16| 
17| export type CoachKeyPin = {
18|   /** The key the build carries, or '' for trust on first use. */
19|   pinned: string;
20|   /** The key remembered on first use, or null when none was seen yet. Throws when the storage cannot be read. */
21|   get: () => Promise<string | null>;
22|   set: (key: string) => Promise<void>;
23| };
24| 
25| export type CoachKeyProblem = 'coach_key_mismatch' | 'coach_key_changed' | 'coach_key_invalid' | 'coach_key_unavailable';
26| 
27| export class CoachKeyError extends Error {
28|   constructor(
29|     readonly code: CoachKeyProblem,
30|     /** Safety code of the key the server offered, when it is a well-formed key: to compare with Marcos's program. */
31|     readonly offeredCode: string | null = null,
32|   ) {
33|     super(code);
34|     this.name = 'CoachKeyError';
35|   }
36| }
37| 
38| const KEY = /^[A-Za-z0-9_-]{43}$/;
39| 
40| function codeOf(key: unknown): string | null {
41|   if (typeof key !== 'string' || !KEY.test(key)) return null;
42|   try {
43|     return safetyCode(key);
44|   } catch {
45|     return null;
46|   }
47| }
48| 
49| let tail: Promise<unknown> = Promise.resolve();
50| 
51| /** The coach key to seal for, after checking the server's against the pin or the first one seen. Throws CoachKeyError. */
52| export function verifyCoachKey(serverKey: unknown, pin: CoachKeyPin): Promise<string> {
53|   const run = async (): Promise<string> => {
54|     if (pin.pinned) {
55|       if (!KEY.test(pin.pinned) || codeOf(pin.pinned) === null) throw new CoachKeyError('coach_key_invalid');
56|       if (serverKey !== pin.pinned) throw new CoachKeyError('coach_key_mismatch', codeOf(serverKey));
57|       return pin.pinned;
58|     }
59|     if (typeof serverKey !== 'string' || codeOf(serverKey) === null) throw new CoachKeyError('coach_key_invalid');
60|     let known: string | null;
61|     try {
62|       known = await pin.get();
63|     } catch {
64|       throw new CoachKeyError('coach_key_unavailable');
65|     }
66|     if (known === null) {
67|       try {
68|         await pin.set(serverKey);
69|         if ((await pin.get()) !== serverKey) throw new Error('not_saved');
70|       } catch {
71|         throw new CoachKeyError('coach_key_unavailable');
72|       }
73|       return serverKey;
74|     }
75|     if (!KEY.test(known)) throw new CoachKeyError('coach_key_unavailable');
76|     if (known !== serverKey) throw new CoachKeyError('coach_key_changed', codeOf(serverKey));
77|     return serverKey;
78|   };
79|   // One check at a time: two first uses at once must not both decide they are the first.
80|   const current = tail.then(run);
81|   tail = current.then(() => {}, () => {});
82|   return current;
83| }
84| 
85| /** What a screen says for a CoachKeyError (i18n keys under `coachKey`), or null for any other error. */
86| export function coachKeyNotice(error: unknown): { text: 'coachKey.changed' | 'coachKey.unavailable'; code: string | null } | null {
87|   if (!(error instanceof CoachKeyError)) return null;
88|   return { text: error.code === 'coach_key_unavailable' ? 'coachKey.unavailable' : 'coachKey.changed', code: error.offeredCode };
89| }
```

### FILE: src/lib/coachLayout.ts (commit 0beae58e)
```ts
 1| /**
 2|  * Narrow-width rules of the Coach tab (audit of 28 Nov 2026, `assets/ui/qa/auditoria-servicios-2026-11-28/`): a capitals
 3|  * label may break between words but never inside one, so a card that puts its text beside an image stacks the image above
 4|  * when the longest word no longer fits the text column. Same idea as `headerLayout.ts` (which sizes the eyebrow by its
 5|  * longest word); pure so it can be tested without rendering.
 6|  */
 7| import { longestWord } from './headerLayout';
 8| 
 9| /** Width of a capital letter of the body face in em, with margin (measured «TRANSFORMACIÓN»: 14 letters). */
10| export const CAPS_EM = 0.72;
11| 
12| const finite = (n: number, fallback: number) => (Number.isFinite(n) ? n : fallback);
13| 
14| /** Width (dp) of the longest word of `text` set in capitals at `size` with `tracking` dp between letters, at text `scale`. */
15| export function capsWordWidth(text: string, size: number, tracking: number, scale = 1): number {
16|   const word = longestWord(text);
17|   const s = Math.max(1, finite(scale, 1));
18|   return word * (CAPS_EM * size + tracking) * s;
19| }
20| 
21| /** True when the longest word of every capitals label would not fit `column`: the image must go above the text. */
22| export function shouldStackCard(column: number, labels: { text: string; size: number; tracking: number }[], scale = 1): boolean {
23|   const room = finite(column, Infinity);
24|   return labels.some((l) => capsWordWidth(l.text, l.size, l.tracking, scale) > room);
25| }
26| 
27| /** Width left for the text of a row card `[padding | image | gap | text | padding]` inside a screen with side `margin`. */
28| export function cardTextColumn(width: number, margin: number, padding: number, imageWidth: number, gap: number, extra = 0): number {
29|   return finite(width, 320) - 2 * margin - 2 * padding - imageWidth - gap - extra;
30| }
31| 
32| /** «Ver servicios» block before it is measured: hairline 1 + vertical padding 2 × 12 + button min height 54. */
33| export const SERVICES_BUTTON_FALLBACK_HEIGHT = 79;
34| /** Clear space between the last row of Coach and the fixed «Ver servicios» block. */
35| export const SERVICES_BUTTON_GAP = 24;
36| 
37| /**
38|  * Bottom padding of the Coach scroll content (real-device QA, ZTE: «Enviar chequeo» sat glued to «Ver servicios»): at least
39|  * the measured height of the fixed block (it grows with large text) plus a gap, never less than the screen's usual `base`.
40|  */
41| export function coachScrollBottomInset(buttonHeight: number | null | undefined, base = 32, gap = SERVICES_BUTTON_GAP): number {
42|   const h = typeof buttonHeight === 'number' && Number.isFinite(buttonHeight) && buttonHeight > 0 ? buttonHeight : SERVICES_BUTTON_FALLBACK_HEIGHT;
43|   return Math.max(base, Math.ceil(Math.max(h, SERVICES_BUTTON_FALLBACK_HEIGHT)) + gap);
44| }
```

### FILE: src/lib/coachMessages.ts (commit 63129a1e)
```ts
 1| import Constants from 'expo-constants';
 2| import * as Notifications from 'expo-notifications';
 3| 
 4| import { kvGet, kvSet } from '../db/repo';
 5| import { getCoachMessage, registerPushToken } from './api';
 6| import { sanitizeLiveMessage, type LiveMessage } from './coachTips';
 7| import { ensurePermission } from './notifications';
 8| import { turnOffPushPref } from './pushPrefs';
 9| import type { Locale } from './types';
10| 
11| /**
12|  * Messages from the coach (the owner's decision, 2 October 2026):
13|  *   - Marcos writes a message in the server's panel, for everyone or only whoever keeps the retired Coach tier; the app
14|  *     shows it on Today and, if the person turned it on, it also arrives as a notification;
15|  *   - when there is none, Today shows one of the 200 reserve messages (src/data/coachTips.ts), one
16|  *     per day, the same for everybody, going through the topics in turn.
17|  * The server part is off until it is deployed (FEATURES.coachMessages, docs/API.md).
18|  */
19| 
20| export { tipOfDay, type LiveMessage } from './coachTips';
21| 
22| /** How often the app asks the server for a new message (on opening or coming back to the app). */
23| export const FETCH_EVERY_MS = 30 * 60 * 1000;
24| 
25| type Cached = { message: LiveMessage | null; fetchedAt: number };
26| 
27| /** Whether the saved message must be asked for again: never fetched, too old, or dated in the future (a clock or file that can't be trusted). */
28| export function needsFetch(fetchedAt: unknown, now: number): boolean {
29|   return typeof fetchedAt !== 'number' || !Number.isFinite(fetchedAt) || fetchedAt > now || now - fetchedAt > FETCH_EVERY_MS;
30| }
31| 
32| /**
33|  * The coach's current message: from the server at most every 30 minutes, otherwise the last one
34|  * received. Null when there is none, the feature is off or the person closed it.
35|  */
36| export async function currentCoachMessage(locale: Locale, enabled: boolean, now = Date.now()): Promise<LiveMessage | null> {
37|   if (!enabled) return null;
38|   const [cachedRaw, dismissed] = await Promise.all([kvGet<unknown>('coachMessage'), kvGet<unknown>('coachMessageDismissed')]);
39|   const cached = cachedRaw && typeof cachedRaw === 'object' ? (cachedRaw as Partial<Cached>) : {};
40|   let message = sanitizeLiveMessage(cached.message);
41|   if (needsFetch(cached.fetchedAt, now)) {
42|     try {
43|       const res = await getCoachMessage(locale);
44|       message = res.enabled ? sanitizeLiveMessage(res.message) : null;
45|       await kvSet('coachMessage', { message, fetchedAt: now });
46|     } catch {
47|       // Offline or the server isn't there: keep what we had.
48|     }
49|   }
50|   return message && message.id !== dismissed ? message : null;
51| }
52| 
53| export const dismissCoachMessage = (id: string) => kvSet('coachMessageDismissed', id);
54| 
55| /** Turns the coach's notifications on (asks permission, sends this phone's push token) or off. */
56| export async function setCoachPush(on: boolean, locale: Locale): Promise<'on' | 'off' | 'denied' | 'failed'> {
57|   try {
58|     if (!on) {
59|       // The same token also carries «Marcos te respondió»: it leaves the server only if the chat's switch is off too.
60|       await turnOffPushPref('coach');
61|       return 'off';
62|     }
63|     if (!(await ensurePermission())) return 'denied';
64|     const projectId = (Constants.expoConfig?.extra as { eas?: { projectId?: string } } | undefined)?.eas?.projectId;
65|     const { data: token } = await Notifications.getExpoPushTokenAsync(projectId ? { projectId } : undefined);
66|     await registerPushToken(token, locale);
67|     await kvSet('coachPush', true);
68|     return 'on';
69|   } catch {
70|     return 'failed';
71|   }
72| }
```

### FILE: src/lib/coachRoutes.ts (commit 67da919d)
```ts
 1| import type { Href } from 'expo-router';
 2| 
 3| /**
 4|  * Where «Planes» on the Coach tab goes. With coach access and the chat on, «Mi plan» (/my-plan) shows the diets and
 5|  * routines Marcos sent to this client; with the chat off, the plans screen where it exists (/plans, preview builds).
 6|  * In a store build (chat and preview off) a user who already has access goes to training (/workout), as before
 7|  * 27 Nov 2026, never to the paywall they already paid for. Without access: the coach services (servicesDestination), since
 8|  * the retired «WhatsApp with the coach» is no longer sold (owner, 7 Dec 2026).
 9|  */
10| export function plansDestination(unlocked: boolean, features: { chat: boolean; plansPreview: boolean }): Href {
11|   if (!unlocked) return servicesDestination(features);
12|   if (features.chat) return '/my-plan';
13|   return features.plansPreview ? '/plans' : '/workout';
14| }
15| 
16| /**
17|  * Where «Ver servicios» (Coach tab) and «Volver a Servicios» («Chat no disponible») go: the same function and arguments for both,
18|  * so they can never diverge. «Retos y planes» (/plans) in preview builds, the Premium plans (/premium) otherwise.
19|  */
20| export function servicesDestination(features: { plansPreview: boolean }): Href {
21|   return features.plansPreview ? '/plans' : '/premium';
22| }
23| 
24| /**
25|  * Where the «Mensajes» row of the Coach tab goes. With the chat off it opens the «Chat no disponible» status screen
26|  * (/chat renders it), never a conversation. With the chat on the row stays as it was (no action): the chat has its own button.
27|  */
28| export function messagesRowDestination(features: { chat: boolean }): Href | null {
29|   return features.chat ? null : '/chat';
30| }
```

### FILE: src/lib/coachTips.ts (commit 9770723f)
```ts
 1| import { COACH_TIPS, type CoachTip, type CoachTipTopic } from '../data/coachTips';
 2| import { daysBetween } from './dates';
 3| 
 4| /**
 5|  * The coach's reserve message of the day and the checks of a message from the server: pure functions
 6|  * (src/lib/coachMessages.ts does the fetching and the notifications).
 7|  */
 8| 
 9| /** Day 0 of the reserve messages. */
10| export const TIP_EPOCH = '2026-01-01';
11| 
12| /** The reserve messages interleaved by topic (protein, vegetables, water… then the next of each). */
13| export function interleaveTips(tips: readonly CoachTip[]): CoachTip[] {
14|   const byTopic = new Map<CoachTipTopic, CoachTip[]>();
15|   for (const tip of tips) byTopic.set(tip.topic, [...(byTopic.get(tip.topic) ?? []), tip]);
16|   const lists = [...byTopic.values()];
17|   const out: CoachTip[] = [];
18|   for (let i = 0; out.length < tips.length; i++) for (const list of lists) if (list[i]) out.push(list[i]);
19|   return out;
20| }
21| 
22| const ORDERED = interleaveTips(COACH_TIPS);
23| 
24| /** The reserve message of a day (they start again after the last one). */
25| export function tipOfDay(dateKey: string, tips: readonly CoachTip[] = ORDERED): CoachTip {
26|   const n = tips.length;
27|   const day = daysBetween(TIP_EPOCH, dateKey);
28|   return tips[((day % n) + n) % n];
29| }
30| 
31| export type LiveMessage = { id: string; text: string; createdAt: string; audience: 'all' | 'coach' };
32| 
33| export function sanitizeLiveMessage(v: unknown): LiveMessage | null {
34|   if (!v || typeof v !== 'object') return null;
35|   const o = v as Record<string, unknown>;
36|   if (typeof o.id !== 'string' || o.id.length === 0 || o.id.length > 64) return null;
37|   if (typeof o.text !== 'string' || o.text.trim() === '' || o.text.length > 600) return null;
38|   if (typeof o.createdAt !== 'string' || !Number.isFinite(Date.parse(o.createdAt))) return null;
39|   return { id: o.id, text: o.text.trim(), createdAt: o.createdAt, audience: o.audience === 'coach' ? 'coach' : 'all' };
40| }
```

### FILE: src/lib/coaches.ts (commit 7aac9567)
```ts
 1| /*
 2|  * The coaching team (audit point 65, docs/DISENO-DOS-COACHES.md): Marcos Feliz and Génesis Vargas sell and attend the
 3|  * personalized plans together. Shared by the app and the Central; the server keeps the same roster
 4|  * (server/src/lib/coaches.ts). Who attends a plan is a label the server stores per service: it changes the name the
 5|  * client reads and the Central's filter, not who can read anything: one shared Central key on purpose (owner, DM-01,
 6|  * 8 Dec 2026), so either coach can open and act on the other's clients to give support.
 7|  */
 8| 
 9| export const COACH_IDS = ['marcos', 'genesis'] as const;
10| export type CoachId = (typeof COACH_IDS)[number];
11| export const DEFAULT_COACH: CoachId = 'marcos';
12| 
13| export const COACHES: Record<CoachId, { name: string; first: string; initials: string }> = {
14|   marcos: { name: 'Marcos Feliz', first: 'Marcos', initials: 'MF' },
15|   genesis: { name: 'Génesis Vargas', first: 'Génesis', initials: 'GV' },
16| };
17| 
18| /** «Marcos Feliz y Génesis Vargas» / «Marcos Feliz and Génesis Vargas». */
19| export function teamNames(locale: string): string {
20|   return `${COACHES.marcos.name} ${locale.startsWith('en') ? 'and' : 'y'} ${COACHES.genesis.name}`;
21| }
22| 
23| export function isCoachId(v: unknown): v is CoachId {
24|   return typeof v === 'string' && (COACH_IDS as readonly string[]).includes(v);
25| }
26| 
27| /** A value from the server or a file as a coach id; anything else (missing, older server) is the default coach. */
28| export function coachIdOf(v: unknown): CoachId {
29|   return isCoachId(v) ? v : DEFAULT_COACH;
30| }
31| 
32| /** A coach id, or null when the value is not one (an older server that does not say). */
33| export function maybeCoachId(v: unknown): CoachId | null {
34|   return isCoachId(v) ? v : null;
35| }
36| 
37| /**
38|  * Who attends each client, from the plan services the Central lists (newest first, as the server orders them): the
39|  * coach of the client's newest plan that is not refunded or deleted. A client without one is not in the map.
40|  */
41| export function coachByClient(services: readonly { client: string; coach?: unknown; state: string; createdAt: number }[]): Map<string, CoachId> {
42|   const out = new Map<string, { coach: CoachId; at: number }>();
43|   for (const s of services) {
44|     if (s.state === 'deleted' || s.state === 'refunded') continue;
45|     const prev = out.get(s.client);
46|     if (!prev || s.createdAt > prev.at) out.set(s.client, { coach: coachIdOf(s.coach), at: s.createdAt });
47|   }
48|   return new Map([...out].map(([client, v]) => [client, v.coach]));
49| }
50| 
51| /** The Central's «Mis clientes» filter: everyone, or one coach's clients (a client without a plan counts as the default coach's). */
52| export type CoachFilter = 'all' | CoachId;
53| 
54| export function isCoachFilter(v: unknown): v is CoachFilter {
55|   return v === 'all' || isCoachId(v);
56| }
57| 
58| export function filterByCoach<T extends { client: string }>(list: readonly T[], byClient: ReadonlyMap<string, CoachId>, filter: CoachFilter): T[] {
59|   if (filter === 'all') return [...list];
60|   return list.filter((x) => (byClient.get(x.client) ?? DEFAULT_COACH) === filter);
61| }
```

### FILE: src/lib/notifications.ts (commit ec41999d)
```ts
  1| import * as Notifications from 'expo-notifications';
  2| import type { TFunction } from 'i18next';
  3| import { AppState, Platform } from 'react-native';
  4| 
  5| import { getActiveFast, getEntriesInRange, getWaterRange, kvGet, kvSet } from '../db/repo';
  6| import { useApp, type ReminderSettings } from '../store/app';
  7| import { addDays, todayKey } from './dates';
  8| import { fastStatus } from './fasting';
  9| import { supplementReminderTime } from './supplementsTaking';
 10| import { checkinReminderSource } from './checkinReminderSlot';
 11| import { comebackAt, inQuietHours, MEAL_DAYS, planReminders, WATER_DAYS } from './reminderPlan';
 12| import { REST_NOTICE_TYPE, restClockShowing, restEndAt } from './restTimer';
 13| import { RETO_TIP_TYPE, retoTipSource } from './retoTips';
 14| import type { Locale } from './types';
 15| 
 16| export type ReminderTexts = {
 17|   breakfast: string;
 18|   lunch: string;
 19|   dinner: string;
 20|   water: string;
 21|   /** Generic on purpose (point 44): the lock screen never shows which supplements a person takes. */
 22|   supplements: string;
 23|   body: string;
 24|   channel: string;
 25|   /** «Terminaste tu ayuno de 16 horas». */
 26|   fastDone: (hours: number) => string;
 27|   /** One kind notice after a few days without logging (improvement 14). */
 28|   comebackTitle: string;
 29|   comebackBody: string;
 30|   /** The weekly check-in (point 60): no content, only that it is the day. Without them, none is planned. */
 31|   checkinTitle?: string;
 32|   checkinBody?: string;
 33|   /** The end of a rest between sets (L2-05, restTimer.ts). Without them, none is planned. */
 34|   restTitle?: string;
 35|   restBody?: string;
 36|   /** «Día N de tu reto»: the title of the challenge's daily tip (retoTips.ts). Without it, none is planned. */
 37|   retoTitle?: (day: number) => string;
 38|   /** The language of these texts: the tip (written in both) is sent in the same one. */
 39|   locale?: Locale;
 40| };
 41| 
 42| /** The notification texts in the app's language. */
 43| export const reminderTexts = (t: TFunction): ReminderTexts => ({
 44|   breakfast: t('reminders.notif.breakfast'),
 45|   lunch: t('reminders.notif.lunch'),
 46|   dinner: t('reminders.notif.dinner'),
 47|   water: t('reminders.notif.water'),
 48|   supplements: t('reminders.notif.supplements'),
 49|   body: t('reminders.notif.body'),
 50|   channel: t('reminders.title'),
 51|   fastDone: (hours) => t('fasting.notifDone', { hours }),
 52|   comebackTitle: t('reminders.notif.comebackTitle'),
 53|   comebackBody: t('reminders.notif.comebackBody'),
 54|   checkinTitle: t('reminders.notif.checkinTitle'),
 55|   checkinBody: t('reminders.notif.checkinBody'),
 56|   restTitle: t('reminders.notif.restTitle'),
 57|   restBody: t('reminders.notif.restBody'),
 58|   retoTitle: (day) => t('reminders.notif.retoTitle', { day }),
 59|   locale: t('reminders.notif.locale') === 'en' ? 'en' : 'es',
 60| });
 61| 
 62| // The web version has no scheduled notifications (the browser can't wake the page up): nothing is set up there.
 63| if (Platform.OS !== 'web') {
 64|   Notifications.setNotificationHandler({
 65|     handleNotification: async (notification) => {
 66|       // The end of a rest while its clock is on screen: the clock already vibrates and speaks, no banner on top (L2-05).
 67|       const data = (notification as { request?: { content?: { data?: Record<string, unknown> | null } } } | undefined)?.request?.content?.data;
 68|       const quiet = data?.type === REST_NOTICE_TYPE && AppState.currentState === 'active' && restClockShowing();
 69|       return { shouldPlaySound: false, shouldSetBadge: false, shouldShowBanner: !quiet, shouldShowList: !quiet };
 70|     },
 71|   });
 72| }
 73| 
 74| /**
 75|  * Whether reminders can actually go off (redesign of 2 October 2026, REC01): a switch that is on is
 76|  * only a wish until the phone allows notifications. 'blocked' can no longer be asked for in the app
 77|  * (the person goes to the phone's settings); 'unavailable' is the web version, which has none.
 78|  */
 79| export type NotificationAccess = 'granted' | 'undetermined' | 'blocked' | 'unavailable';
 80| 
 81| export async function notificationAccess(): Promise<NotificationAccess> {
 82|   if (Platform.OS === 'web') return 'unavailable';
 83|   try {
 84|     const current = await Notifications.getPermissionsAsync();
 85|     if (current.granted) return 'granted';
 86|     return current.canAskAgain ? 'undetermined' : 'blocked';
 87|   } catch {
 88|     return 'unavailable';
 89|   }
 90| }
 91| 
 92| /** What the last planning really scheduled, and in which time zone (kept so the screen can say it). */
 93| export type PlannedInfo = { count: number; zone: string; at: string };
 94| const PLANNED_KEY = 'remindersPlanned';
 95| 
 96| export const loadPlannedInfo = () => kvGet<PlannedInfo>(PLANNED_KEY);
 97| 
 98| /** The phone's time zone (IANA name, e.g. America/Santo_Domingo). */
 99| export const deviceTimeZone = () => {
100|   try {
101|     return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
102|   } catch {
103|     return 'UTC';
104|   }
105| };
106| 
107| export async function ensurePermission(): Promise<boolean> {
108|   if (Platform.OS === 'web') return false;
109|   const current = await Notifications.getPermissionsAsync();
110|   if (current.granted) return true;
111|   if (!current.canAskAgain) return false;
112|   const asked = await Notifications.requestPermissionsAsync();
113|   return asked.granted;
114| }
115| 
116| async function ensureChannel(name: string) {
117|   if (Platform.OS === 'android') {
118|     await Notifications.setNotificationChannelAsync('reminders', {
119|       name,
120|       importance: Notifications.AndroidImportance.DEFAULT,
121|     });
122|   }
123| }
124| 
125| let queue: Promise<void> = Promise.resolve();
126| 
127| /**
128|  * Cancels every scheduled reminder and schedules the enabled ones again for the next days, skipping
129|  * what is already logged (src/lib/reminderPlan.ts), plus the end of a running fast. Calls are queued,
130|  * so quick successive changes can't interleave: the last call always wins.
131|  */
132| export function applyReminders(settings: ReminderSettings, texts: ReminderTexts): Promise<void> {
133|   const run = queue.then(() => reschedule(settings, texts));
134|   queue = run.catch(() => undefined);
135|   return run;
136| }
137| 
138| /** `data`: what a tap needs besides the plan key (the challenge's day, retoTips.ts). */
139| type Request = { key: string; content: { title: string; body: string }; date: Date; data?: Record<string, unknown> };
140| 
141| /** Where each scheduled reminder carries its plan key (content.data), so the next planning can recognise it. */
142| export const PLAN_KEY_FIELD = 'cfPlanKey';
143| /**
144|  * iOS keeps only the 64 soonest pending notifications and silently drops the rest. Scheduling the whole new plan
145|  * next to the old one (up to 2 × 56) lost the tail of the new plan once the old one was cancelled.
146|  */
147| export const IOS_PENDING_LIMIT = 64;
148| 
149| /** Same moment, same words: the same reminder (the text is in the key, so a language change plans it again). */
150| const planKey = (tag: string, date: Date, content: { title: string; body: string }) =>
151|   `${tag}|${date.getTime()}|${content.title}|${content.body}`;
152| 
153| const request = (tag: string, content: { title: string; body: string }, date: Date, data?: Record<string, unknown>): Request => ({
154|   key: planKey(tag, date, content),
155|   content,
156|   date,
157|   ...(data ? { data } : {}),
158| });
159| 
160| /**
161|  * Plans first, replaces after: the new schedule is built completely (every read can fail without
162|  * touching what is already scheduled). Reminders already scheduled exactly as planned are kept as they are;
163|  * only the missing ones are scheduled and only once they all are, the ones no longer in the plan (and any
164|  * duplicate) are cancelled. If scheduling fails midway, the ones just created are removed and the old
165|  * reminders stay. On iOS, when old and new together would pass the 64 limit, what is no longer in the plan
166|  * is cancelled first, so the system never drops part of the new plan.
167|  */
168| async function reschedule(settings: ReminderSettings, texts: ReminderTexts): Promise<void> {
169|   // Nothing to plan on the web: the screen says reminders are only on the phone (notificationAccess).
170|   if (Platform.OS === 'web') return;
171|   const requests: Request[] = [];
172|   // The end of a running fast (improvement 11), if it is still ahead and the person allowed notifications.
173|   const fast = await getActiveFast();
174|   const fastEnd = fast ? fastStatus(fast, Date.now()) : null;
175|   if (fast && fastEnd && !fastEnd.reached && (await Notifications.getPermissionsAsync()).granted) {
176|     requests.push(request('fast', { title: texts.fastDone(fast.targetHours), body: texts.body }, new Date(fastEnd.endsAt)));
177|   }
178| 
179|   // The end of a rest between sets (L2-05): the same permission and quiet hours as the other reminders; a failed read plans none.
180|   const restEnd = texts.restTitle && texts.restBody ? await restEndAt(Date.now()).catch(() => null) : null;
181|   if (restEnd !== null && texts.restTitle && texts.restBody) {
182|     const at = new Date(restEnd);
183|     if (!inQuietHours(at.getHours() * 60 + at.getMinutes(), settings.quiet) && (await Notifications.getPermissionsAsync()).granted) {
184|       requests.push(request('rest', { title: texts.restTitle, body: texts.restBody }, at, { type: REST_NOTICE_TYPE }));
185|     }
186|   }
187| 
188|   // The daily supplements reminder (point 44): its time is read from the phone's own list; a failed read plans none.
189|   const supplementTime = await supplementReminderTime().catch(() => null);
190|   const anyEnabled =
191|     settings.breakfast.enabled || settings.lunch.enabled || settings.dinner.enabled || settings.water.enabled || supplementTime !== null;
192|   // Without permission nothing is scheduled, and the screen says so instead of counting wishes.
193|   const allowed = anyEnabled && (await Notifications.getPermissionsAsync()).granted;
194|   let planned = 0;
195|   if (allowed) {
196|     // Smart reminders (improvement 27): skip the meals already logged and the water once the goal is met.
197|     const now = new Date();
198|     const today = todayKey(now);
199|     const [entries, water] = await Promise.all([
200|       getEntriesInRange(today, addDays(today, MEAL_DAYS)),
201|       getWaterRange(today, addDays(today, WATER_DAYS)),
202|     ]);
203|     const loggedMeals: Record<string, string[]> = {};
204|     for (const e of entries) (loggedMeals[e.date] ??= []).push(e.meal);
205|     const waterMl = Object.fromEntries(water.map((w) => [w.date, w.ml]));
206|     const plan = planReminders({ settings, now, loggedMeals, waterMl, waterGoalMl: useApp.getState().goals?.waterMl ?? 2000, supplements: supplementTime });
207|     for (const r of plan) requests.push(request(r.kind, { title: texts[r.kind], body: texts.body }, r.at));
208|     planned = plan.length;
209|     // The return message (improvement 14): one notice 3 days after the last logged day, if that is still ahead,
210|     // and never in the rest time or on a day without reminders.
211|     const recent = await getEntriesInRange(addDays(today, -30), today);
212|     const lastLogged = recent.reduce<string | null>((last, e) => (last === null || e.date > last ? e.date : last), null);
213|     const comeback = comebackAt(lastLogged, now, settings);
214|     if (comeback) requests.push(request('comeback', { title: texts.comebackTitle, body: texts.comebackBody }, comeback));
215|   }
216| 
217|   // The weekly check-in (point 60): its own switch, not the meals' or the water's, but the same rest time and the same
218|   // permission. Two weeks ahead at most, so the total stays under iOS's 64. A failing read plans none.
219|   if (texts.checkinTitle && texts.checkinBody) {
220|     const checkinSource = checkinReminderSource();
221|     const times = checkinSource ? await checkinSource(new Date(), settings.quiet).catch(() => [] as Date[]) : [];
222|     if (times.length > 0 && (await Notifications.getPermissionsAsync()).granted) {
223|       for (const at of times) requests.push(request('checkin', { title: texts.checkinTitle, body: texts.checkinBody }, at));
224|     }
225|   }
226| 
227|   // The challenge's daily tip (owner, 8 Dec 2026): its own switch, the same permission; the next RETO_TIP_DAYS days at 8:00 (or
228|   // when the rest time ends). A challenge that ended or was removed plans none, so its notices are cancelled below with the rest.
229|   if (settings.retoTips && texts.retoTitle) {
230|     const retoSource = retoTipSource();
231|     const notices = retoSource ? await retoSource(new Date(), settings.quiet, texts.locale ?? 'es').catch(() => []) : [];
232|     if (notices.length > 0 && (await Notifications.getPermissionsAsync()).granted) {
233|       for (const n of notices) requests.push(request('reto', { title: texts.retoTitle(n.day), body: n.body }, n.at, { type: RETO_TIP_TYPE, day: n.day }));
234|     }
235|   }
236| 
237|   // iOS keeps only the IOS_PENDING_LIMIT soonest: the plan itself keeps the soonest ones, so what iOS keeps is what was planned
238|   // (the far meal reminders left out are planned again the next time, as the days go by).
239|   if (Platform.OS === 'ios' && requests.length > IOS_PENDING_LIMIT) {
240|     requests.sort((a, b) => a.date.getTime() - b.date.getTime());
241|     requests.length = IOS_PENDING_LIMIT;
242|   }
243| 
244|   // What is already pending: a reminder planned exactly the same way stays; everything else is stale.
245|   const pending = await Notifications.getAllScheduledNotificationsAsync();
246|   const byKey = new Map<string, string[]>();
247|   const stale: string[] = [];
248|   for (const n of pending) {
249|     const key = (n as { content?: { data?: Record<string, unknown> | null } }).content?.data?.[PLAN_KEY_FIELD];
250|     if (typeof key === 'string') {
251|       const ids = byKey.get(key) ?? [];
252|       ids.push(n.identifier);
253|       byKey.set(key, ids);
254|     } else stale.push(n.identifier);
255|   }
256|   const missing: Request[] = [];
257|   for (const r of requests) {
258|     const ids = byKey.get(r.key);
259|     if (ids && ids.length > 0) ids.shift();
260|     else missing.push(r);
261|   }
262|   // Duplicates (an app closed mid-planning) and reminders no longer in the plan.
263|   for (const ids of byKey.values()) stale.push(...ids);
264| 
265|   const cancel = (ids: string[]) => Promise.all(ids.map((id) => Notifications.cancelScheduledNotificationAsync(id).catch(() => undefined)));
266|   const staleFirst = Platform.OS === 'ios' && pending.length + missing.length > IOS_PENDING_LIMIT;
267|   if (staleFirst) await cancel(stale.splice(0));
268| 
269|   if (missing.length > 0) await ensureChannel(texts.channel);
270|   const created: string[] = [];
271|   try {
272|     for (const r of missing) {
273|       created.push(
274|         await Notifications.scheduleNotificationAsync({
275|           content: { ...r.content, data: { ...r.data, [PLAN_KEY_FIELD]: r.key } },
276|           trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: r.date, channelId: 'reminders' },
277|         }),
278|       );
279|     }
280|   } catch (error) {
281|     await cancel(created);
282|     throw error;
283|   }
284|   await cancel(stale);
285|   // The time zone the plan was made in: after a trip or a time change the plan is made again the
286|   // next time the app comes to the front (src/lib/startup.ts), in the new zone.
287|   await kvSet(PLANNED_KEY, { count: planned, zone: deviceTimeZone(), at: new Date().toISOString() } satisfies PlannedInfo);
288| }
```

### FILE: src/lib/pushPrefs.ts (commit 9770723f)
```ts
 1| import { kvGet, kvSet } from '../db/repo';
 2| import { unregisterPushToken } from './api';
 3| 
 4| /*
 5|  * The two notification switches share one push token on the server: the coach's messages (coachMessages.ts,
 6|  * kv `coachPush`) and «Marcos te respondió» (chatPush.ts, kv `chatPush`). Each switch keeps its own flag. The token
 7|  * leaves the server only when a switch goes off and the other one is off too.
 8|  */
 9| 
10| export type PushPref = 'coach' | 'chat';
11| 
12| const KV_KEY: Record<PushPref, string> = { coach: 'coachPush', chat: 'chatPush' };
13| 
14| /** Whether the token must be removed from the server after a switch goes off: only when neither switch is on. */
15| export function shouldUnregister(coachOn: boolean, chatOn: boolean): boolean {
16|   return !coachOn && !chatOn;
17| }
18| 
19| async function isOn(which: PushPref): Promise<boolean> {
20|   return (await kvGet<unknown>(KV_KEY[which])) === true;
21| }
22| 
23| /** Saves one switch as off, then removes the token from the server if the other switch is off too. */
24| export async function turnOffPushPref(which: PushPref): Promise<void> {
25|   await kvSet(KV_KEY[which], false);
26|   if (shouldUnregister(await isOn('coach'), await isOn('chat'))) await unregisterPushToken();
27| }
```

### FILE: src/lib/reminderPlan.ts (commit b6e431b5)
```ts
  1| import { addDays, toDateKey } from './dates';
  2| 
  3| /**
  4|  * Improvement 27, smart reminders: a meal reminder only goes off if that meal has nothing logged
  5|  * that day, and the water reminders stop once the day's water goal is reached. Phones can't run the
  6|  * app at the moment a reminder fires, so each reminder is scheduled for a specific day and time a
  7|  * few days ahead, and the plan is made again whenever the diary changes or the app is opened: once a
  8|  * meal is logged, that day's reminder is no longer in the plan.
  9|  */
 10| 
 11| export type ReminderKind = 'breakfast' | 'lunch' | 'dinner' | 'water' | 'supplements';
 12| 
 13| export type PlanSettings = {
 14|   breakfast: { enabled: boolean; hour: number; minute: number };
 15|   lunch: { enabled: boolean; hour: number; minute: number };
 16|   dinner: { enabled: boolean; hour: number; minute: number };
 17|   /** Water every 2 hours (the default) or every 3, from 10:00 to 20:00. */
 18|   water: { enabled: boolean; everyHours?: WaterEvery };
 19|   /** Rest time (redesign of 2 October 2026, REC01): nothing goes off inside it. */
 20|   quiet?: QuietHours;
 21|   /** Days of the week with reminders (0 Sunday … 6 Saturday); every day when missing. */
 22|   days?: readonly number[];
 23| };
 24| 
 25| export type WaterEvery = 2 | 3;
 26| export const WATER_EVERY: readonly WaterEvery[] = [2, 3];
 27| 
 28| /** Minutes after midnight; `start` after `end` means it crosses midnight (22:00 – 07:00). */
 29| export type QuietHours = { enabled: boolean; start: number; end: number };
 30| 
 31| /** First and last water reminder of the day. */
 32| export const WATER_FROM = 10;
 33| export const WATER_TO = 20;
 34| 
 35| /** Hours of the water reminders: from 10:00 to 20:00, every 2 or 3 hours. */
 36| export function waterHours(every: WaterEvery = 2): number[] {
 37|   const hours: number[] = [];
 38|   for (let h = WATER_FROM; h <= WATER_TO; h += every) hours.push(h);
 39|   return hours;
 40| }
 41| 
 42| /** Hours of the water reminders with the default frequency (every 2 hours, 10:00 to 20:00). */
 43| export const WATER_HOURS = waterHours(2);
 44| /** Days ahead planned each time. iOS keeps at most 64 scheduled: 3 × 10 + 6 × 4 = 54. */
 45| export const MEAL_DAYS = 10;
 46| export const WATER_DAYS = 4;
 47| /**
 48|  * Days planned for the daily supplements reminder (point 44). The iOS budget is 64: 3 × 10 meals + 6 × 4 water = 54, plus the
 49|  * end of a fast and the comeback notice = 56, plus 7 = 63.
 50|  */
 51| export const SUPPLEMENT_DAYS = 7;
 52| 
 53| /** True when a time of day (minutes after midnight) falls inside the rest time. */
 54| export function inQuietHours(minutes: number, quiet: QuietHours | undefined): boolean {
 55|   if (!quiet?.enabled || quiet.start === quiet.end) return false;
 56|   return quiet.start < quiet.end ? minutes >= quiet.start && minutes < quiet.end : minutes >= quiet.start || minutes < quiet.end;
 57| }
 58| 
 59| export type PlannedReminder = { kind: ReminderKind; at: Date };
 60| 
 61| export function planReminders(input: {
 62|   settings: PlanSettings;
 63|   now: Date;
 64|   /** Meals with something logged, by day ('YYYY-MM-DD'). */
 65|   loggedMeals: Readonly<Record<string, readonly string[]>>;
 66|   /** Water drunk, by day, in ml. */
 67|   waterMl: Readonly<Record<string, number>>;
 68|   waterGoalMl: number;
 69|   /** Time of the daily supplements reminder, or null/absent when there is none (point 44). Obeys the rest time and the days. */
 70|   supplements?: { hour: number; minute: number } | null;
 71| }): PlannedReminder[] {
 72|   const { settings, now } = input;
 73|   const today = toDateKey(now);
 74|   const out: PlannedReminder[] = [];
 75|   const at = (day: string, hour: number, minute: number) => {
 76|     const [y = NaN, m = NaN, d = NaN] = day.split('-').map(Number);
 77|     return new Date(y, m - 1, d, hour, minute, 0, 0);
 78|   };
 79| 
 80|   // Days left out and the rest time are skipped.
 81|   const dayOn = (day: string) => !settings.days || settings.days.includes(at(day, 12, 0).getDay());
 82|   const quiet = (hour: number, minute: number) => inQuietHours(hour * 60 + minute, settings.quiet);
 83| 
 84|   for (const kind of ['breakfast', 'lunch', 'dinner'] as const) {
 85|     const r = settings[kind];
 86|     if (!r.enabled || quiet(r.hour, r.minute)) continue;
 87|     for (let i = 0; i < MEAL_DAYS; i++) {
 88|       const day = addDays(today, i);
 89|       if (!dayOn(day) || input.loggedMeals[day]?.includes(kind)) continue;
 90|       const when = at(day, r.hour, r.minute);
 91|       if (when > now) out.push({ kind, at: when });
 92|     }
 93|   }
 94| 
 95|   if (settings.water.enabled) {
 96|     const hours = waterHours(settings.water.everyHours ?? 2).filter((h) => !quiet(h, 0));
 97|     for (let i = 0; i < WATER_DAYS; i++) {
 98|       const day = addDays(today, i);
 99|       if (!dayOn(day)) continue;
100|       if (input.waterGoalMl > 0 && (input.waterMl[day] ?? 0) >= input.waterGoalMl) continue;
101|       for (const hour of hours) {
102|         const when = at(day, hour, 0);
103|         if (when > now) out.push({ kind: 'water', at: when });
104|       }
105|     }
106|   }
107| 
108|   const sup = input.supplements;
109|   if (sup && !quiet(sup.hour, sup.minute)) {
110|     for (let i = 0; i < SUPPLEMENT_DAYS; i++) {
111|       const day = addDays(today, i);
112|       if (!dayOn(day)) continue;
113|       const when = at(day, sup.hour, sup.minute);
114|       if (when > now) out.push({ kind: 'supplements', at: when });
115|     }
116|   }
117| 
118|   return out.sort((a, b) => a.at.getTime() - b.at.getTime());
119| }
120| 
121| /**
122|  * The return message without guilt (improvement 14 of docs/MEJORAS_COMPETENCIA.md): one kind notice when
123|  * COMEBACK_DAYS have gone by since the last logged day, at COMEBACK_HOUR. Only one: if that moment is already past
124|  * (the person has been away longer), nothing is scheduled. Never says «you failed».
125|  */
126| export const COMEBACK_DAYS = 3;
127| export const COMEBACK_HOUR = 19;
128| 
129| export function comebackAt(
130|   lastLoggedDay: string | null,
131|   now: Date,
132|   /** The person's rest time and days with reminders: the notice never goes off inside them. */
133|   limits?: Pick<PlanSettings, 'quiet' | 'days'>,
134| ): Date | null {
135|   if (!lastLoggedDay || !/^\d{4}-\d{2}-\d{2}$/.test(lastLoggedDay)) return null;
136|   if (inQuietHours(COMEBACK_HOUR * 60, limits?.quiet)) return null;
137|   const [y, m, d] = lastLoggedDay.split('-').map(Number) as [number, number, number];
138|   // A day without reminders moves the notice to the next day that has them (within the week).
139|   for (let extra = 0; extra < 7; extra++) {
140|     const at = new Date(y, m - 1, d + COMEBACK_DAYS + extra, COMEBACK_HOUR, 0, 0, 0);
141|     if (limits?.days && !limits.days.includes(at.getDay())) continue;
142|     return at.getTime() > now.getTime() ? at : null;
143|   }
144|   return null;
145| }
```

## Pruebas existentes (solo nombres, sin contenido)
- server/test/chat.test.ts
- src/components/__tests__/chatUnavailable.test.tsx
- src/lib/__tests__/chatAudio.test.ts
- src/lib/__tests__/chatAudioSweep.test.ts
- src/lib/__tests__/chatClient.test.ts
- src/lib/__tests__/chatFiles.test.ts
- src/lib/__tests__/chatKeys.coverage.test.ts
- src/lib/__tests__/chatPayload.test.ts
- src/lib/__tests__/chatPdf.test.ts
- src/lib/__tests__/chatPush.test.ts
- src/lib/__tests__/chatTextOutbox.test.ts
- src/lib/__tests__/checkinReminder.test.ts
- src/lib/__tests__/coachLayout.test.ts
- src/lib/__tests__/coachMessages.coverage.test.ts
- src/lib/__tests__/coachMessages.test.ts
- src/lib/__tests__/coachRoutes.test.ts
- src/lib/__tests__/notifications.coverage.test.ts
- src/lib/__tests__/pushPrefs.test.ts
- src/lib/__tests__/reminderPlan.test.ts

