# Come Feliz — paquete 06-cobro-compras: Cobro, compras, premium y paywall

Candidato: `wt/cand18` (65185ba7). Parte 1 de 1 de esta área.
Formato: cada archivo va tras `### FILE: <ruta> (commit <sha del último cambio>)` y lleva numeración `  N| código`. Cita siempre `archivo:línea`. Si algo no está aquí, di «no está en el paquete».

Archivos de este paquete:
- src/app/premium.tsx
- src/app/redeem.tsx
- src/components/AccountCard.tsx
- src/components/AdBanner.tsx
- src/components/LockedCard.tsx
- src/components/MacrosLock.tsx
- src/lib/account.ts
- src/lib/accountIdentityEpoch.ts
- src/lib/accountState.ts
- src/lib/ads.ts
- src/lib/ads.web.ts
- src/lib/credits.ts
- src/lib/deviceBinding.ts
- src/lib/identity.ts
- src/lib/planPurchaseConfirm.ts
- src/lib/products.ts
- src/lib/purchases.ts
- src/lib/refunds.ts
- src/lib/restoreFlow.ts
- src/lib/session.ts
- src/lib/tiers.ts
- src/lib/useAccountEpochVersion.ts
- src/lib/useActiveSessionIdentity.ts
- src/store/access.ts

---

### FILE: src/app/premium.tsx (commit 5c8df55a)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { router } from 'expo-router';
  3| import { useCallback, useEffect, useState } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { Alert, Platform, View } from 'react-native';
  6| import { Text } from '../components/typography';
  7| 
  8| import { PhotoPackCard } from '../components/PhotoPackCard';
  9| import { TANDA3_OBJECTS } from '../components/approvedObjects';
 10| import { Button, Card, ErrorNote, InfoNote, ListRow, PageHeader, Screen, Small, StatusPill } from '../components/ui';
 11| import { PLAN_PHOTOS } from '../components/higgsfieldFotos';
 12| import { FEATURES, LEGAL_URLS, REVENUECAT } from '../config';
 13| import { currentLocale } from '../i18n';
 14| import { accessLabelKey } from '../lib/accessLabel';
 15| import { refreshAccessServices } from '../lib/accessServices';
 16| import { refreshCredits } from '../lib/credits';
 17| import { openPage } from '../lib/links';
 18| import { syncPlans } from '../lib/planSyncRunner';
 19| import { loadProducts, offeredTools, ownsSomething, purchase, purchasesAvailable, restore, type ProductMap, type ToolKey } from '../lib/purchases';
 20| import { useApp, useTier } from '../store/app';
 21| import { useAccess } from '../store/access';
 22| import { radius, spacing, type, useColors } from '../theme';
 23| import { ScreenImage } from '../components/ScreenImage';
 24| 
 25| const TOOL_PHOTOS: Record<ToolKey, (typeof PLAN_PHOTOS)[keyof typeof PLAN_PHOTOS]> = {
 26|   macrosAvanzada: PLAN_PHOTOS.basic,
 27|   rutinaAvanzada: PLAN_PHOTOS.plus,
 28|   completa: PLAN_PHOTOS.plus,
 29| };
 30| 
 31| /**
 32|  * «Versión completa» (owner, 7 Dec 2026; audit §7): the tools bought once (Macros Avanzada and the Versión completa, both
 33|  * Avanzadas; Rutina Avanzada is not offered until Marcos's programmes exist) and the AI photo packs, for anyone. A price only
 34|  * ever comes from the store's catalogue (no reference prices here, in any build); on the web, in a version without purchases
 35|  * or while the store doesn't answer, the card says so instead. «Planes» is kept for the services with a coach (/plans).
 36|  * The retired tiers (Básico, Plus, Coach) are never offered; whoever has one keeps no ads and their photo credits.
 37|  */
 38| export default function PremiumScreen() {
 39|   const { t } = useTranslation();
 40|   const c = useColors();
 41|   const locale = currentLocale();
 42|   const legacyTier = useTier();
 43|   const access = useAccess();
 44|   const entitlements = useApp((s) => s.toolEntitlements);
 45|   const [showAll, setShowAll] = useState(false);
 46|   const [products, setProducts] = useState<ProductMap>({});
 47|   const [buying, setBuying] = useState<ToolKey | null>(null);
 48|   const [restoring, setRestoring] = useState(false);
 49| 
 50|   const [productsState, setProductsState] = useState<'loading' | 'ready' | 'error' | 'unavailable'>('loading');
 51| 
 52|   const showProducts = useCallback((request: Promise<ProductMap>) => {
 53|     request
 54|       .then((map) => {
 55|         setProducts(map);
 56|         setProductsState(!purchasesAvailable() ? 'unavailable' : Object.keys(map).length > 0 ? 'ready' : 'error');
 57|       })
 58|       .catch((e) => {
 59|         console.warn('Products', e);
 60|         setProductsState('error');
 61|       });
 62|   }, []);
 63| 
 64|   useEffect(() => {
 65|     showProducts(loadProducts());
 66|   }, [showProducts]);
 67| 
 68|   const fetchProducts = () => {
 69|     setProductsState('loading');
 70|     showProducts(loadProducts());
 71|   };
 72| 
 73|   const buy = async (tool: ToolKey) => {
 74|     const product = products[tool];
 75|     if (!purchasesAvailable() || !product) {
 76|       Alert.alert(t('premium.unavailable'));
 77|       return;
 78|     }
 79|     setBuying(tool);
 80|     try {
 81|       const result = await purchase(product);
 82|       if (result.status === 'success') {
 83|         refreshCredits(true);
 84|         Alert.alert(t('premium.thanks'));
 85|       } else if (result.status === 'error') {
 86|         // A lost connection does not prove nothing was charged: offer to check (restore) before buying again.
 87|         Alert.alert(
 88|           t('premium.purchaseError'),
 89|           t(`premium.purchaseFailure.${result.reason}`),
 90|           result.reason === 'network' ? [{ text: t('premium.checkAgain'), onPress: () => void doRestore() }, { text: t('common.done') }] : undefined,
 91|         );
 92|       }
 93|     } finally {
 94|       setBuying(null);
 95|     }
 96|   };
 97| 
 98|   const doRestore = async () => {
 99|     if (!purchasesAvailable()) {
100|       Alert.alert(t('premium.unavailable'));
101|       return;
102|     }
103|     setRestoring(true);
104|     try {
105|       const restored = await restore();
106|       // The same button brings back the photo count and, with the linked account, the plans and retos (audit T6). Restoring
107|       // twice never adds credits nor services: the server keeps both per store transaction.
108|       refreshCredits(true);
109|       if (FEATURES.plansStore) void syncPlans().then(() => refreshAccessServices());
110|       Alert.alert(ownsSomething(restored) ? t('premium.restored') : t('premium.nothingToRestore'));
111|     } catch {
112|       Alert.alert(t('premium.purchaseError'));
113|     } finally {
114|       setRestoring(false);
115|     }
116|   };
117| 
118|   const ownsMacros = entitlements.includes(REVENUECAT.entitlements.macrosAvanzada);
119|   const ownsTraining = entitlements.includes(REVENUECAT.entitlements.rutinaAvanzada);
120|   const owned = (tool: ToolKey) => (tool === 'macrosAvanzada' ? ownsMacros : tool === 'rutinaAvanzada' ? ownsTraining : ownsMacros && ownsTraining);
121|   const includedNow = (tool: ToolKey) =>
122|     tool === 'macrosAvanzada' ? access.macrosAdvanced : tool === 'rutinaAvanzada' ? access.trainingAdvanced : access.macrosAdvanced && access.trainingAdvanced;
123|   // Whoever already has Macros Avanzada is not offered the Versión completa while Rutina Avanzada is not sold: it would make
124|   // them pay for Macros Avanzada twice (audit §7.6).
125|   const tools = offeredTools().filter((tool) => !(tool === 'completa' && ownsMacros && !ownsTraining));
126| 
127|   const web = Platform.OS === 'web';
128|   /** Where a tool stands here and now; never a price the store hasn't confirmed. */
129|   const status = (tool: ToolKey): { label: string; tone: 'sage' | 'neutral' } | null => {
130|     if (owned(tool)) return { label: t('premium.owned'), tone: 'sage' };
131|     if (includedNow(tool)) return { label: t('premium.included'), tone: 'sage' };
132|     if (products[tool]) return null;
133|     if (web) return { label: t('premium.status.web'), tone: 'neutral' };
134|     if (productsState === 'loading') return { label: t('premium.priceLoading'), tone: 'neutral' };
135|     if (productsState === 'unavailable') return { label: t('premium.status.unavailable'), tone: 'neutral' };
136|     return { label: t('premium.status.noPrice'), tone: 'neutral' };
137|   };
138| 
139|   return (
140|     <Screen>
141|       <View style={{ gap: spacing.sm }}>
142|         <PageHeader title={t('premium.title')} subtitle={t('premium.lead')} />
143|         <StatusPill tone="sage" icon="person-circle-outline" label={t('premium.current', { tier: t(accessLabelKey(access, legacyTier)) })} />
144|       </View>
145| 
146|       {tools.map((tool) => {
147|         const st = status(tool);
148|         const product = products[tool];
149|         const list = t(`premium.features.${tool}`, { returnObjects: true }) as string[];
150|         return (
151|           // As on board 5: the icon on the left; name with its status (or price) on the right, and the benefits under them.
152|           <Card key={tool} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md }}>
153|             <ScreenImage
154|               resizeMethod="resize"
155|               source={TOOL_PHOTOS[tool]}
156|               accessible={false}
157|               accessibilityElementsHidden
158|               importantForAccessibility="no"
159|               resizeMode="cover"
160|               style={{ width: 52, height: 52, borderRadius: radius.lg, backgroundColor: c.surfaceAlt }}
161|             />
162|             <View style={{ flex: 1, minWidth: 0, gap: spacing.sm }}>
163|               <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, paddingTop: spacing.xs }}>
164|                 <Text accessibilityRole="header" style={{ color: c.text, ...type.title }}>
165|                   {t(`premium.tools.${tool}`)}
166|                 </Text>
167|                 {product && !st && <Text style={{ color: c.text, ...type.subtitle }}>{product.priceString}</Text>}
168|                 {st && <StatusPill tone={st.tone === 'sage' ? 'sage' : 'peach'} icon={st.tone === 'sage' ? 'checkmark-circle-outline' : undefined} label={st.label} />}
169|               </View>
170|               <View style={{ gap: spacing.sm }}>
171|                 {(showAll ? list : list.slice(0, 2)).map((f) => (
172|                   <View key={f} style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' }}>
173|                     <Ionicons name="checkmark-circle" size={20} color={c.brand} accessibilityElementsHidden importantForAccessibility="no" />
174|                     <Text style={{ color: c.text, ...type.body, flex: 1 }}>{f}</Text>
175|                   </View>
176|                 ))}
177|               </View>
178|               {product && !owned(tool) && (
179|                 <Button
180|                   title={t('premium.buy', { price: product.priceString })}
181|                   loading={buying === tool}
182|                   disabled={buying !== null}
183|                   onPress={() => buy(tool)}
184|                 />
185|               )}
186|             </View>
187|           </Card>
188|         );
189|       })}
190| 
191|       <Button
192|         title={showAll ? t('premium.lessBenefits') : t('premium.allBenefits')}
193|         icon={showAll ? 'chevron-up' : undefined}
194|         onPress={() => setShowAll((v) => !v)}
195|         accessibilityLabel={showAll ? t('premium.lessBenefits') : t('premium.allBenefits')}
196|       />
197| 
198|       {legacyTier !== 'free' && <InfoNote icon="information-circle-outline" text={t('premium.legacyNote', { tier: t(`tiers.${legacyTier}`) })} />}
199| 
200|       {web ? (
201|         <InfoNote icon="information-circle-outline" text={t('premium.webNote')} />
202|       ) : productsState === 'unavailable' ? (
203|         <InfoNote icon="information-circle-outline" text={t('premium.unavailable')} />
204|       ) : productsState === 'error' ? (
205|         <ErrorNote text={t('premium.productsError')} onRetry={fetchProducts} retryLabel={t('common.retry')} />
206|       ) : productsState === 'ready' ? (
207|         <Small style={{ textAlign: 'center' }}>{`${t('premium.subtitle')} ${t('premium.separateNote')}`}</Small>
208|       ) : null}
209| 
210|       {/* AI photos are for anyone (audit §7.7): packs of 30 that never expire. */}
211|       {!web && <PhotoPackCard />}
212| 
213|       {!web && <Button title={t('premium.restore')} variant="ghost" icon="refresh" loading={restoring} onPress={doRestore} />}
214|       {!web && <Small style={{ textAlign: 'center' }}>{t('premium.restorePlansNote')}</Small>}
215| 
216|       {FEATURES.codeRedemption && (
217|         <Card style={{ paddingVertical: spacing.xs }}>
218|           <ListRow
219|             icon="pricetag-outline"
220|             image={TANDA3_OBJECTS.inv54.row}
221|             title={t('coach.haveCode')}
222|             subtitle={t('premium.codeRow')}
223|             chevron
224|             onPress={() => router.push('/redeem')}
225|           />
226|         </Card>
227|       )}
228| 
229|       <Small style={{ textAlign: 'center' }}>{t('premium.legal')}</Small>
230|       <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: spacing.lg }}>
231|         <Button title={t('settings.terms')} variant="ghost" small onPress={() => openPage(LEGAL_URLS.terms(locale))} />
232|         <Button title={t('settings.privacy')} variant="ghost" small onPress={() => openPage(LEGAL_URLS.privacy(locale))} />
233|       </View>
234|     </Screen>
235|   );
236| }
```

### FILE: src/app/redeem.tsx (commit 63129a1e)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { useEffect, useRef, useState } from 'react';
  3| import { useTranslation } from 'react-i18next';
  4| import { Platform, View } from 'react-native';
  5| import { Text } from '../components/typography';
  6| 
  7| import { TANDA3_OBJECTS } from '../components/approvedObjects';
  8| import { Body, Button, Card, ErrorNote, InfoNote, PageHeader, Screen, StatusPill } from '../components/ui';
  9| import { FEATURES } from '../config';
 10| import { currentLocale } from '../i18n';
 11| import { refreshCredits } from '../lib/credits';
 12| import { toDateKey } from '../lib/dates';
 13| import { formatDateLong } from '../lib/format';
 14| import { useForeground } from '../lib/foreground';
 15| import { redeemStoreCode, refreshPurchases, whenPurchasesReady } from '../lib/purchases';
 16| import { coachTimeActive } from '../lib/tiers';
 17| import { useApp } from '../store/app';
 18| import { font, spacing, useColors } from '../theme';
 19| 
 20| type Step = 'idle' | 'opening' | 'waiting' | 'checking' | 'error';
 21| 
 22| /** What the store has given this account, as the phone knows it: tools, AI photos and the retired Coach months. */
 23| type Owned = { entitlements: readonly string[]; photos: number | null; coachUntil: string | null };
 24| 
 25| /**
 26|  * Whether something arrived since the store's sheet was opened: a new tool (Macros Avanzada, the Versión completa), more AI
 27|  * photos, or (only for whoever still has them) Coach months moved forward. Not tied to one product (structure of 7 Dec 2026).
 28|  */
 29| function gainedSince(before: Owned, now: Owned): boolean {
 30|   if (now.entitlements.some((e) => !before.entitlements.includes(e))) return true;
 31|   if (now.photos !== null && now.photos > (before.photos ?? now.photos)) return true;
 32|   return now.coachUntil !== before.coachUntil && coachTimeActive(now.coachUntil);
 33| }
 34| 
 35| /**
 36|  * «Tengo un código» (preview builds only; redesign of 2 October 2026, COA01, updated to the structure of 7 Dec 2026). An
 37|  * official App Store offer code or Google Play promo code is checked and redeemed by the store, and the app never sees the
 38|  * code. So there is no code field here pretending to validate anything: the screen explains that, opens the store once (a
 39|  * second tap can't open it again), and says when what the code included arrived.
 40|  */
 41| export default function RedeemScreen() {
 42|   // Off in store builds (audit of 7 Dec 2026, E14): not even a link opens it there.
 43|   return FEATURES.codeRedemption ? <RedeemContent /> : null;
 44| }
 45| 
 46| function RedeemContent() {
 47|   const { t } = useTranslation();
 48|   const c = useColors();
 49|   const locale = currentLocale();
 50|   const coachUntil = useApp((s) => s.coachUntil);
 51|   const entitlements = useApp((s) => s.toolEntitlements);
 52|   const photos = useApp((s) => s.credits?.granted ?? null);
 53|   const [available, setAvailable] = useState<boolean | null>(Platform.OS === 'web' ? false : null);
 54|   const [step, setStep] = useState<Step>('idle');
 55|   const [arrived, setArrived] = useState(false);
 56|   /** What the account had when the store was opened; undefined while not redeeming. */
 57|   const from = useRef<Owned | undefined>(undefined);
 58|   const busy = useRef(false);
 59| 
 60|   useEffect(() => {
 61|     if (Platform.OS === 'web') return;
 62|     whenPurchasesReady()
 63|       .then(setAvailable)
 64|       .catch(() => setAvailable(false));
 65|   }, []);
 66| 
 67|   // What the code included arrives through RevenueCat's listener (iOS sheet) or when the app comes back from Google Play.
 68|   useEffect(() => {
 69|     if (from.current === undefined || !gainedSince(from.current, { entitlements: entitlements ?? [], photos, coachUntil })) return;
 70|     from.current = undefined;
 71|     setArrived(true);
 72|     setStep('idle');
 73|     refreshCredits(true);
 74|   }, [coachUntil, entitlements, photos]);
 75| 
 76|   const check = async () => {
 77|     setStep('checking');
 78|     try {
 79|       await refreshPurchases();
 80|       // A code for AI photos shows up in the server's credits, not in the store's entitlements.
 81|       refreshCredits(true);
 82|     } catch {
 83|       // The listener or the next check will catch up; the screen keeps waiting.
 84|     }
 85|     setStep((s) => (s === 'checking' ? 'waiting' : s));
 86|   };
 87| 
 88|   useForeground(() => {
 89|     if (from.current !== undefined) check();
 90|   });
 91| 
 92|   const open = async () => {
 93|     if (busy.current) return;
 94|     busy.current = true;
 95|     setStep('opening');
 96|     setArrived(false);
 97|     from.current = { entitlements: entitlements ?? [], photos, coachUntil };
 98|     try {
 99|       const opened = await redeemStoreCode();
100|       if (!opened) {
101|         from.current = undefined;
102|         setStep('error');
103|       } else {
104|         setStep('waiting');
105|       }
106|     } catch {
107|       from.current = undefined;
108|       setStep('error');
109|     } finally {
110|       busy.current = false;
111|     }
112|   };
113| 
114|   const store = Platform.OS === 'ios' ? 'appStore' : 'googlePlay';
115|   const active = !!coachUntil && coachTimeActive(coachUntil);
116| 
117|   return (
118|     // On the web there is no store to open, so the page has no control and, at 320, it scrolls: the scroller itself takes focus so the keyboard can scroll it.
119|     <Screen {...(Platform.OS === 'web' ? ({ tabIndex: 0 } as object) : null)}>
120|       <PageHeader title={t('redeem.title')} subtitle={t('redeem.intro')} />
121| 
122|       {arrived ? (
123|         <InfoNote icon="checkmark-circle-outline" title={t('redeem.successTitle')} text={t('redeem.successText')} />
124|       ) : active ? (
125|         <StatusPill tone="sage" icon="checkmark-circle-outline" label={t('coach.codeActive', { date: formatDateLong(toDateKey(new Date(coachUntil!)), locale) })} />
126|       ) : null}
127| 
128|       <Card style={{ gap: spacing.md }}>
129|         {(t('redeem.steps', { returnObjects: true }) as string[]).map((line, i) => (
130|           <View key={line} style={{ flexDirection: 'row', gap: spacing.md }}>
131|             <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: c.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
132|               <Text style={{ color: c.brand, fontSize: font.small, fontWeight: '600' }}>{i + 1}</Text>
133|             </View>
134|             <Text style={{ flex: 1, color: c.text, fontSize: font.body }}>{line}</Text>
135|           </View>
136|         ))}
137|       </Card>
138| 
139|       <InfoNote icon="lock-closed-outline" image={TANDA3_OBJECTS.inv53.row} title={t('redeem.privacyTitle')} text={t('redeem.privacyText')} />
140| 
141|       {available === false ? (
142|         <InfoNote
143|           tone="peach"
144|           icon="information-circle-outline"
145|           title={t(Platform.OS === 'web' ? 'redeem.webTitle' : 'redeem.unavailableTitle')}
146|           text={t(Platform.OS === 'web' ? 'redeem.webText' : 'redeem.unavailableText')}
147|         />
148|       ) : (
149|         <>
150|           {step === 'error' && <ErrorNote text={t('redeem.openError')} onRetry={open} retryLabel={t('common.retry')} />}
151|           {(step === 'waiting' || step === 'checking') && (
152|             <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'center' }}>
153|               <Ionicons name="hourglass-outline" size={18} color={c.textMuted} accessibilityElementsHidden importantForAccessibility="no" />
154|               <Text style={{ flex: 1, color: c.textMuted, fontSize: font.meta }}>{t('redeem.waiting')}</Text>
155|             </View>
156|           )}
157|           <Button
158|             title={t(`redeem.open.${store}`)}
159|             icon="open-outline"
160|             loading={step === 'opening' || available === null}
161|             disabled={step === 'opening' || available === null}
162|             onPress={open}
163|           />
164|           {(step === 'waiting' || step === 'checking') && (
165|             <Button title={t('redeem.check')} icon="refresh" variant="secondary" loading={step === 'checking'} disabled={step === 'checking'} onPress={check} />
166|           )}
167|           {Platform.OS === 'android' && <Body muted>{t('premium.redeemAndroidHint')}</Body>}
168|         </>
169|       )}
170|     </Screen>
171|   );
172| }
```

