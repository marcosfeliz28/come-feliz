import { Ionicons } from '@expo/vector-icons';
import { useEvent } from 'expo';
import { useFocusEffect } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { AppState, Pressable, View } from 'react-native';

import type { ExerciseMedia } from '../lib/exerciseVideos';
import { useReducedMotion } from '../lib/motion';
import { font, spacing } from '../theme';
import { galaxy, galaxyRadius } from '../theme/galaxy';
import { Text } from './typography';
import { ScreenImage } from './ScreenImage';

/** Background of the demonstration area: the videos' own dark. */
const DEMO_BG = '#10201B';
/** Without a first frame by then, the demo counts as failed: no endless loading. */
const FIRST_FRAME_TIMEOUT_MS = 10000;

/**
 * Which demonstration may play on a screen: one at a time. Starting another stops the first (its
 * player is released when its card stops showing it). Everything stops when the screen loses focus or
 * «reduce motion» is switched on, and nothing starts again by itself.
 */
export function useDemoSlot() {
  const [active, setActive] = useState<string | null>(null);
  const reduced = useReducedMotion();
  useFocusEffect(
    useCallback(() => {
      return () => setActive(null);
    }, []),
  );
  // Stop at the moment «reduce motion» turns on (state adjusted while rendering, not in an effect).
  const [wasReduced, setWasReduced] = useState(reduced);
  if (reduced !== wasReduced) {
    setWasReduced(reduced);
    if (reduced) setActive(null);
  }
  const play = useCallback((key: string) => setActive(key), []);
  const stop = useCallback(() => setActive(null), []);
  return { active, play, stop };
}

/**
 * An exercise's demonstration (owner's request, 4 October 2026): a 16:9 area that shows the still
 * first and plays the video, muted and in a loop, only when the person asks; the controls sit under
 * it so they never cover hands or feet. Only the active demo mounts a player. It is a demonstration,
 * not a counter: it never marks sets or the day.
 */
export function ExerciseDemo({ media, label, active, onPlay, onStop }: { media: ExerciseMedia; label: string; active: boolean; onPlay: () => void; onStop: () => void }) {
  const { t } = useTranslation();
  if (active) return <DemoPlayer media={media} label={label} onStop={onStop} />;
  return (
    <View style={{ gap: spacing.sm }}>
      <DemoBox>
        <Poster media={media} />
        {/* The big play mark is a shortcut for the finger; screen readers get the button below. */}
        <Pressable
          onPress={onPlay}
          accessible={false}
          importantForAccessibility="no-hide-descendants"
          accessibilityElementsHidden
          style={({ pressed }) => ({ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.85 : 1 })}
        >
          <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: galaxy.button, alignItems: 'center', justifyContent: 'center', opacity: 0.94 }}>
            <Ionicons name="play" size={30} color={galaxy.onButton} style={{ marginLeft: 4 }} />
          </View>
        </Pressable>
      </DemoBox>
      <ControlButton icon="play" title={t('plans.demo.play')} label={t('plans.demo.playLabel', { exercise: label })} onPress={onPlay} />
    </View>
  );
}

function DemoBox({ children }: { children: ReactNode }) {
  return <View style={{ width: '100%', aspectRatio: 16 / 9, borderRadius: galaxyRadius.control, overflow: 'hidden', backgroundColor: DEMO_BG, borderWidth: 1, borderColor: galaxy.border }}>{children}</View>;
}

function Poster({ media }: { media: ExerciseMedia }) {
  return <ScreenImage resizeMethod="resize" source={media.poster} resizeMode="contain" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }} accessible={false} />;
}

/** Mounted only for the active demo; «Retry» mounts a fresh player. */
function DemoPlayer({ media, label, onStop }: { media: ExerciseMedia; label: string; onStop: () => void }) {
  const [attempt, setAttempt] = useState(0);
  return <DemoPlayerAttempt key={attempt} media={media} label={label} onStop={onStop} onRetry={() => setAttempt((n) => n + 1)} />;
}

