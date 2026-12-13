import { Platform } from 'react-native';

import type { ProductId } from './lib/plans';
import { ENTITLEMENTS, SERVICE_ENTRIES } from './lib/serviceCatalog';

/**
 * Everything brand- or account-specific lives here so it can be changed in one place.
 * Values read from `process.env.EXPO_PUBLIC_*` are set in `.env` (see `.env.example`)
 * or as EAS environment variables.
 */
export const BRAND = {
  appName: 'Come Feliz',
  coachName: 'Marcos Feliz',
  /** Shown in a round badge instead of a photo until the coach approves one (redesign, HOY05). */
  coachInitials: 'MF',
  /** Country code + number, digits only (wa.me format). */
  whatsappNumber: '18296101655',
  /** The separate WhatsApp line of the 28-day challenges (marcosfeliz.com): never mixed with coaching. */
  whatsappChallenges: '18096717597',
  whatsappDisplay: '+1 (829) 610-1655',
  /**
   * Where refunds of challenges and plans are asked for (owner, 5 October 2026: by email, reviewed one
   * by one outside the app). Given by the owner on 5 October 2026; the server has its own copy
   * (CONTACT_EMAIL in server/wrangler.jsonc) for the terms and /delete-account.
   */
  contactEmail: 'marcos.feliz@gmail.com',
};
// Refunds (owner, 29 November 2026, «Ambos»): by email first (BRAND.contactEmail, the main way) and by WhatsApp
// as the alternative (BRAND.whatsappNumber / whatsappDisplay, +1 829 610 1655, https://wa.me/18296101655).

/**
 * The server address as the app will use it: only an https:// address with a host (no spaces, no credentials). Anything
 * else (http://, a typo) becomes '' and the app then makes no call to the server at all, as in a build without one
 * (security audit of 7 December 2026: the address was never checked in code).
 */
export function secureApiUrl(raw: string | undefined): string {
  const url = (raw ?? '').trim().replace(/\/+$/, '');
  return /^https:\/\/[A-Za-z0-9.-]+(:\d{1,5})?(\/[A-Za-z0-9._~\/-]*)?$/.test(url) ? url : '';
}

/**
 * Cloudflare Worker base URL, without trailing slash. Every EAS build sets it in eas.json (the published server,
 * 5 October 2026), so store builds never ship with broken legal links; local runs set it themselves. Must be https://.
 */
export const API_URL = secureApiUrl(process.env.EXPO_PUBLIC_API_URL);
if (__DEV__ && !API_URL && (process.env.EXPO_PUBLIC_API_URL ?? '').trim()) {
  console.warn('EXPO_PUBLIC_API_URL is not an https:// address: the app makes no server calls.');
}

/**
 * The published server, where the public legal pages live (privacy, terms, support, data sources, account deletion): the same
 * address eas.json gives the store, preview and development builds (src/lib/__tests__/easConfig.test.ts checks it).
 */
export const PUBLISHED_SERVER_URL = 'https://come-feliz-server.marcosfeliz.workers.dev';

/**
 * Base address of the legal pages. They are public web pages opened in the browser, not calls of the app, so a build without a
 * server address (the isolated QA app keeps EXPO_PUBLIC_API_URL empty on purpose) still opens them from the published server
 * instead of showing «No se pudo abrir la página» (audit of 8 Dec 2026, A15: 9 dead taps in QA). With a server address the
 * pages come from it, exactly as before.
 */
export function legalBaseUrl(apiUrl: string): string {
  return apiUrl || PUBLISHED_SERVER_URL;
}
export const LEGAL_BASE_URL = legalBaseUrl(API_URL);

/** The legal pages for a base address and language (`?lang=en` in English). Pure, for tests; the app uses LEGAL_URLS. */
export function legalUrls(base: string) {
  const page = (path: string) => (lang: string) => `${base}/${path}${lang === 'en' ? '?lang=en' : ''}`;
  return {
    privacy: page('privacy'),
    terms: page('terms'),
    support: page('support'),
    /** Sources and licences of the food data (Open Food Facts asks for it). */
    data: page('data'),
    /** How to delete the account on the server, with or without the app (server/src/pages/legal.ts). */
    deleteAccount: page('delete-account'),
  };
}

export const LEGAL_URLS = legalUrls(LEGAL_BASE_URL);

export const REVENUECAT = {
  apiKey:
    Platform.OS === 'ios'
      ? (process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY ?? '')
      : (process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY ?? ''),
  /**
   * Tools (non-consumable, one payment; src/lib/serviceCatalog.ts). Only the published ones are requested from the store
   * (Rutina Avanzada waits for Marcos's programmes).
   */
  tools: {
    macrosAvanzada: 'comefeliz_macros_avanzada',
    rutinaAvanzada: 'comefeliz_rutina_avanzada',
    completa: 'comefeliz_completa',
  },
  /** Consumable: 30 AI photo credits, for anyone (the 100-photo pack is retired). */
  photoPack: 'comefeliz_fotos_30',
  /** Entitlement ids configured in RevenueCat: the only two (no ads is computed: src/lib/access.ts). */
  entitlements: ENTITLEMENTS,
  /**
   * RETIRED (owner, 7 Dec 2026: never created in the stores). Kept only to read what QA/test accounts may already have:
   * the old tiers keep no ads and their photo credits (src/lib/access.ts). Never requested, never offered.
   */
  legacy: {
    entitlements: { basic: 'basic', plus: 'plus', coach: 'coach' },
    coachMonth: 'comefeliz_coach_1m',
  },
};

