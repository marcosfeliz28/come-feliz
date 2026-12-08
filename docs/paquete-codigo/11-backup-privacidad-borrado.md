# Come Feliz — paquete 11-backup-privacidad-borrado: Copia de seguridad, privacidad y borrado

Candidato: `wt/cand15` (fe10a6bb). Parte 1 de 1 de esta área.
Formato: cada archivo va tras `### FILE: <ruta> (commit <sha del último cambio>)` y lleva numeración `  N| código`. Cita siempre `archivo:línea`. Si algo no está aquí, di «no está en el paquete».

Archivos de este paquete:
- src/app/diagnostics.tsx
- src/app/privacy-info.tsx
- src/components/DeleteAllDataModal.tsx
- src/lib/aiConsent.ts
- src/lib/backup.ts
- src/lib/backupExclusion.ts
- src/lib/backupExclusionNative.ts
- src/lib/deleteAllData.ts
- src/lib/deviceDataPolicy.ts
- src/lib/diagnostics.ts

---

### FILE: src/app/diagnostics.tsx (commit b81cd5c0)
```tsx
 1| import Constants from 'expo-constants';
 2| import { useState } from 'react';
 3| import { useTranslation } from 'react-i18next';
 4| import { Platform, Share, View } from 'react-native';
 5| import { LibraryPdfQaButton } from '../components/LibraryPdfQaButton';
 6| import { Text } from '../components/typography';
 7| 
 8| import { Body, Button, Card, Screen, Small, Title } from '../components/ui';
 9| import { SCHEMA_VERSION } from '../db/schema';
10| import { adsDiagnostics, adsEvents } from '../lib/ads';
11| import { type DiagnosticCheck, diagnosticsText, runDatabaseDiagnostics } from '../lib/diagnostics';
12| import { font, spacing, useColors } from '../theme';
13| 
14| /**
15|  * Settings → Diagnóstico técnico. Runs, on this phone's real build, the database checks the automated
16|  * tests can't make (they use Node's SQLite), and shows what the app did with ads and consent in this
17|  * session. Nothing is sent: the user can share the text with the developer.
18|  */
19| export default function DiagnosticsScreen() {
20|   const { t } = useTranslation();
21|   const c = useColors();
22|   const [checks, setChecks] = useState<DiagnosticCheck[] | null>(null);
23|   const [ads, setAds] = useState<string[]>([]);
24|   const [running, setRunning] = useState(false);
25| 
26|   const header = `Come Feliz ${Constants.expoConfig?.version ?? '?'} · ${Platform.OS} ${String(Platform.Version)} · schema ${SCHEMA_VERSION} · ${new Date().toISOString()}`;
27| 
28|   const run = async () => {
29|     setRunning(true);
30|     try {
31|       setChecks(await runDatabaseDiagnostics());
32|       const events = adsEvents().map((e) => `${new Date(e.at).toISOString().slice(11, 19)} ${e.step}${e.detail ? ` (${e.detail})` : ''}`);
33|       setAds([...(await adsDiagnostics()), ...(events.length ? events : [t('diagnostics.noAdsEvents')])]);
34|     } finally {
35|       setRunning(false);
36|     }
37|   };
38| 
39|   const share = () => {
40|     if (!checks) return;
41|     const text = diagnosticsText(
42|       [
43|         { title: t('diagnostics.database'), checks },
44|         { title: t('diagnostics.ads'), checks: ads.map((line) => ({ id: 'ads', ok: true, detail: line })) },
45|       ],
46|       header,
47|     );
48|     Share.share({ message: text }).catch(() => undefined);
49|   };
50| 
51|   return (
52|     <Screen>
53|       <Body>{t('diagnostics.intro')}</Body>
54|       <Small>{t('diagnostics.privacy')}</Small>
55|       <Button title={t('diagnostics.run')} icon="pulse" onPress={run} loading={running} />
56|       {checks && (
57|         <>
58|           <Title>{t('diagnostics.database')}</Title>
59|           <Card style={{ gap: spacing.sm }}>
60|             {checks.map((check) => (
61|               <View key={check.id} style={{ gap: 2 }}>
62|                 <Text
63|                   accessibilityLabel={t(check.skipped ? 'diagnostics.checkSkipped' : check.ok ? 'diagnostics.checkOk' : 'diagnostics.checkFail', { id: check.id })}
64|                   style={{ color: check.skipped ? c.textMuted : check.ok ? c.success : c.danger, fontSize: font.body, fontWeight: '600' }}
65|                 >
66|                   {`${check.skipped ? '—' : check.ok ? '✓' : '✗'} ${check.id}`}
67|                 </Text>
68|                 <Small>{check.skipped ? t('diagnostics.skippedWeb') : check.detail}</Small>
69|               </View>
70|             ))}
71|           </Card>
72|           <Title>{t('diagnostics.ads')}</Title>
73|           <Card style={{ gap: spacing.xs }}>
74|             {ads.map((line, i) => (
75|               <Small key={i}>{line}</Small>
76|             ))}
77|           </Card>
78|           <Small>{t('diagnostics.adsNote')}</Small>
79|           <Button title={t('diagnostics.share')} icon="share-outline" variant="secondary" onPress={share} />
80|         </>
81|       )}
82|       <LibraryPdfQaButton />
83|       <Small>{header}</Small>
84|     </Screen>
85|   );
86| }
```

### FILE: src/app/privacy-info.tsx (commit 3699b8b9)
```tsx
 1| import { Stack } from 'expo-router';
 2| import { useTranslation } from 'react-i18next';
 3| import { View } from 'react-native';
 4| import { Text } from '../components/typography';
 5| 
 6| import { HIGGSFIELD_ICONS, HIGGSFIELD_OBJECTS, TANDA3_OBJECTS } from '../components/approvedObjects';
 7| import { Card, DecorImage, Divider, ListRow, PageHeader, Screen, SectionTitle, Small } from '../components/ui';
 8| import { LEGAL_URLS } from '../config';
 9| import { currentLocale } from '../i18n';
10| import { openPage } from '../lib/links';
11| import { font, spacing, useColors } from '../theme';
12| 
13| /*
14|  * «Qué sale de tu teléfono»: short sentences taken from docs/PRIVACIDAD.md (the data map). Where that map
15|  * is silent, this screen says nothing. The full policy is one tap away.
16|  */
17| const SECTIONS = [
18|   { title: 'privacyInfo.stayTitle', image: HIGGSFIELD_OBJECTS.privacy, items: ['stay1', 'stay2', 'stay3', 'stay4', 'stay5'] },
19|   { title: 'privacyInfo.leaveTitle', image: HIGGSFIELD_OBJECTS.privacy, items: ['leave1', 'leave2', 'leave3', 'leave4', 'leave5', 'leave6', 'leave7', 'leave8', 'leave9', 'leave10', 'leave11', 'leave12'] },
20|   { title: 'privacyInfo.backupTitle', image: TANDA3_OBJECTS.inv47.row, items: ['backup1', 'backup2', 'backup3', 'backup4'] },
21| ] as const;
22| 
23| export default function PrivacyInfoScreen() {
24|   const { t } = useTranslation();
25|   const c = useColors();
26|   const locale = currentLocale();
27| 
28|   return (
29|     <Screen>
30|       <Stack.Screen options={{ title: '' }} />
31|       <PageHeader eyebrow={t('privacyInfo.eyebrow')} title={t('privacyInfo.title')} subtitle={t('privacyInfo.intro')} />
32| 
33|       {SECTIONS.map((section) => (
34|         <View key={section.title} style={{ gap: spacing.sm }}>
35|           <SectionTitle>{t(section.title)}</SectionTitle>
36|           <Card style={{ borderLeftWidth: 4, borderLeftColor: c.brand, gap: spacing.md }}>
37|             {section.items.map((item) => (
38|               <View key={item} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md }}>
39|                 <DecorImage source={section.image} size={44} />
40|                 <Text style={{ flex: 1, color: c.text, fontSize: font.body, lineHeight: font.body * 1.5 }}>{t(`privacyInfo.${item}`)}</Text>
41|               </View>
42|             ))}
43|           </Card>
44|         </View>
45|       ))}
46| 
47|       <Small>{t('privacyInfo.mapNote')}</Small>
48|       <Card style={{ paddingVertical: spacing.xs }}>
49|         <ListRow icon="shield-checkmark-outline" image={HIGGSFIELD_ICONS.politica} title={t('privacyInfo.policy')} chevron onPress={() => void openPage(LEGAL_URLS.privacy(locale))} />
50|         <Divider />
51|         <ListRow icon="nutrition-outline" image={HIGGSFIELD_ICONS.fuentes} title={t('settings.foodData')} chevron onPress={() => void openPage(LEGAL_URLS.data(locale))} />
52|       </Card>
53|     </Screen>
54|   );
55| }
```

