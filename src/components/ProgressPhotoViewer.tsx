import type React from 'react';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, BackHandler, findNodeHandle, Image, PanResponder, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { currentLocale } from '../i18n';
import { requestKeyboardFocus } from '../lib/keyboardFocus';
import { formatDateLong } from '../lib/format';
import type { ProgressPhoto } from '../lib/progressPhotos';
import { spacing, type } from '../theme';
import { Text } from './typography';
import { IconButton } from './ui';

/** A drag across the photo this far (dp), mostly sideways, changes photo. */
export const SWIPE_DISTANCE = 56;

/** +1 = the next photo (a drag to the left), -1 = the previous one (a drag to the right), 0 = not a swipe. */
export function swipeStep(dx: number, dy: number): -1 | 0 | 1 {
  if (Math.abs(dx) < SWIPE_DISTANCE || Math.abs(dx) < Math.abs(dy) * 1.5) return 0;
  return dx < 0 ? 1 : -1;
}

const BLACK = '#000000';
const WHITE = '#FFFFFF';

/**
 * Full-screen view of one progress photo (the photo large, `contain`, its date, «Cerrar»; arrows and swipe for the previous / next).
 * Deliberately NOT a React Native `Modal`: on Android a Modal is a second window, which does not carry the screen's FLAG_SECURE
 * (modules/secure-screen sets it on the activity window only). This overlay lives in the same window as «Fotos de progreso», so the
 * photo stays hidden from recent apps and screenshots exactly as the thumbnails are. The system back button closes it.
 */
export function ProgressPhotoViewer({ photos, index, onIndexChange, onClose }: { photos: ProgressPhoto[]; index: number; onIndexChange: (index: number) => void; onClose: () => void }) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const photo = photos[index];

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => subscription.remove();
  }, [onClose]);

  const last = photos.length - 1;
  const date = photo ? formatDateLong(photo.date, currentLocale()) : '';

  // Keyboard focus (Tab / Shift+Tab) stays inside: accessibilityViewIsModal and no-hide-descendants only keep TalkBack's swipe
  // out of the screen beneath, Android's Tab still walks the whole window (including the tab bar, which this overlay does not
  // own). So the enabled controls are chained in a loop with nextFocusForward (Shift+Tab walks the same chain backwards).
  const closeRef = useRef<View>(null);
  const prevRef = useRef<View>(null);
  const nextRef = useRef<View>(null);
  const [tags, setTags] = useState<{ close?: number; prev?: number; next?: number }>({});
  const prevOff = index <= 0;
  const nextOff = index >= last;
  useLayoutEffect(() => {
    const tag = (ref: React.RefObject<View | null>) => findNodeHandle(ref.current) ?? undefined;
    setTags({ close: tag(closeRef), prev: tag(prevRef), next: tag(nextRef) });
  }, [photo?.id]);
  const loop = [
    { key: 'close' as const, on: true },
    { key: 'prev' as const, on: !prevOff },
    { key: 'next' as const, on: !nextOff },
  ].filter((x) => x.on);
  const forwardOf = (key: 'close' | 'prev' | 'next') => {
    const at = loop.findIndex((x) => x.key === key);
    return at < 0 ? undefined : tags[loop[(at + 1) % loop.length].key];
  };

  // On opening, the screen reader / keyboard focus goes to «Cerrar».
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const node = findNodeHandle(closeRef.current);
      if (node != null) AccessibilityInfo.setAccessibilityFocus(node);
      requestKeyboardFocus(closeRef.current);
    });
    return () => cancelAnimationFrame(id);
  }, []);
  // Changing photo with the arrows: say which one is now showing (focus stays on the arrow).
  const shown = useRef(index);
  useEffect(() => {
    if (shown.current === index || !photo) return;
    shown.current = index;
    AccessibilityInfo.announceForAccessibility(`${t('progressPhotos.viewer.position', { n: index + 1, total: photos.length })}. ${date}`);
  }, [index, photo, photos.length, date, t]);
  const go = (step: -1 | 1) => {
    const next = index + step;
    if (next >= 0 && next <= last) onIndexChange(next);
  };
    const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_e, g) => swipeStep(g.dx, g.dy) !== 0 || (Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5),
        onPanResponderRelease: (_e, g) => {
          const step = swipeStep(g.dx, g.dy);
          if (step !== 0) go(step);
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `go` depends on index and the count only
    [index, photos.length, onIndexChange],
  );

  if (!photo) return null;
  return (
    <View
      testID="progress-photo-viewer"
      accessibilityViewIsModal
      importantForAccessibility="yes"
      accessibilityElementsHidden={false}
      style={{ ...StyleSheet.absoluteFill, backgroundColor: BLACK, zIndex: 10, elevation: 10 }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingTop: insets.top + spacing.sm, paddingHorizontal: spacing.lg, paddingBottom: spacing.sm }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text accessibilityRole="header" style={{ color: WHITE, ...type.subtitle }}>
            {date}
          </Text>
          <Text style={{ color: WHITE, ...type.caption }}>{t('progressPhotos.viewer.position', { n: index + 1, total: photos.length })}</Text>
        </View>
        <Pressable
          ref={closeRef}
          {...({ nextFocusForward: forwardOf('close') } as object)}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={t('common.close')}
          accessibilityHint={t('progressPhotos.viewer.closeHint')}
          style={({ pressed }) => ({ minWidth: 48, minHeight: 48, paddingHorizontal: spacing.md, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
        >
          <Text accessible={false} importantForAccessibility="no" style={{ color: WHITE, ...type.bodyStrong }}>{t('common.close')}</Text>
        </Pressable>
      </View>

      <View testID="progress-photo-swipe" style={{ flex: 1 }} {...pan.panHandlers}>
        <Image
          source={{ uri: photo.uri }}
          style={{ flex: 1, width: '100%' }}
          resizeMode="contain"
          accessible
          accessibilityRole="image"
          accessibilityLabel={t('progressPhotos.photoOf', { date })}
        />
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingBottom: insets.bottom + spacing.sm }}>
        <IconButton buttonRef={prevRef} nextFocusForward={forwardOf('prev')} icon="chevron-back" label={t('progressPhotos.viewer.previous')} color={WHITE} size={32} disabled={prevOff} onPress={() => go(-1)} />
        <IconButton buttonRef={nextRef} nextFocusForward={forwardOf('next')} icon="chevron-forward" label={t('progressPhotos.viewer.next')} color={WHITE} size={32} disabled={nextOff} onPress={() => go(1)} />
      </View>
    </View>
  );
}
