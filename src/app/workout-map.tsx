import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, findNodeHandle, Platform, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EdBackBar, EdSubTitle } from '../components/edSubScreen';
import { ExerciseThumb, THUMB_FILL } from '../components/ExerciseThumb';
import { ZoneDrafts } from '../components/ZoneDrafts';
import { FEATURES } from '../config';
import { zoneExercises } from '../data/zoneExercises';
import { zoneRoleLabel } from '../lib/zoneRoleLabels';
import { Sw15BodyMap } from '../components/Sw15BodyMap';
import { Text } from '../components/typography';
import { SubHeading, WordFitText } from '../components/ui';
import { TopInsetCover } from '../components/TopInsetCover';
import {
  SW15_APPROXIMATE,
  SW15_REGIONS,
  SW15_DISCIPLINES,
  sw15ActiveRegions,
  sw15Discipline,
  sw15DisciplineByZone,
  sw15DisciplineExercises,
  sw15MapRegion,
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
import { contentColumnMaxWidth, DENSITY, ED_RADIUS, isWide, type, useColors } from '../theme';

function Option({ title, selected, onPress }: { title: string; selected: boolean; onPress: () => void }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole={choiceRole('single')}
      {...choiceState(selected, 'single')}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 48, minWidth: 64, justifyContent: 'center', alignItems: 'center',
        borderWidth: 1, borderColor: selected ? c.edPeach : c.controlBorder, borderRadius: ED_RADIUS.field,
        paddingVertical: 8, paddingHorizontal: 12, backgroundColor: selected ? c.edPeach : c.edCard,
        opacity: pressed ? 0.72 : 1,
      })}
    >
      <Text style={{ color: selected ? c.edOnPeach : c.text, ...type.body, fontWeight: selected ? '600' : '500', textAlign: 'center' }}>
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
  const params = useLocalSearchParams<{ side?: string; zone?: string; discipline?: string; expanded?: string }>();
  const requestedSide = params.side === 'back' ? 'back' : 'front';
  // Any of the 21 zones, as a tap does (zones without verified exercises show the "no results" message).
  const initialRegion = sw15Region(requestedSide, params.zone) ?? sw15MapRegion(requestedSide, params.zone);
  const side = initialRegion?.redirect === 'back' ? 'back' : requestedSide;
  const region = initialRegion?.id;
  const discipline = sw15Discipline(params.discipline);
  return <MapContent key={JSON.stringify([side, region, discipline])} initialSide={side} initialId={region} initialDiscipline={discipline} initialExpanded={FEATURES.plansPreview && params.expanded === '1'} />;
}

