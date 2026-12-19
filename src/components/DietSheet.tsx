/*
 * The coach plan's diet as an image to download (docs/codex/E5-imagen-dieta.md), laid out like Marcos's reference of
 * 18 Dec 2026: header (title, the person, goal and plan structure), meals × groups of days, key instructions and the
 * coach's signature. Dark petrol background, mint accents, white cards. Fixed width on every phone (SHEET_WIDTH dp, saved
 * at SHEET_PIXELS px wide): with a large text size the words wrap and the image grows taller, a food name is never cut.
 * No body photos: «Antes / Después» stay out of this first version (the reference's photos are off by default).
 */
import { Ionicons } from '@expo/vector-icons';
import { useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, Text, View, type TextStyle } from 'react-native';
import { currentLocale } from '../i18n';
import { dietPerson, dietTips, groupTitle, type DietSheetPage } from '../lib/dietSheet';
import type { PlanContent } from '../lib/planContent';
import type { Profile } from '../lib/types';
import { DISPLAY_FONT, FONT_FAMILY } from '../theme';
import { Button } from './ui';

export const SHEET_WIDTH = 420;
export const SHEET_PIXELS = 1260;

const C = {
  bg: '#0B2830',
  panel: '#103540',
  line: '#1F5361',
  mint: '#5EE2B4',
  text: '#F2F7F6',
  muted: '#B9CDCB',
  card: '#FFFFFF',
  ink: '#16232A',
} as const;

/** «40 g» never splits into «40» and «g» on two lines: a no-break space after each number. */
export const keepTogether = (amount: string) => amount.replace(/(\d)\s+/g, '$1\u00A0');

const MEAL_ICONS = ['sunny-outline', 'restaurant-outline', 'nutrition-outline', 'moon-outline', 'cafe-outline', 'fast-food-outline', 'pizza-outline', 'ice-cream-outline'] as const;

const sans = (size: number, weight: TextStyle['fontWeight'] = '400', color: string = C.text): TextStyle => ({ fontFamily: FONT_FAMILY, fontSize: size, lineHeight: Math.round(size * 1.3), fontWeight: weight, color });
const T = (p: { style: TextStyle; children: ReactNode; testID?: string }) => (
  <Text style={p.style} testID={p.testID}>
    {p.children}
  </Text>
);

function Pill({ label }: { label: string }) {
  return (
    <View style={{ alignSelf: 'flex-start', backgroundColor: C.mint, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 2 }}>
      <T style={sans(9, '700', C.bg)}>{label.toUpperCase()}</T>
    </View>
  );
}

function Check({ text }: { text: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 4, alignItems: 'flex-start' }}>
      <Ionicons name="checkmark" size={11} color={C.mint} style={{ marginTop: 1 }} />
      <View style={{ flexShrink: 1 }}>
        <T style={sans(9.5)}>{text}</T>
      </View>
    </View>
  );
}

type SheetProps = { plan: PlanContent; page: DietSheetPage; profile: Profile | null; coachName: string };

