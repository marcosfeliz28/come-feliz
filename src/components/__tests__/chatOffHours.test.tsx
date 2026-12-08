import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { nextCoachOpening } from '../../lib/planDelivery';
import { ChatView, type ChatViewProps } from '../chatView';

/* L2-06: outside coach hours the chat says when the coach is back (Dominican time), without promising an answer time. */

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

const dr = (local: string) => Date.parse(`${local}-04:00`);

function props(over: Partial<ChatViewProps> = {}): ChatViewProps {
  const fn = jest.fn();
  return {
    state: 'ready', messages: [], locale: 'es', text: '', onChangeText: fn, sending: false, sendError: false, canRecord: false, canNotify: false,
    recording: false, recordingLine: '', micAccess: null, audioNote: null, playingSeq: null, pdfBusySeq: null, pdfNote: null, chatPush: false, pushNote: null,
    onSend: fn, onRetryLoad: fn, onGoSettings: fn, onWhatsApp: fn, onCheckin: fn, onTogglePush: fn, onRecord: fn, onStopSend: fn, onCancelRecording: fn,
    onListen: fn, onViewPdf: fn, onSavePdf: fn, onGoPlans: fn, onOpenPhoneSettings: fn, ...over,
  };
}

function noticeText(p: ChatViewProps): string | null {
  let r!: ReactTestRenderer;
  act(() => {
    r = create(<ChatView {...p} />);
  });
  const found = r.root.findAll((n) => n.props.testID === 'chat-off-hours' && typeof n.props.children === 'string');
  const text = found[0]?.props.children ?? null;
  act(() => r.unmount());
  return text;
}

describe('chat out-of-hours line', () => {
  it('Saturday 12:00: back on Monday at 9:00', () => {
    expect(noticeText(props({ nextOpening: nextCoachOpening(dr('2026-12-12T12:00:00')) }))).toBe('chat.offHours {"when":"chat.offHoursDay1","time":"9:00"}');
  });

  it('Sunday: back on Monday at 9:00', () => {
    expect(noticeText(props({ nextOpening: nextCoachOpening(dr('2026-12-13T15:00:00')) }))).toBe('chat.offHours {"when":"chat.offHoursDay1","time":"9:00"}');
  });

  it('Friday 18:00: back on Saturday at 9:00', () => {
    expect(noticeText(props({ nextOpening: nextCoachOpening(dr('2026-12-11T18:00:00')) }))).toBe('chat.offHours {"when":"chat.offHoursDay6","time":"9:00"}');
  });

  it('early on a weekday: back today', () => {
    expect(noticeText(props({ nextOpening: nextCoachOpening(dr('2026-12-08T07:30:00')) }))).toBe('chat.offHours {"when":"chat.offHoursToday","time":"9:00"}');
  });

  it('within hours, or while the chat is not usable, there is no line', () => {
    expect(noticeText(props({ nextOpening: nextCoachOpening(dr('2026-12-08T10:00:00')) }))).toBeNull();
    expect(noticeText(props({ state: 'plan_required', nextOpening: nextCoachOpening(dr('2026-12-13T15:00:00')) }))).toBeNull();
  });
});
