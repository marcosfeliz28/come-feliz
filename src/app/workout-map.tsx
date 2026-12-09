import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, findNodeHandle, Platform, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Sw15BodyMap } from '../components/Sw15BodyMap';
import { Text } from '../components/typography';
import {
  SW15_APPROXIMATE,
  SW15_DISCIPLINES,
  sw15ActiveRegions,
  sw15Discipline,
  sw15DisciplineByZone,
  sw15DisciplineExercises,
  sw15Region,
  sw15RegionExercises,
  type Sw15Discipline,
  type Sw15Side,
} from '../data/sw15Atlas';
import { currentLocale } from '../i18n';
import type { Translation } from '../i18n/es';
import type { Locale } from '../lib/types';
import { choiceRole, choiceState } from '../lib/a11yState';
import { canonicalOwnId } from '../lib/ownExercises';
import { DENSITY, font, isWide, useColors, WIDE_CONTENT_MAX_WIDTH } from '../theme';

function Option({ title, selected, onPress }: { title: string; selected: boolean; onPress: () => void }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole={choiceRole('single')}
      {...choiceState(selected, 'single')}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 48, minWidth: 64, justifyContent: 'center', alignItems: 'center',
        borderWidth: 1, borderColor: selected ? c.edMint : c.controlBorder, borderRadius: 14,
        paddingVertical: 8, paddingHorizontal: 12, backgroundColor: selected ? c.edMint : c.edCard,
        opacity: pressed ? 0.72 : 1,
      })}
    >
      <Text style={{ color: selected ? c.edOnMint : c.text, fontSize: font.body, fontWeight: selected ? '600' : '500', textAlign: 'center' }}>
        {title}
      </Text>
    </Pressable>
  );
}

/** A zone's direct exercises, one per own exercise: the result list and the count on each zone row (the same number). */
function directExercises(regionId: string, discipline: Sw15Discipline, locale: Locale) {
  const unique = new Map<string, ReturnType<typeof sw15RegionExercises>[number]>();
  for (const exercise of sw15RegionExercises(regionId, discipline, locale)) {
    const key = canonicalOwnId(exercise.id);
    if (!unique.has(key)) unique.set(key, exercise);
  }
  return [...unique.values()];
}

export default function WorkoutMapScreen() {
  const params = useLocalSearchParams<{ side?: string; zone?: string; discipline?: string }>();
  const requestedSide = params.side === 'back' ? 'back' : 'front';
  const initialRegion = sw15Region(requestedSide, params.zone);
  const side = initialRegion?.redirect === 'back' ? 'back' : requestedSide;
  const region = initialRegion?.id;
  const discipline = sw15Discipline(params.discipline);
  return <MapContent key={JSON.stringify([side, region, discipline])} initialSide={side} initialId={region} initialDiscipline={discipline} />;
}

