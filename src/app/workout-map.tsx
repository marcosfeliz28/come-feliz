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
  sw15Region,
  sw15RegionExercises,
  type Sw15Discipline,
  type Sw15Side,
} from '../data/sw15Atlas';
import { currentLocale } from '../i18n';
import { canonicalOwnId } from '../lib/ownExercises';
import { DENSITY, font, isWide, useColors, WIDE_CONTENT_MAX_WIDTH } from '../theme';

const COPY = {
  es: {
    title: 'Mapa corporal', back: 'Atrás', views: 'Vista del atlas', front: 'Frente', rear: 'Espalda',
    discipline: 'Filtrar por disciplina', all: 'Todas', strength: 'Pesas', cardio: 'Cardio', stretch: 'Estiramiento', plyometric: 'Pliometría',
    followsBack: 'Esta región se muestra en la vista de espalda.',
    hint: 'Selecciona una región en la figura o en la lista.', areas: 'Zonas musculares',
    related: 'Ejercicios directos', approximate: 'Zona orientativa; el dibujo no aísla este músculo.',
    noHits: 'Todavía no hay ejercicios verificados para esta zona y filtro.', select: 'Elige una zona para ver sus ejercicios.',
    viewResults: 'Ver ejercicios directos',
    resultCount: (count: number) => count + (count === 1 ? ' ejercicio directo' : ' ejercicios directos'),
  },
  en: {
    title: 'Body map', back: 'Back', views: 'Atlas view', front: 'Front', rear: 'Rear',
    discipline: 'Filter by type', all: 'All', strength: 'Weights', cardio: 'Cardio', stretch: 'Stretching', plyometric: 'Plyometrics',
    followsBack: 'This region is shown in the rear view.',
    hint: 'Select an area on the image or in the list.', areas: 'Muscle areas',
    related: 'Targeted exercises', approximate: 'Approximate area; the artwork does not isolate this muscle.',
    noHits: 'There are no verified exercises for this area and filter yet.', select: 'Choose an area to see its exercises.',
    viewResults: 'See targeted exercises',
    resultCount: (count: number) => count + (count === 1 ? ' targeted exercise' : ' targeted exercises'),
  },
} as const;

function Option({ title, selected, onPress }: { title: string; selected: boolean; onPress: () => void }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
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
  useTranslation(); // Subscribe to language changes without discarding the selected side, zone or filter.
  const c = useColors();
  const locale = currentLocale();
  const w = COPY[locale];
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
  const exercises = useMemo(() => {
    if (!region) return [];
    const unique = new Map<string, ReturnType<typeof sw15RegionExercises>[number]>();
    for (const exercise of sw15RegionExercises(region.id, discipline, locale)) {
      const key = canonicalOwnId(exercise.id);
      if (!unique.has(key)) unique.set(key, exercise);
    }
    return [...unique.values()];
  }, [discipline, locale, region]);
  const exerciseIds = exercises.map((item) => canonicalOwnId(item.id)).join(',');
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
      <View style={{ gap: 6 }}>
        <Text accessibilityRole="header" style={heading}>{w.views}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          <Option title={w.front} selected={side === 'front'} onPress={() => chooseSide('front')} />
          <Option title={w.rear} selected={side === 'back'} onPress={() => chooseSide('back')} />
        </View>
      </View>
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
      </View>
      <View style={[section, wide ? { flex: 1, minWidth: 0 } : null]}>
        <Text accessibilityRole="header" style={heading}>{w.areas}</Text>
        {sw15ActiveRegions(side).map((area) => (
          <Pressable
            key={area.id}
            accessibilityRole="button"
            accessibilityLabel={area[locale]}
            accessibilityState={{ selected: area.id === id }}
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
              minHeight: 48, justifyContent: 'center', paddingVertical: 6, paddingHorizontal: 10,
              borderBottomColor: c.edBorder, borderBottomWidth: 1,
              backgroundColor: area.id === id ? c.edCream : pressed ? c.edTile : 'transparent',
            })}
          >
            <Text style={{ color: area.id === id ? c.edOnCream : c.text, fontSize: font.body, fontWeight: area.id === id ? '600' : '500' }}>
              {area[locale]}{area.redirect === 'back' ? '  ↪' : ''}{area.id === id ? '  ✓' : ''}
            </Text>
          </Pressable>
        ))}
      </View>
      </View>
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
            {w.resultCount(exercises.length)}
          </Text>
        )}
        {region && SW15_APPROXIMATE.some((key) => key === region.id) && (
          <Text style={{ color: c.edMuted, fontSize: font.body }}>{w.approximate}</Text>
        )}
        {exercises.length === 0 && (
          <Text accessibilityLiveRegion={region ? undefined : 'polite'} style={{ color: c.edMuted, fontSize: font.body }}>{region ? w.noHits : w.select}</Text>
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
    </ScrollView>
  );
}