function MapContent({ initialSide, initialId, initialDiscipline, initialExpanded }: { initialExpanded: boolean; initialSide: Sw15Side; initialId?: string; initialDiscipline: Sw15Discipline }) {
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

  const region = sw15MapRegion(side, id);
  const [expanded, setExpanded] = useState(initialExpanded);
  const headingLabel = expanded ? w.withRoles : w.related;
  const areas = useMemo(() => expanded ? SW15_REGIONS[side] : sw15ActiveRegions(side), [expanded, side]);
  const results = useMemo(() => {
    const lookup = expanded ? zoneExercises : directExercises;
    return new Map(areas.map((area) => [area.id, lookup(area.id, discipline, locale)]));
  }, [areas, discipline, expanded, locale]);
  const exercises = (region && results.get(region.id)) ?? [];
  const drafts = useMemo(() => {
    if (expanded && FEATURES.plansPreview &&
      (__DEV__ || process.env.EXPO_PUBLIC_PLANS_PREVIEW === '1' || process.env.EXPO_PUBLIC_PREVIEW_CONTENT === '1')) {
      // eslint-disable-next-line @typescript-eslint/no-require-imports -- Metro drops the draft catalog in store builds.
      const { reviewByZone } = require('../data/zoneReview') as typeof import('../data/zoneReview');
      return reviewByZone(discipline, locale);
    }
    return undefined;
  }, [discipline, expanded, locale]);
  const proposed = region && drafts?.get(region.id);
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
      if (listY.current !== undefined) scroll.current?.scrollTo({ y: Math.max(0, listY.current - insets.top), animated: false }); // keep the title below the status bar
      if (!heading) return;
      if (Platform.OS === 'web') {
        heading.focus?.();
      } else {
        const tag = findNodeHandle(heading);
        if (tag != null) AccessibilityInfo.setAccessibilityFocus(tag);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [focusRequest, regionId, insets.top]);
  const showResults = () => { if (regionId) setFocusRequest({ zone: regionId }); };
  const back = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/workout');
  };
  // Density (owner, Dec 2026): sections padded 10 (was 12) with 6 between their parts (was 8).
  const section = { borderWidth: 1, borderColor: c.edBorder, borderRadius: ED_RADIUS.card, backgroundColor: c.edCard, padding: 10, gap: 6 } as const;
  // Section headings bold in the heading green (owner, 8 Dec 2026): never mistaken for a zone or an option.
  const heading = { color: c.heading, ...type.heading } as const;
  const pad = width < 350 ? 16 : 20;
  // Laptop, tablet, web: filters and figure on the left, the muscle areas on the right; the results stay a direct child of the
  // scroll content (below both), so `listY` from onLayout is still the scroll offset the focus request needs.
  const wide = isWide(width);
  const unzonedIds = unzoned.map((item) => canonicalOwnId(item.id)).join(',');
  const renderExercise = (exercise: (typeof exercises)[number]) => {
    const roles = zoneRoleLabel(exercise.id, locale, byZone ? region?.id : undefined);
    return (
      <Pressable
        key={exercise.id}
        accessibilityRole="button"
        accessibilityLabel={exercise.name[locale]}
        accessibilityValue={roles ? { text: roles } : undefined}
        onPress={() => router.push({
          pathname: '/workout-exercise',
          params: {
            id: canonicalOwnId(exercise.id), source: 'free', exerciseIds: byZone ? exerciseIds : unzonedIds,
            ...(byZone ? { context: 'map', side, zone: region?.id ?? '', discipline, ...(expanded ? { expanded: '1' } : {}) } : {}),
          },
        })}
        style={({ pressed }) => ({
          minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, paddingVertical: 6,
          borderBottomColor: c.edBorder, borderBottomWidth: 1, backgroundColor: pressed ? c.edTile : 'transparent',
        })}
      >
        <ExerciseThumb id={exercise.id} size={48} fit="contain" background={THUMB_FILL} reserve />
        <View style={{ flex: 1 }}>
          <Text style={{ color: c.text, ...type.body }}>{exercise.name[locale]}</Text>
          {!!roles && <Text style={{ color: c.edMuted, ...type.bodySmall }}>{roles}</Text>}
        </View>
        <Ionicons name="chevron-forward" size={20} color={c.edPeach} accessible={false} importantForAccessibility="no" />
      </Pressable>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.edBackground }}>
    {/* The status bar is translucent: without this cover the list scrolls up behind the clock and icons (QA 21-dic, OUKITEL). */}
    <TopInsetCover color={c.edBackground} />
    <ScrollView
      ref={scroll}
      style={{ flex: 1, backgroundColor: c.edBackground }}
      contentContainerStyle={{ width: '100%', maxWidth: contentColumnMaxWidth(width, true), alignSelf: 'center', paddingHorizontal: pad, paddingTop: insets.top, paddingBottom: DENSITY.bottom + insets.bottom, gap: DENSITY.section - 2 }}
    >
      <Stack.Screen options={{ headerShown: false }} />
      {/* The editorial back bar and title of the sub-screens (UI audit of 8 Dec 2026, §4.6), across the full width. */}
      <View style={{ marginHorizontal: -pad, marginBottom: 6 }}>
        <EdBackBar onBack={back} />
      </View>
      <EdSubTitle title={w.title} subtitle={w.hint} />

      <View style={wide ? { flexDirection: 'row', gap: DENSITY.section, alignItems: 'flex-start' } : { gap: DENSITY.section - 2 }}>
      <View style={wide ? { flex: 1, minWidth: 0, gap: DENSITY.section - 2 } : { gap: DENSITY.section - 2 }}>
      <View style={{ gap: 6 }}>
        <SubHeading>{w.discipline}</SubHeading>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {SW15_DISCIPLINES.map((value) => (
            <Option key={value} title={w[value]} selected={discipline === value} onPress={() => setDiscipline(value)} />
          ))}
        </View>
      </View>
      {byZone && (
      <View style={{ gap: 6 }}>
        <SubHeading>{w.views}</SubHeading>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          <Option title={w.front} selected={side === 'front'} onPress={() => chooseSide('front')} />
          <Option title={w.rear} selected={side === 'back'} onPress={() => chooseSide('back')} />
        </View>
      </View>
      )}
      {byZone && (
      <View style={section}>
        {FEATURES.plansPreview && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            <Option title={w.original} selected={!expanded} onPress={() => setExpanded(false)} />
            <Option title={w.expanded} selected={expanded} onPress={() => setExpanded(true)} />
          </View>
        )}
        <Sw15BodyMap side={side} selected={region} onSelect={(selected) => { setId(selected.id); setFocusRequest({ zone: selected.id }); }} />
        {region && (
          <Pressable accessibilityRole="button" onPress={showResults} style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: 8 }}>
            <Text style={{ color: c.edPeach, ...type.bodyStrong, textAlign: 'center' }}>
              {region[locale]} · {expanded ? w.showAllRoles : w.viewResults}
            </Text>
          </Pressable>
        )}
      </View>
      )}
      </View>
      {byZone ? (
      <View style={[section, wide ? { flex: 1, minWidth: 0 } : null]}>
        <Text accessibilityRole="header" style={heading}>{w.areas}</Text>
        {areas.map((area) => {
          const selected = area.id === id;
          const count = t('sw15Map.zoneCount', { count: results.get(area.id)?.length ?? 0 });
          const pending = drafts?.get(area.id)?.length;
          const draftCount = pending ? t('sw15Map.draftCount', { count: pending }) : undefined;
          // UI audit of 8 Dec 2026 (A20, D2): «Sóleo · ver espalda» instead of a bare ↪ (screen readers hear the zone and the
          // «shown in the rear view» hint), and each zone says how many exercises it has (its accessibility value).
          const name = area.redirect === 'back' ? t('sw15Map.seeBack', { zone: area[locale] }) : area[locale];
          return (
            <Pressable
              key={area.id}
              accessibilityRole="button"
              accessibilityLabel={area[locale]}
              accessibilityValue={{ text: draftCount ? count + ', ' + draftCount : count }}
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
                minHeight: 48, flexDirection: 'row', flexWrap: draftCount ? 'wrap' : 'nowrap', alignItems: 'center', gap: 8, paddingVertical: 6, paddingHorizontal: 10,
                borderBottomColor: c.edBorder, borderBottomWidth: 1,
                backgroundColor: selected ? c.edCream : pressed ? c.edTile : 'transparent',
              })}
            >
              {area.redirect === 'back' && (
                <Ionicons name="swap-horizontal" size={18} color={selected ? c.edOnCream : c.edMuted} accessible={false} importantForAccessibility="no" />
              )}
              {/* WordFitText: a zone name such as «Isquiotibiales» shrinks to the row instead of splitting mid-word at «Muy grande» (QA 73). */}
              <WordFitText text={`${name}${selected ? '  ✓' : ''}`} style={{ flex: 1, minWidth: 0, color: selected ? c.edOnCream : c.text, ...type.body, fontWeight: selected ? '600' : '500' }} />
              <Text style={{ color: selected ? c.edOnCream : c.edMuted, ...type.body }}>{count}</Text>
              {!!draftCount && <Text style={{ width: '100%', color: selected ? c.edOnCream : c.edMuted, ...type.bodySmall }}>{draftCount}</Text>}
            </Pressable>
          );
        })}
      </View>
      ) : (
      <View testID="sw15-not-by-zone" style={[section, wide ? { flex: 1, minWidth: 0 } : null]}>
        <Text accessibilityRole="header" style={heading}>{w.notByZone}</Text>
        <Text accessibilityLiveRegion="polite" style={{ color: c.edMuted, ...type.body }}>
          {unzoned.length > 0 ? w.notByZoneHelp : w.notByZoneNone}
        </Text>
        {unzoned.length > 0 && (
          <Text style={{ color: c.edPeach, ...type.bodyStrong }}>{t('sw15Map.zoneCount', { count: unzoned.length })}</Text>
        )}
        {unzoned.map(renderExercise)}
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/workout-library')}
          style={({ pressed }) => ({ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, opacity: pressed ? 0.72 : 1 })}
        >
          <Ionicons name="list-outline" size={20} color={c.edPeach} accessible={false} importantForAccessibility="no" />
          <Text style={{ color: c.edPeach, ...type.bodyStrong }}>{w.openLibrary}</Text>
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
          accessibilityLabel={headingLabel + (region ? ' · ' + region[locale] : '')}
          {...(Platform.OS === 'web' ? { tabIndex: -1 as const } : {})}
        >
          <Text accessible={false} style={heading}>{headingLabel}{region ? ' · ' + region[locale] : ''}</Text>
        </View>
        {region && (
          <Text testID="sw15-results-count" accessibilityLiveRegion="polite" style={{ color: c.edPeach, ...type.bodyStrong }}>
            {t(expanded ? 'sw15Map.zoneCount' : 'sw15Map.resultCount', { count: exercises.length })}
          </Text>
        )}
        {region && SW15_APPROXIMATE.some((key) => key === region.id) && (
          <Text style={{ color: c.edMuted, ...type.body }}>{w.approximate}</Text>
        )}
        {exercises.length === 0 && !proposed && (
          <Text accessibilityLiveRegion={region ? undefined : 'polite'} style={{ color: c.edMuted, ...type.body }}>{region ? w.noHits : w.select}</Text>
        )}
        {exercises.length === 0 && !proposed && (
          <Text testID="sw15-empty-help" style={{ color: c.edMuted, ...type.body }}>{region ? w.noHitsHelp : w.selectHelp}</Text>
        )}
        {exercises.map(renderExercise)}
        {proposed && <ZoneDrafts key={regionId + discipline} rows={proposed} locale={locale} available={exercises.length} />}
      </View>
      )}
    </ScrollView>
    </View>
  );
}
