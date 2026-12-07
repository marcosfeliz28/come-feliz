import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, Pressable, View } from 'react-native';
import { Text } from './typography';

import { undoEntries } from '../db/repo';
import { useApp } from '../store/app';
import { font, radius, spacing, useColors } from '../theme';

/** How long the undo offer stays. */
const UNDO_MS = 10_000;
/** After a failed undo, Retry stays longer, but the bar still goes away by itself (it also has a close button). */
const FAILED_UNDO_MS = 30_000;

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
    if (!undo || busy) return;
    const timer = setTimeout(() => {
      // A queued expiry from offer A must not dismiss a newer offer B before React cleans A up.
      if (useApp.getState().undo === undo) setUndo(null);
    }, failed ? FAILED_UNDO_MS : UNDO_MS);
    return () => clearTimeout(timer);
  }, [busy, failed, undo, setUndo]);

  const dismiss = () => {
    // Only this offer: a newer one owns its own bar.
    if (undo && useApp.getState().undo === undo) setUndo(null);
  };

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
      // Keep the exact undo token so Retry acts on the same rows; the expiry restarts with a longer time, and the bar
      // can be closed. The live region only speaks on Android, so the error is also announced.
      if (useApp.getState().undo === token) {
        setFailedUndo(token);
        AccessibilityInfo.announceForAccessibility(t('common.undoFailed'));
      }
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
        {failed ? t('common.undoFailed') : undo.message}
      </Text>
      {/* The bar's own text color, bold and underlined: readable on the dark bar in both themes (the
          terracotta was 2.7:1; audit, 3 October 2026), and a 44 px target. */}
      <Pressable
        onPress={run}
        accessibilityRole="button"
        accessibilityLabel={t(failed ? 'common.retry' : 'common.undo')}
        accessibilityState={{ disabled: busy, busy }}
        hitSlop={8}
        disabled={busy}
        style={{ minHeight: 48, minWidth: 48, justifyContent: 'center', paddingHorizontal: spacing.sm }}
      >
        <Text style={{ color: c.background, fontSize: font.body, fontWeight: '600', textDecorationLine: 'underline' }}>
          {t(failed ? 'common.retry' : 'common.undo')}
        </Text>
      </Pressable>
      {failed && (
        <Pressable
          onPress={dismiss}
          accessibilityRole="button"
          accessibilityLabel={t('common.undoDismissA11y')}
          accessibilityState={{ disabled: busy }}
          hitSlop={8}
          disabled={busy}
          style={{ minHeight: 48, minWidth: 48, justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing.sm }}
        >
          <Text style={{ color: c.background, fontSize: font.body, fontWeight: '600', textDecorationLine: 'underline' }}>
            {t('common.close')}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
