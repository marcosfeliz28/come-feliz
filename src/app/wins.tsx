import { Stack } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, StyleSheet, View } from 'react-native';
import { Text } from '../components/typography';

import { Button, Card, Chip, EmptyState, ErrorNote, Field, IconButton, Loading, PageHeader, Screen, SectionTitle, Small } from '../components/ui';
import { kvGet, kvSet } from '../db/repo';
import { currentLocale } from '../i18n';
import { todayKey } from '../lib/dates';
import { formatDateLong } from '../lib/format';
import { loadKeepingData } from '../lib/loadGuard';
import { addWin, removeWin, sanitizeWins, winCounts, WIN_KINDS, WIN_LIMITS, WINS_KV, type Win, type WinKind } from '../lib/wins';
import { useApp } from '../store/app';
import { font, spacing, useColors } from '../theme';

const ICONS: Record<WinKind, Parameters<typeof Chip>[0]['icon']> = {
  sleep: 'moon-outline',
  energy: 'flash-outline',
  clothes: 'shirt-outline',
  stairs: 'trending-up-outline',
  mood: 'happy-outline',
  cooking: 'restaurant-outline',
  water: 'water-outline',
  strength: 'barbell-outline',
  other: 'star-outline',
};

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

/**
 * «Logros sin báscula» (improvement 8): the person writes down what changed that the scale doesn't see.
 * A tap on a chip adds it for today; own words go in the field. Only on this phone (and its backup).
 */
export default function WinsScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const touchData = useApp((s) => s.touchData);
  const [wins, setWins] = useState<Win[] | null>(null);
  const [text, setText] = useState('');
  const [added, setAdded] = useState<string | null>(null);

  /** Reading the wins failed. They are NOT shown as «none»: the next save would write over the real ones. */
  const [loadError, setLoadError] = useState(false);
  const load = useCallback(() => {
    void loadKeepingData(() => kvGet<unknown>(WINS_KV), (raw) => setWins(sanitizeWins(raw)), setLoadError);
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const save = async (next: Win[]) => {
    setWins(next);
    try {
      await kvSet(WINS_KV, next);
      touchData();
    } catch (error) {
      console.warn('Wins not saved', error);
      Alert.alert(t('wins.saveError'));
    }
  };

  if (!wins) {
    return loadError ? (
      <Screen>
        <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />
      </Screen>
    ) : (
      <Loading />
    );
  }

  const add = (kind: WinKind, own?: string) => {
    const next = addWin(wins, { id: newId(), kind, date: todayKey(), ...(own ? { text: own } : {}) });
    setAdded(next.length > wins.length ? t('wins.added', { what: own || t(`wins.kind.${kind}`) }) : t('wins.already'));
    void save(next);
  };

  const remove = (w: Win) =>
    Alert.alert(t('wins.removeConfirm'), w.text ?? t(`wins.kind.${w.kind}`), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.delete'), style: 'destructive', onPress: () => void save(removeWin(wins, w.id)) },
    ]);

  const counts = winCounts(wins);
  const today = todayKey();
  const doneToday = new Set(wins.filter((w) => w.date === today && !w.text).map((w) => w.kind));

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <PageHeader eyebrow={t('wins.eyebrow')} title={t('wins.title')} subtitle={t('wins.intro')} />

      <Card style={{ gap: spacing.md }}>
        <SectionTitle>{t('wins.todayTitle')}</SectionTitle>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {WIN_KINDS.filter((k) => k !== 'other').map((k) => (
            <Chip key={k} icon={ICONS[k]} label={t(`wins.kind.${k}`)} selected={doneToday.has(k)} onPress={() => add(k)} accessibilityLabel={t('wins.addA11y', { what: t(`wins.kind.${k}`) })} />
          ))}
        </View>
        <Field value={text} onChangeText={setText} placeholder={t('wins.ownPlaceholder')} maxLength={WIN_LIMITS.textChars} accessibilityLabel={t('wins.ownLabel')} />
        <Button
          title={t('wins.addOwn')}
          variant="secondary"
          icon="add"
          disabled={!text.trim()}
          onPress={() => {
            add('other', text.trim());
            setText('');
          }}
        />
        {added ? (
          <Text accessibilityLiveRegion="polite" style={{ color: c.success, fontSize: font.small, fontWeight: '600' }}>
            {added}
          </Text>
        ) : null}
      </Card>

      {counts.length > 0 && (
        <Card style={{ gap: spacing.sm }}>
          <SectionTitle>{t('wins.countsTitle')}</SectionTitle>
          <Small>{counts.map((x) => t('wins.count', { what: t(`wins.kind.${x.kind}`), count: x.count })).join(' · ')}</Small>
        </Card>
      )}

      {wins.length === 0 ? (
        <EmptyState icon="ribbon-outline" text={t('wins.empty')} />
      ) : (
        <Card style={{ paddingVertical: spacing.xs }}>
          {wins.map((w, i) => (
            <View key={w.id} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 56, borderTopWidth: i === 0 ? 0 : StyleSheet.hairlineWidth, borderTopColor: c.border }}>
              <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{w.text ?? t(`wins.kind.${w.kind}`)}</Text>
                <Small>{formatDateLong(w.date, locale)}</Small>
              </View>
              <IconButton icon="trash-outline" label={t('wins.removeA11y', { what: w.text ?? t(`wins.kind.${w.kind}`) })} onPress={() => remove(w)} />
            </View>
          ))}
        </Card>
      )}
      <Small>{t('wins.privacy')}</Small>
    </Screen>
  );
}
