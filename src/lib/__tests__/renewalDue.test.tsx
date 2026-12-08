/// <reference types="jest" />
/*
 * Renewals on the phone (owner, 7 Dec 2026; audit §7.14 and §7.16): a renewal gets the same 2-business-day countdown as a new
 * plan, starting when it was paid (the earlier form is reused) or when its new form arrives; a renewal whose earlier form was
 * deleted is asked for the form again and says why. The server sends both as display labels outside the signed text.
 */
import { ed25519 } from '@noble/curves/ed25519';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { PlanProgress } from '../../components/seguimientoEditorial';
import i18n from '../../i18n';
import { toBase64Url } from '../identity';
import { planDeliveryDate, planDueKey } from '../planDelivery';
import { parseServerService, serviceSignedText, verifyServiceSignature, type ServerService } from '../planSync';
import { planFormTooOldKey, planRenewalKey, saveServiceLabels } from '../planSyncRunner';

const mockKv = new Map<string, unknown>();
jest.mock('../../db/repo', () => ({
  kvGet: async (k: string) => mockKv.get(k) ?? null,
  kvSet: async (k: string, v: unknown) => void mockKv.set(k, v),
  kvDelete: async (k: string) => void mockKv.delete(k),
}));
jest.mock('../../db/planRepo', () => ({}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});

const ACCOUNT = 'cf_account_renew';
const secret = ed25519.utils.randomPrivateKey();
const publicKey = toBase64Url(ed25519.getPublicKey(secret));
function service(over: Partial<ServerService> = {}): ServerService {
  const s: ServerService = {
    id: 'svc_renewal_123456',
    product: 'plan_8',
    kind: 'plan',
    state: 'in_review',
    round: 1,
    template: null,
    startDate: null,
    endDate: null,
    pausesUsed: 0,
    pausedAt: null,
    epoch: 0,
    validUntil: 1_800_000_000_000,
    serverTime: 1_799_000_000_000,
    signature: '',
    marks: [],
    ...over,
  };
  s.signature = toBase64Url(ed25519.sign(new TextEncoder().encode(serviceSignedText(ACCOUNT, s)), secret));
  return s;
}

beforeEach(() => mockKv.clear());

describe('what the phone receives for a renewal', () => {
  it('dueFrom and renewal are labels outside the signature (the signature still checks); bad values are dropped', () => {
    const paid = Date.parse('2026-12-07T18:30:00-04:00');
    const parsed = parseServerService({ ...service(), dueFrom: paid, renewal: true })!;
    expect([parsed.dueFrom, parsed.renewal]).toEqual([paid, true]);
    expect(verifyServiceSignature(ACCOUNT, parsed, publicKey)).toBe(true);
    expect(parseServerService({ ...service(), dueFrom: null })!.dueFrom).toBeNull();
    const bad = parseServerService({ ...service(), dueFrom: 'mañana', renewal: 'sí' })!;
    expect(bad).not.toHaveProperty('dueFrom');
    expect(bad).not.toHaveProperty('renewal');
    // An older server sends neither: the service is still accepted.
    expect(parseServerService(service())).not.toBeNull();
  });
});

describe('renewal countdown', () => {
  it('a renewal reusing the form: «llega a más tardar» counts 2 business days from its payment, with the 18:00 cut-off', async () => {
    // Paid Monday 7 Dec at 18:30 Dominican time → counts from Tuesday → arrives by Thursday 10.
    const paid = Date.parse('2026-12-07T18:30:00-04:00');
    await saveServiceLabels([service({ dueFrom: paid, renewal: true })]);
    expect(mockKv.get(planDueKey('svc_renewal_123456'))).toBe('2026-12-10');
    expect(mockKv.get(planDueKey('svc_renewal_123456'))).toBe(planDeliveryDate(paid));
    expect(mockKv.get(planRenewalKey('svc_renewal_123456'))).toBe(true);
  });

  it('the same countdown as a new plan: a new plan whose form arrived at the same moment gets the same date', async () => {
    const at = Date.parse('2026-12-09T10:00:00-04:00');
    await saveServiceLabels([service({ id: 'svc_new_plan_1234', dueFrom: at }), service({ dueFrom: at, renewal: true })]);
    expect(mockKv.get(planDueKey('svc_renewal_123456'))).toBe('2026-12-11');
    expect(mockKv.get(planDueKey('svc_new_plan_1234'))).toBe('2026-12-11');
    expect(mockKv.has(planRenewalKey('svc_new_plan_1234'))).toBe(false);
  });

  it('a renewal asked for its form again drops the old date until the new form arrives', async () => {
    mockKv.set(planDueKey('svc_renewal_123456'), '2026-12-10');
    await saveServiceLabels([service({ state: 'form_pending', dueFrom: null, renewal: true })]);
    expect(mockKv.has(planDueKey('svc_renewal_123456'))).toBe(false);
    const form = Date.parse('2026-12-11T19:00:00-04:00');
    await saveServiceLabels([service({ state: 'in_review', dueFrom: form, renewal: true })]);
    // Friday after 18:00 → counts from Saturday → Tuesday 15.
    expect(mockKv.get(planDueKey('svc_renewal_123456'))).toBe('2026-12-15');
  });
});

describe('DM-03: a renewal whose last form is more than 6 months old', () => {
  it('the label is outside the signature, saved by the sync and cleared once it no longer applies', async () => {
    const parsed = parseServerService({ ...service({ state: 'form_pending' }), dueFrom: null, renewal: true, formTooOld: true })!;
    expect(parsed.formTooOld).toBe(true);
    expect(verifyServiceSignature(ACCOUNT, parsed, publicKey)).toBe(true);
    expect(parseServerService({ ...service(), formTooOld: 'sí' })!).not.toHaveProperty('formTooOld');
    await saveServiceLabels([parsed]);
    expect(mockKv.get(planFormTooOldKey('svc_renewal_123456'))).toBe(true);
    expect(mockKv.has(planDueKey('svc_renewal_123456'))).toBe(false);
    // The new form arrived: the server says false and the countdown starts from that form.
    const form = Date.parse('2026-12-09T10:00:00-04:00');
    await saveServiceLabels([service({ state: 'in_review', dueFrom: form, renewal: true, formTooOld: false })]);
    expect(mockKv.has(planFormTooOldKey('svc_renewal_123456'))).toBe(false);
    expect(mockKv.get(planDueKey('svc_renewal_123456'))).toBe('2026-12-11');
  });
});

describe('renewal whose earlier form was deleted', () => {
  let r: ReactTestRenderer;
  afterEach(async () => {
    act(() => r.unmount());
    await i18n.changeLanguage('es');
  });
  const textOf = () => r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);

  it.each(['es', 'en'])('(%s) asks for the form again and says why, never «sin formulario»', async (lang) => {
    await i18n.changeLanguage(lang);
    const onFillForm = jest.fn();
    await act(async () => {
      r = create(<PlanProgress view="formPending" noteText={i18n.t('planStatus.formPending.renewalAgain')} onFillForm={onFillForm} onOpenPlan={() => undefined} />);
    });
    const text = textOf().join(' | ');
    expect(text).toContain(i18n.t('planStatus.formPending.renewalAgain'));
    expect(text).toContain(i18n.t('planStatus.formPending.action'));
    expect(text).not.toMatch(/sin formulario|no form/i);
    const fill = r.root.find((n) => n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function' && n.findAll((m) => m.props.children === i18n.t('planStatus.formPending.action')).length > 0);
    act(() => fill.props.onPress());
    expect(onFillForm).toHaveBeenCalled();
  });
});
