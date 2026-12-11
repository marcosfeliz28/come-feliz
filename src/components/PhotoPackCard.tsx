import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, View } from 'react-native';
import { Text } from './typography';
import type { PurchasesStoreProduct } from 'react-native-purchases';

import { refreshCredits } from '../lib/credits';
import { loadProducts, purchase, purchasesAvailable, restore } from '../lib/purchases';
import { font, spacing, useColors } from '../theme';
import { REALISTAS_EMPTY } from './approvedObjects';
import { NoCardNote } from './NoCardNote';
import { ScreenImage } from './ScreenImage';
import { Body, Button, Card, Small } from './ui';

/** Offers the 30 AI photo pack (consumable, for anyone). Shown when credits run out and on the Versión completa screen. */
export function PhotoPackCard({ emphasis }: { emphasis?: boolean }) {
  const { t } = useTranslation();
  const c = useColors();
  const [product, setProduct] = useState<PurchasesStoreProduct | null>(null);
  // 'unavailable': this build has no store (test build); 'error': the store didn't answer (offline…), with a retry.
  const [state, setState] = useState<'loading' | 'ready' | 'unavailable' | 'error'>('loading');
  const [buying, setBuying] = useState(false);

  // Nothing is set once the card is gone; a store module that throws before it returns a promise ends in the error note.
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const showProduct = useCallback(() => {
    let request: ReturnType<typeof loadProducts>;
    try {
      request = Promise.resolve(loadProducts());
    } catch (e) {
      request = Promise.reject(e);
    }
    request
      .then((map) => {
        if (!alive.current) return;
        const pack = map?.photoPack ?? null;
        setProduct(pack);
        setState(!purchasesAvailable() ? 'unavailable' : pack ? 'ready' : 'error');
      })
      .catch(() => {
        if (alive.current) setState(purchasesAvailable() ? 'error' : 'unavailable');
      });
  }, []);

  useEffect(() => {
    showProduct();
  }, [showProduct]);

  const buy = async () => {
    if (!product || !purchasesAvailable()) {
      Alert.alert(t('premium.unavailable'));
      return;
    }
    setBuying(true);
    try {
      const result = await purchase(product);
      if (result.status === 'success') {
        await refreshCredits(true);
        Alert.alert(t('credits.packThanks'));
      } else if (result.status === 'error') {
        // A lost connection does not prove nothing was charged: offer to check (restore) before buying again.
        const checkAgain = async () => {
          try {
            await restore();
            await refreshCredits(true);
          } catch {
            Alert.alert(t('premium.purchaseError'));
          }
        };
        Alert.alert(
          t('premium.purchaseError'),
          t(`premium.purchaseFailure.${result.reason}`),
          result.reason === 'network' ? [{ text: t('premium.checkAgain'), onPress: () => void checkAgain() }, { text: t('common.done') }] : undefined,
        );
      }
    } finally {
      setBuying(false);
    }
  };

  return (
    <Card style={{ gap: spacing.md, borderColor: emphasis ? c.primary : c.border, borderWidth: emphasis ? 2 : undefined }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <ScreenImage resizeMethod="resize" source={REALISTAS_EMPTY.camara.size2x} accessible={false} resizeMode="contain" style={{ width: 48, height: 48 }} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: c.text, fontSize: font.large, fontWeight: '600' }}>{t('credits.packTitle')}</Text>
          <Small>{t('credits.packBody')}</Small>
        </View>
      </View>
      {state === 'unavailable' ? (
        <Body muted>{t('premium.unavailable')}</Body>
      ) : state === 'error' ? (
        <View style={{ gap: spacing.sm }}>
          <Body muted>{t('premium.productsError')}</Body>
          <Button
            title={t('common.retry')}
            variant="secondary"
            icon="refresh"
            onPress={() => {
              setState('loading');
              showProduct();
            }}
          />
        </View>
      ) : (
        <View style={{ gap: spacing.sm }}>
          <Button
            title={product ? t('credits.packBuy', { price: product.priceString }) : t('premium.priceLoading')}
            icon="cart-outline"
            loading={buying || state === 'loading'}
            disabled={!product}
            onPress={buy}
          />
          {/* L3-24: the 30-photo pack is published; the line shows only once the store gave a price to buy at. */}
          {product && state === 'ready' ? <NoCardNote /> : null}
        </View>
      )}
    </Card>
  );
}
