import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Text } from '../components/typography';

import { HIGGSFIELD_ICONS, HIGGSFIELD_OBJECTS, TANDA3_OBJECTS } from '../components/approvedObjects';
import { Card, DecorImage, Divider, ListRow, PageHeader, Screen, SectionTitle, Small } from '../components/ui';
import { LEGAL_URLS } from '../config';
import { currentLocale } from '../i18n';
import { openPage } from '../lib/links';
import { font, spacing, useColors } from '../theme';

/*
 * «Qué sale de tu teléfono»: short sentences taken from docs/PRIVACIDAD.md (the data map). Where that map
 * is silent, this screen says nothing. The full policy is one tap away.
 */
const SECTIONS = [
  { title: 'privacyInfo.stayTitle', image: HIGGSFIELD_OBJECTS.privacy, items: ['stay1', 'stay2', 'stay3', 'stay4', 'stay5'] },
  { title: 'privacyInfo.leaveTitle', image: HIGGSFIELD_OBJECTS.privacy, items: ['leave1', 'leave2', 'leave3', 'leave4', 'leave5', 'leave6', 'leave7', 'leave8', 'leave9', 'leave10', 'leave11', 'leave12'] },
  { title: 'privacyInfo.backupTitle', image: TANDA3_OBJECTS.inv47.row, items: ['backup1', 'backup2', 'backup3', 'backup4'] },
] as const;

export default function PrivacyInfoScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <PageHeader eyebrow={t('privacyInfo.eyebrow')} title={t('privacyInfo.title')} subtitle={t('privacyInfo.intro')} />

      {SECTIONS.map((section) => (
        <View key={section.title} style={{ gap: spacing.sm }}>
          <SectionTitle>{t(section.title)}</SectionTitle>
          <Card style={{ borderLeftWidth: 4, borderLeftColor: c.brand, gap: spacing.md }}>
            {section.items.map((item) => (
              <View key={item} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md }}>
                <DecorImage source={section.image} size={44} />
                <Text style={{ flex: 1, color: c.text, fontSize: font.body, lineHeight: font.body * 1.5 }}>{t(`privacyInfo.${item}`)}</Text>
              </View>
            ))}
          </Card>
        </View>
      ))}

      <Small>{t('privacyInfo.mapNote')}</Small>
      <Card style={{ paddingVertical: spacing.xs }}>
        <ListRow icon="shield-checkmark-outline" image={HIGGSFIELD_ICONS.politica} title={t('privacyInfo.policy')} chevron onPress={() => void openPage(LEGAL_URLS.privacy(locale))} />
        <Divider />
        <ListRow icon="nutrition-outline" image={HIGGSFIELD_ICONS.fuentes} title={t('settings.foodData')} chevron onPress={() => void openPage(LEGAL_URLS.data(locale))} />
      </Card>
    </Screen>
  );
}
