import { resolveAccess, type AccessSnapshot, type AccessSubject } from '../accessContract';

const subject: AccessSubject = { kind: 'linked_account', id: 'account-1' };

const snapshot = (overrides: Partial<AccessSnapshot> = {}): AccessSnapshot => ({
  schemaVersion: 1,
  source: 'revenuecat_test_store',
  subject,
  observedAt: '2026-12-02T00:00:00.000Z',
  verifiedAt: '2026-12-02T00:00:00.000Z',
  grants: [{ capability: 'macros.advanced', state: 'active', providerEntitlementId: 'macros-advanced-test' }],
  ...overrides,
});

test('keeps the simple calculator local and free', () => {
  expect(resolveAccess({ capability: 'macros.simple', subject, snapshot: null, online: false, localCapabilities: ['macros.simple'] })).toEqual({
    access: 'granted', reason: 'local_capability', verification: 'local', needsRefresh: false,
  });
});

test('grants advanced only to the matching verified identity', () => {
  expect(resolveAccess({ capability: 'macros.advanced', subject, snapshot: snapshot(), online: true }).access).toBe('granted');
  expect(resolveAccess({ capability: 'macros.advanced', subject: { ...subject, id: 'account-2' }, snapshot: snapshot(), online: true }).reason).toBe('account_mismatch');
});

test('requires a prior verification for offline advanced access', () => {
  expect(resolveAccess({ capability: 'macros.advanced', subject, snapshot: snapshot({ verifiedAt: null }), online: false }).reason).toBe('offline_unverified');
  expect(resolveAccess({ capability: 'macros.advanced', subject, snapshot: snapshot(), online: false })).toMatchObject({ access: 'granted', reason: 'cached_last_verified', needsRefresh: true });
});

test.each(['revoked', 'refunded', 'expired'] as const)('denies %s advanced grants', (state) => {
  const denied = snapshot({ grants: [{ capability: 'macros.advanced', state, providerEntitlementId: 'macros-advanced-test' }] });
  expect(resolveAccess({ capability: 'macros.advanced', subject, snapshot: denied, online: true }).access).toBe('denied');
});
