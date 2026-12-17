import { useTranslation } from 'react-i18next';
import { Platform, View } from 'react-native';
import { EdPanel, EdSubScreen } from '../components/edSubScreen';
import { Text } from '../components/typography';

import { HIGGSFIELD_ICONS, HIGGSFIELD_OBJECTS, TANDA3_OBJECTS } from '../components/approvedObjects';
import { DecorImage, Divider, ListRow, SectionTitle, Small } from '../components/ui';
import { FEATURES, LEGAL_URLS } from '../config';
import { currentLocale } from '../i18n';
import { openPage } from '../lib/links';
import { spacing, type, useColors } from '../theme';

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
    <EdSubScreen fallback="/settings" eyebrow={t('privacyInfo.eyebrow')} title={t('privacyInfo.title')} subtitle={t('privacyInfo.intro')}>

      {SECTIONS.map((section) => (
        <View key={section.title} style={{ gap: spacing.sm }}>
          <SectionTitle>{t(section.title)}</SectionTitle>
          <EdPanel style={{ borderLeftWidth: 4, borderLeftColor: c.heading, gap: spacing.md }}>
            {section.items.map((item) => (
              <View key={item} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md }}>
                <DecorImage source={section.image} size={44} />
                <Text style={{ flex: 1, color: c.text, ...type.body }}>{t(`privacyInfo.${item}`)}</Text>
              </View>
            ))}
          </EdPanel>
        </View>
      ))}

      {FEATURES.plansPreview && Platform.OS !== 'web' && (
        <Small>{t('dailyHistory.privacy')}</Small>
      )}
      <Small>{t('privacyInfo.mapNote')}</Small>
      <EdPanel style={{ paddingVertical: spacing.xs, gap: 0 }}>
        <ListRow icon="shield-checkmark-outline" image={HIGGSFIELD_ICONS.politica} title={t('privacyInfo.policy')} chevron onPress={() => void openPage(LEGAL_URLS.privacy(locale))} />
        <Divider />
        <ListRow icon="nutrition-outline" image={HIGGSFIELD_ICONS.fuentes} title={t('settings.foodData')} chevron onPress={() => void openPage(LEGAL_URLS.data(locale))} />
      </EdPanel>
    </EdSubScreen>
  );
}