function MapContent({ initialSide, initialId, initialDiscipline }: { initialSide: Sw15Side; initialId?: string; initialDiscipline: Sw15Discipline }) {
  const { t } = useTranslation(); // Also subscribes to language changes without discarding the selected side, zone or filter.
  const c = useColors();
  const locale = currentLocale();
  const w = t('sw15Map', { returnObjects: true }) as unknown as Translation['sw15Map'];
  const { width } = useWindowDimensions();
  const scroll = useRef<ScrollView>(null);
  const listY = useRef<number | undefined>(undefined);
  const resultsHeading = useRef<View>(null);
  const [focusRequest, setFocusRequest] = useState<{ zone: string }>();
  const [side, setSide] = useState(initialSide);
  const [discipline, setDiscipline] = useState(initialDiscipline);
  const [id, setId] = useState(initialId);
  const insets = useSafeAreaInsets();

  const region = sw15Region(side, id);
  const exercises = useMemo(() => (region ? directExercises(region.id, discipline, locale) : []), [discipline, locale, region]);
  const zoneCounts = useMemo(
    () => new Map(sw15ActiveRegions(side).map((area) => [area.id, directExercises(area.id, discipline, locale).length])),
    [discipline, locale, side],
  );
  const exerciseIds = exercises.map((item) => canonicalOwnId(item.id)).join(',');
  // QA 52: cardio, stretching and plyometrics are not trained by zone; they are listed together instead of 0 per zone.
  const byZone = sw15DisciplineByZone(discipline);
  const unzoned = useMemo(() => (byZone ? [] : sw15DisciplineExercises(discipline, locale)), [byZone, discipline, locale]);
  const chooseSide = (value: Sw15Side, zone?: string) => {
    if (value === side && !zone) return;
    setFocusRequest(undefined);
    setSide(value);
    setId(zone);
  };
  // The request is tied to an explicit activation, never to render/deep-link/Back itself.
  // Schedule after commitment: the Sóleo referral replaces the front list and its focused row.
  const regionId = region?.id;
  useEffect(() => {
    if (!focusRequest || focusRequest.zone !== regionId) return;
    const frame = requestAnimationFrame(() => {
      const heading = resultsHeading.current;
      if (listY.current !== undefined) scroll.current?.scrollTo({ y: listY.current, animated: false });
      if (!heading) return;
      if (Platform.OS === 'web') {
        heading.focus?.();
      } else {
        const tag = findNodeHandle(heading);
        if (tag != null) AccessibilityInfo.setAccessibilityFocus(tag);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [focusRequest, regionId]);
  const showResults = () => { if (regionId) setFocusRequest({ zone: regionId }); };
  const back = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/workout');
  };
  // Density (owner, Dec 2026): sections padded 10 (was 12) with 6 between their parts (was 8).
  const section = { borderWidth: 1, borderColor: c.edBorder, borderRadius: 18, backgroundColor: c.edCard, padding: 10, gap: 6 } as const;
  const heading = { color: c.text, fontWeight: '600', fontSize: font.large } as const;
  // Laptop, tablet, web: filters and figure on the left, the muscle areas on the right; the results stay a direct child of the
  // scroll content (below both), so `listY` from onLayout is still the scroll offset the focus request needs.
  const wide = isWide(width);

  return (
    <ScrollView
      ref={scroll}
      style={{ backgroundColor: c.edBackground }}
      contentContainerStyle={{ width: '100%', maxWidth: wide ? WIDE_CONTENT_MAX_WIDTH : 640, alignSelf: 'center', paddingHorizontal: width < 350 ? 16 : 20, paddingTop: insets.top + 4, paddingBottom: DENSITY.bottom + insets.bottom, gap: DENSITY.section - 2 }}
    >
      <Stack.Screen options={{ headerShown: false }} />
      <View style={{ gap: 2 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={w.back}
          onPress={back}
          style={{ minHeight: 48, minWidth: 48, flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' }}
        >
          <Ionicons name="chevron-back" size={22} color={c.edMint} accessible={false} importantForAccessibility="no" />
          <Text style={{ color: c.edMint, fontSize: font.body, fontWeight: '600' }}>{w.back}</Text>
        </Pressable>
        <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.page, fontWeight: '600', fontFamily: font.display }}>{w.title}</Text>
        <Text style={{ color: c.edMuted, fontSize: font.body }}>{w.hint}</Text>
      </View>

      <View style={wide ? { flexDirection: 'row', gap: DENSITY.section, alignItems: 'flex-start' } : { gap: DENSITY.section - 2 }}>
      <View style={wide ? { flex: 1, minWidth: 0, gap: DENSITY.section - 2 } : { gap: DENSITY.section - 2 }}>
      <View style={{ gap: 6 }}>
        <Text accessibilityRole="header" style={heading}>{w.discipline}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {SW15_DISCIPLINES.map((value) => (
            <Option key={value} title={w[value]} selected={discipline === value} onPress={() => setDiscipline(value)} />
          ))}
        </View>
      </View>
      {byZone && (
      <View style={{ gap: 6 }}>
        <Text accessibilityRole="header" style={heading}>{w.views}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          <Option title={w.front} selected={side === 'front'} onPress={() => chooseSide('front')} />
          <Option title={w.rear} selected={side === 'back'} onPress={() => chooseSide('back')} />
        </View>
      </View>
      )}
      {byZone && (
      <View style={section}>
        <Sw15BodyMap side={side} selected={region} onSelect={(selected) => { setId(selected.id); setFocusRequest({ zone: selected.id }); }} />
        {region && (
          <Pressable accessibilityRole="button" onPress={showResults} style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: 8 }}>
            <Text style={{ color: c.edMint, fontSize: font.body, fontWeight: '600', textAlign: 'center' }}>
              {region[locale]} · {w.viewResults}
            </Text>
          </Pressable>
        )}
      </View>
      )}
      </View>
      {byZone ? (
      <View style={[section, wide ? { flex: 1, minWidth: 0 } : null]}>
        <Text accessibilityRole="header" style={heading}>{w.areas}</Text>
        {sw15ActiveRegions(side).map((area) => {
          const selected = area.id === id;
          const count = t('sw15Map.zoneCount', { count: zoneCounts.get(area.id) ?? 0 });
          // UI audit of 8 Dec 2026 (A20, D2): «Sóleo · ver espalda» instead of a bare ↪ (screen readers hear the zone and the
          // «shown in the rear view» hint), and each zone says how many exercises it has (its accessibility value).
          const name = area.redirect === 'back' ? t('sw15Map.seeBack', { zone: area[locale] }) : area[locale];
          return (
            <Pressable
              key={area.id}
              accessibilityRole="button"
              accessibilityLabel={area[locale]}
              accessibilityValue={{ text: count }}
              accessibilityState={{ selected }}
              accessibilityHint={area.redirect === 'back' ? w.followsBack : undefined}
              onPress={() => {
                if (area.redirect === 'back') {
                  chooseSide('back', area.id);
                  setFocusRequest({ zone: area.id });
                  return;
                }
                setId(area.id);
                setFocusRequest({ zone: area.id });
              }}
              style={({ pressed }) => ({
                minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6, paddingHorizontal: 10,
                borderBottomColor: c.edBorder, borderBottomWidth: 1,
                backgroundColor: selected ? c.edCream : pressed ? c.edTile : 'transparent',
              })}
            >
              {area.redirect === 'back' && (
                <Ionicons name="swap-horizontal" size={18} color={selected ? c.edOnCream : c.edMuted} accessible={false} importantForAccessibility="no" />
              )}
              <Text style={{ flex: 1, color: selected ? c.edOnCream : c.text, fontSize: font.body, fontWeight: selected ? '600' : '500' }}>
                {name}{selected ? '  ✓' : ''}
              </Text>
              <Text style={{ color: selected ? c.edOnCream : c.edMuted, fontSize: font.body }}>{count}</Text>
            </Pressable>
          );
        })}
      </View>
      ) : (
      <View testID="sw15-not-by-zone" style={[section, wide ? { flex: 1, minWidth: 0 } : null]}>
        <Text accessibilityRole="header" style={heading}>{w.notByZone}</Text>
        <Text accessibilityLiveRegion="polite" style={{ color: c.edMuted, fontSize: font.body }}>
          {unzoned.length > 0 ? w.notByZoneHelp : w.notByZoneNone}
        </Text>
        {unzoned.length > 0 && (
          <Text style={{ color: c.edMint, fontSize: font.body, fontWeight: '600' }}>{t('sw15Map.zoneCount', { count: unzoned.length })}</Text>
        )}
        {unzoned.map((exercise) => (
          <Pressable
            key={exercise.id}
            accessibilityRole="button"
            accessibilityLabel={exercise.name[locale]}
            onPress={() => router.push({
              pathname: '/workout-exercise',
              params: { id: canonicalOwnId(exercise.id), source: 'free', exerciseIds: unzoned.map((item) => canonicalOwnId(item.id)).join(',') },
            })}
            style={({ pressed }) => ({
              minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, paddingVertical: 6,
              borderBottomColor: c.edBorder, borderBottomWidth: 1, backgroundColor: pressed ? c.edTile : 'transparent',
            })}
          >
            <Text style={{ color: c.text, fontSize: font.body, flex: 1 }}>{exercise.name[locale]}</Text>
            <Ionicons name="chevron-forward" size={20} color={c.edMint} accessible={false} importantForAccessibility="no" />
          </Pressable>
        ))}
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/workout-library')}
          style={({ pressed }) => ({ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, opacity: pressed ? 0.72 : 1 })}
        >
          <Ionicons name="list-outline" size={20} color={c.edMint} accessible={false} importantForAccessibility="no" />
          <Text style={{ color: c.edMint, fontSize: font.body, fontWeight: '600' }}>{w.openLibrary}</Text>
        </Pressable>
      </View>
      )}
      </View>
      {byZone && (
      <View onLayout={(event) => { listY.current = event.nativeEvent.layout.y; }} style={section}>
        <View
          ref={resultsHeading}
          testID="sw15-results-heading"
          accessible
          accessibilityRole="header"
          accessibilityLabel={w.related + (region ? ' · ' + region[locale] : '')}
          {...(Platform.OS === 'web' ? { tabIndex: -1 as const } : {})}
        >
          <Text accessible={false} style={heading}>{w.related}{region ? ' · ' + region[locale] : ''}</Text>
        </View>
        {region && (
          <Text testID="sw15-results-count" accessibilityLiveRegion="polite" style={{ color: c.edMint, fontSize: font.body, fontWeight: '600' }}>
            {t('sw15Map.resultCount', { count: exercises.length })}
          </Text>
        )}
        {region && SW15_APPROXIMATE.some((key) => key === region.id) && (
          <Text style={{ color: c.edMuted, fontSize: font.body }}>{w.approximate}</Text>
        )}
        {exercises.length === 0 && (
          <Text accessibilityLiveRegion={region ? undefined : 'polite'} style={{ color: c.edMuted, fontSize: font.body }}>{region ? w.noHits : w.select}</Text>
        )}
        {exercises.length === 0 && (
          <Text testID="sw15-empty-help" style={{ color: c.edMuted, fontSize: font.body }}>{region ? w.noHitsHelp : w.selectHelp}</Text>
        )}
        {exercises.map((exercise) => (
          <Pressable
            key={exercise.id}
            accessibilityRole="button"
            accessibilityLabel={exercise.name[locale]}
            onPress={() => router.push({
              pathname: '/workout-exercise',
              params: { id: canonicalOwnId(exercise.id), source: 'free', context: 'map', side, zone: region?.id ?? '', discipline, exerciseIds },
            })}
            style={({ pressed }) => ({
              minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, paddingVertical: 6,
              borderBottomColor: c.edBorder, borderBottomWidth: 1, backgroundColor: pressed ? c.edTile : 'transparent',
            })}
          >
            <Text style={{ color: c.text, fontSize: font.body, flex: 1 }}>{exercise.name[locale]}</Text>
            <Ionicons name="chevron-forward" size={20} color={c.edMint} accessible={false} importantForAccessibility="no" />
          </Pressable>
        ))}
      </View>
      )}
    </ScrollView>
  );
}
