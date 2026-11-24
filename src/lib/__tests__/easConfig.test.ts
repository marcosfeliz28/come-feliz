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
  it.each(Object.keys(eas.build))('the %s build points at the published server', (profile) => {
    expect(eas.build[profile].env?.EXPO_PUBLIC_API_URL).toBe(SERVER);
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
