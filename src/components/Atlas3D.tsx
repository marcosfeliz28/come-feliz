import { Asset } from 'expo-asset';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

import { FEATURES } from '../config';
import { atlasCommandScript, parseAtlasEvent } from '../lib/atlasBridge';
import type { Muscle } from '../lib/muscles';

/*
 * The rotating 3D muscle atlas (owner's decision, 24 November 2026). The page itself is built by ChatGPT
 * (assets/atlas/atlas.html, contract in docs/INSTRUCTIVO_CHATGPT_PAQUETE_G.md); this component only hosts it: no
 * network, no navigation away, and every message checked (src/lib/atlasBridge.ts). When 3D is off, on the web, or the
 * page says the phone has no WebGL, it calls onUnavailable and the screen shows the 2D map instead.
 */

const ATLAS = require('../../assets/atlas/atlas.html');

/** How long the page may take to say «ready» (or «no3d») before the screen falls back to the 2D map. */
export const ATLAS_LOAD_TIMEOUT_MS = 8000;

type Props = {
  side: 'front' | 'back';
  selected: Muscle | null;
  lang: 'es' | 'en';
  onSelect: (muscle: Muscle) => void;
  onUnavailable: () => void;
  height?: number;
};

export function Atlas3D({ side, selected, lang, onSelect, onUnavailable, height = 420 }: Props) {
  const web = useRef<WebView>(null);
  const [uri, setUri] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const unavailable = !FEATURES.atlas3d || Platform.OS === 'web';
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // The latest callback, so the timer never calls a stale one.
  const unavailableRef = useRef(onUnavailable);
  useEffect(() => {
    unavailableRef.current = onUnavailable;
  });

  const clearTimer = useCallback(() => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
  }, []);

  // Starts (or restarts) the wait for the page: no «ready» and no «no3d» in time means the 2D map.
  const armTimer = useCallback(() => {
    clearTimer();
    timer.current = setTimeout(() => {
      timer.current = null;
      unavailableRef.current();
    }, ATLAS_LOAD_TIMEOUT_MS);
  }, [clearTimer]);

  useEffect(() => {
    if (unavailable) {
      onUnavailable();
      return;
    }
    let alive = true;
    Asset.fromModule(ATLAS)
      .downloadAsync()
      .then((a) => alive && setUri(a.localUri ?? a.uri))
      .catch(() => alive && onUnavailable());
    return () => {
      alive = false;
      clearTimer();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once
  }, []);

  // The wait starts when the page is about to load.
  useEffect(() => {
    if (uri) armTimer();
  }, [uri, armTimer]);

  // Keep the page in step with the screen (language, side and the muscle picked from the list).
  useEffect(() => {
    if (!ready) return;
    web.current?.injectJavaScript(atlasCommandScript({ type: 'lang', lang }));
    web.current?.injectJavaScript(atlasCommandScript({ type: 'side', side }));
    web.current?.injectJavaScript(atlasCommandScript({ type: 'select', muscle: selected }));
  }, [ready, lang, side, selected]);

  if (unavailable || !uri) return null;

  const onMessage = (e: WebViewMessageEvent) => {
    const ev = parseAtlasEvent(e.nativeEvent.data);
    if (!ev) return;
    if (ev.type === 'ready') {
      clearTimer();
      setReady(true);
    } else if (ev.type === 'no3d') {
      clearTimer();
      onUnavailable();
    } else onSelect(ev.muscle);
  };

  // Any failure of the page itself means the 2D map: a bad response, a crashed renderer or a dead web process.
  const fallBack = () => {
    clearTimer();
    onUnavailable();
  };

  return (
    <View style={{ height, borderRadius: 16, overflow: 'hidden' }} accessible={false} importantForAccessibility="no-hide-descendants">
      <WebView
        ref={web}
        source={{ uri }}
        originWhitelist={['file://*']}
        onMessage={onMessage}
        // Only the local page: any other address is refused.
        onShouldStartLoadWithRequest={(req) => req.url.startsWith('file://')}
        setSupportMultipleWindows={false}
        allowFileAccess
        allowingReadAccessToURL={uri}
        incognito
        cacheEnabled={false}
        javaScriptCanOpenWindowsAutomatically={false}
        onLoadStart={() => {
          // A new load (first or after a reload) must say «ready» again.
          setReady(false);
          armTimer();
        }}
        onError={fallBack}
        onHttpError={fallBack}
        onRenderProcessGone={fallBack}
        onContentProcessDidTerminate={fallBack}
        style={{ backgroundColor: 'transparent' }}
      />
    </View>
  );
}