### FILE: src/components/DeleteAllDataModal.tsx (commit b81cd5c0)
```tsx
 1| import { useState } from 'react';
 2| import { useTranslation } from 'react-i18next';
 3| import { Modal, ScrollView, View } from 'react-native';
 4| 
 5| import { Text } from './typography';
 6| import { Button, Field } from './ui';
 7| import { font, radius, spacing, useColors } from '../theme';
 8| 
 9| /** Whether what was typed is the confirmation word (any case, spaces around it ignored). */
10| export function wipeWordTyped(typed: string, word: string): boolean {
11|   return typed.trim().toLocaleUpperCase() === word.toLocaleUpperCase();
12| }
13| 
14| /**
15|  * Second confirmation of «Borrar todos mis datos de este teléfono» (Ajustes): the person must type the word. The first
16|  * confirmation (what is deleted, the offer of a backup) is an alert in the screen. A native prompt is not used: iOS only.
17|  */
18| export function DeleteAllDataModal({ visible, busy, onCancel, onConfirm }: { visible: boolean; busy: boolean; onCancel: () => void; onConfirm: () => void }) {
19|   // The content is mounted only while the modal is open, so the typed word starts empty every time.
20|   return (
21|     <Modal visible={visible} animationType="fade" transparent onRequestClose={busy ? undefined : onCancel}>
22|       {visible ? <WipeConfirmation busy={busy} onCancel={onCancel} onConfirm={onConfirm} /> : null}
23|     </Modal>
24|   );
25| }
26| 
27| function WipeConfirmation({ busy, onCancel, onConfirm }: { busy: boolean; onCancel: () => void; onConfirm: () => void }) {
28|   const { t } = useTranslation();
29|   const c = useColors();
30|   const [typed, setTyped] = useState('');
31|   const word = t('settings.wipeWord');
32|   const ready = wipeWordTyped(typed, word);
33|   return (
34|     <View
35|       style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg, backgroundColor: '#00000099' }}
36|       accessibilityViewIsModal
37|       onAccessibilityEscape={busy ? undefined : onCancel}
38|     >
39|       <View style={{ width: '100%', maxWidth: 560, maxHeight: '90%', borderRadius: radius.lg, backgroundColor: c.surface, padding: spacing.lg }}>
40|         <ScrollView contentContainerStyle={{ gap: spacing.md }} keyboardShouldPersistTaps="handled">
41|           <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.large, fontWeight: '600' }}>
42|             {t('settings.wipeTitle')}
43|           </Text>
44|           <Text style={{ color: c.textMuted, fontSize: font.body }}>{t('settings.wipeTypeBody', { word })}</Text>
45|           <Field
46|             label={t('settings.wipeTypeLabel', { word })}
47|             value={typed}
48|             onChangeText={setTyped}
49|             autoCapitalize="characters"
50|             autoCorrect={false}
51|             editable={!busy}
52|             accessibilityLabel={t('settings.wipeTypeLabel', { word })}
53|           />
54|           <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
55|             <Button title={t('common.cancel')} variant="secondary" onPress={onCancel} disabled={busy} />
56|             <Button title={t('settings.wipeConfirm')} variant="danger" onPress={() => ready && !busy && onConfirm()} disabled={!ready || busy} loading={busy} />
57|           </View>
58|         </ScrollView>
59|       </View>
60|     </View>
61|   );
62| }
```

### FILE: src/lib/aiConsent.ts (commit 9770723f)
```ts
 1| import { AI_PROVIDER } from '../config';
 2| 
 3| /**
 4|  * Explicit permission before any photo goes to the AI provider. It is tied to the consent text
 5|  * version and to the provider: changing either asks again. Separate from ATT and from purchases.
 6|  */
 7| // 3: the text says our server receives the photo with the anonymous purchase ID (audit, 3 October 2026).
 8| export const AI_CONSENT_VERSION = 3;
 9| 
10| export type AiConsent = { version: number; provider: string; acceptedAt: string };
11| 
12| export function aiConsentIsCurrent(stored: unknown): boolean {
13|   const s = stored as Partial<AiConsent> | null;
14|   return !!s && s.version === AI_CONSENT_VERSION && s.provider === AI_PROVIDER.id;
15| }
16| 
17| export function newAiConsent(now: Date = new Date()): AiConsent {
18|   return { version: AI_CONSENT_VERSION, provider: AI_PROVIDER.id, acceptedAt: now.toISOString() };
19| }
20| 
21| /**
22|  * The consent as it is NOW, read right before an upload (not the one read when the photo was chosen): false if it was
23|  * withdrawn in Settings, changed (new text version or provider) or cannot be read. Used by every send, retries included.
24|  */
25| export async function aiConsentNow(read: () => Promise<unknown>): Promise<boolean> {
26|   try {
27|     return aiConsentIsCurrent(await read());
28|   } catch {
29|     return false;
30|   }
31| }
32| 
33| /** Runs `upload` only if the consent is current at this moment; otherwise nothing leaves the phone. */
34| export async function uploadIfConsented<T>(read: () => Promise<unknown>, upload: () => Promise<T>): Promise<{ sent: true; value: T } | { sent: false }> {
35|   if (!(await aiConsentNow(read))) return { sent: false };
36|   return { sent: true, value: await upload() };
37| }
```

