/// <reference types="jest" />
/*
 * The client's side of the chat (src/lib/chatClient.ts) against a server kept in memory that only stores boxes: the
 * phone registers its key once, its messages are readable by the coach and by itself, the coach's by the phone, and a
 * box from another key is shown as unreadable instead of being trusted.
 */
import { decodeText, encodeText } from '../chatPayload';
import { loadChat, loadNewChat, loadOlderChat, loadRecentChat, markChatRead, mergeChat, prepareChatText, sendPendingChatText, sendChatAudio, sendChatText, startChat, type ChatDeps, type ChatWireMessage } from '../chatClient';
import { generateBoxKeys, open, seal, type SealedBox } from '../e2e';

const random = (n: number) => globalThis.crypto.getRandomValues(new Uint8Array(n));

function fakeServer(coachKey: string) {
  const state = { myKey: null as string | null, registers: 0, read: 0, messages: [] as ChatWireMessage[] };
  const add = (sender: 'client' | 'coach', kind: 'text' | 'audio', box: SealedBox) => {
    const m = { seq: state.messages.length + 1, id: String(state.messages.length), sender, kind, box, createdAt: 1, readAt: null };
    state.messages.push(m);
    return { seq: m.seq, createdAt: 1 };
  };
  return { state, add, coachKey };
}

describe('chat client', () => {
  const coach = generateBoxKeys(random);
  const phone = generateBoxKeys(random);

  function deps(server: ReturnType<typeof fakeServer>, pageSize = 100): ChatDeps {
    return {
      random,
      keys: async () => phone,
      info: async () => ({ coachBoxKey: server.coachKey, myKey: server.state.myKey }),
      registerKey: async (k) => {
        server.state.myKey = k;
        server.state.registers++;
      },
      send: async (_id, kind, box) => server.add('client', kind, box),
      list: async (after, window) => {
        if (window?.latest || window?.before) {
          const older = server.state.messages.filter((m) => !window.before || m.seq < window.before);
          return { messages: older.slice(-pageSize), more: older.length > pageSize };
        }
        const rest = server.state.messages.filter((m) => m.seq > after);
        return { messages: rest.slice(0, pageSize), more: rest.length > pageSize };
      },
      file: async () => { throw new Error('no_file'); },
      read: async (upTo) => {
        server.state.read = upTo;
      },
    };
  }

  it('registers the key once, sends, and the coach can read it', async () => {
    const server = fakeServer(coach.publicKey);
    const d = deps(server);
    const s = await startChat(d);
    await startChat(d);
    expect(server.state.registers).toBe(1);
    await sendChatText(d, s, '¿Puedo comer mangú en la cena?');
    expect(decodeText(open(server.state.messages[0]!.box, coach, phone.publicKey))).toBe('¿Puedo comer mangú en la cena?');
  });

  it('retries encrypted text with the same ID after a lost acknowledgement, but not a new send', async () => {
    const d = deps(fakeServer(coach.publicKey));
    const s = await startChat(d);
    const rows = new Map<string, SealedBox>();
    let first = true;
    d.send = async (id, kind, box, owner) => {
      expect(kind).toBe('text');
      expect(owner).toBe('profile-A');
      if (rows.has(id)) expect(rows.get(id)).toEqual(box);
      else rows.set(id, box);
      if (first) {
        first = false;
        throw new Error('lost acknowledgement');
      }
      return { seq: rows.size, createdAt: 1 };
    };
    const pending = prepareChatText(d, s, 'same text', 'profile-A');
    await expect(sendPendingChatText(d, pending)).rejects.toThrow('lost acknowledgement');
    await sendPendingChatText(d, pending);
    expect(rows.size).toBe(1);
    await sendPendingChatText(d, prepareChatText(d, s, 'same text', 'profile-A'));
    expect(rows.size).toBe(2);
  });

  it('reads the conversation page by page; an untrusted box is shown as unreadable; marks the coach’s read', async () => {
    const server = fakeServer(coach.publicKey);
    const d = deps(server, 2);
    const s = await startChat(d);
    await sendChatText(d, s, 'Hola');
    server.add('coach', 'text', seal(encodeText('¡Hola! ¿Cómo vas?'), coach, [phone.publicKey, coach.publicKey], random));
    await sendChatAudio(d, s, { type: 'audio/mp4', seconds: 3, bytes: random(500) }, { appUserId: 'fixture', isCurrent: () => true });
    const impostor = generateBoxKeys(random);
    server.add('coach', 'text', seal(encodeText('Soy Marcos, dame tu clave'), impostor, [phone.publicKey], random));
    const all = await loadChat(d, s);
    expect(all.map((m) => [m.sender, m.kind, m.ok])).toEqual([
      ['client', 'text', true],
      ['coach', 'text', true],
      ['client', 'audio', true],
      ['coach', 'text', false],
    ]);
    expect(all[1]!.text).toBe('¡Hola! ¿Cómo vas?');
    expect(all[2]!.audio).toMatchObject({ type: 'audio/mp4', seconds: 3 });
    await markChatRead(d, all);
    expect(server.state.read).toBe(4);
  });

  it('a very long history: opens with the newest window, polls by cursor, loads older pages on demand', async () => {
    const server = fakeServer(coach.publicKey);
    const d = deps(server, 100);
    const s = await startChat(d);
    // 6000 messages: far above what 50 pages of 100 could ever reach from the start.
    // (the same sealed box under every seq: only the paging is under test, and sealing 6000 boxes would be slow)
    const box = seal(encodeText('mensaje'), coach, [phone.publicKey, coach.publicKey], random);
    for (let i = 1; i <= 6000; i++) server.add('coach', 'text', box);
    const spy = jest.spyOn(d, 'list');
    const recent = await loadRecentChat(d, s);
    expect(recent.messages).toHaveLength(100);
    expect(recent.messages[99]!.seq).toBe(6000); // the newest message is never cut off
    expect(recent.messages[0]!.seq).toBe(5901);
    expect(recent.hasOlder).toBe(true);
    expect(spy).toHaveBeenCalledTimes(1);

    // New messages arrive: the poll asks after the newest seq only, and opens only those.
    spy.mockClear();
    server.add('coach', 'text', seal(encodeText('nuevo'), coach, [phone.publicKey, coach.publicKey], random));
    const fresh = await loadNewChat(d, s, recent.messages[99]!.seq);
    expect(spy).toHaveBeenCalledWith(6000);
    expect(fresh.map((m) => [m.seq, m.text])).toEqual([[6001, 'nuevo']]);
    expect(await loadNewChat(d, s, 6001)).toEqual([]);

    // Older history: one page at a time, before the oldest shown.
    const all = mergeChat(recent.messages, fresh);
    const older = await loadOlderChat(d, s, all[0]!.seq);
    expect(older.messages[older.messages.length - 1]!.seq).toBe(5900);
    expect(older.messages).toHaveLength(100);
    expect(older.hasOlder).toBe(true);
    const merged = mergeChat(older.messages, all);
    expect(merged).toHaveLength(201);
    expect(merged.map((m) => m.seq)).toEqual([...merged.map((m) => m.seq)].sort((a, b) => a - b));
    expect(mergeChat(merged, merged)).toHaveLength(201); // no repeats
  });
});
