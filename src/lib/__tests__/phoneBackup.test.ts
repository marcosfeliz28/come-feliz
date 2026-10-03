/// <reference types="jest" />
/*
 * The phone's own backup (owner's decision, 3 October 2026): on Android only the diary goes to Google,
 * encrypted, and the progress photos only phone to phone; the generic food list lives in the cache,
 * out of every backup; a diary restored on another phone drops what belonged to the old one.
 */
const mockKv = new Map<string, unknown>();
jest.mock('../../db/repo', () => ({
  kvGet: async (key: string) => (mockKv.has(key) ? mockKv.get(key) : null),
  kvSet: async (key: string, value: unknown) => void mockKv.set(key, value),
  kvDelete: async (key: string) => void mockKv.delete(key),
}));
jest.mock('../../db', () => ({ runInTransaction: jest.fn(), SCHEMA_VERSION: 1 }));
let mockIdentity: { appUserId: string } | null = null;
jest.mock('../identity', () => ({ getIdentity: async () => mockIdentity }));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { getLinkedAccount, LINKED_ACCOUNT_KV } from '../accountState';
import { DEVICE_ONLY_KV } from '../backup';
import { checkDeviceBinding, DEVICE_BINDING_KV } from '../deviceBinding';
import { genericDbDirectory } from '../genericFoods';
/* eslint-enable import/first */
// eslint-disable-next-line @typescript-eslint/no-require-imports -- a CommonJS config plugin
const rules = require('../../../plugins/withBackupRules.js') as { backupRulesXml: () => string; extractionRulesXml: () => string };

const OLD = `cf_${'a'.repeat(43)}`;
const NEW = `cf_${'b'.repeat(43)}`;

describe('a diary restored on another phone', () => {
  beforeEach(() => {
    mockKv.clear();
    mockIdentity = null;
  });

  it('first run: remembers this phone and keeps everything', async () => {
    mockIdentity = { appUserId: NEW };
    mockKv.set('purchasedTier', 'plus');
    expect(await checkDeviceBinding()).toBe('first');
    expect(mockKv.get(DEVICE_BINDING_KV)).toBe(NEW);
    expect(mockKv.get('purchasedTier')).toBe('plus');
    expect(await checkDeviceBinding()).toBe('same');
  });

  it('another phone: drops every device-only value and keeps the diary and settings', async () => {
    mockKv.set(DEVICE_BINDING_KV, OLD);
    for (const key of DEVICE_ONLY_KV) if (key !== DEVICE_BINDING_KV) mockKv.set(key, 'old phone');
    mockKv.set(LINKED_ACCOUNT_KV, { appUserId: OLD, provider: 'apple', linkedAt: '2026-10-01' });
    mockKv.set('profile', { name: 'Ana' });
    mockKv.set('reminders', { enabled: true });
    expect(await getLinkedAccount()).not.toBeNull(); // read (and cached) before the check

    mockIdentity = { appUserId: NEW };
    expect(await checkDeviceBinding()).toBe('moved');
    for (const key of DEVICE_ONLY_KV) if (key !== DEVICE_BINDING_KV) expect(mockKv.has(key)).toBe(false);
    expect(mockKv.get(DEVICE_BINDING_KV)).toBe(NEW);
    expect(mockKv.get('profile')).toEqual({ name: 'Ana' });
    expect(mockKv.get('reminders')).toEqual({ enabled: true });
    expect(await getLinkedAccount()).toBeNull(); // the cache was forgotten too
  });

  it('without a device key (web, or secure storage failing) nothing is touched', async () => {
    mockKv.set(DEVICE_BINDING_KV, OLD);
    mockKv.set('purchasedTier', 'plus');
    expect(await checkDeviceBinding()).toBe('unknown');
    expect(mockKv.get('purchasedTier')).toBe('plus');
    expect(mockKv.get(DEVICE_BINDING_KV)).toBe(OLD);
  });

  it('the binding never travels in a Come Feliz backup', () => {
    expect(DEVICE_ONLY_KV.has(DEVICE_BINDING_KV)).toBe(true);
  });
});

describe('the generic food list stays out of backups', () => {
  it('lives in the cache folder on the phone, in expo-sqlite’s folder on the web', () => {
    expect(genericDbDirectory('ios', 'file:///var/mobile/Containers/Data/Application/ABC/Library/Caches/')).toBe(
      '/var/mobile/Containers/Data/Application/ABC/Library/Caches/SQLite',
    );
    expect(genericDbDirectory('android', 'file:///data/user/0/com.marcosfeliz.comefeliz/cache/')).toBe('/data/user/0/com.marcosfeliz.comefeliz/cache/SQLite');
    expect(genericDbDirectory('android', 'file:///data/user/0/x/My%20cache')).toBe('/data/user/0/x/My cache/SQLite');
    expect(genericDbDirectory('web', 'file:///ignored/')).toBeUndefined();
  });
});

describe('Android backup rules', () => {
  const included = (xml: string) => [...xml.matchAll(/<include domain="(\w+)" path="([^"]+)"/g)].map((m) => `${m[1]}:${m[2]}`);

  it('Google backup: only the diary, and only when it can be encrypted end to end', () => {
    const old = rules.backupRulesXml();
    expect(included(old)).toEqual(['file:SQLite/comefeliz.db', 'file:SQLite/comefeliz.db-wal']);
    expect(old.match(/requireFlags="clientSideEncryption"/g)).toHaveLength(2);
    const cloud = rules.extractionRulesXml().split('<device-transfer>')[0];
    expect(cloud).toContain('<cloud-backup disableIfNoEncryptionCapabilities="true">');
    expect(included(cloud)).toEqual(['file:SQLite/comefeliz.db', 'file:SQLite/comefeliz.db-wal']);
  });

  it('phone to phone: the diary and the progress photos; never the device key, the food list or the pending photos', () => {
    const transfer = rules.extractionRulesXml().split('<device-transfer>')[1];
    expect(included(transfer)).toEqual(['file:SQLite/comefeliz.db', 'file:SQLite/comefeliz.db-wal', 'file:progreso']);
    const all = rules.backupRulesXml() + rules.extractionRulesXml();
    expect(all).not.toMatch(/sharedpref|SecureStore|generic-foods|por-anotar|domain="root"|path="\."/);
  });
});
