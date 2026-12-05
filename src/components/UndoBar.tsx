import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Text } from './typography';

import { undoEntries } from '../db/repo';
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
  const [failedUndo, setFailedUndo] = useState<typeof undo>(null);
  const failed = undo !== null && failedUndo === undo;

  useEffect(() => {
    if (!undo || failed || busy) return;
    const timer = setTimeout(() => {
      // A queued expiry from offer A must not dismiss a newer offer B before React cleans A up.
      if (useApp.getState().undo === undo) setUndo(null);
    }, UNDO_MS);
    return () => clearTimeout(timer);
  }, [busy, failed, undo, setUndo]);

  if (!undo) return null;

  const run = async () => {
    if (busy) return;
    const token = undo;
    setBusy(true);
    try {
      await undoEntries(token.ids);
      // A newer logging action owns its own undo token and must never be dismissed by this request.
      if (useApp.getState().undo === token) setUndo(null);
      touchData();
    } catch (error) {
      console.warn('Diary undo failed', error);
      // Keep the exact undo token and stop its expiry timer: Retry must act on the same rows.
      if (useApp.getState().undo === token) setFailedUndo(token);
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
      <Text style={{ flex: 1, color: c.background, fontSize: font.body }}>
        {failed ? t('common.error') : undo.message}
      </Text>
      {/* The bar's own text color, bold and underlined: readable on the dark bar in both themes (the
          terracotta was 2.7:1; audit, 3 October 2026), and a 44 px target. */}
      <Pressable
        onPress={run}
        accessibilityRole="button"
        accessibilityState={{ disabled: busy, busy }}
        hitSlop={8}
        disabled={busy}
        style={{ minHeight: 48, minWidth: 48, justifyContent: 'center', paddingHorizontal: spacing.sm }}
      >
        <Text style={{ color: c.background, fontSize: font.body, fontWeight: '700', textDecorationLine: 'underline' }}>
          {t(failed ? 'common.retry' : 'common.undo')}
        </Text>
      </Pressable>
    </View>
  );
}