### FILE: src/lib/backup.ts (commit a3d8680c)
```ts
  1| import { getDb, runInTransaction, SCHEMA_VERSION } from '../db';
  2| import type { LogEntry } from './types';
  3| import { PLATE_DRAFT_KV_KEY } from './plateDraft';
  4| import { PERSONAL_ROUTINE_STORAGE_KEY_PREFIX } from './personalRoutineStorageScope';
  5| import {
  6|   LEGACY_ROUTINE_ADOPTIONS_KV,
  7|   LEGACY_ROUTINES_KV,
  8|   legacyRoutinesFromBackup,
  9|   legacyRoutinesFromBackupCounted,
 10|   planLegacyRoutineMerge,
 11|   routineFingerprint,
 12| } from './legacyRoutines';
 13| import type { Routine } from './routines';
 14| import { BACKUP_COLUMNS, BACKUP_TABLES, checkBackupTables, RECIPE_DRAFT_KV_PREFIX, WORKOUT_SET_ADOPTIONS_KV } from './validate';
 15| 
 16| /** Tables included in a backup, in insert order (parents before children). */
 17| const TABLES = BACKUP_TABLES;
 18| 
 19| /**
 20|  * Settings that belong to this device/purchase and must not travel in a backup. Also what this phone
 21|  * received or scheduled (security review, 3 October 2026): the coach's last message (a backup could
 22|  * otherwise pin a made-up one), whether this phone sent its notifications token, and its reminders.
 23|  */
 24| export const DEVICE_ONLY_KV = new Set([
 25|   'deviceId',
 26|   'coachAccess',
 27|   'coachUntil',
 28|   'purchasedTier',
 29|   // Active store entitlements of this phone's purchases (src/store/app.ts); restored from the store, never from a backup.
 30|   'toolEntitlements',
 31|   'aiConsent',
 32|   'photoAttempt',
 33|   'lastAutoBackup',
 34|   'linkedAccount',
 35|   'standaloneAppUserId',
 36|   'coachMessage',
 37|   'coachPush',
 38|   'chatPush',
 39|   'remindersPlanned',
 40|   'deviceBinding',
 41|   // The weekly check-in reminder of this phone and the week last sent (point 60, checkinReminderSource.ts).
 42|   'checkinReminder',
 43|   'checkinSent',
 44|   // The last tap on a challenge's daily tip already opened at startup (retoTipTaps.ts).
 45|   'retoTipTapHandled',
 46|   // Health answers of the plan form, in progress (src/lib/intakeDraft.ts): they stay on this device. On the phone they
 47|   // now live in the secure storage (src/lib/intakeDraftSecure.ts); the key stays here for the web and for a copy an
 48|   // older version left in kv until it is moved.
 49|   'intakeDraft',
 50|   // A challenge/plan paid in the store whose server confirmation is still pending (plan-eligibility.tsx).
 51|   'planPurchasePending',
 52| ]);
 53| 
 54| /**
 55|  * Each profile's own routines (`personalRoutines:v1:<id>`). A device backup carries them so they are protected, but a
 56|  * file is no proof of a profile: on import their routines go to the old list (kv `routines`, «Rutinas anteriores»),
 57|  * never into a profile's store, and a restore leaves every local store as it is.
 58|  */
 59| export const PERSONAL_ROUTINE_KV_PREFIXES = [PERSONAL_ROUTINE_STORAGE_KEY_PREFIX] as const;
 60| 
 61| /**
 62|  * Exact kv keys that stay on this phone. The adoption records of the old sets and routines name this phone's row ids
 63|  * and routine copies: imported from a file they would name ids of another phone or moment and «Deshacer» could take
 64|  * back something the person made themselves; wiped by a restore they would lose the undo of an adoption whose rows and
 65|  * copies stay local. Neither exported, imported, nor touched by a restore.
 66|  */
 67| export const PROFILE_BACKUP_REQUIRED_KV_KEYS: ReadonlySet<string> = new Set([WORKOUT_SET_ADOPTIONS_KV, LEGACY_ROUTINE_ADOPTIONS_KV]);
 68| 
 69| /**
 70|  * Tables merged instead of replaced. `workout_sets` travels in device backups (all rows, with their owner column) so
 71|  * the workout history is protected, but a file is no proof of a profile: a restore inserts every set of the file as
 72|  * unowned («Series anteriores», to add explicitly in «Mis récords»), skips sets this phone already has (same date,
 73|  * exercise, set number, kg, reps, seconds and creation time, whoever owns them) and never deletes or changes a local set.
 74|  */
 75| export const MERGED_UNOWNED_TABLES: ReadonlySet<string> = new Set(['workout_sets']);
 76| 
 77| const isPersonalRoutineKey = (key: unknown): key is string =>
 78|   typeof key === 'string' && PERSONAL_ROUTINE_KV_PREFIXES.some((prefix) => key.startsWith(prefix));
 79| 
 80| /**
 81|  * Unsaved recipe drafts and the unsaved plate are never exported. A restore keeps the ones not tied to a row id of the
 82|  * replaced tables (UNSAVED_KEPT_BY_RESTORE) and drops the rest (their ids may name other rows afterwards).
 83|  */
 84| const notExported = (key: unknown) =>
 85|   DEVICE_ONLY_KV.has(String(key)) ||
 86|   PROFILE_BACKUP_REQUIRED_KV_KEYS.has(String(key)) ||
 87|   String(key).startsWith(RECIPE_DRAFT_KV_PREFIX) ||
 88|   String(key) === PLATE_DRAFT_KV_KEY;
 89| 
 90| /**
 91|  * Unsaved work a restore may keep on this phone: the draft of a new recipe and the unsaved plate. Each is kept only when
 92|  * none of its items points at a custom food or recipe by id (`custom:<id>`, `recipe:<id>`): those ids are replaced by
 93|  * the file's and could name another food afterwards. A draft of an existing recipe («recipeDraft:<id>») is always
 94|  * dropped for the same reason.
 95|  */
 96| const UNSAVED_KEPT_BY_RESTORE = [`${RECIPE_DRAFT_KV_PREFIX}new`, PLATE_DRAFT_KV_KEY];
 97| const LOCAL_ROW_KEY = /"(?:custom|recipe):\d+"/;
 98| 
 99| async function unsavedWorkToKeep(tx: Tx): Promise<string[]> {
100|   const rows = await tx.getAllAsync<{ key: string; value: string }>(
101|     `SELECT key, value FROM kv WHERE key IN (${UNSAVED_KEPT_BY_RESTORE.map(() => '?').join(', ')})`,
102|     ...UNSAVED_KEPT_BY_RESTORE,
103|   );
104|   return rows.filter((row) => !LOCAL_ROW_KEY.test(row.value)).map((row) => row.key);
105| }
106| 
107| /** Kv rows of a file a restore never writes as they are: the old routines and personal stores are merged instead. */
108| const notRestoredAsIs = (key: unknown) => notExported(key) || isPersonalRoutineKey(key) || key === LEGACY_ROUTINES_KV;
109| 
110| export type BackupFile = {
111|   app: 'come-feliz';
112|   schemaVersion: number;
113|   exportedAt: string;
114|   tables: Record<string, Record<string, unknown>[]>;
115| };
116| 
117| type Tx = Parameters<Parameters<typeof runInTransaction>[0]>[0];
118| 
119| async function readTables(tx: Tx): Promise<BackupFile['tables']> {
120|   const tables: BackupFile['tables'] = {};
121|   for (const table of TABLES) {
122|     let rows = await tx.getAllAsync<Record<string, unknown>>(`SELECT * FROM ${table}`);
123|     if (table === 'kv') rows = rows.filter((r) => !notExported(r.key));
124|     tables[table] = rows;
125|   }
126|   // Only the cached foods that are favourites: the rest the app downloads again (A6, 5 October 2026).
127|   tables.food_cache = await tx.getAllAsync<Record<string, unknown>>(
128|     'SELECT food_key, data, updated_at FROM food_cache WHERE food_key IN (SELECT food_key FROM favorites)',
129|   );
130|   return tables;
131| }
132| 
133| const asBackup = (tables: BackupFile['tables']): BackupFile => ({
134|   app: 'come-feliz',
135|   schemaVersion: SCHEMA_VERSION,
136|   exportedAt: new Date().toISOString(),
137|   tables,
138| });
139| 
140| /** Reads every table inside one transaction so the backup is a consistent snapshot. */
141| export async function createBackup(): Promise<BackupFile> {
142|   let tables: BackupFile['tables'] = {};
143|   await runInTransaction(async (tx) => {
144|     tables = await readTables(tx);
145|   });
146|   return asBackup(tables);
147| }
148| 
149| /** Quick shape check (is this a Come Feliz backup at all?). Full validation: `inspectBackup`. */
150| export function isBackupFile(data: unknown): data is BackupFile {
151|   if (!data || typeof data !== 'object') return false;
152|   const d = data as Partial<BackupFile>;
153|   return d.app === 'come-feliz' && typeof d.schemaVersion === 'number' && !!d.tables && typeof d.tables === 'object';
154| }
155| 
156| export type BackupInspection =
157|   | {
158|       ok: true;
159|       backup: BackupFile;
160|       /** Rows per table; also `routines`: the routines the file brings for «Rutinas anteriores». */
161|       counts: Record<string, number>;
162|       ignored: Record<string, number>;
163|       /** The file's old routines and personal routines, merged into the old list by a restore. */
164|       legacyRoutines: Routine[];
165|     }
166|   | { ok: false; reason: 'not_backup' | 'too_new' | 'invalid'; detail?: string };
167| 
168| const parseJson = (value: unknown): unknown => {
169|   try {
170|     return typeof value === 'string' ? JSON.parse(value) : null;
171|   } catch {
172|     return null;
173|   }
174| };
175| 
176| /** Validates a parsed backup completely without touching the database. */
177| export function inspectBackup(data: unknown): BackupInspection {
178|   if (!isBackupFile(data)) return { ok: false, reason: 'not_backup' };
179|   if (!Number.isInteger(data.schemaVersion) || data.schemaVersion < 1)
180|     return { ok: false, reason: 'invalid', detail: 'schemaVersion' };
181|   if (data.schemaVersion > SCHEMA_VERSION) return { ok: false, reason: 'too_new' };
182|   const rawTables = data.tables as Record<string, unknown>;
183|   const rawKv = rawTables.kv;
184|   const isRow = (row: unknown): row is { key?: unknown; value?: unknown } => !!row && typeof row === 'object';
185|   // Adoption records of another phone or moment are never taken; personal stores are read only for their routines.
186|   // Neither enters the general KV validator: a file is no authority over them.
187|   const recordRows = Array.isArray(rawKv) ? rawKv.filter((row) => isRow(row) && PROFILE_BACKUP_REQUIRED_KV_KEYS.has(String(row.key))) : [];
188|   const personalRows = Array.isArray(rawKv) ? rawKv.filter((row) => isRow(row) && isPersonalRoutineKey(row.key)) : [];
189|   const tablesForCheck =
190|     recordRows.length + personalRows.length > 0
191|       ? { ...rawTables, kv: (rawKv as unknown[]).filter((row) => !recordRows.includes(row) && !personalRows.includes(row)) }
192|       : rawTables;
193|   const check = checkBackupTables(tablesForCheck, data.schemaVersion, (key) => notExported(key) || isPersonalRoutineKey(key));
194|   if (!check.ok) return { ok: false, reason: 'invalid', detail: check.reason };
195|   const legacyRow = check.rows.kv.find((row) => row.key === LEGACY_ROUTINES_KV);
196|   const envelopes = personalRows.map((row) => parseJson((row as { value?: unknown }).value));
197|   const fromFile = legacyRoutinesFromBackupCounted(legacyRow ? parseJson(legacyRow.value) : null, envelopes);
198|   const legacyRoutines = fromFile.routines;
199|   // The checked backup carries the routines it brings as one old list (no personal store), so inspecting it again
200|   // (restoreBackupKeepingCopy does) gives the same result.
201|   const kv = check.rows.kv.filter((row) => row.key !== LEGACY_ROUTINES_KV);
202|   if (legacyRoutines.length > 0) kv.push({ key: LEGACY_ROUTINES_KV, value: JSON.stringify(legacyRoutines) });
203|   const tables: BackupFile['tables'] = { ...check.rows, kv, food_cache: check.favoriteFoods };
204|   const ignored = { ...check.ignored };
205|   const unreadable = recordRows.length + envelopes.filter((e) => e === null).length;
206|   if (unreadable > 0) ignored.profile_scoped_kv = unreadable;
207|   // Routines past the old list's limit (LEGACY_ROUTINES_MAX): never taken silently, the confirmation says how many.
208|   if (fromFile.overLimit > 0) ignored.routines_over_limit = fromFile.overLimit;
209|   return {
210|     ok: true,
211|     backup: { ...data, tables },
212|     counts: { ...check.counts, routines: legacyRoutines.length },
213|     ignored,
214|     legacyRoutines,
215|   };
216| }
217| 
218| /**
219|  * Replaces all local data with a validated backup, atomically: if anything fails, including the
220|  * final check of row counts and references, the transaction rolls back and the current data stays
221|  * untouched.
222|  */
223| export async function restoreBackup(data: unknown): Promise<void> {
224|   const inspection = inspectBackup(data);
225|   if (!inspection.ok) throw new Error(`invalid_backup:${inspection.reason}`);
226|   await runInTransaction((tx) => replaceAll(tx, inspection.backup.tables, inspection.legacyRoutines));
227| }
228| 
229| /** Inserts the file's sets as unowned, skipping those this phone already has (any owner). Never deletes or updates. */
230| async function mergeUnownedSets(tx: Tx, rows: readonly Record<string, unknown>[]): Promise<void> {
231|   const key = ['date', 'exercise', 'set_no', 'kg', 'reps', 'seconds', 'created_at'] as const;
232|   const where = key.map((column) => `${column} IS ?`).join(' AND ');
233|   for (const row of rows) {
234|     const values = key.map((column) => row[column] as string | number | null);
235|     if (await tx.getFirstAsync(`SELECT 1 AS found FROM workout_sets WHERE ${where} LIMIT 1`, ...values)) continue;
236|     // No id (this phone gives its own) and no owner, whatever the file says: a file is no proof of a profile.
237|     await tx.runAsync(
238|       `INSERT INTO workout_sets (owner_app_user_id, date, exercise, set_no, kg, reps, seconds, source, created_at)
239|        VALUES (NULL, ?, ?, ?, ?, ?, ?, ?, ?)`,
240|       ...(['date', 'exercise', 'set_no', 'kg', 'reps', 'seconds', 'source', 'created_at'] as const).map(
241|         (column) => row[column] as string | number | null,
242|       ),
243|     );
244|   }
245| }
246| 
247| /**
248|  * Adds the file's routines to the old list (kv `routines`) after the ones already there; never removes one. A routine
249|  * that one of this phone's profiles already has (any personal store) is not added: restoring this phone's own backup
250|  * leaves the old list as it was.
251|  */
252| async function legacyRoutineMergePlan(reader: Pick<Tx, 'getAllAsync' | 'getFirstAsync'>, incoming: readonly Routine[]) {
253|   if (incoming.length === 0) return { merged: null, added: 0, notKept: 0 };
254|   const stores = await reader.getAllAsync<{ value: string }>(
255|     `SELECT value FROM kv WHERE ${PERSONAL_ROUTINE_KV_PREFIXES.map(() => 'substr(key, 1, ?) = ?').join(' OR ')}`,
256|     ...PERSONAL_ROUTINE_KV_PREFIXES.flatMap((prefix) => [prefix.length, prefix]),
257|   );
258|   const known = new Set(legacyRoutinesFromBackup(null, stores.map((store) => parseJson(store.value))).map(routineFingerprint));
259|   const row = await reader.getFirstAsync<{ value: string }>('SELECT value FROM kv WHERE key = ?', LEGACY_ROUTINES_KV);
260|   // A stored value that cannot be read is left exactly as it is (then nothing new can be kept, and that is said).
261|   const local: unknown = row ? (parseJson(row.value) ?? { unreadable: true }) : null;
262|   return planLegacyRoutineMerge(local, incoming, undefined, known);
263| }
264| 
265| /**
266|  * What a restore of `inspection` would do to «Rutinas de antes» right now, read-only: how many of the file's routines
267|  * would be added (new to this phone) and how many could not be kept (past LEGACY_ROUTINES_MAX, in the file or after
268|  * merging). The confirmation shows these real counts.
269|  */
270| export async function previewLegacyRoutineRestore(
271|   inspection: Extract<BackupInspection, { ok: true }>,
272| ): Promise<{ added: number; notKept: number }> {
273|   const db = await getDb();
274|   const plan = await legacyRoutineMergePlan(db, inspection.legacyRoutines);
275|   return { added: plan.added, notKept: plan.notKept + (inspection.ignored.routines_over_limit ?? 0) };
276| }
277| 
278| async function mergeLegacyRoutines(tx: Tx, incoming: readonly Routine[]): Promise<void> {
279|   const { merged } = await legacyRoutineMergePlan(tx, incoming);
280|   if (!merged) return;
281|   await tx.runAsync(
282|     'INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
283|     LEGACY_ROUTINES_KV,
284|     JSON.stringify(merged),
285|   );
286| }
287| 
288| async function replaceAll(tx: Tx, tables: BackupFile['tables'], legacyRoutines: readonly Routine[]): Promise<void> {
289|   {
290|     for (const table of [...TABLES].reverse()) {
291|       if (MERGED_UNOWNED_TABLES.has(table)) continue;
292|       if (table === 'kv') {
293|         // Kept: this device's settings, the adoption records, the old routines (merged below) and every personal store.
294|         const keep = [...DEVICE_ONLY_KV, ...PROFILE_BACKUP_REQUIRED_KV_KEYS, LEGACY_ROUTINES_KV, ...(await unsavedWorkToKeep(tx))];
295|         const preserveOwnerScoped = PERSONAL_ROUTINE_KV_PREFIXES.map(() => 'substr(key, 1, ?) = ?').join(' OR ');
296|         const prefixParams = PERSONAL_ROUTINE_KV_PREFIXES.flatMap((prefix) => [prefix.length, prefix]);
297|         await tx.runAsync(
298|           `DELETE FROM kv WHERE key NOT IN (${keep.map(() => '?').join(',')}) AND NOT (${preserveOwnerScoped})`,
299|           ...keep,
300|           ...prefixParams,
301|         );
302|       } else {
303|         await tx.runAsync(`DELETE FROM ${table}`);
304|       }
305|     }
306|     for (const table of TABLES) {
307|       if (MERGED_UNOWNED_TABLES.has(table)) continue;
308|       // Column names come from our own schema, never from the file. Plain INSERT: after the
309|       // deletes above, any conflict means the file is inconsistent, and it aborts the restore.
310|       const columns = BACKUP_COLUMNS[table];
311|       const sql = `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`;
312|       for (const row of tables[table] ?? []) {
313|         if (table === 'kv' && notRestoredAsIs(row.key)) continue;
314|         await tx.runAsync(sql, ...columns.map((c) => row[c] as string | number | null));
315|       }
316|     }
317|     // Before committing: every row landed and no reference is broken.
318|     for (const table of TABLES) {
319|       if (table === 'kv' || MERGED_UNOWNED_TABLES.has(table)) continue;
320|       const row = await tx.getFirstAsync<{ n: number }>(`SELECT COUNT(*) AS n FROM ${table}`);
321|       if (row?.n !== (tables[table]?.length ?? 0)) throw new Error(`restore_check:${table}`);
322|     }
323|     const broken = await tx.getAllAsync('PRAGMA foreign_key_check');
324|     if (broken.length > 0) throw new Error('restore_check:foreign_keys');
325|     await mergeUnownedSets(tx, tables.workout_sets ?? []);
326|     await mergeLegacyRoutines(tx, legacyRoutines);
327|     // The favourite foods only the cache holds (already checked by inspectBackup). A copy this phone
328|     // already has stays: it may be newer.
329|     for (const row of tables.food_cache ?? []) {
330|       await tx.runAsync(
331|         'INSERT INTO food_cache (food_key, data, updated_at) VALUES (?, ?, ?) ON CONFLICT(food_key) DO NOTHING',
332|         row.food_key as string,
333|         row.data as string,
334|         row.updated_at as number,
335|       );
336|     }
337|   }
338| }
339| 
340| /** A restore refused because the current data could not be copied first (it would not be undoable). */
341| export const RESTORE_NO_SAFETY_COPY = 'restore_no_safety_copy';
342| 
343| /** Whether the current data can be kept as a safety copy that «Deshacer la restauración» could restore. */
344| export async function canKeepSafetyCopy(): Promise<boolean> {
345|   try {
346|     return inspectBackup(await createBackup()).ok;
347|   } catch {
348|     return false;
349|   }
350| }
351| 
352| /**
353|  * Restore from a file, keeping a copy of the current data so it can be undone. The copy is read in
354|  * the same transaction as the restore (no other write can slip in between) and given to `keepCopy`
355|  * before anything is replaced; if `keepCopy` fails, nothing is replaced. `keepCopy` runs inside the
356|  * transaction, so it must not use the database. The copy is kept only if it could itself be restored
357|  * (data left inconsistent by an older version is not): `undoAvailable` says whether there is one.
358|  *
359|  * `keepCopy` only stages the copy: the copy that was there stays until the restore is committed. Then `finish(true)`
360|  * makes the staged copy the real one; if the restore fails, `finish(false)` drops it. A failure of `finish(true)`
361|  * does not undo the restore (it already happened): it is reported as `copyError` with no undo available.
362|  *
363|  * With `requireCopy` (the app's restore, rule «preservar respaldos»), a restore whose safety copy cannot be made is
364|  * refused before anything is written (RESTORE_NO_SAFETY_COPY), and the data stays exactly as it was.
365|  */
366| export async function restoreBackupKeepingCopy(
367|   data: unknown,
368|   keepCopy: (json: string) => void | Promise<void>,
369|   finish?: (committed: boolean) => void | Promise<void>,
370|   { requireCopy = false }: { requireCopy?: boolean } = {},
371| ): Promise<{ undoAvailable: boolean; copyError: boolean }> {
372|   const inspection = inspectBackup(data);
373|   if (!inspection.ok) throw new Error(`invalid_backup:${inspection.reason}`);
374|   let undoAvailable = false;
375|   let staged = false;
376|   try {
377|     await runInTransaction(async (tx) => {
378|       const current = asBackup(await readTables(tx));
379|       if (inspectBackup(current).ok) {
380|         staged = true;
381|         await keepCopy(JSON.stringify(current));
382|         undoAvailable = true;
383|       }
384|       if (requireCopy && !undoAvailable) throw new Error(RESTORE_NO_SAFETY_COPY);
385|       await replaceAll(tx, inspection.backup.tables, inspection.legacyRoutines);
386|     });
387|   } catch (e) {
388|     if (staged) {
389|       try {
390|         await finish?.(false);
391|       } catch {
392|         // A leftover staging file is overwritten by the next restore.
393|       }
394|     }
395|     throw e;
396|   }
397|   if (!undoAvailable) return { undoAvailable: false, copyError: false };
398|   try {
399|     await finish?.(true);
400|   } catch (e) {
401|     console.warn('Undo copy could not be finalised', e);
402|     return { undoAvailable: false, copyError: true };
403|   }
404|   return { undoAvailable: true, copyError: false };
405| }
406| 
407| /** Text a spreadsheet would run as a formula: it starts with =, +, -, @, a tab or a carriage return. */
408| const FORMULA_START = /^[=+\-@\t\r]/;
409| 
410| const csvCell = (v: string | number | null | undefined) => {
411|   let s = v === null || v === undefined ? '' : String(v);
412|   // Food names can come from Open Food Facts, the AI or a backup: a leading ' keeps Excel and Google
413|   // Sheets from running one as a formula when the coach opens the file (security review, 3 October 2026).
414|   // Numbers are written as they are.
415|   if (typeof v === 'string' && FORMULA_START.test(s)) s = `'${s}`;
416|   return /[",\n\r;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
417| };
418| 
419| export function entriesToCsv(
420|   entries: LogEntry[],
421|   headers: string[],
422|   mealLabel: (m: LogEntry['meal']) => string,
423| ): string {
424|   const r1 = (n: number) => Math.round(n * 10) / 10;
425|   const lines = [headers.map(csvCell).join(',')];
426|   for (const e of entries) {
427|     lines.push(
428|       [
429|         e.date,
430|         mealLabel(e.meal),
431|         e.name,
432|         e.brand ?? '',
433|         e.quantity,
434|         e.servingLabel,
435|         r1(e.grams),
436|         Math.round(e.kcal),
437|         r1(e.protein),
438|         r1(e.carbs),
439|         r1(e.fat),
440|       ]
441|         .map(csvCell)
442|         .join(','),
443|     );
444|   }
445|   return lines.join('\n');
446| }
```

### FILE: src/lib/backupExclusion.ts (commit 9770723f)
```ts
 1| /*
 2|  * Keeps the diary and the private photos out of the iPhone's iCloud backup (owner's decision,
 3|  * 5 October 2026: Apple's rule 5.1.3 does not let an app keep personal health information in iCloud, and
 4|  * whatever Apple may not accept goes). Come Feliz's own backup file is the way to move them to another
 5|  * phone. Android's Google backup is not affected (it has no such rule). Pure functions here; the native
 6|  * call is in backupExclusionNative.ts, the iOS module in modules/backup-exclusion.
 7|  */
 8| 
 9| /** Folders under the app's documents that hold personal data: progress photos, photos to log later, the copy kept before a restore. */
