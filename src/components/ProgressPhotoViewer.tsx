import { useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { BackHandler, Image, PanResponder, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { currentLocale } from '../i18n';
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
  const date = formatDateLong(photo.date, currentLocale());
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
        <IconButton icon="chevron-back" label={t('progressPhotos.viewer.previous')} color={WHITE} size={32} disabled={index <= 0} onPress={() => go(-1)} />
        <IconButton icon="chevron-forward" label={t('progressPhotos.viewer.next')} color={WHITE} size={32} disabled={index >= last} onPress={() => go(1)} />
      </View>
    </View>
  );
}