### FILE: src/components/AccountCard.tsx (commit b81cd5c0)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { useEffect, useState } from 'react';
  3| import { useTranslation } from 'react-i18next';
  4| import { ActivityIndicator, Alert, View } from 'react-native';
  5| import { Text } from './typography';
  6| 
  7| import { currentLocale } from '../i18n';
  8| import {
  9|   type AccountDevice,
 10|   type AccountProvider,
 11|   type AccountResult,
 12|   appleAuthentication,
 13|   availableProviders,
 14|   deleteAccount,
 15|   getLinkedAccount,
 16|   type LinkedAccount,
 17|   linkAccount,
 18|   listAccountDevices,
 19|   removeDevice,
 20|   subscribeLinkedAccount,
 21|   unlinkAccount,
 22| } from '../lib/account';
 23| import { formatDateFull } from '../lib/format';
 24| import { font, radius, spacing, useColors, useScheme } from '../theme';
 25| import { Button, Card, Small } from './ui';
 26| 
 27| type Busy = AccountProvider | 'unlink' | 'delete' | 'devices' | `remove:${string}` | null;
 28| 
 29| const PROVIDER_NAME: Record<AccountProvider, string> = { apple: 'Apple', google: 'Google' };
 30| 
 31| /**
 32|  * Optional linking of purchases with Apple / Google (Settings, after the plan card). Hidden where no
 33|  * sign-in can be used (web, Expo Go, not configured) unless this phone is already linked.
 34|  */
 35| export function AccountCard() {
 36|   const { t } = useTranslation();
 37|   const c = useColors();
 38|   const scheme = useScheme();
 39|   const [providers, setProviders] = useState<AccountProvider[]>([]);
 40|   const [linked, setLinked] = useState<LinkedAccount | null>(null);
 41|   const [busy, setBusy] = useState<Busy>(null);
 42|   /** The account's phones, once asked for (null: not shown). */
 43|   const [devices, setDevices] = useState<AccountDevice[] | null>(null);
 44| 
 45|   useEffect(() => {
 46|     let alive = true;
 47|     availableProviders()
 48|       .then((list) => alive && setProviders(list))
 49|       .catch(() => undefined);
 50|     getLinkedAccount().then((account) => alive && setLinked(account));
 51|     const unsubscribe = subscribeLinkedAccount((account) => {
 52|       if (!alive) return;
 53|       setLinked(account);
 54|       setDevices(null);
 55|     });
 56|     return () => {
 57|       alive = false;
 58|       unsubscribe();
 59|     };
 60|   }, []);
 61| 
 62|   if (!linked && providers.length === 0) return null;
 63| 
 64|   const report = (result: AccountResult) => {
 65|     if (result.status === 'error') Alert.alert(t(`account.errors.${result.code}`));
 66|     else if (result.status === 'linked' && result.switched) Alert.alert(t('account.switchedDone'), t('account.switchedRestoreHint'));
 67|     else if (result.status === 'linked') Alert.alert(t('account.linkedDone'));
 68|     else if (result.status === 'unlinked') Alert.alert(t('account.unlinkedDone'));
 69|     else if (result.status === 'deleted') Alert.alert(t('account.deletedDone'));
 70|     else if (result.status === 'removed') Alert.alert(t(result.thisDevice ? 'account.unlinkedDone' : 'account.removedDone'));
 71|   };
 72| 
 73|   const loadDevices = async () => {
 74|     if (busy) return;
 75|     setBusy('devices');
 76|     try {
 77|       const result = await listAccountDevices();
 78|       if (result.status === 'ok') setDevices(result.devices);
 79|       else Alert.alert(t(`account.errors.${result.code}`));
 80|     } finally {
 81|       setBusy(null);
 82|     }
 83|   };
 84| 
 85|   const remove = async (deviceId: string) => {
 86|     if (busy) return;
 87|     setBusy(`remove:${deviceId}`);
 88|     try {
 89|       const result = await removeDevice(deviceId);
 90|       report(result);
 91|       if (result.status === 'removed' || (result.status === 'error' && result.code === 'device_gone')) {
 92|         setDevices((list) => list?.filter((d) => d.deviceId !== deviceId) ?? null);
 93|       }
 94|     } finally {
 95|       setBusy(null);
 96|     }
 97|   };
 98| 
 99|   const act = async (which: Exclude<Busy, null>, flow: () => Promise<AccountResult>) => {
100|     if (busy) return;
101|     setBusy(which);
102|     try {
103|       report(await flow());
104|     } finally {
105|       setBusy(null);
106|     }
107|   };
108| 
109|   const confirm = (title: string, message: string, onConfirm: () => void) =>
110|     Alert.alert(title, message, [
111|       { text: t('common.cancel'), style: 'cancel' },
112|       { text: t('common.confirm'), style: 'destructive', onPress: onConfirm },
113|     ]);
114| 
115|   const header = (icon: keyof typeof Ionicons.glyphMap, title: string, body: string) => (
116|     <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
117|       <Ionicons name={icon} size={26} color={c.primary} />
118|       <View style={{ flex: 1, gap: 2 }}>
119|         <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{title}</Text>
120|         <Small>{body}</Small>
121|       </View>
122|     </View>
123|   );
124| 
125|   if (linked) {
126|     return (
127|       <Card style={{ gap: spacing.md }}>
128|         {header(
129|           linked.provider === 'apple' ? 'logo-apple' : 'logo-google',
130|           t('account.linkedTitle', { provider: PROVIDER_NAME[linked.provider] }),
131|           t('account.linkedBody'),
132|         )}
133|         <Button
134|           title={t('account.unlink')}
135|           variant="secondary"
136|           small
137|           loading={busy === 'unlink'}
138|           disabled={!!busy}
139|           onPress={() => confirm(t('account.unlink'), t('account.unlinkConfirm'), () => act('unlink', unlinkAccount))}
140|         />
141|         {devices === null ? (
142|           <Button
143|             title={t('account.devices')}
144|             icon="phone-portrait-outline"
145|             variant="ghost"
146|             small
147|             loading={busy === 'devices'}
148|             disabled={!!busy}
149|             onPress={loadDevices}
150|           />
151|         ) : (
152|           <View style={{ gap: spacing.sm }}>
153|             <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }} accessibilityRole="header">
154|               {t('account.devices')}
155|             </Text>
156|             <Small>{t('account.devicesHint')}</Small>
157|             {devices.map((d) => (
158|               <View key={d.deviceId} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
159|                 <Ionicons name="phone-portrait-outline" size={22} color={c.textMuted} />
160|                 <View style={{ flex: 1, gap: 2 }}>
161|                   <Text style={{ color: c.text, fontSize: font.body }}>{t(d.thisDevice ? 'account.thisDevice' : 'account.otherDevice')}</Text>
162|                   <Small>
163|                     {t('account.deviceDates', {
164|                       linked: formatDateFull(new Date(d.createdAt), currentLocale()),
165|                       seen: formatDateFull(new Date(d.lastSeen), currentLocale()),
166|                     })}
167|                   </Small>
168|                 </View>
169|                 {!d.thisDevice && (
170|                   <Button
171|                     title={t('account.remove')}
172|                     variant="secondary"
173|                     small
174|                     loading={busy === `remove:${d.deviceId}`}
175|                     disabled={!!busy}
176|                     onPress={() => confirm(t('account.remove'), t('account.removeConfirm'), () => remove(d.deviceId))}
177|                   />
178|                 )}
179|               </View>
180|             ))}
181|           </View>
182|         )}
183|         <Button
184|           title={t('account.delete')}
185|           variant="ghost"
186|           small
187|           loading={busy === 'delete'}
188|           disabled={!!busy}
189|           onPress={() => confirm(t('account.delete'), t('account.deleteConfirm'), () => act('delete', deleteAccount))}
190|         />
191|       </Card>
192|     );
193|   }
194| 
195|   const Apple = providers.includes('apple') ? appleAuthentication() : null;
196|   return (
197|     <Card style={{ gap: spacing.md }}>
198|       {header('shield-checkmark-outline', t('account.title'), t('account.body'))}
199|       {Apple && (
200|         <View pointerEvents={busy ? 'none' : 'auto'} style={{ opacity: busy ? 0.5 : 1 }}>
201|           <Apple.AppleAuthenticationButton
202|             buttonType={Apple.AppleAuthenticationButtonType.CONTINUE}
203|             buttonStyle={
204|               scheme === 'dark' ? Apple.AppleAuthenticationButtonStyle.WHITE : Apple.AppleAuthenticationButtonStyle.BLACK
205|             }
206|             cornerRadius={radius.pill}
207|             style={{ width: '100%', height: 48 }}
208|             onPress={() => act('apple', () => linkAccount('apple'))}
209|           />
210|           {busy === 'apple' && <ActivityIndicator style={{ marginTop: spacing.sm }} color={c.primary} />}
211|         </View>
212|       )}
213|       {providers.includes('google') && (
214|         <Button
215|           title={t('account.continueGoogle')}
216|           icon="logo-google"
217|           variant="secondary"
218|           loading={busy === 'google'}
219|           disabled={!!busy}
220|           onPress={() => act('google', () => linkAccount('google'))}
221|         />
222|       )}
223|     </Card>
224|   );
225| }
```

### FILE: src/components/AdBanner.tsx (commit 67da919d)
```tsx
 1| import { useEffect, useState } from 'react';
 2| import { View } from 'react-native';
 3| 
 4| import { adsState, bannerUnitId, loadAdsModule, onAdsChange } from '../lib/ads';
 5| import { useAccess } from '../store/access';
 6| import { spacing } from '../theme';
 7| 
 8| /**
 9|  * Adaptive banner. Renders nothing while anything bought removes ads (src/lib/access.ts: a tool, a running plan or reto, a
10|  * retired tier; overlapping grants all count) or when ads aren't ready.
11|  */
12| export function AdBanner() {
13|   const { noAds } = useAccess();
14|   const [ads, setAds] = useState(adsState());
15|   const [failedEpoch, setFailedEpoch] = useState<number | null>(null);
16| 
17|   useEffect(() => onAdsChange(setAds), []);
18| 
19|   if (noAds || !ads.ready || failedEpoch === ads.epoch) return null;
20|   const sdk = loadAdsModule();
21|   const unitId = bannerUnitId();
22|   if (!sdk || !unitId) return null;
23|   const { BannerAd, BannerAdSize } = sdk;
24|   return (
25|     <View style={{ alignItems: 'center', marginVertical: spacing.sm }}>
26|       <BannerAd
27|         // A new privacy choice → a new banner, so its request uses that choice.
28|         key={ads.epoch}
29|         unitId={unitId}
30|         size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
31|         requestOptions={{ requestNonPersonalizedAdsOnly: ads.nonPersonalized }}
32|         onAdFailedToLoad={() => setFailedEpoch(ads.epoch)}
33|       />
34|     </View>
35|   );
36| }
```

### FILE: src/components/LockedCard.tsx (commit 514b6dc8)
```tsx
 1| import { Ionicons } from '@expo/vector-icons';
 2| import { router } from 'expo-router';
 3| import { useTranslation } from 'react-i18next';
 4| import { View } from 'react-native';
 5| 
 6| import { spacing, type, useColors } from '../theme';
 7| import { Body, Button, Card, Title } from './ui';
 8| 
 9| /** Explains a paid feature and links to the plans screen. */