/** One image. Its words are plain text, so screen readers read the preview too. */
export function DietSheetPageView({ plan, page, profile, coachName }: SheetProps) {
  const { t } = useTranslation();
  const locale = currentLocale();
  const person = dietPerson(profile, locale);
  const tips = dietTips(plan.notes);
  const mealsPerDay = page.rows.length;
  const facts = [person.age !== undefined ? t('myPlan.dietSheet.age', { count: person.age }) : '', person.height ?? '', person.weight ?? ''].filter(Boolean);
  const structure = [
    t('myPlan.dietSheet.mealsPerDay', { count: mealsPerDay }),
    plan.v === 2 && plan.weeks ? t('myPlan.dietSheet.weeks', { count: plan.weeks }) : '',
    page.groups.length > 1 ? t('myPlan.dietSheet.menus', { count: page.groups.length }) : '',
    page.pages > 1 ? t('myPlan.dietSheet.page', { n: page.page, total: page.pages }) : '',
  ].filter(Boolean);
  const firstCol = 92;

  return (
    <View style={{ width: SHEET_WIDTH, backgroundColor: C.bg, padding: 14, gap: 12 }}>
      {/* Header */}
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1.25, gap: 4 }}>
          <T style={{ fontFamily: DISPLAY_FONT, fontSize: 21, lineHeight: 24, fontWeight: '700', color: C.text }}>{t('myPlan.dietSheet.title1')}</T>
          <T style={{ fontFamily: DISPLAY_FONT, fontSize: 21, lineHeight: 24, fontStyle: 'italic', fontWeight: '600', color: C.mint }}>{t('myPlan.dietSheet.title2')}</T>
          <View style={{ height: 2, width: 64, backgroundColor: C.mint, marginVertical: 2 }} />
          {person.name ? <T style={sans(19, '700')}>{person.name.toUpperCase()}</T> : null}
          {facts.length ? <T style={sans(9.5, '400', C.muted)}>{facts.join('  ·  ')}</T> : null}
        </View>
        <View style={{ flex: 1, gap: 6 }}>
          <Pill label={t('myPlan.dietSheet.goal')} />
          <T style={sans(10)}>{plan.title}</T>
          <Pill label={t('myPlan.dietSheet.structure')} />
          {structure.map((s, i) => (
            <Check key={i} text={s} />
          ))}
        </View>
      </View>

      {/* Meals × groups of days */}
      <View style={{ borderWidth: 1, borderColor: C.line, borderRadius: 10, overflow: 'hidden' }}>
        <View style={{ flexDirection: 'row', backgroundColor: C.panel }}>
          <View style={{ width: firstCol, padding: 6, justifyContent: 'center' }}>
            <T style={sans(10, '700', C.mint)}>{t('myPlan.dietSheet.mealHeader').toUpperCase()}</T>
          </View>
          {page.groups.map((g, i) => {
            const head = groupTitle(g.labels);
            return (
              <View key={i} style={{ flex: 1, padding: 6, borderLeftWidth: 1, borderColor: C.line, alignItems: 'center' }}>
                <T style={{ ...sans(9.5, '700'), textAlign: 'center' }}>{head.title.toUpperCase()}</T>
                {head.short ? <T style={{ ...sans(9, '400', C.muted), textAlign: 'center' }}>{`(${head.short})`}</T> : null}
              </View>
            );
          })}
        </View>
        {page.rows.map((row, r) => (
          <View key={r} style={{ flexDirection: 'row', borderTopWidth: 1, borderColor: C.line }}>
            <View style={{ width: firstCol, padding: 6, gap: 2, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name={MEAL_ICONS[r % MEAL_ICONS.length]} size={16} color={C.mint} />
              <T style={{ ...sans(9.5, '700', C.mint), textAlign: 'center' }}>{t('myPlan.dietSheet.meal', { n: r + 1 })}</T>
              <T style={{ ...sans(9.5, '600'), textAlign: 'center' }}>{row}</T>
            </View>
            {page.groups.map((g, i) => {
              const meal = g.meals[r];
              return (
                <View key={i} style={{ flex: 1, padding: 5, borderLeftWidth: 1, borderColor: C.line }}>
                  <View style={{ flex: 1, backgroundColor: C.card, borderRadius: 8, padding: 6, gap: 2 }}>
                    {meal ? (
                      <>
                        {meal.name !== row ? <T style={sans(8.5, '700', C.ink)}>{meal.name}</T> : null}
                        {meal.items.map((it, k) => (
                          <T key={k} style={sans(9, '400', C.ink)}>{`• ${it.food}${it.amount ? ` ${keepTogether(it.amount)}` : ''}`}</T>
                        ))}
                        {meal.note ? <T style={sans(8, '400', '#4B5B61')}>{meal.note}</T> : null}
                      </>
                    ) : (
                      <T style={sans(9, '400', '#4B5B61')}>{'—'}</T>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        ))}
      </View>

      {/* Key instructions and signature */}
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <View style={{ flex: 1.4, gap: 4 }}>
          {tips.length ? (
            <>
              <Pill label={t('myPlan.dietSheet.tips')} />
              {tips.map((s, i) => (
                <Check key={i} text={s} />
              ))}
            </>
          ) : null}
        </View>
        <View style={{ flex: 1, alignItems: 'center', gap: 2 }}>
          <T style={{ fontFamily: DISPLAY_FONT, fontSize: 18, lineHeight: 22, fontStyle: 'italic', color: C.mint, textAlign: 'center' }}>{t('myPlan.dietSheet.coach', { name: coachName })}</T>
          <View style={{ height: 2, width: 80, backgroundColor: C.mint }} />
          <T style={sans(8.5, '400', C.muted)}>{t('myPlan.dietSheet.brand')}</T>
        </View>
      </View>
    </View>
  );
}

type Props = { plan: PlanContent; pages: DietSheetPage[]; profile: Profile | null; coachName: string; date: string };

/** The preview of each image (scrolls sideways on a narrow phone) and its own «Descargar» button. */
export function DietSheet({ plan, pages, profile, coachName, date }: Props) {
  const { t } = useTranslation();
  const refs = useRef<(View | null)[]>([]);
  const heights = useRef<number[]>([]);
  const pending = useRef(false);
  const [busy, setBusy] = useState<number | null>(null);
  const [notice, setNotice] = useState<{ page: number; text: string } | null>(null);

  const download = async (i: number) => {
    const view = refs.current[i];
    if (pending.current || !view) return;
    pending.current = true;
    setBusy(i);
    setNotice(null);
    try {
      // Native modules load only on an explicit download (as in DietImage).
      // eslint-disable-next-line @typescript-eslint/no-require-imports -- loaded only when the person downloads
      const { saveDietImage } = require('../lib/saveDietImage') as typeof import('../lib/saveDietImage');
      const h = heights.current[i];
      const size = h ? { width: SHEET_PIXELS, height: Math.round((h * SHEET_PIXELS) / SHEET_WIDTH) } : undefined;
      const name = pages.length > 1 ? `${date}-dieta-${i + 1}` : `${date}-dieta`;
      const result = await saveDietImage(view, name, t('myPlan.dietSheet.download'), size);
      if (result !== 'handedOff') setNotice({ page: i, text: t(`myPlan.dietSheet.${result}`) });
    } catch {
      setNotice({ page: i, text: t('myPlan.dietSheet.error') });
    } finally {
      pending.current = false;
      setBusy(null);
    }
  };

  return (
    <View style={{ gap: 12 }}>
      {pages.map((p, i) => (
        <View key={p.page} style={{ gap: 8 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View
              ref={(v) => {
                refs.current[i] = v;
              }}
              collapsable={false}
              testID={`diet-sheet-${p.page}`}
              onLayout={(e) => {
                heights.current[i] = e.nativeEvent.layout.height;
              }}
            >
              <DietSheetPageView plan={plan} page={p} profile={profile} coachName={coachName} />
            </View>
          </ScrollView>
          <Button
            variant="secondary"
            icon="download-outline"
            title={pages.length > 1 ? t('myPlan.dietSheet.downloadPage', { n: p.page, total: p.pages }) : t('myPlan.dietSheet.download')}
            loading={busy === i}
            disabled={busy !== null}
            onPress={() => void download(i)}
          />
          {notice?.page === i && (
            <View accessibilityLiveRegion="polite">
              <Text>{notice.text}</Text>
            </View>
          )}
        </View>
      ))}
    </View>
  );
}
