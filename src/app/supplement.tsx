import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Platform, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SupplementCategoryIcon } from '../components/SupplementCategoryIcon';
import { approvedSupplementPhoto } from '../components/supplementImages';
import {
  BodyText,
  Meta,
  SuppButton,
  SuppH2,
  SuppHeader,
  SuppHeading,
  SuppLink,
  SuppList,
  SuppNotice,
  SuppPhoto,
  SuppSection,
  sz,
  useSuppMetrics,
} from '../components/supplementsEditorial';
import { Text } from '../components/typography';
import { currentLocale } from '../i18n';
import { openPage } from '../lib/links';
import { useSupplementsTaking } from '../lib/useSupplementsTaking';
import { allSupplements, supplementById } from '../lib/supplementCatalog';
import { citationTitle, displaySubtitle, distinctNames, evidenceRow, isEvidenceFirst, isPdfUrl, linkSuffixKey, keepCitationTail, keepGroups, latinNames, primarySource, shownAka, sourceType, splitItalic, splitTitle, type SourceType } from '../lib/supplementDisplay';
import { isDsldSearchUrl, isManufacturerOnly, relatedSupplements, sourceDisplayName, supplementName, type Supplement, type SupplementSource } from '../lib/supplements';
import { CONTENT_MAX_WIDTH, useColors } from '../theme';

const SOURCE_TYPE_KEY: Record<SourceType, string> = {
  label: 'supplements.ed.sourceTypeLabel',
  publication: 'supplements.ed.sourceTypePublication',
  document: 'supplements.ed.sourceTypeDocument',
};

/** Text with the entry's scientific names in italics. */
function RichText({ text, names }: { text: string; names: readonly string[] }) {
  return (
    <BodyText>
      {splitItalic(text, names).map((p, i) => (
        <Text key={i} style={p.italic ? { fontStyle: 'italic' } : undefined}>
          {p.italic ? p.text : keepGroups(p.text)}
        </Text>
      ))}
    </BodyText>
  );
}

