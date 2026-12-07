/// <reference types="jest" />
/*
 * PDF files of the chat (src/lib/chatPdf.ts): what counts as a PDF, the header every phone and Marcos's program read,
 * cutting into parts and putting them back, and the phone's download through fetchChatPdf.
 */
import { fetchChatPdf, loadChat, openCoachPlans, planSession, startChat, type ChatDeps, type ChatWireMessage } from '../chatClient';
import { cleanPdfName, decodePdfHeader, encodePdfHeader, formatSize, isPdf, joinPdf, pdfHeaderFor, PDF_MAX_BYTES, PDF_PART_BYTES, splitPdf } from '../chatPdf';
import { generateBoxKeys, seal } from '../e2e';

const random = (n: number) => globalThis.crypto.getRandomValues(new Uint8Array(n));
const pdf = (size: number) => {
  const out = new Uint8Array(size).fill(7);
  out.set(new TextEncoder().encode('%PDF-1.4\n'), 0);
  return out;
};

describe('PDF checks', () => {
  it('only bytes that start with %PDF- are a PDF', () => {
    expect(isPdf(pdf(100))).toBe(true);
    expect(isPdf(new TextEncoder().encode('GIF89a......'))).toBe(false);
    expect(isPdf(new Uint8Array(3))).toBe(false);
  });

  it('refuses empty, too big and not-a-PDF files with a reason', () => {
    expect(() => pdfHeaderFor('a.pdf', new Uint8Array())).toThrow('empty');
    expect(() => pdfHeaderFor('a.pdf', pdf(PDF_MAX_BYTES + 1))).toThrow('too_big');
    expect(() => pdfHeaderFor('a.pdf', new Uint8Array(500).fill(1))).toThrow('not_pdf');
    expect(pdfHeaderFor('a.pdf', pdf(PDF_MAX_BYTES)).parts).toBe(27);
  });

  it('cleans names: no folders, always .pdf, at most 80 characters', () => {
    expect(cleanPdfName('C:\\Mis dietas\\Plan Rosa.PDF')).toBe('Plan Rosa.pdf');
    expect(cleanPdfName('../../etc/passwd')).toBe('passwd.pdf');
    expect(cleanPdfName('   ')).toBe('Dieta.pdf');
    expect(cleanPdfName('x'.repeat(200)).length).toBeLessThanOrEqual(80);
  });

  it('formats the size with the decimal comma of Spanish', () => {
    expect(formatSize(1_258_291, 'es')).toBe('1,2 MB');
    expect(formatSize(1_258_291, 'en')).toBe('1.2 MB');
    expect(formatSize(2000, 'es')).toBe('2 KB');
  });
});

describe('header, parts and join', () => {
  it('parses what was encoded and rejects odd headers', () => {
    const h = pdfHeaderFor('Dieta.pdf', pdf(PDF_PART_BYTES + 5));
    expect(decodePdfHeader(encodePdfHeader(h))).toEqual(h);
    const bad = (o: object) => () => decodePdfHeader(new TextEncoder().encode(JSON.stringify({ ...h, ...o })));
    expect(bad({ parts: 1 })).toThrow('bad_pdf');
    expect(bad({ size: PDF_MAX_BYTES + 1 })).toThrow('bad_pdf');
    expect(bad({ sha256: 'xyz' })).toThrow('bad_pdf');
    expect(bad({ name: '../x.pdf' })).toThrow('bad_pdf');
    expect(() => decodePdfHeader(new TextEncoder().encode('not json'))).toThrow();
  });

  it('puts parts back in order, and refuses a changed, missing or swapped one', () => {
    const file = pdf(PDF_PART_BYTES * 2 + 9);
    const h = pdfHeaderFor('d.pdf', file);
    const parts = splitPdf(file);
    expect(parts).toHaveLength(3);
    expect(joinPdf(parts, h)).toEqual(file);
    expect(() => joinPdf([parts[1]!, parts[0]!, parts[2]!], h)).toThrow('bad_pdf');
    expect(() => joinPdf(parts.slice(0, 2), h)).toThrow('bad_pdf');
    const changed = parts.map((p) => p.slice());
    changed[2]![0] = 1;
    expect(() => joinPdf(changed, h)).toThrow('bad_pdf');
  });
});

describe('phone download', () => {
  const coach = generateBoxKeys(random);
  const phone = generateBoxKeys(random);
  const file = pdf(PDF_PART_BYTES + 100);
  const header = pdfHeaderFor('Dieta.pdf', file);
  const to = [phone.publicKey, coach.publicKey];
  const stored = splitPdf(file).map((p) => seal(p, coach, to, random));
  const message: ChatWireMessage = { seq: 1, id: 'm-pdf-000000000001', sender: 'coach', kind: 'pdf', box: seal(encodePdfHeader(header), coach, to, random), createdAt: 1, readAt: null };

  const deps = (over: Partial<ChatDeps> = {}): ChatDeps => ({
    random,
    keys: async () => phone,
    info: async () => ({ coachBoxKey: coach.publicKey, myKey: phone.publicKey }),
    registerKey: async () => ({}),
    send: async () => ({ seq: 1, createdAt: 1 }),
    list: async () => ({ messages: [message], more: false }),
    read: async () => ({}),
    file: async (_id, idx) => ({ box: stored[idx]!, total: stored.length }),
    coachKeyPin: { pinned: coach.publicKey, get: async () => { throw new Error('unused'); }, set: async () => { throw new Error('unused'); } },
    ...over,
  });

  it('opens the message as a PDF header from the coach and downloads the file part by part', async () => {
    const d = deps();
    const s = await startChat(d);
    const [m] = await loadChat(d, s);
    expect(m).toMatchObject({ kind: 'pdf', ok: true, id: message.id, pdf: { name: 'Dieta.pdf', size: file.length } });
    const steps: number[] = [];
    expect(await fetchChatPdf(d, s, m!.id, m!.pdf!, (n) => steps.push(n))).toEqual(file);
    expect(steps).toEqual([1, 2]);
  });

  it('a pdf message that claims to come from the phone is unreadable', async () => {
    const d = deps({ list: async () => ({ messages: [{ ...message, sender: 'client', box: seal(encodePdfHeader(header), phone, to, random) }], more: false }) });
    const s = await startChat(d);
    expect((await loadChat(d, s))[0]).toMatchObject({ ok: false });
  });

  it('fails when the server says a different number of parts', async () => {
    const d = deps({ file: async (_id, idx) => ({ box: stored[idx]!, total: 9 }) });
    const s = await startChat(d);
    await expect(fetchChatPdf(d, s, message.id, header)).rejects.toThrow('bad_pdf');
  });

  it('«Mi plan» opens delivered diets without registering a key or needing chat access', async () => {
    const register = jest.fn(async () => {
      throw new Error('plan_required');
    });
    const d = deps({ registerKey: register, info: async () => ({ coachBoxKey: coach.publicKey, myKey: null }), list: async () => { throw new Error('plan_required'); } });
    const plan = { v: 1, kind: 'diet', title: 'Semana 1', days: [{ label: 'Lunes', meals: [{ name: 'Desayuno', items: [{ food: 'Mangú', amount: '1 taza' }] }] }] };
    const box = seal(new TextEncoder().encode(JSON.stringify(plan)), coach, to, random);
    const s = await planSession(d);
    expect(register).not.toHaveBeenCalled();
    expect(openCoachPlans([{ id: 'p1', box, updatedAt: 1 }], s)).toMatchObject([{ ok: true, plan: { title: 'Semana 1' } }]);
  });
});
