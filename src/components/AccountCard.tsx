import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Alert, Text, useColorScheme, View } from 'react-native';

import {
  type AccountProvider,
  type AccountResult,
  appleAuthentication,
  availableProviders,
  deleteAccount,
  getLinkedAccount,
  type LinkedAccount,
  linkAccount,
  subscribeLinkedAccount,
  unlinkAccount,
} from '../lib/account';
import { font, radius, spacing, useColors } from '../theme';
import { Button, Card, Small } from './ui';

type Busy = AccountProvider | 'unlink' | 'delete' | null;

const PROVIDER_NAME: Record<AccountProvider, string> = { apple: 'Apple', google: 'Google' };

/**
 * Optional linking of purchases with Apple / Google (Settings, after the plan card). Hidden where no
 * sign-in can be used (web, Expo Go, not configured) unless this phone is already linked.
 */
export function AccountCard() {
  const { t } = useTranslation();
  const c = useColors();
  const scheme = useColorScheme();
  const [providers, setProviders] = useState<AccountProvider[]>([]);
  const [linked, setLinked] = useState<LinkedAccount | null>(null);
  const [busy, setBusy] = useState<Busy>(null);

  useEffect(() => {
    let alive = true;
    availableProviders()
      .then((list) => alive && setProviders(list))
      .catch(() => undefined);
    getLinkedAccount().then((account) => alive && setLinked(account));
    const unsubscribe = subscribeLinkedAccount((account) => alive && setLinked(account));
    return () => {
      alive = false;
      unsubscribe();
    };
  }, []);

  if (!linked && providers.length === 0) return null;

  const report = (result: AccountResult) => {
    if (result.status === 'error') Alert.alert(t(`account.errors.${result.code}`));
    else if (result.status === 'linked' && result.switched) Alert.alert(t('account.switchedDone'), t('account.switchedRestoreHint'));
    else if (result.status === 'linked') Alert.alert(t('account.linkedDone'));
    else if (result.status === 'unlinked') Alert.alert(t('account.unlinkedDone'));
    else if (result.status === 'deleted') Alert.alert(t('account.deletedDone'));
  };

  const act = async (which: Exclude<Busy, null>, flow: () => Promise<AccountResult>) => {
    if (busy) return;
    setBusy(which);
    try {
      report(await flow());
    } finally {
      setBusy(null);
    }
  };

  const confirm = (title: string, message: string, onConfirm: () => void) =>
    Alert.alert(title, message, [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.confirm'), style: 'destructive', onPress: onConfirm },
    ]);

  const header = (icon: keyof typeof Ionicons.glyphMap, title: string, body: string) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
      <Ionicons name={icon} size={26} color={c.primary} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: c.text, fontSize: font.body, fontWeight: '700' }}>{title}</Text>
        <Small>{body}</Small>
      </View>
    </View>
  );

  if (linked) {
    return (
      <Card style={{ gap: spacing.md }}>
        {header(
          linked.provider === 'apple' ? 'logo-apple' : 'logo-google',
          t('account.linkedTitle', { provider: PROVIDER_NAME[linked.provider] }),
          t('account.linkedBody'),
        )}
        <Button
          title={t('account.unlink')}
          variant="secondary"
          small
          loading={busy === 'unlink'}
          disabled={!!busy}
          onPress={() => confirm(t('account.unlink'), t('account.unlinkConfirm'), () => act('unlink', unlinkAccount))}
        />
        <Button
          title={t('account.delete')}
          variant="ghost"
          small
          loading={busy === 'delete'}
          disabled={!!busy}
          onPress={() => confirm(t('account.delete'), t('account.deleteConfirm'), () => act('delete', deleteAccount))}
        />
      </Card>
    );
  }

  const Apple = providers.includes('apple') ? appleAuthentication() : null;
  return (
    <Card style={{ gap: spacing.md }}>
      {header('shield-checkmark-outline', t('account.title'), t('account.body'))}
      {Apple && (
        <View pointerEvents={busy ? 'none' : 'auto'} style={{ opacity: busy ? 0.5 : 1 }}>
          <Apple.AppleAuthenticationButton
            buttonType={Apple.AppleAuthenticationButtonType.CONTINUE}
            buttonStyle={
              scheme === 'dark' ? Apple.AppleAuthenticationButtonStyle.WHITE : Apple.AppleAuthenticationButtonStyle.BLACK
            }
            cornerRadius={radius.pill}
            style={{ width: '100%', height: 48 }}
            onPress={() => act('apple', () => linkAccount('apple'))}
          />
          {busy === 'apple' && <ActivityIndicator style={{ marginTop: spacing.sm }} color={c.primary} />}
        </View>
      )}
      {providers.includes('google') && (
        <Button
          title={t('account.continueGoogle')}
          icon="logo-google"
          variant="secondary"
          loading={busy === 'google'}
          disabled={!!busy}
          onPress={() => act('google', () => linkAccount('google'))}
        />
      )}
    </Card>
  );
}
