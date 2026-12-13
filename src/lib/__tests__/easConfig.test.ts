/// <reference types="jest" />
/*
 * Every build carries the server's address (eas.json), so the links to the privacy policy, terms and
 * support never come out broken in a store build because a variable was forgotten in EAS (review of the
 * 12 reasons Apple rejects an app, point 9; docs/TIENDAS.md).
 */
/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const { readFileSync } = require('node:fs') as { readFileSync(p: string, enc: string): string };
const { join } = require('node:path') as { join(...parts: string[]): string };
/* eslint-enable @typescript-eslint/no-require-imports */

const root = process.cwd();
const eas = JSON.parse(readFileSync(join(root, 'eas.json'), 'utf8')) as { build: Record<string, { env?: Record<string, string> }> };
const SERVER = 'https://come-feliz-server.marcosfeliz.workers.dev';

describe('eas.json', () => {
  // `qa` and its twin `qa-compras` (local demo plan, docs/QA-COMPRAS-PERFIL.md) are the isolated internal APKs (APP_VARIANT=qa,
  // scripts/check-qa-config.cjs): no Come Feliz server on purpose, never published.
  const OFFLINE_QA = ['qa', 'qa-compras'];
  it.each(Object.keys(eas.build).filter((profile) => !OFFLINE_QA.includes(profile)))('the %s build points at the published server', (profile) => {
    expect(eas.build[profile].env?.EXPO_PUBLIC_API_URL).toBe(SERVER);
  });

  it('only the offline QA profile goes without a server, and it is a separate app variant', () => {
    for (const profile of OFFLINE_QA) {
      expect(eas.build[profile].env?.EXPO_PUBLIC_API_URL).toBe('');
      expect(eas.build[profile].env?.APP_VARIANT).toBe('qa');
    }
    for (const [profile, build] of Object.entries(eas.build)) {
      if (!OFFLINE_QA.includes(profile)) expect(build.env?.APP_VARIANT).not.toBe('qa');
    }
  });

  it('the address is the one in the publishing guide', () => {
    expect(readFileSync(join(root, 'docs', 'PUBLICAR.md'), 'utf8')).toContain(SERVER);
  });
});

/*
 * The microphone is in a build only with the chat on (app.config.ts, CHAT_IN_BUILD). The config is loaded fresh per
 * case, with COME_FELIZ_CHAT set or not.
 */
type PluginEntry = string | [string, Record<string, unknown>?];
type LoadedConfig = { plugins: PluginEntry[]; android: { blockedPermissions: string[] } };

function loadAppConfig(chatVar: string | undefined): LoadedConfig {
  const previous = process.env.COME_FELIZ_CHAT;
  if (chatVar === undefined) delete process.env.COME_FELIZ_CHAT;
  else process.env.COME_FELIZ_CHAT = chatVar;
  try {
    let config!: LoadedConfig;
    jest.isolateModules(() => {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      config = (require(join(root, 'app.config.ts')) as { default: LoadedConfig }).default;
    });
    return config;
  } finally {
    if (previous === undefined) delete process.env.COME_FELIZ_CHAT;
    else process.env.COME_FELIZ_CHAT = previous;
  }
}

const pluginName = (entry: PluginEntry) => (Array.isArray(entry) ? entry[0] : entry);

describe('app.config.ts: the microphone only in builds with the chat on', () => {
  it('without COME_FELIZ_CHAT: no expo-audio plugin, and RECORD_AUDIO is blocked on Android', () => {
    const config = loadAppConfig(undefined);
    expect(config.plugins.map(pluginName)).not.toContain('expo-audio');
    expect(config.android.blockedPermissions).toContain('android.permission.RECORD_AUDIO');
  });

  it('the Privacy Sandbox permissions of the ads SDK (Topics, Attribution) are removed from the merged manifest', () => {
    const blocked = loadAppConfig(undefined).android.blockedPermissions;
    expect(blocked).toContain('android.permission.ACCESS_ADSERVICES_TOPICS');
    expect(blocked).toContain('android.permission.ACCESS_ADSERVICES_ATTRIBUTION');
  });

  it('COME_FELIZ_CHAT set to anything but 1: still off', () => {
    const config = loadAppConfig('0');
    expect(config.plugins.map(pluginName)).not.toContain('expo-audio');
    expect(config.android.blockedPermissions).toContain('android.permission.RECORD_AUDIO');
  });

  it('with COME_FELIZ_CHAT=1: the expo-audio plugin with its microphone text, and RECORD_AUDIO is not blocked', () => {
    const config = loadAppConfig('1');
    const audio = config.plugins.find((p) => pluginName(p) === 'expo-audio');
    expect(audio).toBeDefined();
    expect(Array.isArray(audio) && audio[1]?.recordAudioAndroid).toBe(true);
    expect(config.android.blockedPermissions).not.toContain('android.permission.RECORD_AUDIO');
  });
});

