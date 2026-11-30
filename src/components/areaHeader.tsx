import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { ED, EdIconButton } from './editorial';
import { Segmented } from './ui';

/** The gear of the areas' headers: Ajustes no longer has a place in the bottom bar. */
export function SettingsGear() {
  const { t } = useTranslation();
  return <EdIconButton icon="settings-outline" label={t('tabs.settings')} onPress={() => router.push('/settings')} />;
}

/** «Hoy | Progreso», at the top of both screens of the Macros area. */
export function MacrosSwitch({ value }: { value: 'today' | 'progress' }) {
  const { t } = useTranslation();
  return (
    <View style={{ paddingHorizontal: ED.margin, paddingVertical: 8 }}>
      <Segmented<'today' | 'progress'>
        value={value}
        onChange={(next) => {
          if (next !== value) router.navigate(next === 'today' ? '/' : '/progress');
        }}
        options={[
          { value: 'today', label: t('tabs.today') },
          { value: 'progress', label: t('tabs.progress') },
        ]}
      />
    </View>
  );
}
