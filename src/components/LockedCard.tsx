import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { spacing, type, useColors } from '../theme';
import { Body, Button, Card, Title } from './ui';

/** Explains a paid feature and links to the plans screen. */
export function LockedCard({ title, body, icon = 'lock-closed' }: { title: string; body: string; icon?: React.ComponentProps<typeof Ionicons>['name'] }) {
  const c = useColors();
  const { t } = useTranslation();
  return (
    <Card style={{ alignItems: 'center', gap: spacing.md, backgroundColor: c.primarySoft, borderColor: c.primarySoft }}>
      <View style={{ backgroundColor: c.surface, borderRadius: 999, padding: spacing.md }}>
        <Ionicons name={icon} size={28} color={c.primary} />
      </View>
      <Title style={{ textAlign: 'center', fontSize: type.title.fontSize, lineHeight: type.title.lineHeight }}>{title}</Title>
      <Body center>{body}</Body>
      <Button title={t('common.seePlans')} icon="star" onPress={() => router.push('/premium')} />
    </Card>
  );
}
