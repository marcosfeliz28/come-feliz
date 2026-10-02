import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Text } from './typography';

import { deleteEntries } from '../db/repo';
import { useApp } from '../store/app';
import { font, radius, spacing, useColors } from '../theme';

/** How long the undo offer stays. */
const UNDO_MS = 10_000;

/**
 * "Copied 3 foods · Undo" after logging a whole meal at once (a copied day or a saved meal). Undo
 * deletes exactly the entries that were added. It goes away by itself after a few seconds.
 */
export function UndoBar() {
  const { t } = useTranslation();
  const c = useColors();
  const undo = useApp((s) => s.undo);
  const setUndo = useApp((s) => s.setUndo);
  const touchData = useApp((s) => s.touchData);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!undo) return;
    const timer = setTimeout(() => setUndo(null), UNDO_MS);
    return () => clearTimeout(timer);
  }, [undo, setUndo]);

  if (!undo) return null;

  const run = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await deleteEntries(undo.ids);
      setUndo(null);
      touchData();
    } finally {
      setBusy(false);
    }
  };

  return (
    <View
      accessibilityLiveRegion="polite"
      style={{
        position: 'absolute',
        left: spacing.lg,
        right: spacing.lg,
        bottom: spacing.lg,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        padding: spacing.md,
        borderRadius: radius.lg,
        backgroundColor: c.text,
      }}
    >
      <Text style={{ flex: 1, color: c.background, fontSize: font.body }}>{undo.message}</Text>
      <Pressable onPress={run} accessibilityRole="button" hitSlop={8} disabled={busy}>
        <Text style={{ color: c.primary, fontSize: font.body, fontWeight: '700' }}>{t('common.undo')}</Text>
      </Pressable>
    </View>
  );
}
