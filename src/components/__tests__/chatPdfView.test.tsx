import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { en } from '../../i18n/en';
import { es } from '../../i18n/es';
import type { ChatMessage } from '../../lib/chatClient';
import { ChatView, type ChatViewProps } from '../chatView';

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

const pdfMessage: ChatMessage = {
  seq: 4,
  id: 'msg-pdf-0000000001',
  sender: 'coach',
  kind: 'pdf',
  createdAt: 1_700_000_000_000,
  readAt: null,
  ok: true,
  pdf: { name: 'Dieta semana 1.pdf', size: 1_258_291, parts: 4, sha256: 'a'.repeat(64) },
};

function props(over: Partial<ChatViewProps> = {}): ChatViewProps {
  const fn = jest.fn();
  return {
    state: 'ready', messages: [pdfMessage], locale: 'es', text: '', onChangeText: fn, sending: false, sendError: false, canRecord: true, canNotify: false,
    recording: false, recordingLine: '', micAccess: null, audioNote: null, playingSeq: null, pdfBusySeq: null, pdfNote: null, chatPush: false, pushNote: null,
    onSend: fn, onRetryLoad: fn, onGoSettings: fn, onWhatsApp: fn, onCheckin: fn, onTogglePush: fn, onRecord: fn, onStopSend: fn, onCancelRecording: fn,
    onListen: fn, onViewPdf: fn, onSavePdf: fn, onGoPlans: fn, onOpenPhoneSettings: fn, ...over,
  };
}

const render = (p: ChatViewProps) => {
  let r!: ReactTestRenderer;
  act(() => {
    r = create(<ChatView {...p} />);
  });
  return r;
};
const button = (r: ReactTestRenderer, label: string) =>
  r.root.findAll((n) => n.props.accessibilityRole === 'button' && n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0]!;

describe('PDF bubble', () => {
  it('shows the file name and size, with «Ver» and «Guardar» that act on that message', () => {
    const p = props();
    const r = render(p);
    const json = JSON.stringify(r.toJSON());
    expect(json).toContain('Dieta semana 1.pdf');
    expect(json).toContain('1,2 MB');
    act(() => button(r, 'chat.pdfView').props.onPress());
    act(() => button(r, 'chat.pdfSave').props.onPress());
    expect(p.onViewPdf).toHaveBeenCalledWith(pdfMessage);
    expect(p.onSavePdf).toHaveBeenCalledWith(pdfMessage);
    act(() => r.unmount());
  });

  it('disables «Guardar» while the file is being fetched, and shows the error note', () => {
    const r = render(props({ pdfBusySeq: 4, pdfNote: 'error' }));
    expect(button(r, 'chat.pdfSave').props.disabled).toBe(true);
    expect(JSON.stringify(r.toJSON())).toContain('chat.pdfError');
    act(() => r.unmount());
  });

  it('an unreadable file shows no buttons', () => {
    const r = render(props({ messages: [{ ...pdfMessage, ok: false, pdf: undefined }] }));
    expect(r.root.findAll((n) => n.props.accessibilityLabel === 'chat.pdfView')).toHaveLength(0);
    act(() => r.unmount());
  });
});

describe('plan gating screen', () => {
  it('says «Disponible con un plan» and sends to the plans', () => {
    const p = props({ state: 'plan_required', messages: [] });
    const r = render(p);
    expect(JSON.stringify(r.toJSON())).toContain('chat.planTitle');
    act(() => button(r, 'chat.seePlans').props.onPress());
    expect(p.onGoPlans).toHaveBeenCalledTimes(1);
    act(() => r.unmount());
  });

  it('has the copy in Spanish and English, without promising a guarantee', () => {
    for (const k of ['pdfLine', 'pdfView', 'pdfSave', 'planTitle', 'planText', 'seePlans', 'pdfError']) {
      expect(es.chat).toHaveProperty(k);
      expect(en.chat).toHaveProperty(k);
    }
    expect(es.chat.planTitle).toBe('Disponible con un plan');
    expect(Object.values({ ...es.chat, ...en.chat }).join(' ')).not.toMatch(/garantiz|guarantee/i);
  });

  it('DM-04: a WhatsApp group per reto edition, with the warning to keep health data and photos in the app', () => {
    const r = render(props({ state: 'plan_required', messages: [] }));
    const tree = JSON.stringify(r.toJSON());
    expect(tree).toContain('chat.planRetoText');
    expect(tree).toContain('chat.planRetoGroupWarning');
    act(() => r.unmount());
    expect(es.chat.planRetoText).toContain('cada edición del reto tiene su propio grupo');
    expect(en.chat.planRetoText).toContain('each edition of the challenge has its own group');
    expect(es.chat.planRetoGroupWarning).toBe('No compartas en el grupo datos de salud ni fotos tuyas: eso va por la app.');
    expect(en.chat.planRetoGroupWarning).toBe('Don’t share health details or photos of yourself in the group: those go through the app.');
  });
});
