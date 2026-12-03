import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { edType, useColors } from '../theme';
import { ED, EdIconButton } from './editorial';
import { Text } from './typography';
import { Segmented } from './ui';

/** The gear of the areas' headers: Ajustes no longer has a place in the bottom bar. */
export function SettingsGear() {
  const { t } = useTranslation();
  return <EdIconButton icon="settings-outline" label={t('tabs.settings')} onPress={() => router.push('/settings')} />;
}

/**
 * «‹ Atrás» of Ajustes, which is reached from the gear and has no place in the bottom bar. `overPhoto` lays it over the
 * light design's photo, on a backing so it reads.
 */
export function SettingsBack({ overPhoto = false }: { overPhoto?: boolean }) {
  const { t } = useTranslation();
  const c = useColors();
  const insets = useSafeAreaInsets();
  if (!router.canGoBack()) return null;
  return (
    <Pressable
      onPress={() => router.back()}
      accessibilityRole="button"
      accessibilityLabel={t('common.back')}
      style={({ pressed }) => [
        { alignSelf: 'flex-start', minHeight: 48, minWidth: 48, marginLeft: ED.margin - 8, paddingLeft: 4, paddingRight: 12, flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 24, opacity: pressed ? 0.6 : 1 },
        overPhoto && { position: 'absolute', top: insets.top + 8, left: 0, zIndex: 1, backgroundColor: `${c.edBackground}D9` },
      ]}
    >
      <Ionicons name="chevron-back" size={24} color={c.text} />
      <Text style={[{ color: c.text }, edType('label')]}>{t('common.back')}</Text>
    </Pressable>
  );
}

/** «Hoy | Progreso», at the top of both screens of the Macros area. */
export function MacrosSwitch({ value }: { value: 'today' | 'progress' }) {
  const { t } = useTranslation();
  return (
    <View style={{ paddingHorizontal: ED.margin, paddingVertical: 8 }}>
      <Segmented<'today' | 'progress'>
        value={value}
        onChange={(next) => {
          if (next !== value) router.navigate(next === 'today' ? '/today' : '/progress');
        }}
        options={[
          { value: 'today', label: t('tabs.today') },
          { value: 'progress', label: t('tabs.progress') },
        ]}
      />
    </View>
  );
}
