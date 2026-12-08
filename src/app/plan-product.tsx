import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, View } from 'react-native';

import { Block, Bullets, Disclosure, PreviewLine, PriceBlock, Segmented, ServiceHeading, ServicePage } from '../components/coachServicesEditorial';
import { EdButton } from '../components/editorial';
import { Text } from '../components/typography';
import { BRAND, FEATURES, PLAN_STORE_PRODUCTS, PREVIEW_CONTENT } from '../config';
import { COACHES } from '../lib/coaches';
import { guideProduct, isServiceLine, lineProducts, type GuideGoal, type ProductId } from '../lib/plans';
import { canSellLine } from '../lib/plansSelling';
import { loadPlanProduct } from '../lib/purchases';
import { useRestorePurchases } from '../lib/useRestorePurchases';
import type { ServiceLine } from '../lib/serviceCatalog';
import { type, useColors } from '../theme';
import { NotAvailable } from '../components/NotAvailable';

/** The i18n group of each plan line other than the reto and Plan completo (plans.product.lines.*). */
const LINE_KEYS: Partial<Record<ServiceLine, 'gluteos' | 'soloRutina' | 'soloDieta'>> = { gluteos: 'gluteos', 'solo-rutina': 'soloRutina', 'solo-dieta': 'soloDieta' };

/** The line a link asks for: `line` (any published line) or the older `kind` (guide → reto, plan → Plan completo). */
function lineFromParams(params: { line?: string; kind?: string }): ServiceLine {
  if (isServiceLine(params.line)) return params.line;
  return params.kind === 'plan' ? 'plan' : 'reto';
}

/**
 * The price a product sheet shows: the store's own price when the store answered (the only one a store build can show),
 * otherwise the QA preview's reference price (PREVIEW_CONTENT is null in store builds), otherwise none.
 */
function shownPrice(storePrice: string | null, product: ProductId): { text: string; a11y: string } | null {
  if (storePrice) return { text: storePrice, a11y: storePrice };
  return PREVIEW_CONTENT?.referencePrice(product) ?? null;
}

/**
 * What a product of «Retos y planes» includes, before anything is asked (proposal v2, sections 2 and 4), for every published
 * line of the one catalogue (src/lib/serviceCatalog.ts): the retos, Plan completo, Glúteos (1, 2, 3 months), Solo rutina and
 * Solo dieta (1 month each). Then the requirements (src/app/plan-eligibility.tsx), where a plan holds its weekly slot before
 * the store's sheet opens.
 */