10| export const PRIVATE_FOLDERS = ['progreso', 'por-anotar', 'respaldos'] as const;
11| 
12| export type BackupExclusionNative = {
13|   excludeFromBackup(path: string): boolean;
14|   isExcludedFromBackup(path: string): boolean | null;
15| };
16| 
17| export type ExclusionResult = {
18|   /** False where nothing needs doing or the native module is missing (Android, web, an older build). */
19|   supported: boolean;
20|   marked: string[];
21|   failed: string[];
22| };
23| 
24| /** The database folder and the private folders, as URIs or paths. */
25| export function privateDataPaths(documentUri: string, databaseDirectory: string): string[] {
26|   const base = documentUri.endsWith('/') ? documentUri : `${documentUri}/`;
27|   return [databaseDirectory, ...PRIVATE_FOLDERS.map((name) => `${base}${name}`)].filter((p) => p.trim().length > 0);
28| }
29| 
30| /** Marks each path; on anything but iOS with the module, does nothing. A folder marked covers what is put in it later. */
31| export function markExcluded(native: BackupExclusionNative | null, os: string, paths: readonly string[]): ExclusionResult {
32|   if (os !== 'ios' || !native) return { supported: false, marked: [], failed: [] };
33|   const marked: string[] = [];
34|   const failed: string[] = [];
35|   for (const path of paths) {
36|     let ok = false;
37|     try {
38|       ok = native.excludeFromBackup(path) === true;
39|     } catch {
40|       ok = false;
41|     }
42|     (ok ? marked : failed).push(path);
43|   }
44|   return { supported: true, marked, failed };
45| }
```

### FILE: src/lib/backupExclusionNative.ts (commit 9770723f)
```ts
 1| import { requireOptionalNativeModule } from 'expo';
 2| import { Directory, Paths } from 'expo-file-system';
 3| import { defaultDatabaseDirectory } from 'expo-sqlite';
 4| import { Platform } from 'react-native';
 5| 
 6| import { markExcluded, PRIVATE_FOLDERS, privateDataPaths, type BackupExclusionNative, type ExclusionResult } from './backupExclusion';
 7| 
 8| let last: ExclusionResult | null = null;
 9| 
