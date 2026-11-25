import { useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import WebView, { type WebViewMessageEvent } from 'react-native-webview';
import { atlasHtml } from './atlas3d.html';
import { Button, Small } from './ui';
import type { AtlasSelection } from '../lib/atlas3dSelection';
import { parseAtlasEvent } from '../lib/atlas3dSelection';

type Props = { locale: 'es' | 'en'; selected: AtlasSelection | null; onSelect: (id: AtlasSelection) => void };
export function Atlas3D({ locale, selected, onSelect }: Props) {
  const web = useRef<WebView>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [key, retry] = useState(0);
  const source = useMemo(() => ({ html: atlasHtml, baseUrl: 'about:blank' }), []);
  const localeScript = "window.cfSetAtlasLocale?.(" + JSON.stringify(locale) + ");window.cfSetAtlasSelection?.(" + JSON.stringify(selected) + ");true;";
  useEffect(() => {
    if (state === 'ready') web.current?.injectJavaScript(localeScript);
  }, [localeScript, state]);
  const handleMessage = ({ nativeEvent }: WebViewMessageEvent) => {
    const event = parseAtlasEvent(nativeEvent.data);
    if (!event) return;
    if (event.kind === 'ready') setState('ready');
    if (event.kind === 'error') setState('error');
    if (event.kind === 'muscle') onSelect(event.id);
  };

  return <View style={{ gap: 8 }}>
    {state !== 'error' && <WebView
      key={key}
      ref={web}
      source={source}
      containerStyle={{ height: 462, flex: 0 }}
      style={{ backgroundColor: '#f7f5f1' }}
      originWhitelist={['*']}
      onShouldStartLoadWithRequest={({ url }) => url === 'about:blank'}
      onMessage={handleMessage}
      onError={() => setState('error')}
      onContentProcessDidTerminate={() => setState('error')}
      onRenderProcessGone={() => setState('error')}
      scrollEnabled={false}
      javaScriptEnabled
      domStorageEnabled={false}
      allowFileAccess={false}
      allowFileAccessFromFileURLs={false}
      allowUniversalAccessFromFileURLs={false}
      mixedContentMode="never"
      setSupportMultipleWindows={false}
    />}
    {state === 'error' && <>
      <Small>{locale === 'es' ? 'No se pudo cargar el atlas 3D. Puedes elegir el músculo por nombre.' : 'The 3D atlas could not load. You can select muscles by name.'}</Small>
      <Button title={locale === 'es' ? 'Reintentar 3D' : 'Retry 3D'} onPress={() => { setState('loading'); retry((i) => i + 1); }} />
    </>}
    <Small>BodyParts3D © Database Center for Life Science (CC BY 4.0) · open-anatomy-3d</Small>
  </View>;
}