/**
 * AdMob banner unit ids. While they are empty (or in development) Google's test ids are used.
 * The AdMob *app* ids go in app.config.ts.
 */
export const ADMOB = {
  bannerIos: process.env.EXPO_PUBLIC_ADMOB_BANNER_IOS ?? '',
  bannerAndroid: process.env.EXPO_PUBLIC_ADMOB_BANNER_ANDROID ?? '',
};

/**
 * Company that analyzes the AI photos (shown in the consent). Keep it in line with the server's
 * model; changing it asks every user for consent again (src/lib/aiConsent.ts).
 */
export const AI_PROVIDER = { id: 'anthropic', name: 'Anthropic (Claude)' };

/**
 * Builds that may show example and preview content and redeem codes: development, the eas.json «preview» profile
 * (EXPO_PUBLIC_PLANS_PREVIEW=1) and the QA app (EXPO_PUBLIC_PREVIEW_CONTENT=1; it keeps EXPO_PUBLIC_PLANS_PREVIEW=0, which its
 * offline Macros fixture needs). The «production» profile (store builds) sets neither, so this is false there.
 */
const PREVIEW_BUILD = __DEV__ || process.env.EXPO_PUBLIC_PLANS_PREVIEW === '1' || process.env.EXPO_PUBLIC_PREVIEW_CONTENT === '1';

/**
 * The preview-only texts (src/lib/plansPreviewContent.ts), or null in a store build. The condition is written out (not
 * PREVIEW_BUILD) so the build folds it to a constant and Metro leaves the module out of the store bundle; verify:store
 * checks that its markers are not there.
 */
export const PREVIEW_CONTENT: typeof import('./lib/plansPreviewContent') | null =
  __DEV__ || process.env.EXPO_PUBLIC_PLANS_PREVIEW === '1' || process.env.EXPO_PUBLIC_PREVIEW_CONTENT === '1'
    ? // eslint-disable-next-line @typescript-eslint/no-require-imports -- conditional so store bundles leave it out
      (require('./lib/plansPreviewContent') as typeof import('./lib/plansPreviewContent'))
    : null;

/**
 * The QA-only local demo plan (src/lib/qaDemoPlan.ts), or null. The whole offline conjunction is written out (as for
 * PREVIEW_CONTENT) so the build folds it to a constant and Metro leaves the module out of the store bundle.
 */
export const QA_DEMO_PLAN: typeof import('./lib/qaDemoPlan') | null =
  process.env.EXPO_PUBLIC_QA_DEMO_PLAN === '1'
  && (process.env.EXPO_PUBLIC_API_URL ?? '') === ''
  && (process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY ?? '') === ''
  && (process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY ?? '') === ''
  && process.env.EXPO_PUBLIC_PLANS_PREVIEW === '0'
  && process.env.EXPO_PUBLIC_CHAT_ENABLED !== '1'
  && process.env.EXPO_PUBLIC_INCLUDE_REPDB === '0'
    ? // eslint-disable-next-line @typescript-eslint/no-require-imports -- conditional so store bundles leave it out
      (require('./lib/qaDemoPlan') as typeof import('./lib/qaDemoPlan'))
    : null;

