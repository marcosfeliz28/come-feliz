/// <reference types="jest" />
/*
 * The client's side of the chat (src/lib/chatClient.ts) against a server kept in memory that only stores boxes: the
 * phone registers its key once, its messages are readable by the coach and by itself, the coach's by the phone, and a
 * box from another key is shown as unreadable instead of being trusted.
 */
import { decodeText, encodeText } from '../chatPayload';
import { loadChat, markChatRead, sendChatAudio, sendChatText, startChat, type ChatDeps, type ChatWireMessage } from '../chatClient';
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
      list: async (after) => {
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

  it('reads the conversation page by page; an untrusted box is shown as unreadable; marks the coach’s read', async () => {
    const server = fakeServer(coach.publicKey);
    const d = deps(server, 2);
    const s = await startChat(d);
    await sendChatText(d, s, 'Hola');
    server.add('coach', 'text', seal(encodeText('¡Hola! ¿Cómo vas?'), coach, [phone.publicKey, coach.publicKey], random));
    await sendChatAudio(d, s, { type: 'audio/mp4', seconds: 3, bytes: random(500) });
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
});