10| /**
11|  * On iPhone, marks the database folder and the private folders (creating them if needed, so what is saved
12|  * there later is covered) as not to be copied to iCloud. Safe to call on every launch. Never throws.
13|  */
14| export function excludePrivateDataFromICloud(): ExclusionResult {
15|   if (Platform.OS !== 'ios') return (last = { supported: false, marked: [], failed: [] });
16|   const native = requireOptionalNativeModule<BackupExclusionNative>('BackupExclusion');
17|   try {
18|     for (const name of PRIVATE_FOLDERS) {
19|       const dir = new Directory(Paths.document, name);
20|       if (!dir.exists) dir.create({ intermediates: true });
21|     }
22|     last = markExcluded(native, Platform.OS, privateDataPaths(Paths.document.uri, String(defaultDatabaseDirectory ?? '')));
23|   } catch {
24|     last = { supported: !!native, marked: [], failed: ['setup'] };
25|   }
26|   return last;
27| }
28| 
29| /** What the last call did, for the diagnostics screen. */
30| export function lastExclusion(): ExclusionResult | null {
31|   return last;
32| }
```

### FILE: src/lib/deleteAllData.ts (commit 5c8df55a)
```ts
  1| import { Directory, Paths } from 'expo-file-system';
  2| import * as Notifications from 'expo-notifications';
  3| 
  4| import { API_URL } from '../config';
  5| import { getDb, runInTransaction } from '../db';
  6| import { deviceDeleteData } from './api';
  7| import { kvListByPrefix } from '../db/repo';
  8| import { getLinkedAccount, getStandaloneAppUserId, resetAccountStateCache } from './accountState';
  9| import { sweepChatAudioLeftovers } from './chatAudioSweep';
 10| import { forgetChatKeys } from './chatKeys';
 11| import { forgetChatOutbox } from './chatTextOutbox';
 12| import { getIdentity } from './identity';
 13| import { INTAKE_DRAFT_KV } from './intakeDraft';
 14| import { intakeDraftStore } from './intakeDraftSecure';
 15| import { SUPPLEMENTS_TAKING_KEY_PREFIX } from './supplementsTaking';
 16| 
 17| /*
 18|  * «Borrar todos mis datos de este teléfono» (Ajustes, security point 66 of the audit of 7 December 2026).
 19|  *
 20|  * Deletes everything this app keeps on THIS phone: the database (every table, the settings in kv, the favourites, the
 21|  * photos' rows, and «Mis suplementos» with its reminder: health data kept only here), the secure storage (chat keys, unsent chat text, the health-form draft, the coach key this install
 22|  * first saw), the files the app wrote (exports, decrypted chat PDFs and voice notes, library PDF copies, the private
 23|  * photos and the copy kept for «Deshacer la restauración») and the reminders scheduled on the phone.
 24|  *
 25|  * On a phone WITHOUT a linked account (a free user: no purchase or receipt needed) it first asks the server to delete what
 26|  * it holds for this device id (POST /v1/device/delete-data: AI photo reports, notifications token, photo counters, the
 27|  * cached store answer; plans and chat need a linked account, so there are none). What has no content (the AI request
 28|  * ledger, 2 days; session timestamps, 1 day; hourly attempt counters, 48 h) expires on its own.
 29|  * With a linked account it does NOT delete what the server holds (the account, its devices, purchases, plans, chat
 30|  * messages the coach already received): that is «Eliminar cuenta vinculada». It does not remove the device's identity key (cf_identity_seed_v1): it is a random key with no
 31|  * personal data, and the store ties purchases to it, so a person who wipes the phone and starts again keeps what they
 32|  * bought. The account is deleted from Ajustes › Cuenta, or without the app at /delete-account.
 33|  *
 34|  * Every step runs even if an earlier one failed (a person who asked to delete everything gets as much as can be
 35|  * deleted); the result names the steps that failed so the screen can say so and the person can try again.
 36|  */
 37| 
 38| export type WipeStep = 'server' | 'database' | 'secure_storage' | 'files' | 'notifications';
 39| 
 40| export type WipeDeps = {
 41|   /** App user ids this phone has had (to find the unsent chat text of each). Read before the database is emptied. */
 42|   collectOwners: () => Promise<string[]>;
 43|   /** Deletes every row of every table and gives the space back. */
 44|   wipeDatabase: () => Promise<void>;
 45|   forgetChatKeys: () => Promise<void>;
 46|   forgetChatOutbox: (owners: string[]) => Promise<void>;
 47|   forgetIntakeDraft: () => Promise<void>;
 48|   /** Deletes the cache and document folders the app writes to, and the decrypted voice notes. */
 49|   wipeFiles: () => Promise<void>;
 50|   cancelNotifications: () => Promise<void>;
 51|   /** Forgets what modules kept in memory about the deleted data (account state, caches). */
 52|   resetMemory: () => void;
 53|   /** Deletes this device's data on the server when no account is linked (no server configured: nothing to do). */
 54|   deleteServerData?: () => Promise<void>;
 55| };
 56| 
 57| /** The server side of the wipe for a phone without a linked account; a linked account is deleted apart (Ajustes › Cuenta). */
 58| export async function deleteServerDeviceData(): Promise<void> {
 59|   if (!API_URL) return;
 60|   if (await getLinkedAccount()) return;
 61|   await deviceDeleteData();
 62| }
 63| 
 64| /** Cache folders (decrypted or exported copies) and document folders (private photos, the undo copy) the app writes. */
 65| export const WIPE_CACHE_FOLDERS = ['exports', 'chat-pdf', 'library-pdf'] as const;
 66| export const WIPE_DOCUMENT_FOLDERS = ['respaldos', 'progreso', 'por-anotar'] as const;
 67| 
 68| const APP_USER_ID = /^cf_[A-Za-z0-9_-]{43}$/;
 69| /** Where each profile's own rows live in kv: the owner id follows the prefix (the unsent chat text is keyed the same way). */
 70| const OWNER_KEY_PREFIXES = ['personalRoutines:v1:', 'sw15.exerciseFavorites.v1:', 'sw15.workoutSchedule.v1.', SUPPLEMENTS_TAKING_KEY_PREFIX] as const;
 71| 
 72| export async function collectOwners(): Promise<string[]> {
 73|   const owners = new Set<string>();
 74|   const add = (value: unknown) => {
 75|     if (typeof value === 'string' && APP_USER_ID.test(value)) owners.add(value);
 76|   };
 77|   const tasks: Promise<unknown>[] = [
 78|     (async () => {
 79|       add((await getLinkedAccount())?.appUserId);
 80|       add(await getStandaloneAppUserId());
 81|     })(),
 82|     (async () => {
 83|       add((await getIdentity())?.appUserId);
 84|     })(),
 85|     ...OWNER_KEY_PREFIXES.map(async (prefix) => {
 86|       for (const row of await kvListByPrefix(prefix)) add(row.key.slice(prefix.length));
 87|     }),
 88|   ];
 89|   await Promise.allSettled(tasks);
 90|   return [...owners];
 91| }
 92| 
 93| /** Every table in the database, newest first (children before their parents), however a later version names them. */
 94| export async function wipeDatabase(): Promise<void> {
 95|   await runInTransaction(async (tx) => {
 96|     const tables = await tx.getAllAsync<{ name: string }>(
 97|       "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY rowid DESC",
 98|     );
 99|     for (const { name } of tables) {
100|       // Names come from the database itself, never from a file or the user; quoted anyway.
101|       await tx.runAsync(`DELETE FROM "${name.replace(/"/g, '""')}"`);
102|     }
103|   });
104|   // Deleted rows stay in the file's free pages and in the write-ahead log until these run.
105|   const db = await getDb();
106|   try {
107|     await db.execAsync('PRAGMA wal_checkpoint(TRUNCATE)');
108|   } catch (error) {
109|     console.warn('Checkpoint after wiping failed', error);
110|   }
111|   try {
112|     await db.execAsync('VACUUM');
113|   } catch (error) {
114|     console.warn('VACUUM after wiping failed', error);
115|   }
116| }
117| 
118| export async function wipeFiles(): Promise<void> {
119|   const problems: unknown[] = [];
120|   const remove = (parent: InstanceType<typeof Directory>, name: string) => {
121|     try {
122|       const dir = new Directory(parent, name);
123|       if (dir.exists) dir.delete();
124|     } catch (error) {
125|       problems.push(error);
126|     }
127|   };
128|   for (const name of WIPE_CACHE_FOLDERS) remove(Paths.cache, name);
129|   for (const name of WIPE_DOCUMENT_FOLDERS) remove(Paths.document, name);
130|   // Every leftover voice note, whatever its age.
131|   try {
132|     sweepChatAudioLeftovers(Number.MAX_SAFE_INTEGER);
133|   } catch (error) {
134|     problems.push(error);
135|   }
136|   if (problems.length > 0) throw problems[0];
137| }
138| 
139| export async function cancelNotifications(): Promise<void> {
140|   await Notifications.cancelAllScheduledNotificationsAsync();
141|   await Notifications.dismissAllNotificationsAsync().catch(() => undefined);
142| }
143| 
144| const realDeps = (): WipeDeps => ({
145|   collectOwners,
146|   wipeDatabase,
147|   forgetChatKeys,
148|   forgetChatOutbox,
149|   forgetIntakeDraft: () => intakeDraftStore.remove(INTAKE_DRAFT_KV),
150|   wipeFiles,
151|   cancelNotifications,
152|   resetMemory: resetAccountStateCache,
153|   deleteServerData: deleteServerDeviceData,
154| });
155| 
156| export type WipeResult = { ok: boolean; failed: WipeStep[] };
157| 
158| /** Runs every step; never throws. */
159| export async function deleteAllLocalData(deps: WipeDeps = realDeps()): Promise<WipeResult> {
160|   const failed: WipeStep[] = [];
161|   const attempt = async (step: WipeStep, task: () => Promise<void>) => {
162|     try {
163|       await task();
164|     } catch (error) {
165|       console.warn(`Wipe step failed: ${step}`, error);
166|       if (!failed.includes(step)) failed.push(step);
167|     }
168|   };
169| 
170|   // The owners are read first: once the database is empty nothing says which unsent texts to look for.
171|   let owners: string[] = [];
172|   try {
173|     owners = await deps.collectOwners();
174|   } catch (error) {
175|     console.warn('Could not list the profiles of this phone', error);
176|   }
177|   // The server first: it needs the linked-account state, which lives in the database about to be emptied.
178|   if (deps.deleteServerData) await attempt('server', deps.deleteServerData);
179|   await attempt('database', deps.wipeDatabase);
180|   await attempt('secure_storage', async () => {
181|     const results = await Promise.allSettled([deps.forgetChatKeys(), deps.forgetChatOutbox(owners), deps.forgetIntakeDraft()]);
182|     const rejected = results.find((r): r is PromiseRejectedResult => r.status === 'rejected');
183|     if (rejected) throw rejected.reason;
184|   });
185|   await attempt('files', deps.wipeFiles);
186|   await attempt('notifications', deps.cancelNotifications);
187|   try {
188|     deps.resetMemory();
189|   } catch (error) {
190|     console.warn('Could not reset the in-memory state', error);
191|   }
192|   return { ok: failed.length === 0, failed };
193| }
```

### FILE: src/lib/deviceDataPolicy.ts (commit defd3a51)
```ts
 1| import { Platform } from 'react-native';
 2| 
 3| /**
 4|  * Device-wide data tools: export a backup of everything stored on this phone, restore one, undo a restore, export the
 5|  * diary as CSV, and the two diagnostics that read the real database. They act on every profile's local data, and this
 6|  * phone cannot know who used it before, so the authority is the person holding the phone, through an explicit
 7|  * confirmation at each tool (src/app/(tabs)/settings.tsx says what the file contains or what a restore replaces and
 8|  * merges). Rule «preservar respaldos»: a restore never runs without a safety copy of the current data staged first, in
 9|  * the same transaction (src/lib/backup.ts restoreBackupKeepingCopy), for «Deshacer la restauración». If finalising that
10|  * copy fails after the restore committed, the person is told (warning `copy`) and no undo is offered.
11|  *
12|  * Web has no file storage for those copies (src/lib/files.ts is native-only), so there the tools stay unavailable.
13|  */
14| export type DeviceDataTool =
15|   | 'export_backup'
16|   | 'restore_backup'
17|   | 'undo_restore'
18|   | 'export_csv'
19|   | 'diagnostics_device_integrity'
20|   | 'diagnostics_backup_check';
21| 
22| export type DeviceDataToolsPolicy =
23|   | { available: true; authority: 'phone_holder_confirmation'; scope: 'device'; blockedTools: readonly DeviceDataTool[] }
24|   | { available: false; reason: 'web_unsupported'; scope: 'device'; blockedTools: readonly DeviceDataTool[] };
25| 
26| export const DEVICE_DATA_TOOLS: readonly DeviceDataTool[] = [
27|   'export_backup',
28|   'restore_backup',
29|   'undo_restore',
30|   'export_csv',
31|   'diagnostics_device_integrity',
32|   'diagnostics_backup_check',
33| ];
34| 
35| export function deviceDataToolsPolicy(): DeviceDataToolsPolicy {
36|   if (Platform.OS === 'web') {
37|     return { available: false, reason: 'web_unsupported', scope: 'device', blockedTools: DEVICE_DATA_TOOLS };
38|   }
39|   return { available: true, authority: 'phone_holder_confirmation', scope: 'device', blockedTools: [] };
40| }
41| 
42| /** Boundary used by app-initiated operations: each tool still asks the person holding the phone to confirm. */
43| export function deviceDataToolAvailable(tool: DeviceDataTool): boolean {
44|   const policy = deviceDataToolsPolicy();
45|   return policy.available && !policy.blockedTools.includes(tool);
46| }
```

### FILE: src/lib/diagnostics.ts (commit 2a19d994)
```ts
  1| import { deleteDatabaseAsync, openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
  2| import { Platform } from 'react-native';
  3| 
  4| import { getDb } from '../db';
  5| import { ORPHAN_CHECKS, ORPHAN_CLEANUP_SQL } from '../db/integrity';
  6| import { runMigrations, userVersion } from '../db/migrate';
  7| import { MIGRATIONS, SCHEMA_VERSION } from '../db/schema';
  8| import { createBackup, inspectBackup } from './backup';
  9| import { deviceDataToolAvailable, deviceDataToolsPolicy } from './deviceDataPolicy';
 10| 
 11| /**
 12|  * Technical checks of the phone's database that the automated tests can't make, because they run on
 13|  * Node's SQLite and not on expo-sqlite in a real Android or iPhone build (docs/AUDITORIA.md,
 14|  * «Integridad de SQLite»). Everything that writes runs on a separate scratch file that is deleted at
 15|  * the end. The person's own database is only READ (integrity, orphans, and whether a backup of it would be valid),
 16|  * and only where the device data tools are available (not on the web). Nothing is uploaded or logged: the result is
 17|  * plain text the person can choose to share, with technical states only (no food names, values or row counts).
 18|  */
 19| export type DiagnosticCheck = { id: string; ok: boolean; detail: string; skipped?: true };
 20| 
 21| const SCRATCH = 'comefeliz-diagnostics.db';
 22| 
 23| const exclusive = (db: SQLiteDatabase, task: (tx: SQLiteDatabase) => Promise<void>) =>
 24|   Platform.OS === 'web' ? db.withTransactionAsync(() => task(db)) : db.withExclusiveTransactionAsync(task);
 25| 
 26| const message = (error: unknown) => (error instanceof Error ? error.message : String(error)).slice(0, 160);
 27| 
 28| async function orphanCounts(db: SQLiteDatabase): Promise<Record<string, number>> {
 29|   const out: Record<string, number> = {};
 30|   for (const check of ORPHAN_CHECKS) out[check.what] = (await db.getFirstAsync<{ n: number }>(check.count))?.n ?? -1;
 31|   return out;
 32| }
 33| 
 34| const noOrphans = (counts: Record<string, number>) => Object.values(counts).every((n) => n === 0);
 35| 
 36| const skippedReason = (): string => {
 37|   const policy = deviceDataToolsPolicy();
 38|   return policy.available ? 'unavailable' : policy.reason;
 39| };
 40| 
 41| /** The person's own database, read only. Details are technical states, never data. */
 42| async function deviceChecks(): Promise<DiagnosticCheck[]> {
 43|   const checks: DiagnosticCheck[] = [];
 44|   if (!deviceDataToolAvailable('diagnostics_device_integrity')) {
 45|     checks.push({ id: 'your_data_integrity', ok: false, skipped: true, detail: skippedReason() });
 46|   } else {
 47|     checks.push(await check('your_data_integrity', async () => {
 48|       const real = await getDb();
 49|       const integrity = (await real.getFirstAsync<{ integrity_check: string }>('PRAGMA integrity_check'))?.integrity_check ?? '?';
 50|       const counts = await orphanCounts(real);
 51|       const version = await userVersion(real);
 52|       const orphans = Object.entries(counts).filter(([, n]) => n !== 0).map(([what]) => what);
 53|       return {
 54|         ok: integrity === 'ok' && noOrphans(counts) && version === SCHEMA_VERSION,
 55|         detail: `integrity=${integrity === 'ok' ? 'ok' : 'failed'} user_version=${version} orphans=${orphans.length === 0 ? 'none' : orphans.join(',')}`,
 56|       };
 57|     }));
 58|   }
 59|   if (!deviceDataToolAvailable('diagnostics_backup_check')) {
 60|     checks.push({ id: 'your_backup_is_valid', ok: false, skipped: true, detail: skippedReason() });
 61|   } else {
 62|     checks.push(await check('your_backup_is_valid', async () => {
 63|       const inspection = inspectBackup(await createBackup());
 64|       return inspection.ok ? { ok: true, detail: 'valid' } : { ok: false, detail: `invalid: ${inspection.reason}` };
 65|     }));
 66|   }
 67|   return checks;
 68| }
 69| 
 70| /** One check: its function returns the detail, or throws (failed). */
 71| async function check(id: string, run: () => Promise<{ ok: boolean; detail: string }>): Promise<DiagnosticCheck> {
 72|   try {
 73|     return { id, ...(await run()) };
 74|   } catch (error) {
 75|     return { id, ok: false, detail: `error: ${message(error)}` };
 76|   }
 77| }
 78| 
 79| export async function runDatabaseDiagnostics(): Promise<DiagnosticCheck[]> {
 80|   const results: DiagnosticCheck[] = [];
 81|   await deleteDatabaseAsync(SCRATCH).catch(() => undefined);
 82|   let db: SQLiteDatabase;
 83|   try {
 84|     db = await openDatabaseAsync(SCRATCH);
 85|   } catch (error) {
 86|     return [{ id: 'scratch_database', ok: false, detail: `error: ${message(error)}` }, ...(await deviceChecks())];
 87|   }
 88|   try {
 89|     await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
 90| 
 91|     results.push(
 92|       await check('migrations', async () => {
 93|         const version = await runMigrations(db, MIGRATIONS, (task) => exclusive(db, task));
 94|         return { ok: version === SCHEMA_VERSION, detail: `user_version=${version} (expected ${SCHEMA_VERSION})` };
 95|       }),
 96|     );
 97| 
 98|     results.push(
 99|       await check('migration_failure_rolls_back', async () => {
100|         const broken = [...MIGRATIONS, 'ALTER TABLE entries ADD COLUMN diag TEXT; INSERT INTO no_such_table VALUES (1);'];
101|         let threw = false;
102|         try {
103|           await runMigrations(db, broken, (task) => exclusive(db, task));
104|         } catch {
105|           threw = true;
106|         }
107|         const version = await userVersion(db);
108|         const columns = (await db.getAllAsync<{ name: string }>('PRAGMA table_info(entries)')).map((c) => c.name);
109|         const ok = threw && version === SCHEMA_VERSION && !columns.includes('diag');
110|         return { ok, detail: `threw=${threw} user_version=${version} diag_column=${columns.includes('diag')}` };
111|       }),
112|     );
113| 
114|     results.push(
115|       await check('exclusive_transaction', async () => {
116|         await exclusive(db, async (tx) => {
117|           await tx.runAsync("INSERT INTO kv (key, value) VALUES ('diag:commit', '1')");
118|         });
119|         try {
120|           await exclusive(db, async (tx) => {
121|             await tx.runAsync("INSERT INTO kv (key, value) VALUES ('diag:rollback', '1')");
122|             throw new Error('rollback on purpose');
123|           });
124|         } catch {
125|           // expected
126|         }
127|         const keys = (await db.getAllAsync<{ key: string }>("SELECT key FROM kv WHERE key LIKE 'diag:%' ORDER BY key")).map((r) => r.key);
128|         return { ok: keys.join(',') === 'diag:commit', detail: `rows=${keys.join(',') || 'none'}` };
129|       }),
130|     );
131| 
132|     results.push(
133|       await check('foreign_keys_in_exclusive_transaction', async () => {
134|         let inside = -1;
135|         await exclusive(db, async (tx) => {
136|           inside = (await tx.getFirstAsync<{ foreign_keys: number }>('PRAGMA foreign_keys'))?.foreign_keys ?? -1;
137|         });
138|         const outside = (await db.getFirstAsync<{ foreign_keys: number }>('PRAGMA foreign_keys'))?.foreign_keys ?? -1;
139|         // Informational: the app never relies on foreign keys being on (src/db/integrity.ts).
140|         return { ok: true, detail: `main=${outside} exclusive=${inside}` };
141|       }),
142|     );
143| 
144|     results.push(
145|       await check('delete_recipe_and_food', async () => {
146|         await exclusive(db, async (tx) => {
147|           await tx.execAsync(`
148|             INSERT INTO recipes (id, name, servings, created_at) VALUES (1, 'diag', 1, 0);
149|             INSERT INTO recipe_items (recipe_id, food_key, name, grams, kcal, protein, carbs, fat) VALUES (1, 'local:x', 'x', 1, 1, 0, 0, 0);
150|             INSERT INTO custom_foods (id, name, serving_label, serving_grams, kcal, protein, carbs, fat, created_at) VALUES (1, 'diag', '1', 1, 1, 0, 0, 0, 0);
151|             INSERT INTO favorites VALUES ('recipe:1', 0), ('custom:1', 0);
152|           `);
153|         });
154|         // The same statements as deleteRecipe and deleteCustomFood (src/db/repo.ts).
155|         await exclusive(db, async (tx) => {
156|           await tx.runAsync('DELETE FROM recipe_items WHERE recipe_id = ?', 1);
157|           await tx.runAsync('DELETE FROM recipes WHERE id = ?', 1);
158|           await tx.runAsync('DELETE FROM favorites WHERE food_key = ?', 'recipe:1');
159|         });
160|         await exclusive(db, async (tx) => {
161|           await tx.runAsync('DELETE FROM custom_foods WHERE id = ?', 1);
162|           await tx.runAsync('DELETE FROM favorites WHERE food_key = ?', 'custom:1');
163|         });
164|         const counts = await orphanCounts(db);
165|         const left = (await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM recipe_items'))?.n ?? -1;
166|         return { ok: noOrphans(counts) && left === 0, detail: `recipe_items=${left} orphans=${JSON.stringify(counts)}` };
167|       }),
168|     );
169| 
170|     results.push(
171|       await check('orphan_cleanup', async () => {
172|         await exclusive(db, async (tx) => {
173|           await tx.execAsync(`
174|             INSERT INTO recipe_items (recipe_id, food_key, name, grams, kcal, protein, carbs, fat) VALUES (99, 'local:x', 'x', 1, 1, 0, 0, 0);
175|             INSERT INTO saved_meal_items (saved_meal_id, food_key, name, grams, serving_label, quantity, kcal, protein, carbs, fat) VALUES (95, 'local:x', 'x', 1, '1', 1, 1, 0, 0, 0);
176|             INSERT INTO favorites VALUES ('recipe:98', 0), ('custom:97', 0);
177|             INSERT INTO kv VALUES ('recipeDraft:96', '{}');
178|             INSERT INTO custom_portions (food_key, label, grams, created_at) VALUES ('custom:94', 'x', 1, 0), ('recipe:93', 'x', 1, 0);
179|           `);
180|         });
181|         const before = await orphanCounts(db);
182|         await db.execAsync(ORPHAN_CLEANUP_SQL);
183|         const after = await orphanCounts(db);
184|         return {
185|           ok: Object.values(before).every((n) => n === 1) && noOrphans(after),
186|           detail: `before=${JSON.stringify(before)} after=${JSON.stringify(after)}`,
187|         };
188|       }),
189|     );
190| 
191|     results.push(
192|       await check('write_while_exclusive', async () => {
193|         // Why every write goes through one queue (src/db/index.ts): what a second write does meanwhile.
194|         let outcome = 'none';
195|         await exclusive(db, async (tx) => {
196|           await tx.runAsync("INSERT INTO kv (key, value) VALUES ('diag:held', '1')");
197|           const other = db.runAsync("INSERT INTO kv (key, value) VALUES ('diag:other', '1')").then(
198|             () => 'waited and wrote',
199|             (error: unknown) => `failed: ${message(error)}`,
200|           );
201|           outcome = await Promise.race([other, new Promise<string>((r) => setTimeout(() => r('still waiting after 1 s'), 1000))]);
202|         });
203|         return { ok: true, detail: outcome };
204|       }),
205|     );
206|   } finally {
207|     await db.closeAsync().catch(() => undefined);
208|     await deleteDatabaseAsync(SCRATCH).catch(() => undefined);
209|   }
210| 
211|   results.push(...(await deviceChecks()));
212|   return results;
213| }
214| 
215| /** Text to share: technical states only; a check that did not run says so. */
216| export function diagnosticsText(lines: { title: string; checks: DiagnosticCheck[] }[], header: string): string {
217|   return [
218|     header,
219|     ...lines.flatMap(({ title, checks }) => [
220|       ``,
221|       title,
222|       ...checks.map((c) => `${c.skipped ? 'NO EJECUTADO' : c.ok ? 'OK ' : 'FALLA'} ${c.id}: ${c.detail}`),
223|     ]),
224|   ].join('\n');
225| }
```

## Pruebas existentes (solo nombres, sin contenido)
- src/lib/__tests__/aiConsent.test.ts
- src/lib/__tests__/backup.test.ts
- src/lib/__tests__/backupExclusion.test.ts
- src/lib/__tests__/deleteAllData.test.ts
- src/lib/__tests__/deviceDataPolicy.test.ts

