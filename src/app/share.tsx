import { Ionicons } from '@expo/vector-icons';
import * as Sharing from 'expo-sharing';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, useWindowDimensions, View } from 'react-native';
import { Text } from '../components/typography';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { captureRef, releaseCapture } from 'react-native-view-shot';

import { Body, Button, Card, Divider, Screen, Small, SwitchRow } from '../components/ui';
import { BRAND } from '../config';
import { getEntriesForDate, listLoggedDays } from '../db/repo';
import { currentLocale } from '../i18n';
import { todayKey } from '../lib/dates';
import { formatDateFull, formatNumber } from '../lib/format';
import { sumTotals } from '../lib/nutrition';
import { DEFAULT_SHARE_OPTIONS, shareCardContent, STORY_SIZE, type ShareCardOptions } from '../lib/shareCard';
import { computeStreak } from '../lib/streak';
import type { MacroTotals } from '../lib/types';
import { spacing, useColors } from '../theme';

// Sunset colors of the card. White text on them: 4.3:1 at the top (only large text there), ~5:1 in the
// middle and 5.6:1 at the bottom.
const CARD_TOP = '#D9480F';
const CARD_BOTTOM = '#C2255C';

/**
 * A 9:16 card of the day for Instagram/WhatsApp Stories. Shown first as a preview; the image is only
 * made when the user taps Share, goes out through the system share sheet (never posted by the app),
 * and the temporary file is released afterwards.
 */
export default function ShareScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const params = useLocalSearchParams<{ date?: string }>();
  const date = params.date ?? todayKey();
  const { width: screenWidth } = useWindowDimensions();
  const cardWidth = Math.min(screenWidth - spacing.lg * 2, 320);
  const cardRef = useRef<View>(null);
  const [options, setOptions] = useState<ShareCardOptions>(DEFAULT_SHARE_OPTIONS);
  const [totals, setTotals] = useState<MacroTotals>({ kcal: 0, protein: 0, carbs: 0, fat: 0 });
  const [streakDays, setStreakDays] = useState(0);
  const [sharing, setSharing] = useState(false);
  const [error, setError] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const today = todayKey();
      Promise.all([getEntriesForDate(date), listLoggedDays(today)]).then(([entries, days]) => {
        setTotals(sumTotals(entries));
        // The streak is about today; an older day's card doesn't show it.
        setStreakDays(date === today ? computeStreak(days, today).days : 0);
      });
    }, [date]),
  );

  const content = shareCardContent(options, totals, streakDays);
  const toggle = (key: keyof ShareCardOptions) => (on: boolean) => setOptions((o) => ({ ...o, [key]: on }));

  const share = async () => {
    setError(false);
    setSharing(true);
    let uri: string | null = null;
    try {
      uri = await captureRef(cardRef, {
        format: 'png',
        width: STORY_SIZE.width,
        height: STORY_SIZE.height,
        result: Platform.OS === 'web' ? 'data-uri' : 'tmpfile',
        fileName: 'comefeliz-dia',
      });
      if (Platform.OS === 'web') {
        const link = document.createElement('a');
        link.href = uri;
        link.download = 'come-feliz.png';
        link.click();
      } else {
        if (!(await Sharing.isAvailableAsync())) throw new Error('sharing_unavailable');
        await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: t('share.title') });
      }
    } catch (e) {
      console.warn('Share card failed', e);
      setError(true);
    } finally {
      if (uri && Platform.OS !== 'web') releaseCapture(uri);
      setSharing(false);
    }
  };

  const s = cardWidth / 320;
  const f = (n: number) => formatNumber(n, locale);

  return (
    <Screen>
      <View style={{ alignItems: 'center' }}>
        {/* The card itself: everything inside this view is what gets shared. */}
        <View
          ref={cardRef}
          collapsable={false}
          accessible
          accessibilityLabel={t('share.previewLabel')}
          style={{ width: cardWidth, height: (cardWidth * 16) / 9, borderRadius: 16 * s, overflow: 'hidden' }}
        >
          <Svg width="100%" height="100%" style={{ position: 'absolute' }}>
            <Defs>
              <LinearGradient id="sunset" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={CARD_TOP} />
                <Stop offset="1" stopColor={CARD_BOTTOM} />
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width="100%" height="100%" fill="url(#sunset)" />
          </Svg>
          <View style={{ flex: 1, padding: 24 * s, justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 * s }}>
              <Ionicons name="happy" size={26 * s} color="#FFFFFF" />
              <Text style={{ color: '#FFFFFF', fontSize: 18 * s, fontWeight: '800' }}>{BRAND.appName}</Text>
            </View>

            <View style={{ gap: 18 * s }}>
              <Text style={{ color: '#FFFFFF', fontSize: 34 * s, fontWeight: '900', lineHeight: 40 * s }}>{t(content.headlineKey)}</Text>
              {content.numbers && (
                <View style={{ gap: 4 * s }}>
                  <Text style={{ color: '#FFFFFF', fontSize: 30 * s, fontWeight: '800' }}>
                    {f(content.numbers.kcal)} {t('common.kcal')}
                  </Text>
                  <Text style={{ color: '#FFFFFF', fontSize: 15 * s, fontWeight: '600' }}>
                    {`${t('macros.proteinShort')} ${f(content.numbers.protein)} g · ${t('macros.carbsShort')} ${f(content.numbers.carbs)} g · ${t('macros.fatShort')} ${f(content.numbers.fat)} g`}
                  </Text>
                </View>
              )}
              {content.streakDays !== null && (
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    alignSelf: 'flex-start',
                    gap: 6 * s,
                    paddingHorizontal: 12 * s,
                    paddingVertical: 6 * s,
                    borderRadius: 999,
                    backgroundColor: 'rgba(0,0,0,0.22)',
                  }}
                >
                  <Ionicons name="flame" size={16 * s} color="#FFFFFF" />
                  <Text style={{ color: '#FFFFFF', fontSize: 14 * s, fontWeight: '700' }}>{t('streak.days', { count: content.streakDays })}</Text>
                </View>
              )}
            </View>

            <Text style={{ color: '#FFFFFF', fontSize: 14 * s, fontWeight: '600' }}>{formatDateFull(date, locale)}</Text>
          </View>
        </View>
      </View>

      <Card style={{ paddingVertical: spacing.xs }}>
        <SwitchRow title={t('share.healthyClaim')} value={options.healthyClaim} onValueChange={toggle('healthyClaim')} />
        <Divider />
        <SwitchRow title={t('share.numbers')} subtitle={t('share.numbersHint')} value={options.numbers} onValueChange={toggle('numbers')} />
        {streakDays > 0 && (
          <>
            <Divider />
            <SwitchRow title={t('share.streak')} value={options.streak} onValueChange={toggle('streak')} />
          </>
        )}
      </Card>

      <Button title={Platform.OS === 'web' ? t('share.download') : t('share.share')} icon="share-social" onPress={share} loading={sharing} />
      {error && (
        <Body style={{ color: c.danger }} accessibilityLiveRegion="polite">
          {t('share.error')}
        </Body>
      )}
      <Small>{t('share.privacy')}</Small>
    </Screen>
  );
}
