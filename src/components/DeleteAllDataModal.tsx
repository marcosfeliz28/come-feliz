import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, ScrollView, View } from 'react-native';

import { KeyboardRevealProvider } from './keyboardReveal';
import { Text } from './typography';
import { Button, Field } from './ui';
import { font, radius, spacing, useColors } from '../theme';

/** Whether what was typed is the confirmation word (any case, spaces around it ignored). */
export function wipeWordTyped(typed: string, word: string): boolean {
  return typed.trim().toLocaleUpperCase() === word.toLocaleUpperCase();
}

/**
 * Second confirmation of «Borrar todos mis datos de este teléfono» (Ajustes): the person must type the word. The first
 * confirmation (what is deleted, the offer of a backup) is an alert in the screen. A native prompt is not used: iOS only.
 */
export function DeleteAllDataModal({ visible, busy, onCancel, onConfirm }: { visible: boolean; busy: boolean; onCancel: () => void; onConfirm: () => void }) {
  // The content is mounted only while the modal is open, so the typed word starts empty every time.
  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={busy ? undefined : onCancel}>
      {/* Another window: its field must not pad or scroll the screen behind it (keyboardReveal.tsx). */}
      <KeyboardRevealProvider value={null}>{visible ? <WipeConfirmation busy={busy} onCancel={onCancel} onConfirm={onConfirm} /> : null}</KeyboardRevealProvider>
    </Modal>
  );
}

function WipeConfirmation({ busy, onCancel, onConfirm }: { busy: boolean; onCancel: () => void; onConfirm: () => void }) {
  const { t } = useTranslation();
  const c = useColors();
  const [typed, setTyped] = useState('');
  const word = t('settings.wipeWord');
  const ready = wipeWordTyped(typed, word);
  return (
    <View
      style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg, backgroundColor: '#00000099' }}
      accessibilityViewIsModal
      onAccessibilityEscape={busy ? undefined : onCancel}
    >
      <View style={{ width: '100%', maxWidth: 560, maxHeight: '90%', borderRadius: radius.lg, backgroundColor: c.surface, padding: spacing.lg }}>
        <ScrollView contentContainerStyle={{ gap: spacing.md }} keyboardShouldPersistTaps="handled">
          <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.large, fontWeight: '600' }}>
            {t('settings.wipeTitle')}
          </Text>
          <Text style={{ color: c.textMuted, fontSize: font.body }}>{t('settings.wipeTypeBody', { word })}</Text>
          <Field
            label={t('settings.wipeTypeLabel', { word })}
            value={typed}
            onChangeText={setTyped}
            autoCapitalize="characters"
            autoCorrect={false}
            editable={!busy}
            accessibilityLabel={t('settings.wipeTypeLabel', { word })}
          />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            <Button title={t('common.cancel')} variant="secondary" onPress={onCancel} disabled={busy} />
            <Button title={t('settings.wipeConfirm')} variant="danger" onPress={() => ready && !busy && onConfirm()} disabled={!ready || busy} loading={busy} />
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