10| export function LockedCard({ title, body, icon = 'lock-closed' }: { title: string; body: string; icon?: React.ComponentProps<typeof Ionicons>['name'] }) {
11|   const c = useColors();
12|   const { t } = useTranslation();
13|   return (
14|     <Card style={{ alignItems: 'center', gap: spacing.md, backgroundColor: c.primarySoft, borderColor: c.primarySoft }}>
15|       <View style={{ backgroundColor: c.surface, borderRadius: 999, padding: spacing.md }}>
16|         <Ionicons name={icon} size={28} color={c.primary} />
17|       </View>
18|       <Title style={{ textAlign: 'center', fontSize: type.title.fontSize, lineHeight: type.title.lineHeight }}>{title}</Title>
19|       <Body center>{body}</Body>
20|       <Button title={t('common.seePlans')} icon="star" onPress={() => router.push('/premium')} />
21|     </Card>
22|   );
23| }
```

### FILE: src/components/MacrosLock.tsx (commit fe10a6bb)
```tsx
 1| import { Ionicons } from '@expo/vector-icons';
 2| import { router, Stack } from 'expo-router';
 3| import type { ReactNode } from 'react';
 4| import { useTranslation } from 'react-i18next';
 5| import { View } from 'react-native';
 6| 
 7| import { FEATURES, REVENUECAT } from '../config';
 8| import { useAccess } from '../store/access';
 9| import { spacing, type, useColors } from '../theme';
10| import { Text } from './typography';
11| import { Button, Card, PageHeader, Screen } from './ui';
12| 
13| /**
14|  * The Macros Avanzada features (owner, 7 Dec 2026; audit §7.3 and item E4). Each one checks access INSIDE its own screen or
15|  * card, not only by hiding the rows that open it, so a link, a deep link or a row left visible never opens it for free.
16|  * Never locked (Macros Básica, §7.2 and §7.8): measurements, progress photos, fasting, any past diary day and the «Vista
17|  * completa» display mode. What the person already logged stays in their diary and in the export (§7.24).
18|  */
19| export type MacrosFeature = 'weeklyReview' | 'proteinSplit' | 'micros' | 'longCharts' | 'compareWeeks';
20| 
21| /**
22|  * Whether Macros Avanzada can be used now: bought, included by the Versión completa, by a running coach plan or by a retired
23|  * tier (src/lib/access.ts), or the offline QA capability of the internal QA APK (as the Macros screen does).
24|  */
25| export function useMacrosAdvanced(): boolean {
26|   const access = useAccess();
27|   // While the build cannot sell anything (no RevenueCat key: store accounts not created yet), nothing is locked: a lock
28|   // whose paywall cannot take a payment would only take away what the person already had (coordinator decision, 8 Dec).
29|   if (!REVENUECAT.apiKey) return true;
30|   return FEATURES.qaMacrosAdvanced || access.macrosAdvanced;
31| }
32| 
33| /**
34|  * The gentle locked state: what the feature does, that it is part of Macros Avanzada, and one link to the paywall. `compact`
35|  * is for a card inside another screen (Hoy, a meal), so the screen around it stays calm.
36|  */
37| export function MacrosLocked({ feature, compact = false }: { feature: MacrosFeature; compact?: boolean }) {
38|   const { t } = useTranslation();
39|   const c = useColors();
40|   const title = t(`macrosLock.${feature}.title`);
41|   const what = t(`macrosLock.${feature}.what`);
42|   return (
43|     <Card style={{ gap: compact ? spacing.sm : spacing.md, backgroundColor: c.primarySoft, borderColor: c.primarySoft }}>
44|       <View testID={`macros-locked-${feature}`} accessible accessibilityLabel={`${title}. ${t('macrosLock.badge')}. ${what}`} style={{ gap: spacing.xs }}>
45|         <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
46|           <Ionicons name="lock-closed-outline" size={16} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
47|           <Text style={{ color: c.primary, ...type.overline }}>{t('macrosLock.badge')}</Text>
48|         </View>
49|         <Text accessibilityRole="header" style={{ color: c.text, ...(compact ? type.subtitle : type.title) }}>
50|           {title}
51|         </Text>
52|         <Text style={{ color: c.text, ...type.body }}>{what}</Text>
53|         {!compact && <Text style={{ color: c.textMuted, ...type.bodySmall }}>{t('macrosLock.kept')}</Text>}
54|       </View>
55|       <Button title={t('macrosLock.action')} variant="secondary" small={compact} icon="star-outline" onPress={() => router.push('/premium')} />
56|     </Card>
57|   );
58| }
59| 
60| /** A whole screen of Macros Avanzada opened without it (a row, a link or a deep link): its title and the locked state. */
61| export function MacrosLockedScreen({ feature, children }: { feature: MacrosFeature; children?: ReactNode }) {
62|   const { t } = useTranslation();
63|   return (
64|     <Screen>
65|       <Stack.Screen options={{ title: '' }} />
66|       <PageHeader eyebrow={t('macrosLock.badge')} title={t(`macrosLock.${feature}.title`)} />
67|       <MacrosLocked feature={feature} />
68|       {children}
69|     </Screen>
70|   );
71| }
```

### FILE: src/lib/account.ts (commit 8c092831)
```ts
  1| import Constants, { ExecutionEnvironment } from 'expo-constants';
  2| import { Platform } from 'react-native';
  3| 
  4| import { API_URL } from '../config';
  5| import {
  6|   type AccountDevice,
  7|   accountNonce,
  8|   ApiError,
  9|   deleteAccountRequest,
 10|   type IdentityProof,
 11|   linkAccountRequest,
 12|   listDevicesRequest,
 13|   revokeDeviceRequest,
 14|   unlinkAccountRequest,
 15| } from './api';
 16| import {
 17|   beginAccountTransition,
 18|   endAccountTransition,
 19|   type AccountProvider,
 20|   getActiveAppUserId,
 21|   getLinkedAccount,
 22|   type LinkedAccount,
 23|   setLinkedAccount,
 24|   setStandaloneAppUserId,
 25| } from './accountState';
 26| import { refreshCredits } from './credits';
 27| import { getIdentity } from './identity';
 28| import { refreshPurchases, syncPurchasesUser } from './purchases';
 29| import { resetSession } from './session';
 30| 
 31| export { getLinkedAccount, subscribeLinkedAccount, type AccountProvider, type LinkedAccount } from './accountState';
 32| export type { AccountDevice } from './api';
 33| 
 34| /**
 35|  * Optional linking with Sign in with Apple / Google (docs/API.md «Cuenta vinculada»), so purchases,
 36|  * AI photo credits and Coach months can be used on another phone. The diary stays on the phone and no
 37|  * account is ever required.
 38|  *
 39|  *   link:   server nonce → native sign-in (the nonce goes into Apple's token) → POST /v1/account/link
 40|  *           → if the account's id is another one: sessions and RevenueCat switch to it, then refresh.
 41|  *   unlink: POST /v1/account/unlink → back to this device's standalone id.
 42|  *   delete: nonce → fresh sign-in → POST /v1/account/delete → back to the standalone id.
 43|  *   devices / remove a phone: POST /v1/account/devices; nonce → fresh sign-in → POST /v1/account/revoke.
 44|  *           The removed phone loses the account at once (its next request is refused) and goes back
 45|  *           to its standalone id: its own id, or, if it founded the account (whose id is its own id),
 46|  *           a new id the server gives it. The account, its purchases and the other phones stay.
 47|  *
 48|  * Nonce: Apple gets the server nonce as is (expo-apple-authentication passes it unmodified to
 49|  * ASAuthorizationAppleIDRequest.nonce, and the token's `nonce` claim must equal it; the server also
 50|  * accepts hex SHA-256(nonce)). The free @react-native-google-signin/google-signin cannot pass a nonce:
 51|  * the server then requires a token issued in the last 5 minutes and accepts each token once.
 52|  *
 53|  * Both native modules are loaded lazily (like purchases.ts): in Expo Go, on web, or when a module or
 54|  * its configuration is missing, `availableProviders()` is empty and the settings card is hidden.
 55|  * No scopes are requested: no name or email (Google's SDK always includes its basic profile scopes;
 56|  * the server ignores and never stores them).
 57|  */
 58| type AppleModule = typeof import('expo-apple-authentication');
 59| type GoogleModule = typeof import('@react-native-google-signin/google-signin');
 60| 
 61| export const GOOGLE_SIGNIN = {
 62|   /** OAuth client id of type "Web": the audience of Google ID tokens on Android (server GOOGLE_CLIENT_IDS). */
 63|   webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? '',
 64|   /** OAuth client id of type "iOS" (its reversed form is the URL scheme in app.config.ts). */
 65|   iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? '',
 66| };
 67| 
 68| let appleMod: AppleModule | null | undefined;
 69| let googleMod: GoogleModule | null | undefined;
 70| 
 71| function loadApple(): AppleModule | null {
 72|   if (appleMod === undefined) {
 73|     try {
 74|       // eslint-disable-next-line @typescript-eslint/no-require-imports -- lazy: native module may be missing
 75|       appleMod = require('expo-apple-authentication') as AppleModule;
 76|     } catch {
 77|       appleMod = null;
 78|     }
 79|   }
 80|   return appleMod;
 81| }
 82| 
 83| function loadGoogle(): GoogleModule | null {
 84|   if (googleMod === undefined) {
 85|     try {
 86|       // eslint-disable-next-line @typescript-eslint/no-require-imports -- lazy: native module missing in Expo Go
 87|       googleMod = require('@react-native-google-signin/google-signin') as GoogleModule;
 88|     } catch {
 89|       googleMod = null;
 90|     }
 91|   }
 92|   return googleMod;
 93| }
 94| 
 95| /** The Apple module for the official button (AccountCard). Null where it can't be used. */
 96| export function appleAuthentication(): AppleModule | null {
 97|   return Platform.OS === 'ios' ? loadApple() : null;
 98| }
 99| 