/** `useVideoPlayer` releases its player when this unmounts. */
function DemoPlayerAttempt({ media, label, onStop, onRetry }: { media: ExerciseMedia; label: string; onStop: () => void; onRetry: () => void }) {
  const { t } = useTranslation();
  const player = useVideoPlayer(media.video, (p) => {
    p.loop = true;
    p.muted = true;
    p.staysActiveInBackground = false;
    p.showNowPlayingNotification = false;
  });
  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });
  const { status } = useEvent(player, 'statusChange', { status: player.status });
  const [firstFrame, setFirstFrame] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const failed = status === 'error' || timedOut;

  // The person asked for it: start once the view is on screen (on the web the player has no video
  // element before that, so starting in the setup above would do nothing there).
  useEffect(() => {
    player.play();
  }, [player]);

  // Leaving the app pauses; coming back waits for the person.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') player.pause();
    });
    return () => sub.remove();
  }, [player]);

  useEffect(() => {
    if (firstFrame) return;
    const timer = setTimeout(() => setTimedOut(true), FIRST_FRAME_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [firstFrame]);

  const toggle = () => (isPlaying ? player.pause() : player.play());
  const restart = () => {
    player.replay();
    player.play();
  };
  const stateText = t(!firstFrame ? 'plans.demo.loading' : isPlaying ? 'plans.demo.playing' : 'plans.demo.paused');

  return (
    <View style={{ gap: spacing.sm }}>
      <DemoBox>
        {!failed && (
          <VideoView
            player={player}
            contentFit="contain"
            nativeControls={false}
            allowsPictureInPicture={false}
            fullscreenOptions={{ enable: false }}
            onFirstFrameRender={() => setFirstFrame(true)}
            accessible={false}
            style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
          />
        )}
        {(!firstFrame || failed) && <Poster media={media} />}
      </DemoBox>
      {failed ? (
        <View style={{ gap: spacing.sm }}>
          <Text accessibilityLiveRegion="polite" style={{ color: galaxy.text, fontSize: font.small, lineHeight: Math.round(font.small * 1.4) }}>
            {t('plans.demo.error')}
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            <ControlButton icon="refresh" title={t('plans.demo.retry')} label={t('plans.demo.retryLabel', { exercise: label })} onPress={onRetry} />
            <ControlButton icon="image-outline" title={t('plans.demo.still')} label={t('plans.demo.stillLabel', { exercise: label })} onPress={onStop} />
          </View>
        </View>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, alignItems: 'center' }}>
          <ControlButton
            icon={isPlaying ? 'pause' : 'play'}
            title={t(isPlaying ? 'plans.demo.pause' : 'plans.demo.resume')}
            label={t(isPlaying ? 'plans.demo.pauseLabel' : 'plans.demo.resumeLabel', { exercise: label })}
            onPress={toggle}
          />
          <ControlButton icon="play-skip-back" title={t('plans.demo.restart')} label={t('plans.demo.restartLabel', { exercise: label })} onPress={restart} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Ionicons name={isPlaying ? 'radio-button-on' : 'pause-circle-outline'} size={16} color={galaxy.textMuted} accessibilityElementsHidden importantForAccessibility="no" />
            <Text accessibilityLiveRegion="polite" style={{ color: galaxy.textMuted, fontSize: font.small }}>
              {stateText}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

/** A control of at least 48 × 48, with its text beside the icon (the state is not told by color alone). */
function ControlButton({ icon, title, label, onPress }: { icon: keyof typeof Ionicons.glyphMap; title: string; label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        gap: 6,
        minHeight: 48,
        minWidth: 48,
        paddingHorizontal: spacing.md,
        borderRadius: galaxyRadius.control,
        borderWidth: 1,
        borderColor: galaxy.border,
        backgroundColor: galaxy.raised,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <Ionicons name={icon} size={18} color={galaxy.text} />
      <Text style={{ color: galaxy.text, fontSize: font.small, fontWeight: '700' }}>{title}</Text>
    </Pressable>
  );
}
