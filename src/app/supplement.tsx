import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SUPPLEMENT_PHOTOS } from '../components/supplementImages';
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
import { supplementById } from '../lib/supplementCatalog';
import { isPdfUrl, keepQuantities, latinNames, primarySource, sourceType, splitItalic, type SourceType } from '../lib/supplementDisplay';
import { isManufacturerOnly, sourceDisplayName, type SupplementSource } from '../lib/supplements';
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
          {p.text}
        </Text>
      ))}
    </BodyText>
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
  const photo = SUPPLEMENT_PHOTOS[s.id];
  const evidenceSource = primarySource(s);
  const doseSource = s.dose ? s.sources.find((x) => x.url === s.dose?.source) : undefined;

  const sourceLink = (src: SupplementSource) => {
    const name = sourceDisplayName(src, t);
    const pdf = isPdfUrl(src.url);
    return (
      <SuppLink
        label={pdf ? `${name} · PDF` : name}
        accessibilityLabel={t('supplements.sourceA11y', { name }) + t(pdf ? 'supplements.ed.pdfNewTab' : 'supplements.ed.newTab')}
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

  return (
    <View style={{ flex: 1, backgroundColor: c.edBackground }}>
      <Stack.Screen options={{ headerShown: false }} />
      <SuppHeader onBack={goBack} />
      <ScrollView testID="supplement-scroll" contentContainerStyle={content}>
        <SuppHeading eyebrow={t(`supplements.category.${s.category}`)} title={s.name[locale]} />
        {s.aka && s.aka.length > 0 ? (
          <Meta style={{ marginTop: -8, marginBottom: 20 }}>
            {t('supplements.ed.searchTerms')}
            {splitItalic(s.aka.join(', '), names).map((p, i) => (
              <Text key={i} style={p.italic ? { fontStyle: 'italic' } : undefined}>
                {p.text}
              </Text>
            ))}
          </Meta>
        ) : null}
        <SuppNotice />
        {photo ? (
          <View style={{ marginTop: 8 }}>
            <SuppPhoto source={photo.large} caption={t('supplements.ed.photoCaption')} />
          </View>
        ) : (
          <Meta style={{ marginBottom: 24 }}>{t('supplements.ed.noPhoto')}</Meta>
        )}
        {isManufacturerOnly(s) ? (
          <Text accessibilityRole="text" style={[accentLine, { borderLeftWidth: 2, borderLeftColor: c.edPeach, paddingLeft: 14, marginBottom: 24 }]}>
            {t('supplements.manufacturerBadge')}
          </Text>
        ) : null}

        <View style={{ gap: 24 }}>
          <SuppSection title={t('supplements.whatTitle')}>
            <RichText text={s.what[locale]} names={names} />
          </SuppSection>

          <SuppSection title={t('supplements.evidenceTitle')}>
            <Text accessibilityRole="text" style={accentLine}>
              {t(`supplements.evidence.${s.evidence}`)}
            </Text>
            <BodyText>{s.evidenceNote[locale]}</BodyText>
            {sourceLink(evidenceSource)}
            <Meta>{t('supplements.ed.levelNote')}</Meta>
          </SuppSection>

          {s.dose ? (
            <SuppSection title={t(`supplements.ed.doseTitleKind.${s.dose.kind}`)} rules>
              {s.dose.kind === 'reference' ? (
                <Text accessibilityRole="text" style={accentLine}>
                  {t(`supplements.doseKind.${s.dose.kind}`)}
                </Text>
              ) : null}
              <BodyText style={{ fontWeight: '600' }}>{keepQuantities(s.dose.text[locale])}</BodyText>
              <Meta>
                {doseSource?.kind === 'fabricante'
                  ? t('supplements.ed.doseNoteLabel')
                  : t('supplements.doseNote', { source: doseSource ? sourceDisplayName(doseSource, t) : '' })}
              </Meta>
              {s.dose.kind === 'label' ? <Meta>{t('supplements.ed.doseLabelLinked')}</Meta> : null}
              {doseSource ? sourceLink(doseSource) : null}
            </SuppSection>
          ) : null}

          <SuppSection title={t('supplements.cautionsTitle')} accent>
            <SuppList items={s.cautions[locale]} />
          </SuppSection>

          <SuppSection title={t('supplements.usedForTitle')}>
            <SuppList items={s.usedFor[locale]} />
          </SuppSection>

          {optional.map((o) => (
            <SuppSection key={o.key} title={o.title}>
              {o.items ? <SuppList items={o.items} /> : <RichText text={o.text ?? ''} names={names} />}
            </SuppSection>
          ))}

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

          <SuppButton title={t('supplements.ed.exploreMore')} onPress={goBack} />
        </View>
      </ScrollView>
    </View>
  );
}
