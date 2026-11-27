import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Image, View } from 'react-native';

import { SupplementCategoryIcon } from '../components/SupplementCategoryIcon';
import { supplementPhoto } from '../components/supplementImages';
import { SupplementNotice } from '../components/SupplementNotice';
import { Text } from '../components/typography';
import { Body, Button, Card, EmptyState, PageHeader, Screen, SectionTitle } from '../components/ui';
import { currentLocale } from '../i18n';
import { openPage } from '../lib/links';
import { supplementById } from '../lib/supplementCatalog';
import { isManufacturerOnly, sourceDisplayName } from '../lib/supplements';
import { font, spacing, useColors } from '../theme';

/** A plain list. Each bullet is one line of text; the dot is decorative. */
function Bullets({ items }: { items: string[] }) {
  const c = useColors();
  return (
    <View style={{ gap: spacing.sm }}>
      {items.map((item, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' }}>
          <Text accessibilityElementsHidden importantForAccessibility="no" style={{ color: c.primary, fontSize: font.body, lineHeight: Math.round(font.body * 1.5) }}>
            •
          </Text>
          <Text style={{ flex: 1, color: c.text, fontSize: font.body, lineHeight: Math.round(font.body * 1.5) }}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

/**
 * One supplement: what it is, what people use it for, what the evidence says, precautions and the
 * official sources. The reference amount, when the entry has one, always says its source and that it is not personal advice.
 */
export default function SupplementScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const s = typeof id === 'string' ? supplementById(id) : undefined;

  if (!s) {
    return (
      <Screen>
        <Stack.Screen options={{ title: '' }} />
        <EmptyState
          icon="help-circle-outline"
          text={t('supplements.notFound')}
          action={{ title: t('supplements.backToList'), onPress: () => router.replace('/supplements'), icon: 'arrow-back-outline' }}
        />
      </Screen>
    );
  }

  const otherNames = s.aka?.join(', ');
  const doseSource = s.sources.find((x) => x.url === s.dose?.source);
  const photo = supplementPhoto(s.id, s.category);

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <PageHeader eyebrow={t(`supplements.category.${s.category}`)} title={s.name[locale]} subtitle={otherNames ? t('supplements.otherNames', { names: otherNames }) : undefined} />
      {/* Decorative: the name is already the title. A generic illustration when delivered, else the category icon. */}
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ padding: spacing.md, borderRadius: 20, backgroundColor: c.surfaceAlt, alignItems: 'center' }}>
        {photo ? (
          <Image accessible={false} source={photo.large} resizeMode="cover" style={{ width: '100%', aspectRatio: 1, maxWidth: 360, borderRadius: 16 }} />
        ) : (
          <View style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' }}>
            <SupplementCategoryIcon category={s.category} size={72} />
          </View>
        )}
      </View>
      <SupplementNotice />
      {isManufacturerOnly(s) ? (
        <Card style={{ borderColor: c.primary, borderWidth: 1 }}>
          <Text accessibilityRole="text" style={{ color: c.text, fontSize: font.body, fontWeight: '700' }}>{t('supplements.manufacturerBadge')}</Text>
        </Card>
      ) : null}

      <Card style={{ gap: spacing.md }}>
        <SectionTitle>{t('supplements.whatTitle')}</SectionTitle>
        <Body>{s.what[locale]}</Body>
      </Card>

      <Card style={{ gap: spacing.md }}>
        <SectionTitle>{t('supplements.usedForTitle')}</SectionTitle>
        <Bullets items={s.usedFor[locale]} />
      </Card>

      <Card style={{ gap: spacing.md }}>
        <SectionTitle>{t('supplements.evidenceTitle')}</SectionTitle>
        <Text accessibilityRole="text" style={{ color: c.text, fontSize: font.body, fontWeight: '700' }}>
          {t(`supplements.evidence.${s.evidence}`)}
        </Text>
        <Body>{s.evidenceNote[locale]}</Body>
      </Card>

      {s.dose ? (
        <Card style={{ backgroundColor: c.surfaceAlt, gap: spacing.md }}>
          <SectionTitle>{t('supplements.doseTitle')}</SectionTitle>
          <Text accessibilityRole="text" style={{ color: c.text, fontSize: font.body, fontWeight: '700' }}>
            {t(`supplements.doseKind.${s.dose.kind}`)}
          </Text>
          <Body>{s.dose.text[locale]}</Body>
          <Body>{t('supplements.doseNote', { source: doseSource ? sourceDisplayName(doseSource, t) : '' })}</Body>
        </Card>
      ) : null}

      {s.howToTake ? (
        <Card style={{ gap: spacing.md }}>
          <SectionTitle>{t('supplements.howToTakeTitle')}</SectionTitle>
          <Body>{s.howToTake[locale]}</Body>
        </Card>
      ) : null}

      {s.sideEffects ? (
        <Card style={{ gap: spacing.md }}>
          <SectionTitle>{t('supplements.sideEffectsTitle')}</SectionTitle>
          <Bullets items={s.sideEffects[locale]} />
        </Card>
      ) : null}

      {s.interactions ? (
        <Card style={{ gap: spacing.md }}>
          <SectionTitle>{t('supplements.interactionsTitle')}</SectionTitle>
          <Bullets items={s.interactions[locale]} />
        </Card>
      ) : null}

      {s.foods ? (
        <Card style={{ gap: spacing.md }}>
          <SectionTitle>{t('supplements.foodsTitle')}</SectionTitle>
          <Body>{s.foods[locale]}</Body>
        </Card>
      ) : null}

      {s.forms ? (
        <Card style={{ gap: spacing.md }}>
          <SectionTitle>{t('supplements.formsTitle')}</SectionTitle>
          <Body>{s.forms[locale]}</Body>
        </Card>
      ) : null}

      <Card style={{ backgroundColor: c.primarySoft, borderColor: c.primary, gap: spacing.md }}>
        <SectionTitle>{t('supplements.cautionsTitle')}</SectionTitle>
        <Bullets items={s.cautions[locale]} />
      </Card>

      <Card style={{ gap: spacing.md }}>
        <SectionTitle>{t('supplements.sourcesTitle')}</SectionTitle>
        {s.sources.map((src, i) => (
          <Button
            key={i}
            title={sourceDisplayName(src, t)}
            variant="secondary"
            icon="open-outline"
            accessibilityLabel={t('supplements.sourceA11y', { name: sourceDisplayName(src, t) })}
            onPress={() => void openPage(src.url)}
          />
        ))}
      </Card>

    </Screen>
  );
}
