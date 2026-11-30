import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Text } from './typography';

import { milestoneMessageKey, type Streak } from '../lib/streak';
import { font, radius, spacing, useColors } from '../theme';
import { TANDA3_OBJECTS } from './approvedObjects';
import { DecorImage, IconButton } from './ui';

/**
 * One line under the date: the current logging streak, in encouraging words (never guilt). With
 * `onPress` it is a button (it opens «Tu constancia»).
 */
export function StreakLine({ streak, align = 'center', onPress, hint }: { streak: Streak; align?: 'center' | 'flex-start'; onPress?: () => void; hint?: string }) {
  const { t } = useTranslation();
  const c = useColors();
  const active = streak.days > 0;
  const text = !active
    ? t('streak.start')
    : streak.loggedToday
      ? t('streak.days', { count: streak.days })
      : t('streak.keepGoing', { count: streak.days });
  const body = (
    <>
      <View style={{ opacity: active ? 1 : 0.75 }}>
        <DecorImage source={TANDA3_OBJECTS.inv04.row} size={36} />
      </View>
      <Text style={{ color: active ? c.text : c.textMuted, fontSize: font.small, fontWeight: '600', flexShrink: 1 }}>
        {active && streak.protectors ? `${text} · ${t('streak.protectors', { count: streak.protectors })}` : text}
      </Text>
    </>
  );
  const style = {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    alignSelf: align,
    // Never wider than its row: with big text a long streak message wraps inside the pill.
    maxWidth: '100%' as const,
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: c.surfaceAlt,
  };
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={text}
        accessibilityHint={hint}
        hitSlop={8}
        style={({ pressed }) => [style, { minHeight: 48, opacity: pressed ? 0.7 : 1 }]}
      >
        {body}
      </Pressable>
    );
  }
  return (
    <View accessible accessibilityLabel={text} style={style}>
      {body}
    </View>
  );
}

/** Message for a streak milestone. Stays until closed; confetti (if any) is drawn separately. */
export function MilestoneCard({ days, onClose }: { days: number; onClose: () => void }) {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        padding: spacing.lg,
        borderRadius: radius.lg,
        backgroundColor: c.primarySoft,
        borderWidth: 1,
        borderColor: c.primary,
      }}
    >
      <DecorImage source={TANDA3_OBJECTS.inv04.row} size={52} />
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={{ color: c.text, fontSize: font.large, fontWeight: '700' }}>{t(milestoneMessageKey(days), { count: days })}</Text>
        <Text style={{ color: c.textMuted, fontSize: font.small }}>{t('streak.howItWorks')}</Text>
      </View>
      <IconButton icon="close" label={t('common.close')} color={c.textMuted} onPress={onClose} />
    </View>
  );
}
