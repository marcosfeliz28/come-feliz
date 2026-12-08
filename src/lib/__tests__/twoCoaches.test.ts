/// <reference types="jest" />
/*
 * Two coaches (audit point 65, docs/DISENO-DOS-COACHES.md) on the phone and in the Central's pure helpers, and the plan
 * PDF fetched by «Mi plan» (audit point 53): the roster, who attends each client, the «Mis clientes» filter, the coach
 * the chat info and the plan sync carry (a label outside the signed text), and the sealed PDF checked against the
 * header inside the plan.
 */
import { ed25519 } from '@noble/curves/ed25519';

import { pdfHeaderFor, PDF_PART_BYTES, splitPdf } from '../chatPdf';
import { fetchPlanPdf, planSession, startChat, type ChatDeps } from '../chatClient';
import { coachByClient, COACHES, coachIdOf, filterByCoach, isCoachFilter, maybeCoachId, teamNames } from '../coaches';
import { generateBoxKeys, seal } from '../e2e';
import { toBase64Url } from '../identity';
import { parseServerService, serviceSignedText, verifyServiceSignature, type ServerService } from '../planSync';
import { planCoachKey, runPlanSync, type PlanSyncDeps } from '../planSyncRunner';

const random = (n: number) => globalThis.crypto.getRandomValues(new Uint8Array(n));

describe('two coaches: the roster', () => {
  it('names both coaches and the team in each language', () => {
    expect(COACHES.marcos.name).toBe('Marcos Feliz');
    expect(COACHES.genesis.name).toBe('Génesis Vargas');
    expect(teamNames('es')).toBe('Marcos Feliz y Génesis Vargas');
    expect(teamNames('en-US')).toBe('Marcos Feliz and Génesis Vargas');
  });

  it('reads anything unknown as the default coach, or as «not said»', () => {
    expect(coachIdOf('genesis')).toBe('genesis');
    for (const v of [null, undefined, '', 'GENESIS', 'admin', 3]) {
      expect(coachIdOf(v)).toBe('marcos');
      expect(maybeCoachId(v)).toBeNull();
    }
    expect(isCoachFilter('all')).toBe(true);
    expect(isCoachFilter('genesis')).toBe(true);
    expect(isCoachFilter('todos')).toBe(false);
  });
});

describe('two coaches: «Mis clientes» in the Central', () => {
  const services = [
    { client: 'a', coach: 'genesis', state: 'in_review', createdAt: 30 },
    { client: 'a', coach: 'marcos', state: 'finished', createdAt: 10 },
    { client: 'b', coach: undefined, state: 'active', createdAt: 20 },
    { client: 'c', coach: 'genesis', state: 'refunded', createdAt: 40 },
    { client: 'c', coach: 'marcos', state: 'delivered', createdAt: 5 },
  ];

  it('takes the coach of each client’s newest plan that is not refunded or deleted', () => {
    expect(Object.fromEntries(coachByClient(services))).toEqual({ a: 'genesis', b: 'marcos', c: 'marcos' });
    // The order of the list does not matter.
    expect(Object.fromEntries(coachByClient([...services].reverse()))).toEqual({ a: 'genesis', b: 'marcos', c: 'marcos' });
  });

  it('filters by coach; a client without a plan counts as the default coach’s', () => {
    const byClient = coachByClient(services);
    const threads = [{ client: 'a' }, { client: 'b' }, { client: 'c' }, { client: 'nuevo' }];
    expect(filterByCoach(threads, byClient, 'all').map((t) => t.client)).toEqual(['a', 'b', 'c', 'nuevo']);
    expect(filterByCoach(threads, byClient, 'genesis').map((t) => t.client)).toEqual(['a']);
    expect(filterByCoach(threads, byClient, 'marcos').map((t) => t.client)).toEqual(['b', 'c', 'nuevo']);
  });
});

