import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Text } from './typography';

import { BRAND } from '../config';
import { currentLocale } from '../i18n';
import type { LiveMessage } from '../lib/coachMessages';
import { toDateKey } from '../lib/dates';
import { formatDateLong } from '../lib/format';
import { font, radius, spacing, useColors } from '../theme';
import { Avatar, Button } from './ui';

/**
 * A message the coach sent from his panel, with his name, the «MF» badge (until there is a photo he
 * approves) and the date. It can be closed. Shown only when the feature is on and there is a message.
 */
export function CoachMessageCard({ message, onClose }: { message: LiveMessage; onClose: () => void }) {
  const { t } = useTranslation();
  const c = useColors();
  const date = formatDateLong(toDateKey(new Date(message.createdAt)), currentLocale());
  return (
    <View
      style={{
        backgroundColor: c.surface,
        borderRadius: radius.xl,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: c.border,
        padding: spacing.lg + 4,
        gap: spacing.md,
      }}
    >
      <View accessible accessibilityLabel={`${t('coachMsg.from', { name: BRAND.coachName })}, ${date}. ${message.text}`} style={{ gap: spacing.md }}>
        <Text style={{ color: c.textMuted, fontSize: font.meta, fontWeight: '700', letterSpacing: 1.4, textTransform: 'uppercase' }}>{t('coachMsg.eyebrow')}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <Avatar initials={BRAND.coachInitials} size={44} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: c.text, fontSize: font.body, fontWeight: '700' }}>{BRAND.coachName}</Text>
            <Text style={{ color: c.textMuted, fontSize: font.small }}>{date}</Text>
          </View>
        </View>
        <Text style={{ color: c.text, fontSize: font.large, lineHeight: Math.round(font.large * 1.4) }}>{message.text}</Text>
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
        <Text style={{ color: c.primary, fontSize: font.small, fontWeight: '700', letterSpacing: 0.6, textTransform: 'uppercase' }}>{t('coachMsg.tipTitle')}</Text>
        <Text style={{ color: c.text, fontSize: font.body }}>{text}</Text>
      </View>
    </View>
  );
}