100| const isExpoGo = () => Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
101| 
102| function googleConfigured(): boolean {
103|   if (!GOOGLE_SIGNIN.webClientId) return false;
104|   // On iOS the SDK needs the URL scheme that app.config.ts derives from this exact form of the id.
105|   return Platform.OS === 'android' || (Platform.OS === 'ios' && GOOGLE_SIGNIN.iosClientId.endsWith('.apps.googleusercontent.com'));
106| }
107| 
108| /** Sign-in buttons this build can offer (empty: hide linking). Apple only on iOS. */
109| export async function availableProviders(): Promise<AccountProvider[]> {
110|   if (!API_URL || Platform.OS === 'web' || isExpoGo()) return [];
111|   if (!(await getIdentity())) return [];
112|   const out: AccountProvider[] = [];
113|   const apple = appleAuthentication();
114|   if (apple && (await apple.isAvailableAsync().catch(() => false))) out.push('apple');
115|   if (googleConfigured() && loadGoogle()) out.push('google');
116|   return out;
117| }
118| 
119| export type AccountErrorCode =
120|   /** No connection or the server did not answer. */
121|   | 'network'
122|   /** This phone is in another linked account, or the account already has another Apple/Google account. */
123|   | 'already_linked'
124|   /** The Apple/Google account used to confirm is not the linked one. */
125|   | 'wrong_account'
126|   /** Sign-in with this provider is not set up (server or build). */
127|   | 'not_configured'
128|   /** Google Play services missing or outdated, or the native module is not available. */
129|   | 'unavailable'
130|   | 'busy'
131|   /** That phone is no longer in the account (removed meanwhile). */
132|   | 'device_gone'
133|   /** This phone is no longer in the account (removed from another phone, or the account was deleted). */
134|   | 'not_linked'
135|   /** This phone left too many accounts it created and can't create another one. */
136|   | 'too_many_accounts'
137|   | 'failed';
138| 
139| export type AccountResult =
140|   | { status: 'linked'; account: LinkedAccount; switched: boolean }
141|   | { status: 'unlinked' }
142|   | { status: 'deleted' }
143|   | { status: 'removed'; thisDevice: boolean }
144|   | { status: 'cancelled' }
145|   | { status: 'error'; code: AccountErrorCode };
146| 
147| class AccountFlowError extends Error {
148|   constructor(readonly code: AccountErrorCode) {
149|     super(code);
150|   }
151| }
152| 
153| function errorCode(error: unknown): AccountErrorCode {
154|   if (error instanceof AccountFlowError) return error.code;
155|   if (!(error instanceof ApiError)) return 'failed';
156|   switch (error.code) {
157|     case 'network':
158|       return 'network';
159|     case 'not_configured':
160|       return 'not_configured';
161|     case 'already_linked':
162|       return 'already_linked';
163|     case 'account_mismatch':
164|     case 'account_not_found':
165|       return 'wrong_account';
166|     case 'device_not_found':
167|       return 'device_gone';
168|     case 'too_many_accounts':
169|       return 'too_many_accounts';
170|     case 'too_many_requests':
171|       return 'busy';
172|     case 'identity_unavailable':
173|       return 'failed';
174|   }
175|   return error.status >= 500 ? 'network' : 'failed';
176| }
177| 
178| type NativeProof = { idToken: string; authorizationCode?: string };
179| 
180| /** Native sign-in carrying `nonce`. Null if the user cancelled. Google stays signed in only if `keepGoogle`. */
181| async function nativeSignIn(provider: AccountProvider, nonce: string, keepGoogle = false): Promise<NativeProof | null> {
182|   if (provider === 'apple') {
183|     const apple = appleAuthentication();
184|     if (!apple) throw new AccountFlowError('unavailable');
185|     try {
186|       // No requested scopes: Apple shares neither name nor email.
187|       const credential = await apple.signInAsync({ requestedScopes: [], nonce });
188|       if (!credential.identityToken) throw new AccountFlowError('failed');
189|       return { idToken: credential.identityToken, authorizationCode: credential.authorizationCode ?? undefined };
190|     } catch (error) {
191|       if ((error as { code?: string } | null)?.code === 'ERR_REQUEST_CANCELED') return null;
192|       throw error;
193|     }
194|   }
195| 
196|   const google = loadGoogle();
197|   if (!google || !googleConfigured()) throw new AccountFlowError(google ? 'not_configured' : 'unavailable');
198|   const { GoogleSignin, statusCodes } = google;
199|   GoogleSignin.configure({
200|     webClientId: GOOGLE_SIGNIN.webClientId,
201|     ...(GOOGLE_SIGNIN.iosClientId ? { iosClientId: GOOGLE_SIGNIN.iosClientId } : {}),
202|     scopes: [],
203|     offlineAccess: false,
204|   });
205|   try {
206|     if (Platform.OS === 'android') await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
207|     // Signed out first, so the account picker shows and the token is new (the server wants < 5 min).
208|     await GoogleSignin.signOut().catch(() => undefined);
209|     const res = await GoogleSignin.signIn();
210|     if (res.type === 'cancelled') return null;
211|     if (!res.data.idToken) throw new AccountFlowError('failed');
212|     return { idToken: res.data.idToken };
213|   } catch (error) {
214|     const code = (error as { code?: string } | null)?.code;
215|     if (code === statusCodes.SIGN_IN_CANCELLED) return null;
216|     if (code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) throw new AccountFlowError('unavailable');
217|     throw error;
218|   } finally {
219|     // The app keeps nothing of Google's session.
220|     if (!keepGoogle) await GoogleSignin.signOut().catch(() => undefined);
221|   }
222| }
223| 
224| /**
225|  * Saves the linked state and, if the active app user id changed, moves everything to it:
226|  * sessions, RevenueCat (`logIn`), the purchase state and the AI credits. `standaloneId`: the id the
227|  * server says this phone uses outside the account (unlink, delete, revoke).
228|  */
229| async function applyLinkedAccount(account: LinkedAccount | null, standaloneId?: string): Promise<void> {
230|   beginAccountTransition();
231|   try {
232|     const before = await getActiveAppUserId();
233|     if (standaloneId) await setStandaloneAppUserId(standaloneId);
234|     await setLinkedAccount(account);
235|     const after = await getActiveAppUserId();
236|     if (before === after) return;
237|     resetSession();
238|     await syncPurchasesUser();
239|     await refreshPurchases();
240|     await refreshCredits(true);
241|   } finally {
242|     endAccountTransition();
243|   }
244| }
245| 
246| async function run(flow: () => Promise<AccountResult>): Promise<AccountResult> {
247|   try {
248|     return await flow();
249|   } catch (error) {
250|     const code = errorCode(error);
251|     if (code === 'failed') console.warn('Account flow failed', error instanceof ApiError ? error.code : error);
252|     return { status: 'error', code };
253|   }
254| }
255| 
256| /** Links this phone with Apple or Google. On `switched`, the app now uses the account's purchases. */
257| export function linkAccount(provider: AccountProvider): Promise<AccountResult> {
258|   return run(async () => {
259|     const nonce = await accountNonce(provider);
260|     const proof = await nativeSignIn(provider, nonce);
261|     if (!proof) return { status: 'cancelled' };
262|     const res = await linkAccountRequest({ provider, nonce, idToken: proof.idToken } satisfies IdentityProof);
263|     const account: LinkedAccount = { appUserId: res.appUserId, provider, linkedAt: new Date().toISOString() };
264|     await applyLinkedAccount(account);
265|     return { status: 'linked', account, switched: res.switched };
266|   });
267| }
268| 
269| /** This phone leaves the linked account and goes back to its own id (and its own purchases). */
270| export function unlinkAccount(): Promise<AccountResult> {
271|   return run(async () => {
272|     const res = await unlinkAccountRequest();
273|     await applyLinkedAccount(null, res.appUserId);
274|     return { status: 'unlinked' };
275|   });
276| }
277| 
278| /**
279|  * Deletes the linked account on the server after a fresh sign-in with the same provider (Apple also
280|  * sends its authorization code, so the server can revoke the token when that is configured).
281|  * Purchases stay in the stores and RevenueCat; this phone goes back to its own id.
282|  */
283| export function deleteAccount(): Promise<AccountResult> {
284|   return run(async () => {
285|     const linked = await getLinkedAccount();
286|     if (!linked) return { status: 'error', code: 'failed' };
287|     const nonce = await accountNonce(linked.provider);
288|     const proof = await nativeSignIn(linked.provider, nonce, true);
289|     if (!proof) return { status: 'cancelled' };
290|     let res: { appUserId: string };
291|     try {
292|       res = await deleteAccountRequest({ provider: linked.provider, nonce, ...proof });
293|       if (linked.provider === 'google') await loadGoogle()?.GoogleSignin.revokeAccess().catch(() => undefined);
294|     } finally {
295|       if (linked.provider === 'google') await loadGoogle()?.GoogleSignin.signOut().catch(() => undefined);
296|     }
297|     await applyLinkedAccount(null, res.appUserId);
298|     return { status: 'deleted' };
299|   });
300| }
301| 
302| export type DevicesResult = { status: 'ok'; devices: AccountDevice[] } | { status: 'error'; code: AccountErrorCode };
303| 
304| /** The phones in the linked account. If this phone was removed meanwhile, it leaves the account. */
305| export async function listAccountDevices(): Promise<DevicesResult> {
306|   try {
307|     return { status: 'ok', devices: await listDevicesRequest() };
308|   } catch (error) {
309|     // 404: the account was deleted or this phone removed from it while the token was still valid.
310|     if (error instanceof ApiError && error.code === 'account_not_found') {
311|       if (await getLinkedAccount()) await applyLinkedAccount(null);
312|       return { status: 'error', code: 'not_linked' };
313|     }
314|     return { status: 'error', code: errorCode(error) };
315|   }
316| }
317| 
318| /**
319|  * Removes a phone from the linked account (another one, a lost one, or this one) after a fresh
320|  * sign-in with the linked provider, like delete: someone holding a phone without the account's
321|  * Apple/Google sign-in can't remove the owner's phones. The account and its purchases stay.
322|  */
323| export function removeDevice(deviceId: string): Promise<AccountResult> {
324|   return run(async () => {
325|     const linked = await getLinkedAccount();
326|     if (!linked) return { status: 'error', code: 'failed' };
327|     const nonce = await accountNonce(linked.provider);
328|     const proof = await nativeSignIn(linked.provider, nonce);
329|     if (!proof) return { status: 'cancelled' };
330|     const res = await revokeDeviceRequest(deviceId, { provider: linked.provider, nonce, idToken: proof.idToken });
331|     if (res.thisDevice) await applyLinkedAccount(null, res.appUserId);
332|     return { status: 'removed', thisDevice: res.thisDevice };
333|   });
334| }
```

### FILE: src/lib/accountIdentityEpoch.ts (commit c9dbc1a9)
```ts
 1| import {
 2|   getAccountTransitionVersion,
 3|   isAccountTransitioning,
 4|   subscribeAccountTransition,
 5| } from './accountState';
 6| 
 7| /**
 8|  * Read-only snapshot of accountState's existing process-local identity epoch.
 9|  * It carries no account id and cannot mutate the underlying transition state.
10|  */
11| export type AccountIdentityEpoch = Readonly<{ version: number }>;
12| 
13| /** Null means the identity context is changing and owner-scoped work must fail closed. */
14| export function readAccountIdentityEpoch(): AccountIdentityEpoch | null {
15|   if (isAccountTransitioning()) return null;
16|   const version = getAccountTransitionVersion();
17|   if (isAccountTransitioning() || getAccountTransitionVersion() !== version) return null;
18|   return Object.freeze({ version });
19| }
20| 
21| /** A captured snapshot is usable only while no transition is open and its epoch still matches. */
22| export function isAccountIdentityEpochCurrent(snapshot: AccountIdentityEpoch): boolean {
23|   return !isAccountTransitioning() && getAccountTransitionVersion() === snapshot.version;
24| }
25| 
26| /**
27|  * Emits null as soon as the existing transition begins, then the new readable epoch when it ends.
28|  * The adapter deliberately exposes no begin/end or other mutation capability.
29|  */
30| export function subscribeAccountIdentityEpoch(
31|   listener: (snapshot: AccountIdentityEpoch | null) => void,
32| ): () => void {
33|   return subscribeAccountTransition((phase) => {
34|     listener(phase === 'begin' ? null : readAccountIdentityEpoch());
35|   });
36| }
```

### FILE: src/lib/accountState.ts (commit 8c092831)
```ts
  1| import { kvDelete, kvGet, kvSet } from '../db/repo';
  2| import { getIdentity } from './identity';
  3| 
  4| /**
  5|  * Optional linked account (Sign in with Apple / Google, docs/API.md «Cuenta vinculada»): which app user
  6|  * id this device uses for sessions and RevenueCat. Kept in local kv under `LINKED_ACCOUNT_KV`, which
  7|  * is device-only (never in backups: another phone must prove the account itself). Without it the
  8|  * device uses its standalone id: its own id (identity.ts), or, after it was removed from an account it
  9|  * founded (whose id was its own id), the id the server gave it then (`STANDALONE_ID_KV`, device-only
 10|  * too). The sign-in flows live in account.ts.
 11|  */
 12| export type AccountProvider = 'apple' | 'google';
 13| export type LinkedAccount = { appUserId: string; provider: AccountProvider; linkedAt: string };
 14| 
 15| export const LINKED_ACCOUNT_KV = 'linkedAccount';
 16| export const STANDALONE_ID_KV = 'standaloneAppUserId';
 17| export const APP_USER_ID_RE = /^cf_[A-Za-z0-9_-]{43}$/;
 18| 
 19| let loaded: Promise<LinkedAccount | null> | null = null;
 20| let standalone: Promise<string | null> | null = null;
 21| const listeners = new Set<(account: LinkedAccount | null) => void>();
 22| export type AccountTransitionPhase = 'begin' | 'end';
 23| const transitionListeners = new Set<(phase: AccountTransitionPhase) => void>();
 24| let transitioning = false;
 25| let transitionVersion = 0;
 26| let transitionDepth = 0;
 27| 
 28| function notifyTransition(phase: AccountTransitionPhase): void {
 29|   transitionListeners.forEach((listener) => {
 30|     try {
 31|       listener(phase);
 32|     } catch (error) {
 33|       console.warn('Account transition listener failed', error);
 34|     }
 35|   });
 36| }
 37| 
 38| function notifyLinkedAccount(account: LinkedAccount | null): void {
 39|   listeners.forEach((listener) => {
 40|     try {
 41|       listener(account);
 42|     } catch (error) {
 43|       console.warn('Linked account listener failed', error);
 44|     }
 45|   });
 46| }
 47| 
 48| export function beginAccountTransition(): void {
 49|   transitionDepth += 1;
 50|   if (transitionDepth !== 1) return;
 51|   transitionVersion += 1;
 52|   transitioning = true;
 53|   notifyTransition('begin');
 54| }
 55| 
 56| export function endAccountTransition(): void {
 57|   if (transitionDepth === 0) return;
 58|   transitionDepth -= 1;
 59|   if (transitionDepth !== 0) return;
 60|   transitioning = false;
 61|   notifyTransition('end');
 62| }
 63| 
 64| export function isAccountTransitioning(): boolean {
 65|   return transitioning;
 66| }
 67| 
 68| /** Monotonic in-memory epoch: catches a complete begin/end transition across an awaited operation. */
 69| export function getAccountTransitionVersion(): number {
 70|   return transitionVersion;
 71| }
 72| 
 73| export function subscribeAccountTransition(listener: (phase: AccountTransitionPhase) => void): () => void {
 74|   transitionListeners.add(listener);
 75|   return () => transitionListeners.delete(listener);
 76| }
 77| 
 78| export function parseLinkedAccount(value: unknown): LinkedAccount | null {
 79|   if (!value || typeof value !== 'object') return null;
 80|   const v = value as Partial<LinkedAccount>;
 81|   if (typeof v.appUserId !== 'string' || !APP_USER_ID_RE.test(v.appUserId)) return null;
 82|   if (v.provider !== 'apple' && v.provider !== 'google') return null;
 83|   return { appUserId: v.appUserId, provider: v.provider, linkedAt: typeof v.linkedAt === 'string' ? v.linkedAt : '' };
 84| }
 85| 
 86| /** The linked account, or null. A read error is not cached (the next call reads again). */
 87| export function getLinkedAccount(): Promise<LinkedAccount | null> {
 88|   if (!loaded) {
 89|     loaded = kvGet<unknown>(LINKED_ACCOUNT_KV)
 90|       .then(parseLinkedAccount)
 91|       .catch((error: unknown) => {
 92|         console.warn('Linked account unavailable', error);
 93|         loaded = null;
 94|         return null;
 95|       });
 96|   }
 97|   return loaded;
 98| }
 99| 
