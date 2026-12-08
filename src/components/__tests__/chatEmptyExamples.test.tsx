import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { en } from '../../i18n/en';
import { es } from '../../i18n/es';
import type { ChatMessage } from '../../lib/chatClient';
import { ChatView, type ChatViewProps, type ChatViewState } from '../chatView';

let mockChatOn = true;
jest.mock('../../config', () => {
  const actual = jest.requireActual<typeof import('../../config')>('../../config');
  // Read at render time, so a test can switch the chat off.
  const features = new Proxy(actual.FEATURES, { get: (target, key) => (key === 'chat' ? mockChatOn : target[key as keyof typeof target]) });
  return { ...actual, FEATURES: features };
});
jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({ __esModule: true, default: () => 'light' }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('react-i18next', () => ({
  initReactI18next: { type: '3rdParty', init: () => {} },
  useTranslation: () => ({ t: (k: string, o?: Record<string, unknown>) => (o ? `${k} ${JSON.stringify(o)}` : k) }),
}));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});

const textMessage: ChatMessage = {
  seq: 1, id: 'msg-text-000000001', sender: 'client', kind: 'text', createdAt: 1_700_000_000_000, readAt: null, ok: true, text: 'Hola',
};

function props(over: Partial<ChatViewProps> = {}): ChatViewProps {
  const fn = jest.fn();
  return {
    state: 'ready', messages: [], locale: 'es', text: '', onChangeText: fn, sending: false, sendError: false, canRecord: true, canNotify: false,
    recording: false, recordingLine: '', micAccess: null, audioNote: null, playingSeq: null, pdfBusySeq: null, pdfNote: null, chatPush: false, pushNote: null,
    onSend: fn, onRetryLoad: fn, onGoSettings: fn, onWhatsApp: fn, onCheckin: fn, onTogglePush: fn, onRecord: fn, onStopSend: fn, onCancelRecording: fn,
    onListen: fn, onViewPdf: fn, onSavePdf: fn, onGoPlans: fn, onOpenPhoneSettings: fn, ...over,
  };
}

const tree = (p: ChatViewProps) => {
  let r!: ReactTestRenderer;
  act(() => {
    r = create(<ChatView {...p} />);
  });
  const json = JSON.stringify(r.toJSON());
  act(() => r.unmount());
  return json;
};

beforeEach(() => {
  mockChatOn = true;
});

describe('L3-15: example questions under the empty chat', () => {
  it('shows both examples, as plain text, when the chat is on and the conversation is empty', () => {
    const json = tree(props());
    expect(json).toContain('chat.noMessages');
    expect(json).toContain('chat.emptyExamplePlan');
    expect(json).toContain('chat.emptyExampleSchedule');
  });

  it('never shows them with messages, while loading, on error, off or with the chat switched off', () => {
    expect(tree(props({ messages: [textMessage] }))).not.toContain('chat.emptyExample');
    for (const state of ['loading', 'error', 'off', 'no_account', 'plan_required', 'key_changed'] as ChatViewState[]) {
      expect(tree(props({ state }))).not.toContain('chat.emptyExample');
    }
    mockChatOn = false;
    expect(tree(props())).not.toContain('chat.emptyExample');
  });

  it('has both languages, with no health data, promise or medical wording', () => {
    expect(es.chat.emptyExamplePlan).toBe('¿Dónde puedo ver el plan que me enviaste?');
    expect(es.chat.emptyExampleSchedule).toBe('¿En qué horario puedo escribirte?');
    expect(en.chat.emptyExamplePlan).toBe('Where can I find the plan you sent me?');
    expect(en.chat.emptyExampleSchedule).toBe('What hours can I message you?');
    const all = [es.chat.emptyExamplePlan, es.chat.emptyExampleSchedule, en.chat.emptyExamplePlan, en.chat.emptyExampleSchedule].join(' ');
    expect(all).not.toMatch(/garantiz|guarantee|peso|weight|médic|medical|diagn/i);
  });
});
