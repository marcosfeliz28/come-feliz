import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { BRAND } from '../config';
import { currentLocale } from '../i18n';
import type { LiveMessage } from '../lib/coachMessages';
import { toDateKey } from '../lib/dates';
import { formatDateLong } from '../lib/format';
import { font, radius, spacing, useColors } from '../theme';
import { Button } from './ui';

/** A message the coach sent from his panel: stands out, and can be closed. */
export function CoachMessageCard({ message, onClose }: { message: LiveMessage; onClose: () => void }) {
  const { t } = useTranslation();
  const c = useColors();
  const date = formatDateLong(toDateKey(new Date(message.createdAt)), currentLocale());
  return (
    <View
      style={{ backgroundColor: c.inverse, borderRadius: radius.xl, padding: spacing.lg + 4, gap: spacing.sm }}
    >
      <View accessible accessibilityLabel={`${t('coachMsg.from', { name: BRAND.coachName })}, ${date}. ${message.text}`} style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <Ionicons name="chatbubble-ellipses" size={20} color={c.onInverse} />
          <Text style={{ flex: 1, color: c.onInverse, fontSize: font.small + 1, fontWeight: '800' }}>{t('coachMsg.from', { name: BRAND.coachName })}</Text>
        </View>
        <Text style={{ color: c.onInverse, fontSize: font.large, fontWeight: '600' }}>{message.text}</Text>
        <Text style={{ color: c.onInverseMuted, fontSize: font.small }}>{date}</Text>
      </View>
      <Button title={t('coachMsg.close')} variant="secondary" small onPress={onClose} style={{ alignSelf: 'flex-start' }} />
    </View>
  );
}

/** The reserve message of the day (when the coach didn't send one). */
export function CoachTipCard({ text }: { text: string }) {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <View
      accessible
      accessibilityLabel={`${t('coachMsg.tipTitle')}. ${text}`}
      style={{
        flexDirection: 'row',
        gap: spacing.md,
        alignItems: 'flex-start',
        backgroundColor: c.surface,
        borderRadius: radius.xl,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: c.border,
        padding: spacing.lg,
      }}
    >
      <View style={{ width: 40, height: 40, borderRadius: radius.lg, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name="bulb-outline" size={22} color={c.primary} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: c.primary, fontSize: font.small, fontWeight: '800', letterSpacing: 0.6, textTransform: 'uppercase' }}>{t('coachMsg.tipTitle')}</Text>
        <Text style={{ color: c.text, fontSize: font.body }}>{text}</Text>
      </View>
    </View>
  );
}