100| /** Saves (or clears) the linked account and tells the subscribers. */
101| export async function setLinkedAccount(account: LinkedAccount | null): Promise<void> {
102|   beginAccountTransition();
103|   try {
104|     loaded = Promise.resolve(account);
105|     if (account) await kvSet(LINKED_ACCOUNT_KV, account);
106|     else await kvDelete(LINKED_ACCOUNT_KV);
107|   } finally {
108|     notifyLinkedAccount(account);
109|     endAccountTransition();
110|   }
111| }
112| 
113| /** The id the server gave this device when it left an account it founded, or null (use its own id). */
114| function getStandaloneOverride(): Promise<string | null> {
115|   if (!standalone) {
116|     standalone = kvGet<unknown>(STANDALONE_ID_KV)
117|       .then((v) => (typeof v === 'string' && APP_USER_ID_RE.test(v) ? v : null))
118|       .catch((error: unknown) => {
119|         console.warn('Standalone id unavailable', error);
120|         standalone = null;
121|         return null;
122|       });
123|   }
124|   return standalone;
125| }
126| 
127| /** The id this device uses when it is in no account. Null when it has no identity. */
128| export async function getStandaloneAppUserId(): Promise<string | null> {
129|   const identity = await getIdentity();
130|   if (!identity) return null;
131|   return (await getStandaloneOverride()) ?? identity.appUserId;
132| }
133| 
134| /**
135|  * Saves the standalone id the server answered (unlink, delete, revoke, or a session refused with
136|  * `device_revoked`) and tells the subscribers if it is the active id. Its own id is not stored.
137|  */
138| export async function setStandaloneAppUserId(appUserId: string): Promise<void> {
139|   if (!APP_USER_ID_RE.test(appUserId)) return;
140|   const identity = await getIdentity();
141|   if (!identity) return;
142|   const before = await getStandaloneOverride();
143|   const value = appUserId === identity.appUserId ? null : appUserId;
144|   if (value === before) return;
145|   beginAccountTransition();
146|   try {
147|     standalone = Promise.resolve(value);
148|     if (value) await kvSet(STANDALONE_ID_KV, value);
149|     else await kvDelete(STANDALONE_ID_KV);
150|   } finally {
151|     const linked = await getLinkedAccount();
152|     if (!linked) notifyLinkedAccount(null);
153|     endAccountTransition();
154|   }
155| }
156| 
157| /** Forgets what was read, so the next calls read the kv again (src/lib/deviceBinding.ts). */
158| export function resetAccountStateCache(): void {
159|   loaded = null;
160|   standalone = null;
161| }
162| 
163| export function subscribeLinkedAccount(listener: (account: LinkedAccount | null) => void): () => void {
164|   listeners.add(listener);
165|   return () => {
166|     listeners.delete(listener);
167|   };
168| }
169| 
170| /**
171|  * The app user id for sessions and purchases: the linked account's, or this device's standalone id.
172|  * Null when this device has no identity (web, or secure storage unavailable).
173|  */
174| export async function getActiveAppUserId(): Promise<string | null> {
175|   const own = await getStandaloneAppUserId();
176|   if (!own) return null;
177|   return (await getLinkedAccount())?.appUserId ?? own;
178| }
```

### FILE: src/lib/ads.ts (commit b9bbd785)
```ts
  1| import { applicationId } from 'expo-application';
  2| import { Platform } from 'react-native';
  3| 
  4| import { ADMOB } from '../config';
  5| 
  6| /**
  7|  * The internal QA app (APP_VARIANT=qa, package com.marcosfeliz.comefeliz.qa) carries the autolinked AdMob SDK but
  8|  * no AdMob setup (plugins/withQaIsolation.cjs): the app never loads the ads module there, so it never gathers
  9|  * consent, initializes the SDK or requests a banner (QA encargo 32, A1).
 10|  */
 11| const QA_APPLICATION_ID = 'com.marcosfeliz.comefeliz.qa';
 12| const adsAllowedInThisApp = (): boolean => applicationId !== QA_APPLICATION_ID;
 13| 
 14| /**
 15|  * Google AdMob banners for the free plan. Consent (GDPR/UMP) is gathered first and, on iOS,
 16|  * the App Tracking Transparency prompt is shown before ads are initialized. Without tracking
 17|  * permission on iOS, ads are requested as non-personalized. Changing either choice reloads the
 18|  * banner so the next request uses it. Loaded lazily so the app still runs where the native module
 19|  * is missing (Expo Go).
 20|  */
 21| type AdsModule = typeof import('react-native-google-mobile-ads');
 22| 
 23| let mod: AdsModule | null = null;
 24| let ready = false;
 25| let initializing: Promise<boolean> | null = null;
 26| /** iOS App Tracking Transparency answer (Android has no ATT: UMP consent governs there). */
 27| let trackingAllowed = Platform.OS !== 'ios';
 28| /** Bumped when a privacy choice changes, so banners make a new request with it. */
 29| let epoch = 0;
 30| 
 31| export type AdsState = { ready: boolean; nonPersonalized: boolean; epoch: number };
 32| const listeners = new Set<(state: AdsState) => void>();
 33| 
 34| /**
 35|  * What the app did with ads and consent in this session, in order (for the diagnostics screen; V13).
 36|  * Only the step and its outcome: no ids. It shows the app's calls, not the network traffic of the
 37|  * SDKs, which only a capture on a real phone can show (docs/AUDITORIA.md, «Comunicaciones y
 38|  * consentimiento»).
 39|  */
 40| export type AdsEvent = { at: number; step: string; detail?: string };
 41| const events: AdsEvent[] = [];
 42| function logAds(step: string, detail?: string) {
 43|   events.push({ at: Date.now(), step, ...(detail !== undefined ? { detail } : {}) });
 44|   if (events.length > 50) events.shift();
 45| }
 46| export const adsEvents = (): readonly AdsEvent[] => [...events];
 47| 
 48| export function loadAdsModule(): AdsModule | null {
 49|   if (mod) return mod;
 50|   if (!adsAllowedInThisApp()) return null;
 51|   try {
 52|     // eslint-disable-next-line @typescript-eslint/no-require-imports -- lazy: native module missing in Expo Go
 53|     mod = require('react-native-google-mobile-ads') as AdsModule;
 54|   } catch {
 55|     mod = null;
 56|   }
 57|   return mod;
 58| }
 59| 
 60| export const adsState = (): AdsState => ({ ready, nonPersonalized: !trackingAllowed, epoch });
 61| 
 62| export function onAdsChange(listener: (state: AdsState) => void): () => void {
 63|   listeners.add(listener);
 64|   return () => listeners.delete(listener);
 65| }
 66| 
 67| function notify() {
 68|   const state = adsState();
 69|   listeners.forEach((l) => l(state));
 70| }
 71| 
 72| function trackingModule() {
 73|   // eslint-disable-next-line @typescript-eslint/no-require-imports -- lazy, iOS only
 74|   return require('expo-tracking-transparency') as typeof import('expo-tracking-transparency');
 75| }
 76| 
 77| async function requestTracking() {
 78|   if (Platform.OS !== 'ios') return;
 79|   try {
 80|     const tt = trackingModule();
 81|     let { status } = await tt.getTrackingPermissionsAsync();
 82|     if (status === 'undetermined') ({ status } = await tt.requestTrackingPermissionsAsync());
 83|     trackingAllowed = status === 'granted';
 84|   } catch {
 85|     // Unknown answer: treat as not allowed (non-personalized ads).
 86|     trackingAllowed = false;
 87|   }
 88| }
 89| 
 90| /**
 91|  * Re-reads the tracking permission (it can be changed in iOS Settings while the app is in the
 92|  * background). Call when the app comes back to the foreground.
 93|  */
 94| export async function refreshAdSignals(): Promise<void> {
 95|   if (Platform.OS !== 'ios' || !ready) return;
 96|   const before = trackingAllowed;
 97|   try {
 98|     const { status } = await trackingModule().getTrackingPermissionsAsync();
 99|     trackingAllowed = status === 'granted';
100|   } catch {
101|     trackingAllowed = false;
102|   }
103|   if (trackingAllowed !== before) {
104|     epoch++;
105|     notify();
106|   }
107| }
108| 
109| export function initAds(): Promise<boolean> {
110|   if (ready) return Promise.resolve(true);
111|   if (initializing) return initializing;
112|   initializing = (async () => {
113|     const m = loadAdsModule();
114|     if (!m) {
115|       logAds('module_missing');
116|       return false;
117|     }
118|     try {
119|       logAds('consent_gather_start');
120|       const consent = await m.AdsConsent.gatherConsent();
121|       logAds('consent_gathered', `status=${String(consent.status)} canRequestAds=${consent.canRequestAds}`);
122|       await requestTracking();
123|       logAds('tracking', Platform.OS === 'ios' ? `allowed=${trackingAllowed}` : 'android: no ATT');
124|       if (!consent.canRequestAds) {
125|         logAds('sdk_not_initialized', 'no consent to request ads');
126|         return false;
127|       }
128|       await m.default().initialize();
129|       ready = true;
130|       logAds('sdk_initialized', `nonPersonalized=${!trackingAllowed}`);
131|       notify();
132|       return true;
133|     } catch (error) {
134|       logAds('init_failed');
135|       console.warn('Ads init failed', error);
136|       return false;
137|     } finally {
138|       initializing = null;
139|     }
140|   })();
141|   return initializing;
142| }
143| 
144| /** Opens Google's consent form so the user can change their ad privacy choices, then applies them. */
145| export async function showAdPrivacyOptions(): Promise<void> {
146|   const m = loadAdsModule();
147|   if (!m) return;
148|   const info = await m.AdsConsent.showPrivacyOptionsForm();
149|   logAds('privacy_form_closed', `status=${String(info.status)} canRequestAds=${info.canRequestAds}`);
150|   if (!info.canRequestAds && ready) {
151|     // Consent withdrawn: stop showing ads until it's given again.
152|     ready = false;
153|     epoch++;
154|     notify();
155|   } else if (info.canRequestAds && !ready) {
156|     await initAds();
157|   } else if (ready) {
158|     // Same or different choice: the banner makes a new request so it applies from now on.
159|     epoch++;
160|     notify();
161|   }
162| }
163| 
164| /** Current ads and consent state, for the diagnostics screen (no ids). */
165| export async function adsDiagnostics(): Promise<string[]> {
166|   const m = loadAdsModule();
167|   const lines = [`module=${m ? 'present' : 'missing'} ready=${ready} nonPersonalized=${!trackingAllowed} epoch=${epoch}`];
168|   if (!m) return lines;
169|   try {
170|     const info = await m.AdsConsent.getConsentInfo();
171|     lines.push(
172|       `consent status=${String(info.status)} canRequestAds=${info.canRequestAds} privacyOptions=${String(info.privacyOptionsRequirementStatus)}`,
173|     );
174|   } catch (error) {
175|     lines.push(`consent info unavailable: ${error instanceof Error ? error.message : String(error)}`);
176|   }
177|   return lines;
178| }
179| 
180| export async function adPrivacyOptionsRequired(): Promise<boolean> {
181|   const m = loadAdsModule();
182|   if (!m) return false;
183|   try {
184|     const info = await m.AdsConsent.getConsentInfo();
185|     return info.privacyOptionsRequirementStatus === m.AdsConsentPrivacyOptionsRequirementStatus.REQUIRED;
186|   } catch {
187|     return false;
188|   }
189| }
190| 
191| /** Test ads in development; in production, no banner until a real unit id is configured. */
192| export function bannerUnitId(): string {
193|   if (__DEV__) return loadAdsModule()?.TestIds.ADAPTIVE_BANNER ?? '';
194|   return Platform.OS === 'ios' ? ADMOB.bannerIos : ADMOB.bannerAndroid;
195| }
```

### FILE: src/lib/ads.web.ts (commit 9770723f)
```ts
 1| import type { AdsEvent, AdsState } from './ads';
 2| 
 3| /** Web preview only: AdMob has no web SDK, so ads are disabled. Mirrors ads.ts (see ads.test.ts). */
 4| export type { AdsEvent, AdsState };
 5| 
 6| export function loadAdsModule(): null {
 7|   return null;
 8| }
 9| export const adsState = (): AdsState => ({ ready: false, nonPersonalized: true, epoch: 0 });
10| export function onAdsChange(_listener: (state: AdsState) => void): () => void {
11|   return () => {};
12| }
13| export const refreshAdSignals = async () => {};
14| export const initAds = async () => false;
15| export const showAdPrivacyOptions = async () => {};
16| export const adPrivacyOptionsRequired = async () => false;
17| export const bannerUnitId = () => '';
18| export const adsEvents = (): readonly AdsEvent[] => [];
19| export const adsDiagnostics = async () => ['web: no ads'];
```

### FILE: src/lib/credits.ts (commit 95b40886)
```ts
 1| import { useApp } from '../store/app';
 2| import { ApiError, getCredits } from './api';
 3| import { sanitizeCreditSources } from './creditSources';
 4| import { getAppUserId } from './purchases';
 5| 
 6| /**
 7|  * Asks the server how many AI photo credits are left. `refresh` makes the server re-read the
 8|  * purchases (use it right after buying a pack or redeeming a code). Errors keep the last value.
 9|  */