export default function PlanProductScreen() {
  const { t, i18n } = useTranslation();
  const c = useColors();
  const params = useLocalSearchParams<{ kind?: string; line?: string; weeks?: string }>();
  const line = lineFromParams(params);
  const options = lineProducts(line);
  const [goal, setGoal] = useState<GuideGoal>('cut');
  // L3-25: «Restaurar compras» on the sheet too (the same doRestore as Versión completa).
  const { restoring, doRestore } = useRestorePurchases();
  // A plan opened from its own option (4, 8 or 12 weeks) starts on that length; otherwise on 8 if the line has it.
  const [weeks, setWeeks] = useState<number>(() => {
    const asked = options.find((o) => String(o.weeks) === params.weeks);
    return (asked ?? options.find((o) => o.weeks === 8) ?? options[0])?.weeks ?? 4;
  });
  const coach = BRAND.coachName.split(' ')[0];
  const product: ProductId = line === 'reto' ? guideProduct(goal) : ((options.find((o) => o.weeks === weeks) ?? options[0])?.id ?? 'plan_8');
  // The store's own price, only where buying is on (plansStore); a failure leaves the sheet without a price.
  const [storePrice, setStorePrice] = useState<{ product: ProductId; text: string } | null>(null);
  useEffect(() => {
    const storeId = PLAN_STORE_PRODUCTS[product];
    if (!FEATURES.plansStore || !storeId) return;
    let alive = true;
    loadPlanProduct(storeId)
      .then((p) => {
        if (alive && p?.priceString) setStorePrice({ product, text: p.priceString });
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [product]);
  // Shown in the preview (example content, nothing to buy) or where this line can really be bought (plansStore and its store
  // products; decision of 8 Dec 2026, L1-04). A store build with buying off draws nothing.
  const preview = FEATURES.plansPreview;
  if (!preview && !canSellLine(line)) return <NotAvailable />;

  const list = (key: string) => t(key, { returnObjects: true, coach }) as string[];
  const lineKey = LINE_KEYS[line];
  const isPlan = line !== 'reto';
  const includes = list(lineKey ? `plans.product.lines.${lineKey}.includes` : isPlan ? 'plans.product.planIncludes' : 'plans.product.guideIncludes');
  const excludes = list(lineKey ? `plans.product.lines.${lineKey}.excludes` : isPlan ? 'plans.product.planExcludes' : 'plans.product.guideExcludes');
  const needs = list('plans.product.needsList');
  // The refund policy (owner, 5 October 2026; src/lib/refunds.ts), before anything is asked.
  const refunds = [
    ...list(isPlan ? 'plans.product.planRefunds' : 'plans.product.guideRefunds'),
    ...(BRAND.contactEmail ? [t('plans.product.refundEmail', { email: BRAND.contactEmail })] : []),
    // The alternative (owner, 29 November 2026): the same WhatsApp as the coach's, only to ask for the refund.
    t('plans.product.refundWhatsApp', { phone: BRAND.whatsappDisplay }),
  ];
  const storeText = storePrice?.product === product ? storePrice.text : null;
  const price = shownPrice(storeText, product);
  const title = lineKey ? t(`plans.product.lines.${lineKey}.title`) : t(isPlan ? 'plans.planTitle' : 'plans.guideTitle');
  const subtitle = lineKey ? t(`plans.product.lines.${lineKey}.subtitle`, { coach }) : isPlan ? t('coachS2.planSubtitle', { coach }) : t('coachS2.guideSubtitle');
  const priceLabel = storeText ? t('plans.product.storePrice') : isPlan ? t('coachS2.pricePlan', { count: weeks }) : t('coachS2.priceGuide');

  return (
    <ServicePage>
      <ServiceHeading eyebrow={t('plans.sectionTitle')} title={title} subtitle={subtitle} />
      {preview && <PreviewLine />}

      {!isPlan ? (
        <Block title={t('plans.product.goal')}>
          <Segmented
            label={t('plans.product.goal')}
            selected={goal}
            onSelect={(k) => setGoal(k as GuideGoal)}
            options={[
              { key: 'cut', label: t('plans.product.cut') },
              { key: 'bulk', label: t('plans.product.bulk') },
            ]}
          />
        </Block>
      ) : options.length > 1 ? (
        <Block title={t('plans.product.weeksTitle')}>
          <Segmented
            label={t('plans.product.weeksTitle')}
            selected={String(weeks)}
            onSelect={(k) => setWeeks(Number(k))}
            options={options.map((o) => ({ key: String(o.weeks), label: t('plans.product.weeks', { count: o.weeks }) }))}
          />
        </Block>
      ) : (
        <Block title={t('plans.product.lengthTitle')}>
          <Text style={[{ color: c.text }, type.body]}>{t('plans.product.oneMonth')}</Text>
        </Block>
      )}

      <Block title={t('plans.product.includes')}>
        <Bullets items={includes} />
      </Block>
      <Block title={t('plans.product.excludes')}>
        <Bullets items={excludes} />
      </Block>
      {/* L2-19: what stays and what ends with it (every plan line grants the Versión completa; a reto only no ads). */}
      <Block title={t('plans.product.afterEndTitle')}>
        <Text style={[{ color: c.text }, type.body]}>{t(isPlan ? 'plans.product.afterEndPlan' : 'plans.product.afterEndGuide')}</Text>
      </Block>
      {/* Audit point 65: a plan is attended by Marcos or Génesis (names only: their photo is approved for the Coach screen). */}
      {isPlan && (
        <Block title={t('plans.product.coachesTitle')}>
          <Text style={[{ color: c.edMuted }, type.body]}>{t('plans.product.coachesText', { marcos: COACHES.marcos.name, genesis: COACHES.genesis.name })}</Text>
        </Block>
      )}
      <View>
        <Disclosure title={t('plans.product.needs')}>
          <Bullets items={needs} />
        </Disclosure>
        <Disclosure title={t('plans.product.refundsTitle')}>
          <Bullets items={refunds} />
        </Disclosure>
      </View>

      <PriceBlock label={priceLabel} price={price} note={t('plans.product.price')} />
      <EdButton tone="peach" title={t('plans.product.check')} onPress={() => router.push({ pathname: '/plan-eligibility', params: { product } })} />
      {Platform.OS !== 'web' && (
        <View style={{ gap: 6 }}>
          <EdButton tone="outline" icon="refresh" title={t('premium.restore')} disabled={restoring} onPress={() => void doRestore()} />
          <Text style={[{ color: c.edMuted }, type.body]}>{t('premium.restorePlansNote')}</Text>
        </View>
      )}
      <Text style={[{ color: c.edMuted }, type.body]}>{t('coachS2.roleNote')}</Text>
      {preview && PREVIEW_CONTENT && <Text style={[{ color: c.edMuted }, type.body]}>{PREVIEW_CONTENT.exampleNote('product', i18n.language.startsWith('en'))}</Text>}
    </ServicePage>
  );
}
