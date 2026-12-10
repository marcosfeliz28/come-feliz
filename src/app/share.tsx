import { Ionicons } from '@expo/vector-icons';
import * as Sharing from 'expo-sharing';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, Platform, useWindowDimensions, View } from 'react-native';
import { Text } from '../components/typography';
import { captureRef, releaseCapture } from 'react-native-view-shot';

import { SHARE_PHOTO } from '../components/higgsfieldFotos';
import { EdSubScreen } from '../components/edSubScreen';
import { Body, Button, Card, Chip, Divider, ErrorNote, InfoNote, SectionTitle, Small, SubHeading, SwitchRow } from '../components/ui';
import { BRAND } from '../config';
import { getEntriesForDate, listLoggedDays } from '../db/repo';
import { currentLocale } from '../i18n';
import { dateParam, todayKey } from '../lib/dates';
import { withHeavyMediaReleased } from '../lib/heavyMedia';
import { loadKeepingData } from '../lib/loadGuard';
import { formatDateFull, formatDateLong, formatNumber } from '../lib/format';
import { sumTotals } from '../lib/nutrition';
import { useApp } from '../store/app';
import { DEFAULT_SHARE_OPTIONS, SHARE_PHRASES, shareCardContent, STORY_SIZE, type ShareCardOptions } from '../lib/shareCard';
import { computeStreak } from '../lib/streak';
import type { MacroTotals } from '../lib/types';
import { FONT_SERIF, spacing, useColors } from '../theme';

// The card is a photograph (Higgsfield, 29 Nov 2026): a fruit bowl at the bottom and an empty cream wall above it, where the text goes,
// in the brand's deep green (about 10:1 on the wall). The same in light and dark mode: the image is the same wherever it is shared.
const CARD_BG = '#F1E6D6';
const CARD_INK = '#183E33';
const CARD_MUTED = '#3C574C';
const CARD_ACCENT = '#B74426';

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
  const date = dateParam(params.date);
  const { width: screenWidth } = useWindowDimensions();
  const cardWidth = Math.min(screenWidth - spacing.lg * 2, 320);
  const cardRef = useRef<View>(null);
  const hideNumbers = useApp((st) => st.hideNumbers);
  const [options, setOptions] = useState<ShareCardOptions>(DEFAULT_SHARE_OPTIONS);
  const [totals, setTotals] = useState<MacroTotals>({ kcal: 0, protein: 0, carbs: 0, fat: 0 });
  const [streakDays, setStreakDays] = useState(0);
  const [sharing, setSharing] = useState(false);
  const [error, setError] = useState(false);

  /** Reading the day failed: say so, and never offer to share a card of zeros that is not the real day. */
  const [loadError, setLoadError] = useState(false);
  const [dayRead, setDayRead] = useState(false);
  const load = useCallback(() => {
    const today = todayKey();
    void loadKeepingData(
      () => Promise.all([getEntriesForDate(date), listLoggedDays(today)]),
      ([entries, days]) => {
        setTotals(sumTotals(entries));
        // The streak is about today; an older day's card doesn't show it.
        setStreakDays(date === today ? computeStreak(days, today).days : 0);
        setDayRead(true);
      },
      setLoadError,
    );
  }, [date]);
  useFocusEffect(load);

  const content = shareCardContent(options, totals, streakDays, hideNumbers);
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
        const captured = uri;
        await withHeavyMediaReleased(() => Sharing.shareAsync(captured, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: t('share.title') }));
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
    <EdSubScreen fallback="/" gap={spacing.xl} title={t('share.title')}>
      {loadError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />}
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
          {/* The photograph is inside the captured view, so it goes out with the image; decoration only. */}
          <Image
            source={SHARE_PHOTO}
            accessible={false}
            accessibilityElementsHidden
            importantForAccessibility="no"
            resizeMode="cover"
            style={{ position: 'absolute', left: 0, top: 0, width: cardWidth, height: (cardWidth * 16) / 9 }}
          />
          {/* Text in the upper half (the empty wall); the lower half is the fruit bowl. */}
          <View style={{ flex: 1, padding: 24 * s, gap: 22 * s }}>
            <View style={{ gap: 6 * s }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 * s }}>
                <Ionicons name="leaf-outline" size={22 * s} color={CARD_INK} accessibilityElementsHidden importantForAccessibility="no" />
                <Text style={{ color: CARD_INK, fontSize: 14 * s, fontWeight: '700', letterSpacing: 2.5 * s, textTransform: 'uppercase' }}>{BRAND.appName}</Text>
              </View>
              <Text style={{ color: CARD_MUTED, fontSize: 13 * s, fontWeight: '700' }}>{formatDateFull(date, locale)}</Text>
            </View>

            <View style={{ gap: 16 * s, maxWidth: '92%' }}>
              {/* 32 keeps «mi alimentación» on one line, as on the board. */}
              <Text style={{ color: CARD_INK, fontFamily: FONT_SERIF, fontSize: 32 * s, fontWeight: '400', lineHeight: 38 * s }}>{t(content.headlineKey)}</Text>
              {content.numbers && (
                <View style={{ gap: 4 * s }}>
                  <Text style={{ color: CARD_INK, fontSize: 28 * s, fontWeight: '700' }}>
                    {f(content.numbers.kcal)} {t('common.kcal')}
                  </Text>
                  <Text style={{ color: CARD_MUTED, fontSize: 14 * s, fontWeight: '600' }}>
                    {`${t('macros.proteinShort')} ${f(content.numbers.protein)} g · ${t('macros.carbsShort')} ${f(content.numbers.carbs)} g · ${t('macros.fatShort')} ${f(content.numbers.fat)} g`}
                  </Text>
                </View>
              )}
              {content.streakDays !== null && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 * s }}>
                  <Ionicons name="flame" size={18 * s} color={CARD_ACCENT} accessibilityElementsHidden importantForAccessibility="no" />
                  <Text style={{ color: CARD_INK, fontSize: 16 * s, fontWeight: '700' }}>{t('streak.days', { count: content.streakDays })}</Text>
                </View>
              )}
              {/* The flag of the board; the other two phrases already end with it. */}
              {options.phrase === 'logged' && <Text style={{ fontSize: 30 * s }}>🇩🇴</Text>}
            </View>
          </View>
        </View>
      </View>

      <View style={{ gap: spacing.sm }}>
        <SubHeading>{t('share.phraseTitle')}</SubHeading>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {SHARE_PHRASES.map((p) => (
            <Chip key={p} tone="strong" label={t(`share.phrase.${p}`)} selected={options.phrase === p} onPress={() => setOptions((o) => ({ ...o, phrase: p }))} />
          ))}
        </View>
      </View>

      <Card style={{ paddingVertical: spacing.xs }}>
        {!hideNumbers && <SwitchRow title={t('share.numbers')} subtitle={t('share.numbersHint')} value={options.numbers} onValueChange={toggle('numbers')} />}
        {streakDays > 0 && (
          <>
            {!hideNumbers && <Divider />}
            <SwitchRow title={t('share.streak')} value={options.streak} onValueChange={toggle('streak')} />
          </>
        )}
      </Card>

      <InfoNote icon="lock-closed-outline" title={t('share.youDecideTitle')} text={t('share.youDecide')} />

      <Button title={Platform.OS === 'web' ? t('share.download') : t('share.share')} icon="share-outline" onPress={share} loading={sharing} disabled={!dayRead} />
      {error && (
        <Body style={{ color: c.danger }} accessibilityLiveRegion="polite">
          {t('share.error')}
        </Body>
      )}
      <Small>{t('share.privacy')}</Small>
    </EdSubScreen>
  );
}