10| export async function refreshCredits(refresh = false): Promise<void> {
11|   // Only once RevenueCat is set up with this device's id (not in Expo Go or on web).
12|   if (!(await getAppUserId())) return;
13|   try {
14|     const res = await getCredits(refresh);
15|     // L2-10: the split by origin when the server sends it (an older server does not: the total alone is shown).
16|     const sources = sanitizeCreditSources(res.creditSources, res.credits.remaining);
17|     useApp.getState().setCredits(sources ? { ...res.credits, sources } : res.credits);
18|   } catch (error) {
19|     if (!(error instanceof ApiError)) console.warn('Credits refresh', error);
20|   }
21| }
```

### FILE: src/lib/deviceBinding.ts (commit 9770723f)
```ts
 1| import { kvDelete, kvGet, kvSet } from '../db/repo';
 2| import { resetAccountStateCache } from './accountState';
 3| import { DEVICE_ONLY_KV } from './backup';
 4| import { getIdentity } from './identity';
 5| 
 6| /**
 7|  * The diary can reach another phone through the phone's own backup (iCloud, or Google on Android:
 8|  * plugins/withBackupRules.js). What only made sense on the old phone must not come with it: its linked
 9|  * account, cached purchases and Coach dates, the AI consent, planned reminders, the undo copy… On the
10|  * new phone, purchases are proved again and consent is asked again.
11|  *
12|  * The device key never travels (secure storage, this device only), so the diary remembers which key
13|  * wrote it. Another key means another phone (or a lost key): the device-only values are dropped.
14|  * Without a key (web, or secure storage unavailable) nothing is touched.
15|  */
16| export const DEVICE_BINDING_KV = 'deviceBinding';
17| 
18| export type DeviceBinding = 'same' | 'first' | 'moved' | 'unknown';
19| 
20| export async function checkDeviceBinding(): Promise<DeviceBinding> {
21|   const identity = await getIdentity();
22|   if (!identity) return 'unknown';
23|   const stored = await kvGet<unknown>(DEVICE_BINDING_KV);
24|   if (stored === identity.appUserId) return 'same';
25|   const moved = typeof stored === 'string';
26|   if (moved) {
27|     for (const key of DEVICE_ONLY_KV) if (key !== DEVICE_BINDING_KV) await kvDelete(key);
28|     resetAccountStateCache();
29|   }
30|   await kvSet(DEVICE_BINDING_KV, identity.appUserId);
31|   return moved ? 'moved' : 'first';
32| }
```

### FILE: src/lib/identity.ts (commit 9770723f)
```ts
 1| import { ed25519 } from '@noble/curves/ed25519';
 2| import { sha256 } from '@noble/hashes/sha2';
 3| import { getRandomBytes } from 'expo-crypto';
 4| import * as SecureStore from 'expo-secure-store';
 5| import { Platform } from 'react-native';
 6| 
 7| import { fromBase64, toBase64, toBase64Url } from './base64';
 8| 
 9| /**
10|  * Device identity without accounts: a random Ed25519 key created on first use and kept in the
11|  * device's secure storage (Keychain / Android Keystore), never synced or backed up.
12|  * The app user id (also used as the RevenueCat app user id) is "cf_" + base64url(SHA-256(public key)).
13|  * The server only gives sessions to whoever can sign with the matching private key (docs/API.md).
14|  */
15| export type Identity = {
16|   appUserId: string;
17|   /** base64url (no padding) of the 32-byte public key. */
18|   publicKey: string;
19|   /** Ed25519 signature (64 bytes) of the UTF-8 message. */
20|   sign: (message: string) => Uint8Array;
21| };
22| 
23| export const SEED_STORE_KEY = 'cf_identity_seed_v1';
24| const STORE_OPTIONS: SecureStore.SecureStoreOptions = {
25|   keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
26| };
27| 
28| // Base64 helpers live in ./base64 (pure, shared with the coach's desktop program); re-exported here.
29| export { fromBase64, toBase64, toBase64Url };
30| 
31| export function appUserIdFor(publicKey: Uint8Array): string {
32|   return `cf_${toBase64Url(sha256(publicKey))}`;
33| }
34| 
35| export function identityFromSeed(seed: Uint8Array): Identity {
36|   const key = Uint8Array.from(seed);
37|   const publicKey = ed25519.getPublicKey(key);
38|   const encoder = new TextEncoder();
39|   return {
40|     appUserId: appUserIdFor(publicKey),
41|     publicKey: toBase64Url(publicKey),
42|     sign: (message) => ed25519.sign(encoder.encode(message), key),
43|   };
44| }
45| 
46| async function load(): Promise<Identity | null> {
47|   if (Platform.OS === 'web' || !(await SecureStore.isAvailableAsync())) return null;
48|   // A failed read must never lead to a new key: that would replace this device's identity.
49|   const stored = await SecureStore.getItemAsync(SEED_STORE_KEY, STORE_OPTIONS);
50|   const seed = stored ? fromBase64(stored) : null;
51|   if (seed?.length === 32) return identityFromSeed(seed);
52|   const fresh = getRandomBytes(32);
53|   await SecureStore.setItemAsync(SEED_STORE_KEY, toBase64(fresh), STORE_OPTIONS);
54|   return identityFromSeed(fresh);
55| }
56| 
57| let pending: Promise<Identity | null> | null = null;
58| 
59| /**
60|  * This device's identity, created on first use. Null on web or when secure storage can't be used.
61|  * Concurrent first calls share one promise, so only one key is ever created; errors are not cached.
62|  */
63| export function getIdentity(): Promise<Identity | null> {
64|   if (!pending) {
65|     pending = load().catch((error: unknown) => {
66|       console.warn('Device identity unavailable', error);
67|       pending = null;
68|       return null;
69|     });
70|   }
71|   return pending;
72| }
```

### FILE: src/lib/planPurchaseConfirm.ts (commit 9770723f)
```ts
 1| import type { PlanService } from '../db/planRepo';
 2| import type { PlanSyncOutcome } from './planSyncRunner';
 3| import type { ProductId } from './plans';
 4| 
 5| /*
 6|  * After a store purchase of a challenge or plan, a generic «sync OK» is not proof the payment was seen
 7|  * (audit P03): the server may have answered without checking RevenueCat (purchasesChecked false), or the
 8|  * answer may not include the new purchase yet. The purchase counts as confirmed only when the sync was
 9|  * ok AND purchasesChecked AND a service of this product that was not there before the purchase is now
10|  * linked to the account. Anything else is «confirming»: the screen asks to re-check (this function again),
11|  * never to buy again.
12|  */
13| 
14| export type ConfirmDeps = {
15|   sync: () => Promise<PlanSyncOutcome>;
16|   list: () => Promise<PlanService[]>;
17| };
18| 
19| export type ConfirmResult = { status: 'confirmed'; service: PlanService } | { status: 'confirming' };
20| 
21| /** The services of `product` that exist before buying (their ids), to tell the new one apart afterwards. */
22| export async function knownServiceIds(list: ConfirmDeps['list'], product: ProductId): Promise<string[]> {
23|   return (await list()).filter((s) => s.product === product).map((s) => s.id);
24| }
25| 
26| export async function confirmPurchasedService(deps: ConfirmDeps, product: ProductId, before: readonly string[]): Promise<ConfirmResult> {
27|   try {
28|     const synced = await deps.sync();
29|     if (synced.status !== 'ok' || synced.purchasesChecked !== true) return { status: 'confirming' };
30|     const known = new Set(before);
31|     const fresh = (await deps.list()).filter((s) => s.product === product && !known.has(s.id));
32|     const service = fresh[fresh.length - 1];
33|     return service ? { status: 'confirmed', service } : { status: 'confirming' };
34|   } catch {
35|     return { status: 'confirming' };
36|   }
37| }
```

### FILE: src/lib/products.ts (commit adadf8eb)
```ts
  1| import { API_URL } from '../config';
  2| import { isPlausible, PRODUCT_BRAND_MAX, PRODUCT_NAME_MAX, PRODUCT_SERVING_LABEL_MAX, productText } from './foodPlausibility';
  3| import { fetchProductByBarcode } from './openfoodfacts';
  4| import type { FoodItem, Locale, Nutrients, Serving } from './types';
  5| 
  6| /**
  7|  * Branded products by barcode. First our server (GET /v1/products/:code: USDA Branded Foods and a
  8|  * filtered copy of Open Food Facts, about 2 million products), then Open Food Facts itself when the
  9|  * server doesn't have the product, isn't set up yet (503) or can't be reached.
 10|  */
 11| 
 12| const SERVER_TIMEOUT_MS = 4000;
 13| /** After a failure the server is skipped for a while, so each scan doesn't wait for it again. */
 14| const SERVER_RETRY_MS = 10 * 60 * 1000;
 15| let serverSkippedUntil = 0;
 16| 
 17| type ServerProduct = {
 18|   code?: unknown;
 19|   name?: unknown;
 20|   brand?: unknown;
 21|   per100g?: Record<string, unknown>;
 22|   serving?: { label?: unknown; grams?: unknown } | null;
 23|   source?: unknown;
 24|   ref?: unknown;
 25| };
 26| 
 27| const amount = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : undefined);
 28| 
 29| /** The server's answer as a food, or null if it isn't a usable product. */
 30| export function serverProductToItem(p: ServerProduct, code: string, servingLabel: string): FoodItem | null {
 31|   const name = productText(p.name, PRODUCT_NAME_MAX);
 32|   const n = p.per100g && typeof p.per100g === 'object' ? p.per100g : {};
 33|   const kcal = amount(n.kcal);
 34|   const protein = amount(n.protein);
 35|   const carbs = amount(n.carbs);
 36|   const fat = amount(n.fat);
 37|   if (!name || kcal === undefined || protein === undefined || carbs === undefined || fat === undefined) return null;
 38|   if (p.source !== 'usda' && p.source !== 'off') return null;
 39|   // The same plausibility rules as the server's own filter (point 69), in case an older or faulty server answers.
 40|   if (!isPlausible({ kcal, protein, carbs, fat })) return null;
 41|   const per100g: Nutrients = { kcal, protein, carbs, fat };
 42|   if (amount(n.fiber) !== undefined) per100g.fiber = amount(n.fiber);
 43|   if (amount(n.sugar) !== undefined) per100g.sugar = amount(n.sugar);
 44|   if (amount(n.sodium) !== undefined) per100g.sodium = amount(n.sodium);
 45| 
 46|   const servings: Serving[] = [];
 47|   const grams = amount(p.serving?.grams);
 48|   if (grams !== undefined && grams >= 1 && grams < 5000) {
 49|     const size = productText(p.serving?.label, PRODUCT_SERVING_LABEL_MAX);
 50|     servings.push({ label: size ? `${servingLabel} (${size})` : servingLabel, grams });
 51|   }
 52|   servings.push({ label: '100 g', grams: 100 });
 53| 
 54|   const usda = p.source === 'usda';
 55|   const ref = typeof p.ref === 'string' && /^\d+$/.test(p.ref) ? p.ref : null;
 56|   return {
 57|     key: `${usda ? 'brand' : 'off'}:${code}`,
 58|     source: usda ? 'brand' : 'off',
 59|     name,
 60|     brand: productText(p.brand, PRODUCT_BRAND_MAX) || undefined,
 61|     barcode: code,
 62|     per100g,
 63|     servings,
 64|     ...(ref ? { reference: `${usda ? 'usda' : 'off'}:${ref}` } : {}),
 65|   };
 66| }
 67| 
 68| /** The product from our server; null when the server doesn't have it; throws when it can't answer. */
 69| export async function fetchServerProduct(code: string, servingLabel: string, signal?: AbortSignal): Promise<FoodItem | null> {
 70|   const controller = new AbortController();
 71|   const timer = setTimeout(() => controller.abort(), SERVER_TIMEOUT_MS);
 72|   const abort = () => controller.abort();
 73|   signal?.addEventListener('abort', abort);
 74|   try {
 75|     const res = await fetch(`${API_URL}/v1/products/${code}`, { headers: { Accept: 'application/json' }, signal: controller.signal });
 76|     if (res.status === 404) return null;
 77|     if (!res.ok) throw new Error(`Products HTTP ${res.status}`);
 78|     const body = (await res.json()) as { product?: ServerProduct };
 79|     return body.product ? serverProductToItem(body.product, code, servingLabel) : null;
 80|   } finally {
 81|     clearTimeout(timer);
 82|     signal?.removeEventListener('abort', abort);
 83|   }
 84| }
 85| 
 86| /** Our server first, then Open Food Facts. Null when neither has the product. */
 87| export async function lookupBarcode(barcode: string, locale: Locale, servingLabel: string, signal?: AbortSignal): Promise<FoodItem | null> {
 88|   const code = barcode.replace(/\D/g, '');
 89|   if (code.length < 8 || code.length > 14) return fetchProductByBarcode(code, locale, servingLabel, signal);
 90|   if (API_URL && Date.now() >= serverSkippedUntil) {
 91|     try {
 92|       const item = await fetchServerProduct(code, servingLabel, signal);
 93|       if (item) return item;
 94|     } catch (error) {
 95|       if (signal?.aborted) throw error;
 96|       serverSkippedUntil = Date.now() + SERVER_RETRY_MS;
 97|     }
 98|   }
 99|   return fetchProductByBarcode(code, locale, servingLabel, signal);
100| }
101| 
102| /** Tests only. */
103| export function resetServerSkip() {
104|   serverSkippedUntil = 0;
105| }
```

### FILE: src/lib/purchases.ts (commit 67da919d)
```ts
  1| import { Linking, Platform } from 'react-native';
  2| import type { CustomerInfo, PurchasesStoreProduct } from 'react-native-purchases';
  3| 
  4| import { REVENUECAT } from '../config';
  5| import { getActiveAppUserId, subscribeLinkedAccount } from './accountState';
  6| import { entryByStoreId, ENTITLEMENT_IDS } from './serviceCatalog';
  7| import { coachTimeActive, coachUntilFrom, tierFromEntitlements } from './tiers';
  8| import type { Tier } from './types';
  9| 
 10| /**
 11|  * In-app purchases through RevenueCat (src/lib/serviceCatalog.ts):
 12|  * - tools bought once (non-consumables with the entitlements macros_avanzada / rutina_avanzada),
 13|  * - AI photo packs (consumable),
 14|  * - challenges and plans (loadPlanProduct; the server reads them and signs each service).
 15|  * The retired tiers (basic / plus / coach entitlements, Coach months) are still READ, never sold: only QA/test accounts
 16|  * can have them, and they keep no ads and their photo credits (src/lib/access.ts).
 17|  * The native module isn't available in Expo Go, so it's loaded lazily and every call
 18|  * degrades gracefully when purchases can't be used (no API key, Expo Go, web).
 19|  */
 20| type PurchasesModule = typeof import('react-native-purchases');
 21| 
 22| let mod: PurchasesModule | null = null;
 23| let configured = false;
 24| let initPromise: Promise<boolean> | null = null;
 25| 
 26| function load(): PurchasesModule | null {
 27|   if (mod) return mod;
 28|   try {
 29|     // eslint-disable-next-line @typescript-eslint/no-require-imports -- lazy: native module missing in Expo Go
 30|     mod = require('react-native-purchases') as PurchasesModule;
 31|   } catch {
 32|     mod = null;
 33|   }
 34|   return mod;
 35| }
 36| 
 37| export const purchasesAvailable = () => configured;
 38| 
 39| /** The tools the paywall offers: only the published ones (Rutina Avanzada waits for Marcos's programmes). */
 40| export type ToolKey = keyof typeof REVENUECAT.tools;
 41| export function offeredTools(): ToolKey[] {
 42|   return (Object.keys(REVENUECAT.tools) as ToolKey[]).filter((k) => entryByStoreId(REVENUECAT.tools[k])?.published === true);
 43| }
 44| 
 45| /** What the store says the user owns: the retired tier (QA/test data only), Coach months and the active entitlements. */
 46| export type PurchaseState = { tier: Tier; coachUntil: string | null; entitlements: string[] };
 47| 
 48| export function purchaseStateFrom(info: CustomerInfo): PurchaseState {
 49|   const active = Object.keys(info.entitlements.active);
 50|   return {
 51|     tier: tierFromEntitlements(active, REVENUECAT.legacy.entitlements),
 52|     coachUntil: coachUntilFrom(info.nonSubscriptionTransactions, REVENUECAT.legacy.coachMonth),
 53|     entitlements: ENTITLEMENT_IDS.filter((id) => active.includes(id)),
 54|   };
 55| }
 56| 
 57| /** Whether a restore found anything the person owns. */
 58| export function ownsSomething(state: PurchaseState | null): boolean {
 59|   return !!state && (state.tier !== 'free' || coachTimeActive(state.coachUntil) || state.entitlements.length > 0);
 60| }
 61| 
 62| let onUpdate: ((state: PurchaseState) => void) | null = null;
 63| 
 64| /** Configures RevenueCat once and reports purchase changes. Resolves false if purchases are unavailable. */
 65| export function initPurchases(listener: (state: PurchaseState) => void): Promise<boolean> {
 66|   onUpdate = listener;
 67|   if (!initPromise) initPromise = configure();
 68|   return initPromise;
 69| }
 70| 
 71| /** Waits for `initPurchases` (started at app launch) to finish. */
 72| export function whenPurchasesReady(): Promise<boolean> {
 73|   return initPromise ?? Promise.resolve(false);
 74| }
 75| 
 76| async function configure(): Promise<boolean> {
 77|   if (!REVENUECAT.apiKey) return false;
 78|   const m = load();
 79|   if (!m) return false;
 80|   try {
 81|     const Purchases = m.default;
 82|     // RevenueCat uses the active id (accountState.ts): the linked account's or this device's key id
 83|     // (identity.ts), the same id the server's sessions prove. Without an identity (web) RevenueCat
 84|     // keeps its own anonymous id.
 85|     const appUserId = await getActiveAppUserId();
 86|     Purchases.configure(appUserId ? { apiKey: REVENUECAT.apiKey, appUserID: appUserId } : { apiKey: REVENUECAT.apiKey });
 87|     configured = true;
 88|     // An update is shown only while RevenueCat is on the app's active id (never one account's snapshot under another).
 89|     Purchases.addCustomerInfoUpdateListener((info) => {
 90|       void identityMatches().then((ok) => {
 91|         if (ok) onUpdate?.(purchaseStateFrom(info));
 92|       });
 93|     });
 94|     // Linked, unlinked or deleted (also from another phone): follow the new active id.
 95|     subscribeLinkedAccount(() => {
 96|       syncPurchasesUser();
 97|     });
 98|     onUpdate?.(purchaseStateFrom(await Purchases.getCustomerInfo()));
 99|     return true;
100|   } catch (error) {
101|     console.warn('RevenueCat init failed', errorCode(error));
102|     return configured;
103|   }
104| }
105| 
106| /** True when RevenueCat is using the app's active id (or the app has no id to compare, e.g. web). Never throws. */
107| async function identityMatches(): Promise<boolean> {
108|   if (!mod) return false;
109|   try {
110|     const target = await getActiveAppUserId();
111|     return !target || (await mod.default.getAppUserID()) === target;
112|   } catch {
113|     return false;
114|   }
115| }
116| 
117| /**
118|  * Makes sure RevenueCat is on the active app user id before entitlements are shown or anything is bought or
119|  * restored (audit D01): if not, tries `logIn` once. False means «not confirmed»: callers must not use any
120|  * snapshot RevenueCat could give, because it may belong to the previous account.
121|  */
122| async function ensureIdentity(): Promise<boolean> {
123|   if (!(await whenPurchasesReady()) || !mod) return false;
124|   await syncPurchasesUser();
125|   return identityMatches();
126| }
127| 
128| /** Re-reads purchases from RevenueCat (after redeeming a code in the store, or on returning to the app). */
129| export async function refreshPurchases(): Promise<PurchaseState | null> {
130|   if (!(await whenPurchasesReady()) || !mod) return null;
131|   try {
132|     if (!(await ensureIdentity())) return null;
133|     await mod.default.invalidateCustomerInfoCache();
134|     const state = purchaseStateFrom(await mod.default.getCustomerInfo());
135|     onUpdate?.(state);
136|     return state;
137|   } catch (error) {
138|     console.warn('RevenueCat refresh failed', errorCode(error));
139|     return null;
140|   }
141| }
142| 
143| let syncing: Promise<PurchaseState | null> = Promise.resolve(null);
144| 
145| /**
146|  * Makes RevenueCat use the active app user id after linking or unlinking (one call at a time).
147|  * Our ids are custom ids, never RevenueCat anonymous ids, so `logIn` just switches users without
148|  * merging purchases. `logOut` is not used: it would switch to a new anonymous id that the server's
149|  * sessions don't know. Resolves with the new purchase state, or null if nothing changed or it failed.
150|  */
151| export function syncPurchasesUser(): Promise<PurchaseState | null> {
152|   syncing = syncing.then(async () => {
153|     if (!(await whenPurchasesReady()) || !mod) return null;
154|     try {
155|       const target = await getActiveAppUserId();
156|       if (!target || (await mod.default.getAppUserID()) === target) return null;
157|       const { customerInfo } = await mod.default.logIn(target);
158|       if ((await mod.default.getAppUserID()) !== target) throw new Error('identity_mismatch');
159|       const state = purchaseStateFrom(customerInfo);
160|       onUpdate?.(state);
161|       return state;
162|     } catch (error) {
163|       console.warn('RevenueCat logIn failed', errorCode(error));
164|       // Identity not confirmed: the previous account's entitlements must not stay on screen for the new one.
165|       onUpdate?.({ tier: 'free', coachUntil: null, entitlements: [] });
166|       return null;
167|     }
168|   });
169|   return syncing;
170| }
171| 
172| export async function getAppUserId(): Promise<string | null> {
173|   if (!(await whenPurchasesReady()) || !mod) return null;
174|   try {
175|     return await mod.default.getAppUserID();
176|   } catch {
177|     return null;
178|   }
179| }
180| 
181| export type ProductMap = Partial<Record<ToolKey | 'photoPack', PurchasesStoreProduct>>;
182| 
183| /**
184|  * Loads the store products the paywall offers (waits for RevenueCat to be configured): the published tools and the photo
185|  * pack. An unpublished product is never requested. Throws on network/store errors.
186|  */
187| export async function loadProducts(): Promise<ProductMap> {
188|   await whenPurchasesReady();
189|   if (!configured || !mod) return {};
190|   const offered = offeredTools();
191|   const ids = [...offered.map((k) => REVENUECAT.tools[k]), REVENUECAT.photoPack];
192|   const products = await mod.default.getProducts(ids, mod.PRODUCT_CATEGORY.NON_SUBSCRIPTION);
193|   const map: ProductMap = {};
194|   for (const key of offered) {
195|     const product = products.find((p) => p.identifier === REVENUECAT.tools[key]);
196|     if (product) map[key] = product;
197|   }
198|   const pack = products.find((p) => p.identifier === REVENUECAT.photoPack);
199|   if (pack) map.photoPack = pack;
200|   return map;
201| }
202| 
203| /** One challenge or plan product (docs/FASE_B.md), or null if the store does not have it. Throws on network/store errors. */
204| export async function loadPlanProduct(storeProductId: string): Promise<PurchasesStoreProduct | null> {
205|   await whenPurchasesReady();
206|   if (!configured || !mod) return null;
207|   const products = await mod.default.getProducts([storeProductId], mod.PRODUCT_CATEGORY.NON_SUBSCRIPTION);
208|   return products.find((p) => p.identifier === storeProductId) ?? null;
209| }
210| 
211| /** Why a purchase failed, in terms the app can explain in the user's language (the SDK's own message is in English). */
212| export type PurchaseFailure = 'network' | 'pending' | 'identity' | 'other';
213| 
214| export type PurchaseOutcome = { status: 'success'; state: PurchaseState } | { status: 'cancelled' } | { status: 'error'; reason: PurchaseFailure };
215| 
216| /** The error code only: SDK errors can carry the purchase user id, which must not reach the logs. */
217| const errorCode = (error: unknown) => String((error as { code?: unknown } | null)?.code ?? 'unknown');
218| 
219| export async function purchase(product: PurchasesStoreProduct): Promise<PurchaseOutcome> {
220|   if (!configured || !mod) return { status: 'error', reason: 'other' };
221|   // Never charge a purchase that RevenueCat could attach to another account's id.
222|   if (!(await ensureIdentity())) return { status: 'error', reason: 'identity' };
223|   try {
224|     const { customerInfo } = await mod.default.purchaseStoreProduct(product);
225|     const state = purchaseStateFrom(customerInfo);
226|     onUpdate?.(state);
227|     return { status: 'success', state };
228|   } catch (error) {
229|     const e = (error ?? {}) as { code?: string; userCancelled?: boolean | null; message?: string };
230|     if (e.userCancelled || e.code === mod.PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR) return { status: 'cancelled' };
231|     if (e.code === mod.PURCHASES_ERROR_CODE.NETWORK_ERROR) return { status: 'error', reason: 'network' };
232|     if (e.code === mod.PURCHASES_ERROR_CODE.PAYMENT_PENDING_ERROR) return { status: 'error', reason: 'pending' };
233|     return { status: 'error', reason: 'other' };
234|   }
235| }
236| 
237| export async function restore(): Promise<PurchaseState | null> {
238|   if (!configured || !mod) return null;
239|   if (!(await ensureIdentity())) throw new Error('identity_unconfirmed');
240|   const state = purchaseStateFrom(await mod.default.restorePurchases());
241|   onUpdate?.(state);
242|   return state;
243| }
244| 
245| /**
246|  * Opens the official code redemption: Apple's sheet inside the app on iOS, the Google Play
247|  * redeem page on Android. Call `refreshPurchases` when the user comes back.
248|  */
249| export async function redeemStoreCode(): Promise<boolean> {
250|   if (Platform.OS === 'ios') {
251|     if (!(await whenPurchasesReady()) || !mod) return false;
252|     await mod.default.presentCodeRedemptionSheet();
253|     return true;
254|   }
255|   if (Platform.OS === 'android') {
256|     await Linking.openURL('https://play.google.com/redeem');
257|     return true;
258|   }
259|   return false;
260| }
```

### FILE: src/lib/refunds.ts (commit 14d7e6ae)
```ts
  1| import { addDays, fromDateKey } from './dates';
  2| import type { ProductKind } from './plans';
  3| import type { ServiceState } from './planService';
  4| 
  5| /*
  6|  * The refund policy of «Retos y planes», approved by the owner on 5 October 2026 and widened the same
  7|  * day after the legal review (docs/DEVOLUCIONES.md): 14 days to change your mind, with everything back
  8|  * for any reason; after that, back in full while Marcos has not sent anything, in proportion to what is
  9|  * still to be sent once part of the plan has gone out, and never because the results were not the ones
 10|  * hoped for (they depend on following the plan). Pure functions: the server applies them in phase B.
 11|  * Refunds are asked for by email and Marcos reviews each one outside the app (owner, 5 October 2026):
 12|  * there is no button nor any refund step in the app, and no direct payment. The store does the refund
 13|  * itself (`refundChannel`): Google in full or by hand for a part; on iPhone the person asks Apple, and
 14|  * Apple decides.
 15|  */
 16| 
 17| /**
 18|  * Days after the purchase in which anyone can change their mind and get everything back, for any
 19|  * reason and even if the challenge or the plan has started. The longest period among the laws
 20|  * reviewed (European Union, 14 days); it also covers the Dominican Republic's 7 working days of trial
 21|  * (Ley 358-05, art. 62 g), Argentina's 10 days and the 5 working days of Mexico and Colombia.
 22|  */
 23| export const CHANGE_OF_MIND_DAYS = 14;
 24| 
 25| /**
 26|  * Marcos sends the plan within this many working days (Monday to Friday) of receiving the form. Owner, 7 December
 27|  * 2026: 2 business days (it was 3). The same number drives the «late» refund, the date the client sees after
 28|  * sending the form and the countdown in the Central (src/lib/planDelivery.ts).
 29|  */
 30| export const DELIVERY_WORKING_DAYS = 2;
 31| /** Instead of a refund, a plan can be paused once, for up to this many days (illness, travel, injury). */
 32| export const PAUSE_MAX_DAYS = 14;
 33| export const PAUSES_PER_PLAN = 1;
 34| /** Instead of a refund, a started challenge can be started again this many times. */
 35| export const GUIDE_RESTARTS = 1;
 36| 
 37| /**
 38|  * Why a refund is or is not due:
 39|  * - `not_viable`: Marcos saw the plan is not suitable for the person (in full, without asking);
 40|  * - `late`: the plan was not sent in time (in full, without asking);
 41|  * - `change_of_mind`: within `CHANGE_OF_MIND_DAYS` of buying, for any reason (in full);
 42|  * - `nothing_sent`: nothing sent yet and the person asks (in full);
 43|  * - `guide_not_started`: the challenge was not started and the person asks (in full);
 44|  * - `proportional`: part of the plan was sent and the person claims (the weeks still to be sent);
 45|  * - `used`: everything sent, or the challenge started (none; a pause or a restart instead);
 46|  * - `none`: nothing to refund in this state (not bought, cancelled, already refunded…).
 47|  */
 48| export type RefundRule = 'not_viable' | 'late' | 'change_of_mind' | 'nothing_sent' | 'guide_not_started' | 'proportional' | 'used' | 'none';
 49| 
 50| export type RefundCase = {
 51|   kind: ProductKind;
 52|   state: ServiceState;
 53|   /** What the store charged, in cents of its currency, and the day it did (date key). */
 54|   paidCents: number;
 55|   paidOn: string;
 56|   /** Plans: their length and how many of those weeks Marcos has already sent. */
 57|   totalWeeks?: number;
 58|   weeksSent?: number;
 59|   /** Plans: the day the person sent the form (date key), if they have. */
 60|   formSentOn?: string | null;
 61|   /** Today (date key). */
 62|   today: string;
 63| };
 64| 
 65| export type RefundDecision = {
 66|   rule: RefundRule;
 67|   cents: number;
 68|   full: boolean;
 69|   /** Due without anyone asking (`not_viable`, `late`); otherwise only when the person asks. */
 70|   withoutAsking: boolean;
 71| };
 72| 
 73| const NONE = (rule: RefundRule): RefundDecision => ({ rule, cents: 0, full: false, withoutAsking: false });
 74| const FULL = (rule: RefundRule, cents: number, withoutAsking: boolean): RefundDecision => ({ rule, cents, full: cents > 0, withoutAsking });
 75| 
 76| /**
 77|  * The last day the coach has to send the plan: `DELIVERY_WORKING_DAYS` working days after the form. Working days are
 78|  * Monday to Friday only. Holidays DO count as working days (owner's decision, 7 Dec 2026): a Dominican holiday that
 79|  * falls on a weekday is not skipped. Do not add a holiday calendar here; planDelivery.test.ts pins this.
 80|  */
 81| export function deliveryDeadline(formSentOn: string, workingDays = DELIVERY_WORKING_DAYS): string {
 82|   let day = formSentOn;
 83|   let left = workingDays;
 84|   while (left > 0) {
 85|     day = addDays(day, 1);
 86|     const weekday = fromDateKey(day).getDay();
 87|     if (weekday !== 0 && weekday !== 6) left--;
 88|   }
 89|   return day;
 90| }
 91| 
 92| /** `formSentOn` is the day the form COUNTS from (planDelivery.ts formCountingDay: weekdays at 18:00 or later, the next day; weekends keep their day, so Monday is day 1). */
 93| export function isDeliveryLate(formSentOn: string | null | undefined, today: string): boolean {
 94|   return !!formSentOn && today > deliveryDeadline(formSentOn);
 95| }
 96| 
 97| /** The last day to change your mind: `CHANGE_OF_MIND_DAYS` after the day of the purchase. */
 98| export function changeOfMindLastDay(paidOn: string): string {
 99|   return addDays(paidOn, CHANGE_OF_MIND_DAYS);
100| }
101| 
102| /** The states in which the person has paid and the purchase can still go back (not finished, not already refunded). */
103| const REFUNDABLE: ReadonlySet<ServiceState> = new Set(['paid', 'form_pending', 'in_review', 'not_viable', 'assigned', 'delivered', 'active', 'paused']);
104| 
105| /** What the policy gives back in each case, and why. Never more than was paid, never a negative amount. */
106| export function refundFor(c: RefundCase): RefundDecision {
107|   const paid = Math.max(0, Math.round(c.paidCents));
108|   if (paid === 0) return NONE('none');
109| 
110|   // Marcos's own reasons come first: they need no request.
111|   if (c.kind === 'plan' && c.state === 'not_viable') return FULL('not_viable', paid, true);
112|   if (c.kind === 'plan' && (c.state === 'paid' || c.state === 'form_pending' || c.state === 'in_review') && isDeliveryLate(c.formSentOn, c.today)) {
113|     return FULL('late', paid, true);
114|   }
115|   if (REFUNDABLE.has(c.state) && c.today <= changeOfMindLastDay(c.paidOn)) return FULL('change_of_mind', paid, false);
116| 
117|   if (c.kind === 'guide') {
118|     if (c.state === 'paid' || c.state === 'assigned') return FULL('guide_not_started', paid, false);
119|     if (c.state === 'active' || c.state === 'paused' || c.state === 'finished') return NONE('used');
120|     return NONE('none');
121|   }
122| 
123|   const total = Math.max(0, Math.floor(c.totalWeeks ?? 0));
124|   const sent = Math.min(total, Math.max(0, Math.floor(c.weeksSent ?? 0)));
125|   const sentNothing = sent === 0;
126| 
127|   if (c.state === 'paid' || c.state === 'form_pending' || c.state === 'in_review') return FULL('nothing_sent', paid, false);
128|   if (c.state === 'delivered' || c.state === 'active' || c.state === 'paused') {
129|     if (total === 0) return NONE('none');
130|     if (sentNothing) return FULL('nothing_sent', paid, false);
131|     if (sent >= total) return NONE('used');
132|     // The weeks still to be sent, rounded down to the cent.
133|     return { rule: 'proportional', cents: Math.floor((paid * (total - sent)) / total), full: false, withoutAsking: false };
134|   }
135|   if (c.state === 'finished') return NONE('used');
136|   return NONE('none');
137| }
138| 
139| export type StorePlatform = 'ios' | 'android';
140| 
141| /**
142|  * How the store returns the money:
143|  * - `google_api`: Google, in full: the server does it through Google Play at once;
144|  * - `google_console`: Google, a part: issued by hand in Play Console with the amount `refundFor` gives;
145|  * - `apple_full`: Apple, in full: only the person can ask Apple (reportaproblem.apple.com), even when
146|  *   the refund is due without asking; when Apple asks, the server answers «grant» (GRANT_FULL);
147|  * - `apple_prorated`: Apple, a part: the same request, and the server answers «grant prorated»
148|  *   (GRANT_PRORATED) with `appleConsumption`, the share already used (Send Consumption Information V2,
149|  *   WWDC 2025). Apple decides in both cases; there is no direct payment outside the stores (owner,
150|  *   5 October 2026, docs/DEVOLUCIONES.md);
151|  * - `none`: nothing to refund.
152|  */
153| export type RefundChannel = 'google_api' | 'google_console' | 'apple_full' | 'apple_prorated' | 'none';
154| 
155| export function refundChannel(platform: StorePlatform, decision: RefundDecision): RefundChannel {
156|   if (decision.cents <= 0) return 'none';
157|   if (platform === 'android') return decision.full ? 'google_api' : 'google_console';
158|   return decision.full ? 'apple_full' : 'apple_prorated';
159| }
160| 
161| /**
162|  * The share of the purchase already used, as Apple wants it: thousandths of a percent (25000 = 25 %).
163|  * Rounded down, so Apple never refunds less than the policy gives.
164|  */
165| export function appleConsumption(paidCents: number, decision: RefundDecision): number {
166|   const paid = Math.max(0, Math.round(paidCents));
167|   if (paid === 0) return 0;
168|   const used = Math.min(paid, Math.max(0, paid - decision.cents));
169|   return Math.floor((used * 100000) / paid);
170| }
171| 
172| /** A plan can be paused once, while it is running, instead of asking for a refund. */
173| export function canPause(kind: ProductKind, state: ServiceState, pausesUsed: number): boolean {
174|   return kind === 'plan' && state === 'active' && pausesUsed < PAUSES_PER_PLAN;
175| }
```

### FILE: src/lib/restoreFlow.ts (commit 2a19d994)
```ts
 1| import { restoreBackupKeepingCopy } from './backup';
 2| 
 3| /** A step that came after the diary was already replaced and did not finish. */
 4| export type RestoreWarning = 'copy' | 'marker' | 'refresh';
 5| 
 6| export type RestoreSteps = {
 7|   /** Stages the copy of the current data (not yet the real undo copy). */
 8|   keepCopy: (json: string) => void | Promise<void>;
 9|   /** Makes the staged copy the undo copy (true) or drops it (false). */
10|   finishCopy: (committed: boolean) => void | Promise<void>;
11|   /** Remembers (true) or forgets (false) that an undo copy exists. */
12|   setUndoMarker: (available: boolean) => Promise<void>;
13|   /** Reloads the app's session from the restored data. */
14|   refresh: () => Promise<void> | void;
15|   /** Refuse (nothing written) when the current data cannot be kept as the safety copy first. */
16|   requireCopy?: boolean;
17| };
18| 
19| /**
20|  * The restore in three phases (audit E01). Phase 1 replaces the diary: if it fails it throws and nothing changed.
21|  * Once it has succeeded the data IS restored, so a failure in a later phase (finalising the undo copy, writing the
22|  * undo marker, refreshing the session) never throws: it is returned as a warning to show next to «restored».
23|  */
24| export async function runRestore(
25|   backup: unknown,
26|   steps: RestoreSteps,
27| ): Promise<{ undoAvailable: boolean; warnings: RestoreWarning[] }> {
28|   const { undoAvailable, copyError } = await restoreBackupKeepingCopy(backup, steps.keepCopy, steps.finishCopy, { requireCopy: steps.requireCopy });
29|   const warnings: RestoreWarning[] = [];
30|   if (copyError) warnings.push('copy');
31|   // An older copy must never be offered for a newer restore.
32|   try {
33|     await steps.setUndoMarker(undoAvailable);
34|   } catch (e) {
35|     console.warn('Undo marker failed', e);
36|     warnings.push('marker');
37|   }
38|   try {
39|     await steps.refresh();
40|   } catch (e) {
41|     console.warn('Refresh after restore failed', e);
42|     warnings.push('refresh');
43|   }
44|   return { undoAvailable: undoAvailable && !warnings.includes('marker'), warnings };
45| }
```

### FILE: src/lib/session.ts (commit c05265fd)
```ts
  1| import { APP_USER_ID_RE, getLinkedAccount, getStandaloneAppUserId, setLinkedAccount, setStandaloneAppUserId } from './accountState';
  2| import { getIdentity, toBase64Url } from './identity';
  3| 
  4| /**
  5|  * Session tokens for the Worker (POST /v1/session, docs/API.md): proof that this device holds the key
  6|  * behind its app user id. A token is kept in memory until 5 minutes before it expires, and concurrent
  7|  * callers share one request. The request itself is made by the caller (`fetchSession`, see api.ts).
  8|  * The session is for the active id (accountState.ts): the linked account's, or the device's own.
  9|  */
 10| export type SessionRequest = { appUserId: string; publicKey: string; timestamp: number; signature: string };
 11| export type SessionResponse = { token: string; expiresAt: string };
 12| export type SessionFetcher = (body: SessionRequest) => Promise<SessionResponse>;
 13| 
 14| export const SESSION_MESSAGE_PREFIX = 'come-feliz/session/v1';
 15| const REFRESH_MARGIN_MS = 5 * 60 * 1000;
 16| 
 17| let current: { token: string; expiresAt: number; appUserId: string } | null = null;
 18| let pending: Promise<string | null> | null = null;
 19| /** Bumped by `resetSession`, so a request started for the previous id doesn't become `current`. */
 20| let generation = 0;
 21| /** Server clock minus device clock, learned when the server rejects our timestamp. */
 22| let clockOffset = 0;
 23| let lastTimestamp = 0;
 24| 
 25| export function sessionMessage(appUserId: string, timestamp: number): string {
 26|   return `${SESSION_MESSAGE_PREFIX}\n${appUserId}\n${timestamp}`;
 27| }
 28| 
 29| /** Strictly increasing (the server rejects a timestamp that isn't newer than the last accepted one). */
 30| function nextTimestamp(): number {
 31|   lastTimestamp = Math.max(Math.round(Date.now() + clockOffset), lastTimestamp + 1);
 32|   return lastTimestamp;
 33| }
 34| 
 35| /**
 36|  * Recovers from a clock problem, once: a "timestamp out of range" rejection gives the server time;
 37|  * a "replay" rejection (the device clock went back since the last session) gives the last accepted
 38|  * timestamp. Returns false for any other error.
 39|  */
 40| function correctClock(error: unknown): boolean {
 41|   const e = error as { code?: unknown; data?: { reason?: unknown; serverTime?: unknown; lastTimestamp?: unknown } } | null;
 42|   if (e?.code !== 'session_invalid') return false;
 43|   if (e.data?.reason === 'timestamp' && typeof e.data.serverTime === 'number') {
 44|     clockOffset = e.data.serverTime - Date.now();
 45|     return true;
 46|   }
 47|   if (e.data?.reason === 'replay' && typeof e.data.lastTimestamp === 'number') {
 48|     lastTimestamp = Math.max(lastTimestamp, e.data.lastTimestamp);
 49|     return true;
 50|   }
 51|   return false;
 52| }
 53| 
 54| /** The server no longer accepts this key for that id (the phone was unlinked or the account deleted). */
 55| function isKeyMismatch(error: unknown): boolean {
 56|   const e = error as { code?: unknown; data?: { reason?: unknown } } | null;
 57|   return e?.code === 'session_invalid' && e.data?.reason === 'key_mismatch';
 58| }
 59| 
 60| /**
 61|  * This phone was removed from an account whose id was its own id (it founded it): the server says
 62|  * which id it uses from now on. Null for any other error.
 63|  */
 64| function revokedNewId(error: unknown): string | null {
 65|   const e = error as { code?: unknown; data?: { reason?: unknown; appUserId?: unknown } } | null;
 66|   if (e?.code !== 'session_invalid' || e.data?.reason !== 'device_revoked') return null;
 67|   const id = e.data.appUserId;
 68|   return typeof id === 'string' && APP_USER_ID_RE.test(id) ? id : null;
 69| }
 70| 
 71| /** Leaves the linked account `appUserId` if it is still the saved one (subscribers follow). */
 72| async function leaveLinked(appUserId: string): Promise<void> {
 73|   if ((await getLinkedAccount())?.appUserId === appUserId) await setLinkedAccount(null);
 74| }
 75| 
 76| async function createSession(fetchSession: SessionFetcher): Promise<string | null> {
 77|   const identity = await getIdentity();
 78|   if (!identity) return null;
 79|   const gen = generation;
 80|   const linked = await getLinkedAccount();
 81|   let appUserId = linked?.appUserId ?? (await getStandaloneAppUserId()) ?? identity.appUserId;
 82|   let clockCorrected = false;
 83|   let switches = 0;
 84|   for (;;) {
 85|     const timestamp = nextTimestamp();
 86|     const signature = toBase64Url(identity.sign(sessionMessage(appUserId, timestamp)));
 87|     try {
 88|       const res = await fetchSession({ appUserId, publicKey: identity.publicKey, timestamp, signature });
 89|       if (gen === generation) current = { token: res.token, expiresAt: Date.parse(res.expiresAt), appUserId };
 90|       return res.token;
 91|     } catch (error) {
 92|       // Removed from the account (unlinked or revoked from another phone, or the account was deleted):
 93|       // go back to this device's standalone id. Subscribers (purchases.ts) switch RevenueCat too.
 94|       // At most two switches (account → standalone → the id the server names), never a loop.
 95|       const newId = revokedNewId(error);
 96|       if (newId && newId !== appUserId && switches < 2) {
 97|         switches++;
 98|         // Saved before leaving, so subscribers already see the new id.
 99|         await setStandaloneAppUserId(newId);
100|         await leaveLinked(appUserId);
101|         appUserId = newId;
102|         continue;
103|       }
104|       const standalone = (await getStandaloneAppUserId()) ?? identity.appUserId;
105|       if (!newId && appUserId !== standalone && isKeyMismatch(error) && switches < 2) {
106|         switches++;
107|         await leaveLinked(appUserId);
108|         appUserId = standalone;
109|         continue;
110|       }
111|       // A device with a wrong clock: adopt the server's time (or last timestamp) and try once more.
112|       if (clockCorrected || !correctClock(error)) throw error;
113|       clockCorrected = true;
114|     }
115|   }
116| }
117| 
118| /** A valid session token, or null when this device has no identity (web). Throws what `fetchSession` throws. */
119| export function getSessionToken(fetchSession: SessionFetcher): Promise<string | null> {
120|   if (current && Date.now() + clockOffset < current.expiresAt - REFRESH_MARGIN_MS) return Promise.resolve(current.token);
121|   if (!pending) {
122|     const request: Promise<string | null> = createSession(fetchSession).finally(() => {
123|       if (pending === request) pending = null;
124|     });
125|     pending = request;
126|   }
127|   return pending;
128| }
129| 
130| export function sessionBelongsTo(token: string, appUserId: string): boolean {
131|   return current?.token === token && current.appUserId === appUserId;
132| }
133| 
134| /** Forgets `token` after the server rejected it, so the next call gets a new one. */
135| export function dropSession(token: string): void {
136|   if (current?.token === token) current = null;
137| }
138| 
139| /** Forgets the current session (the active app user id changed: linked, unlinked or deleted). */
140| export function resetSession(): void {
141|   generation++;
142|   current = null;
143|   pending = null;
144| }
```

### FILE: src/lib/tiers.ts (commit 9770723f)
```ts
 1| import type { Tier } from './types';
 2| 
 3| export const TIER_ORDER: Tier[] = ['free', 'basic', 'plus', 'coach'];
 4| 
 5| export type Feature = 'noAds' | 'fullHistory' | 'advancedStats' | 'aiPhoto' | 'coachAccess';
 6| 
 7| /** Minimum tier that unlocks each feature. */
 8| export const FEATURE_TIER: Record<Feature, Tier> = {
 9|   noAds: 'basic',
10|   fullHistory: 'basic',
11|   advancedStats: 'basic',
12|   aiPhoto: 'plus',
13|   coachAccess: 'coach',
14| };
15| 
16| export const tierRank = (tier: Tier) => TIER_ORDER.indexOf(tier);
17| 
18| export function hasFeature(tier: Tier, feature: Feature): boolean {
19|   return tierRank(tier) >= tierRank(FEATURE_TIER[feature]);
20| }
21| 
22| /**
23|  * V12: AI photos with Plus/Coach, or with photos left from packs or Coach months (they don't expire when
24|  * the Coach days end). `remaining` is the server's last count (null = unknown).
25|  */
26| export function canUseAiPhotos(tier: Tier, remaining: number | null | undefined): boolean {
27|   return hasFeature(tier, 'aiPhoto') || (remaining ?? 0) > 0;
28| }
29| 
30| export function maxTier(...tiers: Tier[]): Tier {
31|   return tiers.reduce((best, t) => (tierRank(t) > tierRank(best) ? t : best), 'free');
32| }
33| 
34| /** Highest tier among active RevenueCat entitlement ids. */
35| export function tierFromEntitlements(activeIds: string[], ids = { basic: 'basic', plus: 'plus', coach: 'coach' }): Tier {
36|   if (activeIds.includes(ids.coach)) return 'coach';
37|   if (activeIds.includes(ids.plus)) return 'plus';
38|   if (activeIds.includes(ids.basic)) return 'basic';
39|   return 'free';
40| }
41| 
42| /** Days of Coach access granted by each `comefeliz_coach_1m` purchase (must match the server). */
43| export const COACH_MONTH_DAYS = 30;
44| 
45| const DAY_MS = 86_400_000;
46| 
47| /**
48|  * End of the Coach access bought or redeemed with official store codes. Each purchase adds
49|  * `days` from its date, or from the current end if still active, so months stack.
50|  */
51| export function coachUntilFrom(
52|   purchases: { productIdentifier: string; purchaseDate: string }[],
53|   productId: string,
54|   days = COACH_MONTH_DAYS,
55| ): string | null {
56|   const dates = purchases
57|     .filter((p) => p.productIdentifier === productId)
58|     .map((p) => Date.parse(p.purchaseDate))
59|     .filter((t) => Number.isFinite(t))
60|     .sort((a, b) => a - b);
61|   let until = 0;
62|   for (const t of dates) until = Math.max(until, t) + days * DAY_MS;
63|   return until > 0 ? new Date(until).toISOString() : null;
64| }
65| 
66| export function coachTimeActive(coachUntil: string | null | undefined, now: Date = new Date()): coachUntil is string {
67|   if (!coachUntil) return false;
68|   const t = Date.parse(coachUntil);
69|   return Number.isFinite(t) && t > now.getTime();
70| }
71| 
72| /** The user's effective tier: the best of their one-time purchases and active Coach months. */
73| export function resolveTier(purchasedTier: Tier, coachUntil: string | null | undefined, now: Date = new Date()): Tier {
74|   return coachTimeActive(coachUntil, now) ? maxTier(purchasedTier, 'coach') : purchasedTier;
75| }
```

### FILE: src/lib/useAccountEpochVersion.ts (commit d2b2a694)
```ts
 1| import { useSyncExternalStore } from 'react';
 2| import { readAccountIdentityEpoch, subscribeAccountIdentityEpoch } from './accountIdentityEpoch';
 3| 
 4| const subscribe = (refresh: () => void) => subscribeAccountIdentityEpoch(refresh);
 5| const snapshot = () => readAccountIdentityEpoch()?.version ?? null;
 6| 
 7| /** Stable, identifier-free React snapshot; null hides owner-bound content during transition. */
 8| export function useAccountEpochVersion(): number | null {
 9|   return useSyncExternalStore(subscribe, snapshot, snapshot);
10| }
```

### FILE: src/lib/useActiveSessionIdentity.ts (commit 8c092831)
```ts
 1| import { useEffect, useState } from 'react';
 2| 
 3| import { getActiveAppUserId, isAccountTransitioning, subscribeAccountTransition, subscribeLinkedAccount } from './accountState';
 4| 
 5| /**
 6|  * Resolves the identity that scopes local and remote private data. `undefined` means the check is
 7|  * still in flight; `null` means this runtime cannot establish an identity. Account changes trigger
 8|  * a fresh read so protected navigators can unmount before data for another identity is rendered.
 9|  */
