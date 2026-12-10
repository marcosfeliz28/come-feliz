import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Linking, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '../components/typography';

import { Body, Button, Card, Title } from '../components/ui';
import { findCustomFoodByBarcode, getCachedFood } from '../db/repo';
import { currentLocale } from '../i18n';
import { customFoodToItem, rememberFood } from '../lib/foods';
import { lookupBarcode } from '../lib/products';
import { font, radius, spacing, useColors } from '../theme';

type State = { kind: 'scanning' } | { kind: 'searching'; code: string } | { kind: 'notFound'; code: string } | { kind: 'error'; code: string };

/**
 * QA 59 N1: the stack's old «Come Feliz» bar is hidden on the camera screen. A small «‹ Atrás» floats over it instead
 * (48 dp, below the status bar) on a dark backing that reads over the camera and over the page alike.
 */
function ScanBack() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  return (
    <Pressable
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      accessibilityRole="button"
      accessibilityLabel={t('common.back')}
      style={({ pressed }) => ({
        position: 'absolute',
        top: insets.top + spacing.sm,
        left: spacing.md,
        zIndex: 10,
        minHeight: 48,
        minWidth: 48,
        paddingLeft: 8,
        paddingRight: 16,
        borderRadius: 24,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: 'rgba(0,0,0,0.6)',
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
      <Text style={{ color: '#FFFFFF', fontSize: font.body, fontWeight: '600' }}>{t('common.back')}</Text>
    </Pressable>
  );
}

export default function ScanScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const params = useLocalSearchParams<{ meal?: string; date?: string; mode?: string }>();
  const [permission, requestPermission] = useCameraPermissions();
  const [state, setState] = useState<State>({ kind: 'scanning' });
  const busy = useRef(false);

  const lookup = async (code: string) => {
    setState({ kind: 'searching', code });
    try {
      const custom = await findCustomFoodByBarcode(code);
      const item =
        (custom && customFoodToItem(custom)) ??
        (await getCachedFood(`brand:${code}`)) ??
        (await getCachedFood(`off:${code}`)) ??
        (await lookupBarcode(code, locale, t('food.servingLabel')));
      if (!item) {
        setState({ kind: 'notFound', code });
        return;
      }
      rememberFood(item);
      router.replace({ pathname: '/food', params: { key: item.key, meal: params.meal, date: params.date, mode: params.mode } });
    } catch {
      setState({ kind: 'error', code });
    }
  };

  const onScanned = (result: BarcodeScanningResult) => {
    if (busy.current) return;
    const code = result.data.replace(/\D/g, '');
    if (code.length < 6) return;
    busy.current = true;
    lookup(code);
  };

  const scanAgain = () => {
    busy.current = false;
    setState({ kind: 'scanning' });
  };

  // A browser can't scan barcodes reliably (no CameraView barcode support outside Chrome): say so and point to the search.
  if (Platform.OS === 'web') {
    return (
      <View style={{ flex: 1, justifyContent: 'flex-start', paddingHorizontal: spacing.xl, paddingTop: spacing.xl + 56, paddingBottom: spacing.xl, gap: spacing.lg, backgroundColor: c.background, width: '100%', maxWidth: 560, alignSelf: 'center' }}>
        <ScanBack />
        <Title style={{ textAlign: 'center' }}>{t('scan.webTitle')}</Title>
        <Body center muted>
          {t('scan.webBody')}
        </Body>
        <Button title={t('scan.webSearch')} icon="search" onPress={() => router.replace({ pathname: '/add', params: { meal: params.meal, date: params.date, mode: params.mode } })} />
      </View>
    );
  }

  if (!permission)
    return (
      <View style={{ flex: 1, backgroundColor: c.background }}>
        <ScanBack />
      </View>
    );

  if (!permission.granted) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.xl, gap: spacing.lg, backgroundColor: c.background }}>
        <ScanBack />
        <Title style={{ textAlign: 'center' }}>{t('scan.permissionTitle')}</Title>
        <Body center muted>
          {t('scan.permissionBody')}
        </Body>
        {permission.canAskAgain ? (
          <Button title={t('scan.grant')} icon="camera" onPress={requestPermission} />
        ) : (
          <Button title={t('scan.openSettings')} icon="settings" onPress={() => Linking.openSettings()} />
        )}
        {/* QA encargo 51: without the camera the only way out was «Permitir cámara». The code can be typed in Crear alimento,
            or the food searched by name. */}
        <Button
          title={t('scan.typeCode')}
          icon="create-outline"
          variant="secondary"
          onPress={() => router.replace({ pathname: '/custom-food', params: { meal: params.meal, date: params.date, mode: params.mode } })}
        />
        <Button title={t('scan.webSearch')} icon="search" variant="ghost" onPress={() => router.replace({ pathname: '/add', params: { meal: params.meal, date: params.date, mode: params.mode } })} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }}
        onBarcodeScanned={state.kind === 'scanning' ? onScanned : undefined}
      />
      <ScanBack />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }} pointerEvents="none">
        <View style={{ width: '80%', height: 160, borderWidth: 3, borderColor: '#FFFFFF', borderRadius: radius.lg, opacity: 0.9 }} />
        <Text style={{ color: '#FFFFFF', marginTop: spacing.lg, fontSize: font.body, fontWeight: '600' }}>{t('scan.hint')}</Text>
      </View>

      {state.kind !== 'scanning' && (
        <View style={{ position: 'absolute', left: spacing.lg, right: spacing.lg, bottom: spacing.xxl }}>
          <Card style={{ gap: spacing.md }}>
            {state.kind === 'searching' ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                <ActivityIndicator color={c.primary} />
                <Body>{t('scan.searching')}</Body>
              </View>
            ) : (
              <>
                <Title style={{ fontSize: font.large }}>{state.kind === 'notFound' ? t('scan.notFoundTitle') : t('add.networkError')}</Title>
                {state.kind === 'notFound' && <Body muted>{t('scan.notFoundBody')}</Body>}
                <Body muted>{state.code}</Body>
                {state.kind === 'notFound' && (
                  <Button
                    title={t('scan.createWithBarcode')}
                    icon="create-outline"
                    onPress={() =>
                      router.replace({
                        pathname: '/custom-food',
                        params: { barcode: state.code, meal: params.meal, date: params.date, mode: params.mode },
                      })
                    }
                  />
                )}
                {state.kind === 'error' && <Button title={t('common.retry')} onPress={() => lookup(state.code)} />}
                <Button title={t('scan.scanAgain')} variant="secondary" icon="barcode-outline" onPress={scanAgain} />
              </>
            )}
          </Card>
        </View>
      )}
    </View>
  );
}
