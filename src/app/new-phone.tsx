import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Text } from '../components/typography';
import { Button, Card, ErrorNote, PageHeader, Screen } from '../components/ui';
import { currentLocale } from '../i18n';
import { formatDateLongInline } from '../lib/format';
import { newPhoneStatus, type NewPhoneStatus, type StepState } from '../lib/newPhone';
import { spacing, type, useColors } from '../theme';

const ICON: Record<StepState, 'checkmark-circle' | 'ellipse-outline' | 'remove-circle-outline'> = {
  done: 'checkmark-circle',
  todo: 'ellipse-outline',
  none: 'remove-circle-outline',
};

/**
 * L2-22: «Antes de cambiar de teléfono». The four things to do before moving to another phone, each with where it stands on
 * this phone (src/lib/newPhone.ts) and a button to the screen that does it. Nothing is done from here.
 */
export default function NewPhoneScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const [status, setStatus] = useState<NewPhoneStatus | null>(null);
  const [error, setError] = useState(false);
  const load = useCallback(() => {
    newPhoneStatus().then(
      (s) => {
        setStatus(s);
        setError(false);
      },
      () => setError(true),
    );
  }, []);
  useFocusEffect(load);

  const step = (n: number, key: string, state: StepState, statusText: string, action: { title: string; href: '/settings' | '/progress-photos' | '/my-plan' } | null) => (
    <Card key={key} style={{ gap: spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm }}>
        <Ionicons name={ICON[state]} size={24} color={state === 'done' ? c.success : c.textMuted} accessibilityElementsHidden importantForAccessibility="no" />
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <Text accessibilityRole="header" style={{ color: c.text, ...type.bodyStrong }}>{t('newPhone.step', { n, title: t(`newPhone.${key}.title`) })}</Text>
          <Text style={{ color: c.textMuted, ...type.bodySmall }}>{t(`newPhone.${key}.why`)}</Text>
          <Text testID={`new-phone-${key}`} style={{ color: c.text, ...type.body }}>{statusText}</Text>
        </View>
      </View>
      {action ? <Button title={action.title} variant={state === 'done' ? 'secondary' : 'primary'} onPress={() => router.push(action.href)} /> : null}
    </Card>
  );

  return (
    <Screen dense>
      <Stack.Screen options={{ title: '' }} />
      <PageHeader title={t('newPhone.title')} subtitle={t('newPhone.subtitle')} />
      {error && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />}
      {status && (
        <>
          {step(
            1,
            'backup',
            status.backup.state,
            status.backup.date ? t('newPhone.backup.done', { date: formatDateLongInline(status.backup.date, currentLocale()) }) : t('newPhone.backup.todo'),
            { title: t('newPhone.backup.action'), href: '/settings' },
          )}
          {step(
            2,
            'photos',
            status.photos.state,
            status.photos.state === 'none' ? t('newPhone.photos.none') : t('newPhone.photos.todo', { count: status.photos.count }),
            status.photos.state === 'none' ? null : { title: t('newPhone.photos.action'), href: '/progress-photos' },
          )}
          {step(
            3,
            'plan',
            status.plan.state,
            status.plan.state === 'none' ? t('newPhone.plan.none') : t('newPhone.plan.todo'),
            status.plan.state === 'none' ? null : { title: t('newPhone.plan.action'), href: '/my-plan' },
          )}
          {step(
            4,
            'account',
            status.account.state,
            status.account.provider ? t('newPhone.account.done', { provider: status.account.provider === 'apple' ? 'Apple' : 'Google' }) : t('newPhone.account.todo'),
            status.account.state === 'done' ? null : { title: t('newPhone.account.action'), href: '/settings' },
          )}
        </>
      )}
    </Screen>
  );
}
