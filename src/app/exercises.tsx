import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, TextInput, View } from 'react-native';

import { ExerciseImage, libraryPoster, RepdbCredit } from '../components/ExerciseImage';
import { GBody, GButton, GChip, GEyebrow, GTitle, GalaxyScreen } from '../components/Galaxy';
import { Text } from '../components/typography';
import { FEATURES } from '../config';
import { currentLocale } from '../i18n';
import { GEAR, gearOf, libraryAvailable, libraryExercises, searchLibrary, ZONES, type Gear, type LibraryExercise, type Zone } from '../lib/exerciseLibrary';
import { font, spacing } from '../theme';
import { galaxy, galaxyRadius } from '../theme/galaxy';
import { NotAvailable } from '../components/NotAvailable';

/** Rows shown at a time: the list grows with «show more», so a phone never draws 609 at once. */
const PAGE = 30;

/**
 * The exercise library (owner's request, 4 October 2026: «todos los ejercicios»): the 609 exercises of
 * the RepDB free tier, searched by name in Spanish or English and filtered by zone and equipment.
 * Each one opens its page with the drawing, muscles and steps.
 */
export default function ExercisesScreen() {
  const { t } = useTranslation();
  const locale = currentLocale();
  const [query, setQuery] = useState('');
  const [zone, setZone] = useState<Zone | null>(null);
  const [gear, setGear] = useState<Gear | null>(null);
  const [shown, setShown] = useState(PAGE);
  const found = useMemo(() => searchLibrary(query, { zone, gear, locale }), [query, zone, gear, locale]);

  if (!FEATURES.plansPreview) return <NotAvailable />;

  // No content shipped (store build): say so, instead of «0 ejercicios» and a search-result message, and no RepDB credit.
  if (!libraryAvailable()) {
    return (
      <GalaxyScreen>
        <View style={{ gap: spacing.sm }}>
          <GEyebrow color={galaxy.moveText}>{t('plans.library.eyebrow')}</GEyebrow>
          <GTitle>{t('plans.library.title')}</GTitle>
          <GBody muted>{t('plans.library.unavailable')}</GBody>
        </View>
      </GalaxyScreen>
    );
  }

  const total = libraryExercises().length;
  const reset = (apply: () => void) => {
    apply();
    setShown(PAGE);
  };
  const filtered = query.trim() !== '' || zone !== null || gear !== null;

  return (
    <GalaxyScreen>
      <View style={{ gap: spacing.sm }}>
        <GEyebrow color={galaxy.moveText}>{t('plans.library.eyebrow')}</GEyebrow>
        <GTitle>{t('plans.library.title')}</GTitle>
        <GBody muted>{t('plans.library.subtitle', { count: total })}</GBody>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 52, paddingHorizontal: spacing.md, borderRadius: galaxyRadius.control, borderWidth: 1, borderColor: galaxy.border, backgroundColor: galaxy.raised }}>
        <Ionicons name="search" size={20} color={galaxy.textMuted} accessibilityElementsHidden importantForAccessibility="no" />
        <TextInput
          value={query}
          onChangeText={(text) => reset(() => setQuery(text))}
          placeholder={t('plans.library.search')}
          placeholderTextColor={galaxy.textMuted}
          accessibilityLabel={t('plans.library.search')}
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
          style={{ flex: 1, minHeight: 44, color: galaxy.text, fontSize: font.body, paddingVertical: spacing.sm }}
        />
        {query !== '' && (
          <Pressable onPress={() => reset(() => setQuery(''))} accessibilityRole="button" accessibilityLabel={t('plans.library.clearSearch')} hitSlop={10} style={{ minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="close-circle" size={20} color={galaxy.textMuted} accessibilityElementsHidden importantForAccessibility="no" />
          </Pressable>
        )}
      </View>

      <ChipRow
        title={t('plans.library.zoneTitle')}
        options={ZONES}
        value={zone}
        label={(z) => t(`plans.library.zones.${z}`)}
        onChange={(z) => reset(() => setZone(z))}
        allLabel={t('plans.library.all')}
      />
      <ChipRow
        title={t('plans.library.gearTitle')}
        options={GEAR}
        value={gear}
        label={(g) => t(`plans.library.gear.${g}`)}
        onChange={(g) => reset(() => setGear(g))}
        allLabel={t('plans.library.all')}
      />

      <Text accessibilityLiveRegion="polite" style={{ color: galaxy.textMuted, fontSize: font.meta }}>
        {t('plans.library.count', { count: found.length })}
      </Text>

      {found.length === 0 ? (
        <View style={{ gap: spacing.md, alignItems: 'flex-start' }}>
          <GBody>{t('plans.library.empty')}</GBody>
          {filtered && <GButton variant="secondary" small icon="refresh" title={t('plans.library.clearAll')} onPress={() => reset(() => (setQuery(''), setZone(null), setGear(null)))} />}
        </View>
      ) : (
        <View style={{ gap: spacing.sm }}>
          {found.slice(0, shown).map((e) => (
            <ExerciseRow key={e.id} item={e} />
          ))}
        </View>
      )}
      {found.length > shown && (
        <GButton variant="secondary" icon="chevron-down" title={t('plans.library.more', { count: Math.min(PAGE, found.length - shown), left: found.length - shown })} onPress={() => setShown(shown + PAGE)} />
      )}

      <GBody muted size={font.small}>
        {t('plans.library.note')}
      </GBody>
      <RepdbCredit />
    </GalaxyScreen>
  );
}

/** One filter: «All» and each option, on a line that scrolls sideways. */
function ChipRow<T extends string>({
  title,
  options,
  value,
  label,
  onChange,
  allLabel,
}: {
  title: string;
  options: readonly T[];
  value: T | null;
  label: (option: T) => string;
  onChange: (option: T | null) => void;
  allLabel: string;
}) {
  return (
    <View style={{ gap: spacing.xs }}>
      <Text accessibilityRole="header" style={{ color: galaxy.text, fontSize: font.small, fontWeight: '600' }}>
        {title}
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm, paddingRight: spacing.md }}>
        <GChip label={allLabel} selected={value === null} onPress={() => onChange(null)} accessibilityLabel={`${title}: ${allLabel}`} />
        {options.map((option) => (
          <GChip key={option} label={label(option)} selected={value === option} onPress={() => onChange(value === option ? null : option)} accessibilityLabel={`${title}: ${label(option)}`} />
        ))}
      </ScrollView>
    </View>
  );
}

function ExerciseRow({ item }: { item: LibraryExercise }) {
  const { t } = useTranslation();
  const locale = currentLocale();
  const name = item.name[locale];
  const meta = [t(`plans.library.gear.${gearOf(item)}`), t(`plans.library.levels.${item.level}`, { defaultValue: item.level })].join(' · ');
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/exercise', params: { id: item.id } })}
      accessibilityRole="button"
      accessibilityLabel={`${name}. ${meta}`}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        padding: spacing.sm,
        borderRadius: galaxyRadius.control,
        borderWidth: 1,
        borderColor: galaxy.border,
        backgroundColor: galaxy.card,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <ExerciseImage id={item.id} size={libraryPoster(item.id) ? 96 : 64} radius={12} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: galaxy.text, fontSize: font.body, fontWeight: '600' }}>{name}</Text>
        <Text style={{ color: galaxy.textMuted, fontSize: font.meta }}>{meta}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={galaxy.textMuted} accessibilityElementsHidden importantForAccessibility="no" />
    </Pressable>
  );
}