describe('two coaches: what the phone receives', () => {
  const ACCOUNT = 'cf_account_1';
  const secret = ed25519.utils.randomPrivateKey();
  const publicKey = toBase64Url(ed25519.getPublicKey(secret));
  const service = (): ServerService => {
    const s: ServerService = {
      id: 'svc_abcdefgh1234',
      product: 'plan_4',
      kind: 'plan',
      state: 'delivered',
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
    };
    s.signature = toBase64Url(ed25519.sign(new TextEncoder().encode(serviceSignedText(ACCOUNT, s)), secret));
    return s;
  };

  it('keeps the coach of a synced plan as a label outside the signature: the signature still checks', () => {
    const parsed = parseServerService({ ...service(), coach: 'genesis' })!;
    expect(parsed.coach).toBe('genesis');
    expect(verifyServiceSignature(ACCOUNT, parsed, publicKey)).toBe(true);
    // Unknown or missing: not said (an older server), and the service itself is still accepted.
    expect(parseServerService({ ...service(), coach: 'root' })).not.toHaveProperty('coach');
    expect(parseServerService(service())).not.toHaveProperty('coach');
  });

  it('remembers who attends each plan after a sync; a failure to remember never fails the sync', async () => {
    const saved: string[] = [];
    const deps = (saveCoaches: PlanSyncDeps['saveCoaches']): PlanSyncDeps => ({
      enabled: true,
      publicKey,
      now: () => 1,
      account: async () => ACCOUNT,
      pending: async () => [],
      sendEvents: async () => ({ accepted: [], rejected: [], serverTime: 1 }),
      confirm: async () => undefined,
      drop: async () => undefined,
      fetchServices: async () => ({ services: [{ ...service(), coach: 'genesis' }], purchasesChecked: true }) as never,
      save: async () => undefined,
      saveCoaches,
    });
    await expect(runPlanSync(deps(async (list) => void saved.push(...list.map((s) => `${s.id}:${s.coach}`))))).resolves.toMatchObject({ status: 'ok' });
    expect(saved).toEqual(['svc_abcdefgh1234:genesis']);
    await expect(runPlanSync(deps(async () => Promise.reject(new Error('disk'))))).resolves.toMatchObject({ status: 'ok' });
    expect(planCoachKey('svc_1')).toBe('planCoach:svc_1');
  });

  it('takes the attending coach from the chat info, only when it is one of the team', async () => {
    const coach = generateBoxKeys(random);
    const phone = generateBoxKeys(random);
    let seen: string | null = null;
    const pin = { pinned: '', get: async () => seen, set: async (k: string) => void (seen = k) };
    const deps = (info: Awaited<ReturnType<ChatDeps['info']>>): ChatDeps => ({
      random,
      keys: async () => phone,
      info: async () => info,
      registerKey: async () => undefined,
      send: async () => ({ seq: 1, createdAt: 1 }),
      list: async () => ({ messages: [], more: false }),
      read: async () => undefined,
      file: async () => {
        throw new Error('no_file');
      },
      coachKeyPin: pin,
    });
    expect((await startChat(deps({ coachBoxKey: coach.publicKey, myKey: phone.publicKey, coach: { id: 'genesis', name: 'Génesis Vargas' } }))).coach).toBe('genesis');
    expect((await planSession(deps({ coachBoxKey: coach.publicKey, myKey: null, coach: { id: 'marcos', name: 'Marcos Feliz' } }))).coach).toBe('marcos');
    // An older server (no coach) or something unknown: not said, the screens use the app's default name.
    expect(await planSession(deps({ coachBoxKey: coach.publicKey, myKey: null }))).not.toHaveProperty('coach');
    expect(await planSession(deps({ coachBoxKey: coach.publicKey, myKey: null, coach: { id: '<b>', name: 'x' } }))).not.toHaveProperty('coach');
  });
});

describe('plan PDF in «Mi plan»', () => {
  const coach = generateBoxKeys(random);
  const phone = generateBoxKeys(random);
  const session = { coachKey: coach.publicKey, me: phone };
  const bytes = new Uint8Array(PDF_PART_BYTES + 100);
  bytes.set(new TextEncoder().encode('%PDF-1.7\n'));
  const header = pdfHeaderFor('Plan.pdf', bytes);
  const ref = { id: 'planpdf_abcdefgh', ...header };
  const sealedParts = splitPdf(bytes).map((p) => seal(p, coach, [phone.publicKey, coach.publicKey], random));

  it('joins the sealed parts and checks them against the header sealed in the plan', async () => {
    const asked: string[] = [];
    const out = await fetchPlanPdf(async (id, idx) => (asked.push(`${id}:${idx}`), { box: sealedParts[idx]!, total: sealedParts.length }), session, ref);
    expect(out).toEqual(bytes);
    expect(asked).toEqual(['planpdf_abcdefgh:0', 'planpdf_abcdefgh:1']);
  });

  it('refuses a file that is not the one in the plan, or parts from another key', async () => {
    const other = generateBoxKeys(random);
    await expect(fetchPlanPdf(async (_id, idx) => ({ box: sealedParts[idx]!, total: sealedParts.length }), session, { ...ref, sha256: 'b'.repeat(64) })).rejects.toThrow('bad_pdf');
    await expect(fetchPlanPdf(async (_id, idx) => ({ box: sealedParts[idx]!, total: 3 }), session, ref)).rejects.toThrow('bad_pdf');
    const forged = splitPdf(bytes).map((p) => seal(p, other, [phone.publicKey], random));
    await expect(fetchPlanPdf(async (_id, idx) => ({ box: forged[idx]!, total: forged.length }), session, ref)).rejects.toThrow();
  });
});

describe('DM-01: one shared Central key, either coach supports the other\'s clients', () => {
  it('the filter only narrows the view: «all» lists every client and keeps who attends each one', () => {
    const services = [
      { client: 'm1', coach: 'marcos', state: 'active', createdAt: 2 },
      { client: 'g1', coach: 'genesis', state: 'in_review', createdAt: 3 },
    ];
    const byClient = coachByClient(services);
    const all = filterByCoach([{ client: 'm1' }, { client: 'g1' }], byClient, 'all');
    expect(all.map((t) => [t.client, byClient.get(t.client)])).toEqual([['m1', 'marcos'], ['g1', 'genesis']]);
    // Génesis looking at Marcos's clients (and back) only needs the filter: nothing else is gated by coach.
    expect(filterByCoach(all, byClient, 'marcos').map((t) => t.client)).toEqual(['m1']);
    expect(filterByCoach(all, byClient, 'genesis').map((t) => t.client)).toEqual(['g1']);
    expect(isCoachFilter('all')).toBe(true);
  });
});

