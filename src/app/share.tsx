import { Ionicons } from '@expo/vector-icons';
import * as Sharing from 'expo-sharing';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, useWindowDimensions, View } from 'react-native';
import { Text } from '../components/typography';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { captureRef, releaseCapture } from 'react-native-view-shot';

import { Body, Button, Card, Chip, Divider, InfoNote, PageHeader, Screen, SectionTitle, Small, SwitchRow } from '../components/ui';
import { BRAND } from '../config';
import { getEntriesForDate, listLoggedDays } from '../db/repo';
import { currentLocale } from '../i18n';
import { todayKey } from '../lib/dates';
import { formatDateLong, formatNumber } from '../lib/format';
import { sumTotals } from '../lib/nutrition';
import { DEFAULT_SHARE_OPTIONS, SHARE_PHRASES, shareCardContent, STORY_SIZE, type ShareCardOptions } from '../lib/shareCard';
import { computeStreak } from '../lib/streak';
import type { MacroTotals } from '../lib/types';
import { font, spacing, useColors } from '../theme';

// The card in the brand's deep green (redesign COM01), with terracotta, peach and sage shapes and a
// leaf drawn in lines. White text on the green: 11.8:1. The same colors in light and dark mode: the
// image is the same wherever it is shared.
const CARD_BG = '#183E33';
const CARD_TERRACOTTA = '#B74426';
const CARD_PEACH = '#F2D2BF';
const CARD_SAGE = '#7FA58F';
const CARD_TEXT = '#FFFFFF';
const CARD_MUTED = '#D7E5DC';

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
  const toggle = (key: 'numbers' | 'streak') => (on: boolean) => setOptions((o) => ({ ...o, [key]: on }));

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
      <PageHeader title={t('share.title')} />
      <SectionTitle>{t('share.preview')}</SectionTitle>
      <View style={{ alignItems: 'center' }}>
        {/* The card itself: everything inside this view is what gets shared. */}
        <View
          ref={cardRef}
          collapsable={false}
          accessible
          accessibilityLabel={`${t('share.previewLabel')}: ${t(content.headlineKey)}${content.numbers ? `, ${f(content.numbers.kcal)} ${t('common.kcal')}` : ''}${
            content.streakDays !== null ? `, ${t('streak.days', { count: content.streakDays })}` : ''
          }, ${formatDateLong(date, locale)}`}
          style={{ width: cardWidth, height: (cardWidth * 16) / 9, borderRadius: 16 * s, overflow: 'hidden', backgroundColor: CARD_BG }}
        >
          {/* Shapes: decoration only. */}
          <Svg width="100%" height="100%" viewBox="0 0 320 569" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute' }}>
            <Rect x="0" y="0" width="320" height="569" fill={CARD_BG} />
            <Circle cx="300" cy="40" r="96" fill={CARD_PEACH} opacity={0.9} />
            <Circle cx="330" cy="130" r="64" fill={CARD_SAGE} opacity={0.85} />
            <Circle cx="285" cy="560" r="110" fill={CARD_TERRACOTTA} />
            <Circle cx="340" cy="470" r="70" fill={CARD_PEACH} opacity={0.9} />
          </Svg>
          <View style={{ flex: 1, padding: 24 * s, justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 * s }}>
              <Ionicons name="leaf-outline" size={22 * s} color={CARD_PEACH} />
              <Text style={{ color: CARD_TEXT, fontSize: 14 * s, fontWeight: '700', letterSpacing: 2.5 * s, textTransform: 'uppercase' }}>{BRAND.appName}</Text>
            </View>

            <View style={{ gap: 18 * s, maxWidth: '86%' }}>
              <Text style={{ color: CARD_TEXT, fontSize: 34 * s, fontWeight: '700', lineHeight: 40 * s, letterSpacing: -0.3 * s }}>{t(content.headlineKey)}</Text>
              {content.numbers && (
                <View style={{ gap: 4 * s }}>
                  <Text style={{ color: CARD_TEXT, fontSize: 28 * s, fontWeight: '700' }}>
                    {f(content.numbers.kcal)} {t('common.kcal')}
                  </Text>
                  <Text style={{ color: CARD_MUTED, fontSize: 14 * s, fontWeight: '600' }}>
                    {`${t('macros.proteinShort')} ${f(content.numbers.protein)} g · ${t('macros.carbsShort')} ${f(content.numbers.carbs)} g · ${t('macros.fatShort')} ${f(content.numbers.fat)} g`}
                  </Text>
                </View>
              )}
              {content.streakDays !== null && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 * s }}>
                  <Ionicons name="flame" size={18 * s} color={CARD_PEACH} />
                  <Text style={{ color: CARD_TEXT, fontSize: 16 * s, fontWeight: '700' }}>{t('streak.days', { count: content.streakDays })}</Text>
                </View>
              )}
            </View>

            <View style={{ gap: 12 * s, maxWidth: '55%' }}>
              {/* A leaf in lines (decoration), laid out above the date so it never covers the text; the
                  date keeps to the left half, clear of the circles. */}
              <Svg width={56 * s} height={84 * s} viewBox="208 246 96 144" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                <Path d="M232 250c40 20 64 70 52 132M244 300c18-8 30-24 34-44M252 342c-20-2-36-12-46-30M262 380c20-10 32-28 34-50" stroke={CARD_MUTED} strokeWidth="2" fill="none" strokeLinecap="round" />
                <Path d="M278 256c-22 6-34 26-30 48 22-6 34-26 30-48zM296 318c-22 4-36 22-34 44 22-4 36-22 34-44zM214 316c20 4 34 20 34 40-20-4-34-20-34-40z" stroke={CARD_MUTED} strokeWidth="2" fill="none" />
              </Svg>
              <Text style={{ color: CARD_TEXT, fontSize: 14 * s, fontWeight: '700' }}>{formatDateLong(date, locale)}</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={{ gap: spacing.sm }}>
        <Text style={{ color: c.text, fontSize: font.small, fontWeight: '700' }}>{t('share.phraseTitle')}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {SHARE_PHRASES.map((p) => (
            <Chip key={p} tone="strong" label={t(`share.phrase.${p}`)} selected={options.phrase === p} onPress={() => setOptions((o) => ({ ...o, phrase: p }))} />
          ))}
        </View>
      </View>

      <Card style={{ paddingVertical: spacing.xs }}>
        <SwitchRow title={t('share.numbers')} subtitle={t('share.numbersHint')} value={options.numbers} onValueChange={toggle('numbers')} />
        {streakDays > 0 && (
          <>
            <Divider />
            <SwitchRow title={t('share.streak')} value={options.streak} onValueChange={toggle('streak')} />
          </>
        )}
      </Card>

      <InfoNote icon="lock-closed-outline" title={t('share.youDecideTitle')} text={t('share.youDecide')} />

      <Button title={Platform.OS === 'web' ? t('share.download') : t('share.share')} icon="share-outline" onPress={share} loading={sharing} />
      {error && (
        <Body style={{ color: c.danger }} accessibilityLiveRegion="polite">
          {t('share.error')}
        </Body>
      )}
      <Small>{t('share.privacy')}</Small>
    </Screen>
  );
}