/** The warning card of a risk-flagged entry (point 30): first thing under the title, with the anti-doping note. */
function RiskCard({ risk }: { risk: NonNullable<Supplement['risk']> }) {
  const { t } = useTranslation();
  const c = useColors();
  const k = risk === 'prohibido-dopaje' ? 'banned' : 'high';
  const title = t(`supplements.risk.${k}.title`);
  const body = t(`supplements.risk.${k}.body`);
  const doping = t('supplements.risk.antidoping');
  return (
    <View
      testID="supplement-risk-card"
      accessible
      accessibilityRole="alert"
      accessibilityLabel={`${title}. ${body} ${doping}`}
      style={{ borderWidth: 2, borderColor: c.edPeach, borderRadius: 13, backgroundColor: c.edCard, padding: 16, gap: 10, marginBottom: 24 }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
        <Ionicons name="warning-outline" size={24} color={c.edPeach} accessibilityElementsHidden importantForAccessibility="no" />
        <Text style={{ flex: 1, minWidth: 0, color: c.text, fontSize: sz(18), lineHeight: sz(25), fontWeight: '700' }}>{title}</Text>
      </View>
      <BodyText>{body}</BodyText>
      <Meta>{doping}</Meta>
    </View>
  );
}

/** «Relacionados» (point 43): up to four entries of the same category, never a risk-flagged one. */
function Related({ items, locale }: { items: readonly Supplement[]; locale: 'es' | 'en' }) {
  const { t } = useTranslation();
  const c = useColors();
  if (items.length === 0) return null;
  return (
    <SuppSection title={t('supplements.relatedTitle')}>
      <View testID="supplement-related">
        {items.map((e, i) => (
          <Pressable
            key={e.id}
            onPress={() => router.push({ pathname: '/supplement', params: { id: e.id } })}
            accessibilityRole="button"
            accessibilityLabel={t('supplements.ed.openEntry', { name: supplementName(e, locale) })}
            style={({ pressed }) => ({ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: c.edBorder, opacity: pressed ? 0.7 : 1 })}
          >
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={{ color: c.text, fontSize: sz(16), lineHeight: sz(22), fontWeight: '600' }}>{supplementName(e, locale)}</Text>
              <Meta>{t(`supplements.evidence.${e.evidence}`)}</Meta>
            </View>
            <Ionicons name="arrow-forward" size={20} color={c.edPeach} accessibilityElementsHidden importantForAccessibility="no" />
          </Pressable>
        ))}
      </View>
    </SuppSection>
  );
}

/**
 * «Lo tomo» (point 44): marks the entry in the person's own list, kept only on this phone. Hidden when this phone has no profile
 * owner to keep a list for, and while it loads. A risk-flagged entry can be marked too: a doctor needs to see it.
 */
function TakeToggle({ id, name }: { id: string; name: string }) {
  const { t } = useTranslation();
  const c = useColors();
  const { state, setTaking } = useSupplementsTaking();
  if (state === null || state === 'unavailable') return null;
  const on = state.ids.includes(id);
  return (
    <View style={{ marginBottom: 24, gap: 4 }}>
      <Pressable
        testID="supplement-take-toggle"
        onPress={() => void setTaking(id, !on)}
        accessibilityRole="switch"
        accessibilityLabel={t('supplements.mine.takeA11y', { name })}
        accessibilityState={{ checked: on }}
        style={({ pressed }) => ({ minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, borderRadius: 13, borderWidth: on ? 2 : 1, borderColor: on ? c.edPeach : c.edBorder, backgroundColor: c.edCard, opacity: pressed ? 0.8 : 1 })}
      >
        <Ionicons name={on ? 'checkbox' : 'square-outline'} size={26} color={on ? c.edPeach : c.text} accessibilityElementsHidden importantForAccessibility="no" />
        <Text style={{ flex: 1, color: c.text, fontSize: sz(17), lineHeight: sz(23), fontWeight: '600' }}>{t('supplements.mine.take')}</Text>
      </Pressable>
      {on ? (
        <Pressable
          testID="supplement-open-mine"
          onPress={() => router.push('/my-supplements')}
          accessibilityRole="button"
          accessibilityLabel={t('supplements.mine.open')}
          style={({ pressed }) => ({ minHeight: 48, justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}
        >
          <Meta style={{ textDecorationLine: 'underline' }}>{t('supplements.mine.open')}</Meta>
        </Pressable>
      ) : null}
    </View>
  );
}

/** One entry: the design's template (approved 27 Nov 2026), filled from the catalog. The same screen serves every supplement. */
export default function SupplementScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { pad, narrow } = useSuppMetrics();
  const locale = currentLocale();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const s = typeof id === 'string' ? supplementById(id) : undefined;

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/supplements'));
  const content = {
    width: '100%' as const,
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: 'center' as const,
    paddingHorizontal: pad,
    paddingTop: narrow ? 18 : 20,
    paddingBottom: 32 + insets.bottom,
  };
  const accentLine = { color: c.edPeach, fontSize: sz(16), lineHeight: sz(23), fontWeight: '600' as const };

  if (!s) {
    return (
      <View style={{ flex: 1, backgroundColor: c.edBackground }}>
        <Stack.Screen options={{ headerShown: false }} />
        <SuppHeader onBack={goBack} />
        <ScrollView contentContainerStyle={[content, { gap: 16 }]}>
          <SuppH2>{t('supplements.notFound')}</SuppH2>
          <SuppButton title={t('supplements.backToList')} onPress={() => router.replace('/supplements')} />
        </ScrollView>
      </View>
    );
  }

  const names = latinNames(s);
  const photo = approvedSupplementPhoto(s.id);
  const first = isEvidenceFirst(s.id);
  const { title, subtitle: nameSubtitle } = splitTitle(supplementName(s, locale));
  const { subtitle, names: subtitleNames, namesFirst } = displaySubtitle(s.id, locale, { subtitle: nameSubtitle, names });
  const row = evidenceRow(s.id, s.evidence, locale);
  const evidenceSource = primarySource(s);
  const doseSource = s.dose ? s.sources.find((x) => x.url === s.dose?.source) : undefined;
  const related = relatedSupplements(allSupplements(), s, locale);

  const sourceNames = distinctNames(s.sources.map((src) => citationTitle(s.id, src.url, locale, sourceDisplayName(src, t, locale))));
  const sourceLink = (src: SupplementSource) => {
    const name = sourceNames[s.sources.indexOf(src)] ?? sourceDisplayName(src, t, locale);
    const pdf = isPdfUrl(src.url);
    return (
      <SuppLink
        label={pdf ? `${keepCitationTail(name)}${t('supplements.ed.pdfSuffix')}` : keepCitationTail(name)}
        accessibilityLabel={t('supplements.sourceA11y', { name }) + t(linkSuffixKey(pdf, Platform.OS))}
        onPress={() => void openPage(src.url)}
      />
    );
  };

  const optional: { key: string; title: string; items?: readonly string[]; text?: string }[] = [];
  if (s.howToTake) optional.push({ key: 'how', title: t('supplements.howToTakeTitle'), text: s.howToTake[locale] });
  if (s.sideEffects) optional.push({ key: 'side', title: t('supplements.sideEffectsTitle'), items: s.sideEffects[locale] });
  if (s.interactions) optional.push({ key: 'inter', title: t('supplements.interactionsTitle'), items: s.interactions[locale] });
  if (s.foods) optional.push({ key: 'foods', title: t('supplements.foodsTitle'), text: s.foods[locale] });
  if (s.forms) optional.push({ key: 'forms', title: t('supplements.formsTitle'), text: s.forms[locale] });

  const aka = shownAka(s, locale);
  const terms =
    aka.length > 0 ? (
      <Meta>
        {t('supplements.ed.searchTerms')}
        {splitItalic(aka.join(', '), names).map((p, i) => (
          <Text key={i} style={p.italic ? { fontStyle: 'italic' } : undefined}>
            {p.italic ? p.text : keepGroups(p.text)}
          </Text>
        ))}
      </Meta>
    ) : null;

  const whatSection = (
    <SuppSection title={t('supplements.whatTitle')}>
      <RichText text={s.what[locale]} names={names} />
    </SuppSection>
  );

  const evidenceSection = (
    <SuppSection title={row ? '' : t('supplements.evidenceTitle')} hideTitle={!!row}>
      {row ? (
        <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
          <SuppH2 style={{ flexShrink: 1 }}>{row.title}</SuppH2>
          <Text accessibilityRole="text" style={accentLine}>
            {row.level}
          </Text>
        </View>
      ) : (
        <Text accessibilityRole="text" style={accentLine}>
          {t(`supplements.evidence.${s.evidence}`)}
        </Text>
      )}
      <BodyText>{s.evidenceNote[locale]}</BodyText>
      {sourceLink(evidenceSource)}
      <Meta>{t('supplements.ed.levelNote')}</Meta>
    </SuppSection>
  );

  // An entry under professional review shows no amounts at all (audit T06–T10): the amount text is not
  // yet backed by its cited source.
  const doseSection = s.inReview ? (
    <SuppSection title={t('supplements.ed.inReviewTitle')} rules>
      <BodyText style={{ fontWeight: '600' }}>{t('supplements.ed.inReviewBody')}</BodyText>
    </SuppSection>
  ) : s.dose ? (
    <SuppSection title={t(`supplements.ed.doseTitleKind.${s.dose.kind}`)} rules>
      {s.dose.kind === 'reference' ? (
        <Text accessibilityRole="text" style={accentLine}>
          {t(`supplements.doseKind.${s.dose.kind}`)}
        </Text>
      ) : null}
      <BodyText style={{ fontWeight: '600' }}>{s.dose.text[locale]}</BodyText>
      <Meta>
        {doseSource?.kind === 'fabricante'
          ? t('supplements.ed.doseNoteLabel')
          : t('supplements.doseNote', { source: doseSource ? sourceDisplayName(doseSource, t, locale) : '' })}
      </Meta>
      {/* A DSLD search page lists many labels, so «the linked label» would not be true there (point 28). */}
      {s.dose.kind === 'label' ? <Meta>{t(doseSource && isDsldSearchUrl(doseSource.url) ? 'supplements.ed.doseLabelSearch' : 'supplements.ed.doseLabelLinked')}</Meta> : null}
      {doseSource ? sourceLink(doseSource) : null}
    </SuppSection>
  ) : null;

  const cautionsSection = (
    <SuppSection title={t('supplements.cautionsTitle')} accent>
      <SuppList items={s.cautions[locale]} />
    </SuppSection>
  );

  const manufacturerLine = isManufacturerOnly(s) ? (
    <Text accessibilityRole="text" style={[accentLine, { borderLeftWidth: 2, borderLeftColor: c.edPeach, paddingLeft: 14, marginBottom: 24 }]}>
      {t('supplements.manufacturerBadge')}
    </Text>
  ) : null;

  // Without an approved photograph: the category icon (point 46) beside the approved «Sin fotografía individual.» line.
  const noPhoto = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 24 }}>
      <SupplementCategoryIcon category={s.category} size={40} />
      <Meta style={{ flex: 1, minWidth: 0 }}>{t('supplements.ed.noPhoto')}</Meta>
    </View>
  );

  const riskCard = s.risk ? <RiskCard risk={s.risk} /> : null;
  const coachLine = <Meta style={{ marginBottom: 8 }}>{t('supplements.coachLine')}</Meta>;

  const tail = (
    <>
      <SuppSection title={t('supplements.usedForTitle')}>
        <SuppList items={s.usedFor[locale]} />
      </SuppSection>

      {optional.map((o) => (
        <SuppSection key={o.key} title={o.title}>
          {o.items ? <SuppList items={o.items} /> : <RichText text={o.text ?? ''} names={names} />}
        </SuppSection>
      ))}
    </>
  );

  const sourcesAndExit = (
    <>
      <SuppSection title={t('supplements.sourcesTitle')}>
        <View>
          {s.sources.map((src, i) => (
            <View key={i} style={i > 0 ? { marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: c.edBorder } : undefined}>
              <Meta>{t(SOURCE_TYPE_KEY[sourceType(src)])}</Meta>
              {sourceLink(src)}
            </View>
          ))}
        </View>
      </SuppSection>

      <Related items={related} locale={locale} />

      <SuppButton title={t('supplements.ed.exploreMore')} onPress={goBack} />

      {/* Point 45: a discreet pointer to the coaches. No product, no sale. */}
      <Pressable
        testID="supplement-ask-coach"
        onPress={() => router.push('/coach')}
        accessibilityRole="button"
        accessibilityLabel={t('supplements.askCoachA11y')}
        style={({ pressed }) => ({ minHeight: 48, justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}
      >
        <Meta style={{ textDecorationLine: 'underline' }}>{t('supplements.askCoachLine')}</Meta>
      </Pressable>
    </>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.edBackground }}>
      <Stack.Screen options={{ headerShown: false }} />
      <SuppHeader onBack={goBack} />
      <ScrollView testID="supplement-scroll" contentContainerStyle={content}>
        {first ? (
          <>
            {/* Designs 39-42: title, subtitle, the short medical line and the photograph (or its absence), then the evidence. */}
            <SuppHeading
              eyebrow={`${t('supplements.title')} / ${t(`supplements.category.${s.category}`)}`}
              title={title}
              lede={
                subtitle || subtitleNames.length > 0 ? (
                  <Meta>
                    {namesFirst ? null : subtitle}
                    {!namesFirst && subtitle && subtitleNames.length > 0 ? ' · ' : ''}
                    {subtitleNames.map((n, i) => (
                      <Text key={n} style={{ fontStyle: 'italic' }}>
                        {i > 0 ? ', ' : ''}
                        {n}
                      </Text>
                    ))}
                    {namesFirst && subtitle && subtitleNames.length > 0 ? ' · ' : ''}
                    {namesFirst ? subtitle : null}
                  </Meta>
                ) : undefined
              }
            />
            {riskCard}
            <Meta>{t('supplements.ed.noticeLabel')}</Meta>
            {coachLine}
            {photo ? (
              <View style={{ marginTop: 8 }}>
                <SuppPhoto source={photo.large} caption={t('supplements.ed.photoCaption')} />
              </View>
            ) : (
              noPhoto
            )}
            {manufacturerLine}
            <TakeToggle id={s.id} name={supplementName(s, locale)} />
            <View style={{ gap: 24 }}>
              {evidenceSection}
              {whatSection}
              {doseSection}
              {cautionsSection}
              <SuppNotice label={t('supplements.ed.noticeFullLabel')} flush />
              {terms}
              {tail}
              {sourcesAndExit}
            </View>
          </>
        ) : (
          <>
            <SuppHeading eyebrow={t(`supplements.category.${s.category}`)} title={supplementName(s, locale)} />
            {terms ? <View style={{ marginTop: -8, marginBottom: 20 }}>{terms}</View> : null}
            {riskCard}
            {coachLine}
            <SuppNotice />
            {photo ? (
              <View style={{ marginTop: 8 }}>
                <SuppPhoto source={photo.large} caption={t('supplements.ed.photoCaption')} />
              </View>
            ) : (
              noPhoto
            )}
            {manufacturerLine}
            <TakeToggle id={s.id} name={supplementName(s, locale)} />
            <View style={{ gap: 24 }}>
              {whatSection}
              {evidenceSection}
              {doseSection}
              {cautionsSection}
              {tail}
              {sourcesAndExit}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}