10| export function useActiveSessionIdentity(enabled = true): string | null | undefined {
11|   const [appUserId, setAppUserId] = useState<string | null | undefined>(undefined);
12| 
13|   useEffect(() => {
14|     if (!enabled) {
15|       return undefined;
16|     }
17|     let alive = true;
18|     let generation = 0;
19|     const refresh = () => {
20|       const current = ++generation;
21|       if (isAccountTransitioning()) {
22|         setAppUserId(undefined);
23|         return;
24|       }
25|       void getActiveAppUserId()
26|         .then((value) => {
27|           if (alive && current === generation) setAppUserId(value);
28|         })
29|         .catch((error: unknown) => {
30|           console.warn('Active session identity unavailable', error);
31|           if (alive && current === generation) setAppUserId(null);
32|         });
33|     };
34|     refresh();
35|     const unsubscribeLinked = subscribeLinkedAccount(refresh);
36|     const unsubscribeTransition = subscribeAccountTransition((phase) => {
37|       if (phase === 'begin') {
38|         generation += 1;
39|         setAppUserId(undefined);
40|       } else refresh();
41|     });
42|     return () => {
43|       alive = false;
44|       generation += 1;
45|       unsubscribeLinked();
46|       unsubscribeTransition();
47|     };
48|   }, [enabled]);
49| 
50|   return appUserId;
51| }
```

### FILE: src/store/access.ts (commit 07d0e373)
```ts
 1| import { useMemo } from 'react';
 2| 
 3| import { computeAccess, legacyTierOf, type Access } from '../lib/access';
 4| import { useApp } from './app';
 5| 
 6| /**
 7|  * What the person may use now (src/lib/access.ts): the union of the tools bought, the plans and retos that are running and
 8|  * the retired tiers. Re-evaluated whenever `clock` ticks (startup re-renders when the soonest grant ends). Missing values
 9|  * (an older store snapshot) count as nothing bought.
10|  */
11| export function useAccess(): Access {
12|   const purchasedTier = useApp((s) => s.purchasedTier) ?? 'free';
13|   const coachUntil = useApp((s) => s.coachUntil) ?? null;
14|   const entitlements = useApp((s) => s.toolEntitlements);
15|   const services = useApp((s) => s.accessServices);
16|   const clock = useApp((s) => s.clock) ?? 0;
17|   return useMemo(
18|     () =>
19|       computeAccess({
20|         legacyTier: legacyTierOf(purchasedTier, coachUntil, new Date(clock)),
21|         entitlements: entitlements ?? [],
22|         services: services ?? [],
23|         now: clock,
24|       }),
25|     [purchasedTier, coachUntil, entitlements, services, clock],
26|   );
27| }
```

## Pruebas existentes (solo nombres, sin contenido)
- server/test/account.test.ts
- server/test/credits.test.ts
- server/test/identity.test.ts
- server/test/products.test.ts
- server/test/session.test.ts
- src/lib/__tests__/access.test.ts
- src/lib/__tests__/account.test.ts
- src/lib/__tests__/accountIdentityEpoch.test.ts
- src/lib/__tests__/ads.test.ts
- src/lib/__tests__/identity.test.ts
- src/lib/__tests__/planPurchaseConfirm.test.ts
- src/lib/__tests__/products.test.ts
- src/lib/__tests__/purchases.test.ts
- src/lib/__tests__/refunds.test.ts
- src/lib/__tests__/restoreFlow.test.ts