/*
 * Build-time warnings (never failures) when a production build lacks AdMob ids: the app ids fall back to
 * Google's samples, and a missing banner unit id means no banner at all (src/lib/ads.ts, bannerUnitId).
 */
const ADS_VARS = ['EAS_BUILD_PROFILE', 'ADMOB_ANDROID_APP_ID', 'ADMOB_IOS_APP_ID', 'EXPO_PUBLIC_ADMOB_BANNER_IOS', 'EXPO_PUBLIC_ADMOB_BANNER_ANDROID'];

/** Loads app.config.ts with exactly these variables set and returns what it warned. */
function warningsWith(env: Record<string, string>): string[] {
  const saved = Object.fromEntries(ADS_VARS.map((k) => [k, process.env[k]]));
  for (const k of ADS_VARS) delete process.env[k];
  Object.assign(process.env, env);
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  try {
    jest.isolateModules(() => {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      require(join(root, 'app.config.ts'));
    });
    return warn.mock.calls.map((c) => String(c[0]));
  } finally {
    warn.mockRestore();
    for (const k of ADS_VARS) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k];
    }
  }
}

describe('app.config.ts: AdMob warnings in production builds', () => {
  const appIds = { ADMOB_ANDROID_APP_ID: 'a', ADMOB_IOS_APP_ID: 'b' };
  const banners = { EXPO_PUBLIC_ADMOB_BANNER_IOS: 'c', EXPO_PUBLIC_ADMOB_BANNER_ANDROID: 'd' };

  it('warns about missing banner unit ids, and does not throw', () => {
    const w = warningsWith({ EAS_BUILD_PROFILE: 'production', ...appIds });
    expect(w.some((m) => m.includes('EXPO_PUBLIC_ADMOB_BANNER_IOS'))).toBe(true);
    expect(w.some((m) => m.includes('ADMOB_ANDROID_APP_ID'))).toBe(false);
  });

  it('warns when only one banner id is missing', () => {
    const w = warningsWith({ EAS_BUILD_PROFILE: 'production', ...appIds, EXPO_PUBLIC_ADMOB_BANNER_IOS: 'c' });
    expect(w.some((m) => m.includes('EXPO_PUBLIC_ADMOB_BANNER_ANDROID'))).toBe(true);
  });

  it('is silent with every id set, and in non-production builds', () => {
    expect(warningsWith({ EAS_BUILD_PROFILE: 'production', ...appIds, ...banners })).toEqual([]);
    expect(warningsWith({ EAS_BUILD_PROFILE: 'preview' })).toEqual([]);
    expect(warningsWith({})).toEqual([]);
  });
});

describe('app.config.ts: AdMob SKAdNetwork identifiers (iOS)', () => {
  it('lists Google\'s own id and every item looks like xxxx.skadnetwork, with no duplicates', () => {
    const plugin = loadAppConfig(undefined).plugins.find((entry) => pluginName(entry) === 'react-native-google-mobile-ads');
    const items = ((Array.isArray(plugin) ? plugin[1] : undefined) as { skAdNetworkItems?: string[] } | undefined)?.skAdNetworkItems ?? [];
    expect(items).toContain('cstr6suwn9.skadnetwork');
    // Lista oficial de Google (docs/SKADNETWORK-ADMOB-2026-12.md): si cambia, actualizar este número a propósito.
    expect(items).toHaveLength(50);
    for (const id of items) expect(id).toMatch(/^[a-z0-9]+\.skadnetwork$/);
    for (const id of items) expect(id).toMatch(/^[a-z0-9]{10}\.skadnetwork$/);
    expect(new Set(items).size).toBe(items.length);
  });
});