export const FEATURES = {
  /**
   * Local demo plan for the «qa-compras» QA profile (QA_DEMO_PLAN above): needs the same offline conjunction as
   * qaMacrosAdvanced, so the flag alone, or in preview/production, turns on nothing.
   */
  qaDemoPlan: QA_DEMO_PLAN !== null,
  /**
   * Offline-only Macros Advanced fixture for the internal QA APK. It cannot be enabled by the
   * public flag alone: the build must also have no API or store keys and both preview payloads off.
   * Production and preview profiles deliberately omit EXPO_PUBLIC_QA_MACROS_ADVANCED.
   */
  qaMacrosAdvanced:
    process.env.EXPO_PUBLIC_QA_MACROS_ADVANCED === '1'
    && (process.env.EXPO_PUBLIC_API_URL ?? '') === ''
    && (process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY ?? '') === ''
    && (process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY ?? '') === ''
    && process.env.EXPO_PUBLIC_PLANS_PREVIEW === '0'
    && process.env.EXPO_PUBLIC_CHAT_ENABLED !== '1'
    && process.env.EXPO_PUBLIC_INCLUDE_REPDB === '0',
  // Code redemption («Tengo un código», official offer and promo codes) was retired (decision of 8 Dec 2026, L3-49): it was
  // never on in a store build, and there is no switch to turn it on. Coach months already redeemed still count
  // (the legacy tier, src/lib/access.ts); the server answers /v1/redeem-code with 503 and /admin with 404.
  /**
   * Messages from the coach sent from the server's panel, and their notifications (src/lib/coachMessages.ts).
   * Off until the server is deployed with COACH_MESSAGES_ENABLED = "true" (docs/API.md). The 200 reserve
   * messages of src/data/coachTips.ts don't need it.
   */
  coachMessages: false,
  /**
   * «Retos y planes», phase A of the proposal of 3 October 2026: the two paths of the first screen, the
   * products and their health requirements, with example content («contenido de ejemplo»), reference prices and no real
   * purchase (buying needs plansStore, still false). Only in preview builds (PREVIEW_BUILD): development, the internal
   * «preview» profile and the QA app. Store builds have it off (audit of 7 Dec 2026, E6 and T4: Apple asks to scrub
   * example content and not to show a price that cannot be paid); the owner had it on in every build from 29 November.
   * It does NOT decide whether RepDB ships: that is EXPO_PUBLIC_INCLUDE_REPDB (metro.store-stubs.js).
   */
  plansPreview: PREVIEW_BUILD,
  /**
   * «Retos y planes», phase B (docs/FASE_B.md): buying a challenge with a linked account, syncing it with
   * the server and the signed validity. Off until the products exist in the stores, the server has
   * PLANS_ENABLED = "true" with its signing key, and PLANS_PUBLIC_KEY below is filled in.
   */
  plansStore: false,
  /**
   * Encrypted chat with the coach (docs/CENTRAL_COACH.md, batch C3): needs a linked account, CHAT_ENABLED on the
   * server and the coach's keys there. Its own switch, EXPO_PUBLIC_CHAT_ENABLED === '1' (decision of 8 Dec 2026, L1-05):
   * it no longer follows the plans preview, so a store build can turn the chat on (and with plansStore sell the plans,
   * whose form travels through the chat) without showing any preview content. The eas.json «preview» profile sets it;
   * the «production» profile does not yet. The server only lets in clients with a personalized plan
   * (docs/CHAT_PLANES_PDF.md): the others see «Disponible con un plan». The microphone is a separate build switch
   * (COME_FELIZ_CHAT in app.config.ts).
   */
  chat: process.env.EXPO_PUBLIC_CHAT_ENABLED === '1',
  /**
   * The rotating 3D muscle atlas (owner's decision, 24 November 2026; built by ChatGPT, docs/INSTRUCTIVO_CHATGPT_PAQUETE_G.md).
   * Only in development and preview builds until the model ships without internal or reproductive organs and Marcos
   * approves it; elsewhere the 2D map is shown.
   */
  atlas3d: __DEV__ || process.env.EXPO_PUBLIC_PLANS_PREVIEW === '1',
  /**
   * `freezeOnBlur` on both Stacks (decision of 8 Dec 2026, L2-17; src/lib/screenFreeze.ts). Off in every eas.json profile:
   * only a build made with EXPO_PUBLIC_FREEZE_ON_BLUR=1 turns it on, so the PC can measure memory before and after
   * (docs/MEMORIA_ANDROID.md). It is turned on for good only if the measurement lowers the PSS without breaking the rest
   * timer or the restore.
   */
  freezeOnBlur: process.env.EXPO_PUBLIC_FREEZE_ON_BLUR === '1',
};

/**
 * Public key (Ed25519, base64url) that checks the server's signature on each service. It comes from
 * `node server/scripts/plans-signing-key.mjs`; empty, the app never stores a bought service. This one pairs
 * with the PLANS_SIGNING_KEY stored on the server on 5 October 2026 (docs/SERVIDOR_PASO_A_PASO.md). A new
 * pair needs a new app version. Phase B stays off while `plansStore` is false.
 */
export const PLANS_PUBLIC_KEY = '3H3LHm-JBfTnijCkmpStdVRy2tyefWEBgYeV7YCpmuY';

/**
 * The coach's chat key (X25519, base64url, 43 characters): COACH_BOX_KEY as the Central de Marcos shows it, with its
 * safety code (docs/CENTRAL_COACH.md). Set, the phone refuses any other coach key the server offers and seals nothing
 * for it (security audit of 7 December 2026, B1; src/lib/coachKeyPin.ts). Empty (the default), each install trusts the
 * first key it sees and refuses a different one later. A new key needs a new app version once it is pinned.
 */
export const COACH_BOX_PUBLIC_KEY = (process.env.EXPO_PUBLIC_COACH_BOX_KEY ?? '').trim();

/**
 * Store product of each challenge and plan that can be bought, from the one catalogue (src/lib/serviceCatalog.ts): the 10
 * SKUs. The retired 16-week plans have none (owner, 7 Dec 2026), so they can never be requested from the store.
 */
export const PLAN_STORE_PRODUCTS: Readonly<Partial<Record<ProductId, string>>> = Object.fromEntries(
  SERVICE_ENTRIES.filter((e) => !e.retired && e.appId).map((e) => [e.appId, e.storeId]),
);

/** Open Food Facts asks apps to identify themselves. */
export const OFF_USER_AGENT = `ComeFeliz/1.0 (https://wa.me/${BRAND.whatsappNumber})`;
