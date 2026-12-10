import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import { ApiError } from '../../lib/api';
import { INTAKE_DRAFT_KV } from '../../lib/intakeDraft';
import { provisionalQuestions } from '../../lib/intakeQuestions';
import IntakeScreen from '../../app/intake';
import { bothThemes } from '../../testSupport/themeOutline';

// Under load (Windows PC, full parallel suite) this screen test can pass 5 s; the logic is unchanged.
jest.setTimeout(30000);

const mockStore = new Map<string, unknown>();
let mockSetFails = false;
let mockSetHangs = false;
const mockSend = jest.fn();
jest.mock('expo-router', () => ({ router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true }, Stack: { Screen: () => null }, useLocalSearchParams: () => ({ serviceId: 'svc1' }) }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
jest.mock('../../config', () => ({ ...jest.requireActual('../../config'), FEATURES: { ...jest.requireActual('../../config').FEATURES, plansStore: true, plansPreview: true } }));
jest.mock('../../db/planRepo', () => ({ getService: async () => ({ id: 'svc1', state: 'form_pending' }) }));
jest.mock('../../db/repo', () => ({
  kvGet: async (k: string) => mockStore.get(k) ?? null,
  kvSet: async (k: string, v: unknown) => {
    if (mockSetHangs) return new Promise<void>(() => undefined);
    if (mockSetFails) throw new Error('storage full');
    mockStore.set(k, JSON.parse(JSON.stringify(v)));
  },
  kvDelete: async (k: string) => void mockStore.delete(k),
}));
// The screen's draft store is the phone's secure storage (src/lib/intakeDraftSecure.ts, tested on its own); here it runs over the
// in-memory kv mock above, so the cases can seed and inspect the draft and make its reads or writes fail.
jest.mock('../../lib/intakeDraftSecure', () => {
  const repo = jest.requireMock<typeof import('../../db/repo')>('../../db/repo');
  return { intakeDraftStore: { get: repo.kvGet, set: repo.kvSet, remove: repo.kvDelete } };
});
jest.mock('../../lib/accountState', () => ({ getLinkedAccount: async () => ({ appUserId: 'u1' }) }));
jest.mock('../../lib/chatDeps', () => ({ chatDeps: {} }));
jest.mock('../../lib/planSyncRunner', () => ({ syncPlans: async () => undefined }));
jest.mock('../../lib/intakeSend', () => ({ sendIntake: (...a: unknown[]) => mockSend(...a) }));
const mockOffer = jest.fn(async (..._a: unknown[]) => 'denied');
jest.mock('../../lib/planPush', () => ({ offerPlanPush: (...a: unknown[]) => mockOffer(...a), planPushTexts: () => ({ title: 't', text: 'x', yes: 'y', no: 'n' }) }));

const flush = () => act(async () => { await new Promise((r) => setTimeout(r, 0)); });
let r: ReactTestRenderer;
const mount = async () => {
  await act(async () => {
    r = create(<IntakeScreen />);
  });
  await flush();
};
const textOf = () => r.root.findAll((n) => (n.type as unknown) === 'Text').map((n) => [n.props.children].flat().join(''));
const button = (title: string) => r.root.find((n) => n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function' && n.findAll((m) => [m.props.children].flat().join('') === title).length > 0);
const press = async (title: string) => {
  await act(async () => {
    button(title).props.onPress();
  });
  await flush();
};
const hasAlert = () => r.root.findAll((n) => n.props.accessibilityRole === 'alert').length > 0;

afterEach(() => {
  act(() => r.unmount());
  mockStore.clear();
  mockSend.mockReset();
  mockSetFails = false;
  mockSetHangs = false;
});
afterAll(() => i18n.changeLanguage('es'));

describe('intake validation notice', () => {
  beforeAll(() => i18n.changeLanguage('es'));

  it('is not shown on a clean entry, and shows after trying to continue', async () => {
    await mount();
    expect(hasAlert()).toBe(false);
    expect(textOf()).toContain('Pregunta 1 de 8');
    await press('Siguiente');
    expect(hasAlert()).toBe(true);
    expect(textOf()).toContain('Responde esta pregunta para seguir.');
  });

  it('a restored draft does not show it either', async () => {
    mockStore.set(INTAKE_DRAFT_KV, { v: 1, serviceId: 'svc1', step: 5, answers: { no_come: 'Cilantro' } });
    await mount();
    expect(hasAlert()).toBe(false);
  });
});

describe('the form in English', () => {
  beforeAll(() => i18n.changeLanguage('en'));

  it('shows the questions, the badge and the options in English, and opens a Spanish draft in English', async () => {
    mockStore.set(INTAKE_DRAFT_KV, { v: 1, serviceId: 'svc1', step: 1, answers: { objetivo: 'Ganar músculo' } });
    await mount();
    const out = textOf();
    expect(out).toContain('Sample questionnaire');
    expect(out).toContain('How much training experience do you have?');
    expect(out.join(' ')).not.toMatch(/experiencia|Ninguna/);
  });
});

describe('a failed send', () => {
  beforeAll(() => i18n.changeLanguage('es'));

  it('keeps the draft, says so, and keeps the retry', async () => {
    const q = provisionalQuestions('es');
    const answers = { objetivo: q[0].opciones![0], experiencia: q[1].opciones![0], dias: '3', lugar: q[3].opciones![0], comidas: '3', alergias: false };
    mockStore.set(INTAKE_DRAFT_KV, { v: 1, serviceId: 'svc1', step: 8, answers });
    mockSend.mockRejectedValue(new ApiError('network', 0, 'offline'));
    await mount();
    const confirmation = r.root.find((n) => n.props.accessibilityRole === 'checkbox' && typeof n.props.onPress === 'function');
    await act(async () => confirmation.props.onPress());
    await press('Enviar a Marcos');
    expect(mockSend).toHaveBeenCalledTimes(1);
    const out = textOf().join(' ');
    expect(out).toContain('No se pudo enviar');
    expect(out).toContain('Tus respuestas están guardadas en este teléfono.');
    expect(textOf()).toContain('Reintentar');
    const kept = mockStore.get(INTAKE_DRAFT_KV) as { answers: Record<string, unknown>; step: number };
    expect(kept.answers).toMatchObject(answers);
    expect(kept.step).toBe(8);
  });

  it('does not say the answers are saved when the storage failed to save them', async () => {
    const q = provisionalQuestions('es');
    const answers = { objetivo: q[0].opciones![0], experiencia: q[1].opciones![0], dias: '3', lugar: q[3].opciones![0], comidas: '3', alergias: false };
    mockStore.set(INTAKE_DRAFT_KV, { v: 1, serviceId: 'svc1', step: 8, answers });
    mockSetFails = true;
    mockSend.mockRejectedValue(new ApiError('network', 0, 'offline'));
    await mount();
    const confirmation = r.root.find((n) => n.props.accessibilityRole === 'checkbox' && typeof n.props.onPress === 'function');
    await act(async () => confirmation.props.onPress());
    await press('Enviar a Marcos');
    const out = textOf().join(' ');
    expect(out).toContain('No se pudo enviar');
    expect(out).not.toContain('guardadas en este teléfono');
    expect(textOf()).toContain('Reintentar');
  });

  it.each([
    ['is still pending', 'hang'],
    ['fails', 'fail'],
  ])('does not say the answers are saved when the new save %s after an earlier one succeeded', async (_name, mode) => {
    const q = provisionalQuestions('es');
    const answers = { objetivo: q[0].opciones![0], experiencia: q[1].opciones![0], dias: '3', lugar: q[3].opciones![0], comidas: '3', alergias: false };
    mockStore.set(INTAKE_DRAFT_KV, { v: 1, serviceId: 'svc1', step: 8, answers });
    mockSend.mockRejectedValue(new ApiError('network', 0, 'offline'));
    await mount();
    // The first save worked. Now the person changes an answer and the storage stops confirming.
    if (mode === 'hang') mockSetHangs = true;
    else mockSetFails = true;
    await act(async () => r.root.find((n) => n.props.accessibilityLabel === `Editar respuesta: ${q[0].pregunta}` && typeof n.props.onPress === 'function').props.onPress());
    await act(async () => r.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((m) => [m.props.children].flat().join('') === q[0].opciones![1]).length > 0).props.onPress());
    await press('Guardar cambio');
    const confirmation = r.root.find((n) => n.props.accessibilityRole === 'checkbox' && typeof n.props.onPress === 'function');
    await act(async () => confirmation.props.onPress());
    await press('Enviar a Marcos');
    const out = textOf().join(' ');
    expect(mockSend).toHaveBeenCalledTimes(1);
    expect(out).toContain('No se pudo enviar');
    expect(out).not.toContain('guardadas en este teléfono');
  });

  it('shows the consent helper only while the box is unchecked', async () => {
    const q = provisionalQuestions('es');
    const answers = { objetivo: q[0].opciones![0], experiencia: q[1].opciones![0], dias: '3', lugar: q[3].opciones![0], comidas: '3', alergias: false };
    mockStore.set(INTAKE_DRAFT_KV, { v: 1, serviceId: 'svc1', step: 8, answers });
    mockSend.mockRejectedValue(new ApiError('network', 0, 'offline'));
    await mount();
    expect(textOf()).toContain('La confirmación es necesaria para continuar.');
    const confirmation = r.root.find((n) => n.props.accessibilityRole === 'checkbox' && typeof n.props.onPress === 'function');
    await act(async () => confirmation.props.onPress());
    expect(textOf()).not.toContain('La confirmación es necesaria para continuar.');
    await press('Enviar a Marcos');
    expect(textOf()).toContain('Reintentar');
    expect(textOf()).not.toContain('La confirmación es necesaria para continuar.');
  });
});

describe('a sent form (points 55 and 57)', () => {
  beforeAll(() => i18n.changeLanguage('es'));

  it('says by when the plan arrives (2 business days from the form), keeps that date for Coach, and offers notifications', async () => {
    const q = provisionalQuestions('es');
    const answers = { objetivo: q[0].opciones![0], experiencia: q[1].opciones![0], dias: '3', lugar: q[3].opciones![0], comidas: '3', alergias: false };
    mockStore.set(INTAKE_DRAFT_KV, { v: 1, serviceId: 'svc1', step: 8, answers });
    // Friday 11 December 2026, 15:00 in Santo Domingo → Tuesday 15.
    mockSend.mockResolvedValue({ ok: true, state: 'in_review', serverTime: 1, intakeAt: Date.parse('2026-12-11T15:00:00-04:00') });
    await mount();
    const confirmation = r.root.find((n) => n.props.accessibilityRole === 'checkbox' && typeof n.props.onPress === 'function');
    await act(async () => confirmation.props.onPress());
    await press('Enviar a Marcos');
    const out = textOf().join(' ');
    expect(out).toContain('Tu plan llega a más tardar el martes, 15 de diciembre.');
    expect(mockStore.get('planDueBy:svc1')).toBe('2026-12-15');
    expect(mockOffer).toHaveBeenCalledTimes(1);
    // A «no» is said gracefully, with where to turn it on later.
    expect(out).toContain('Los avisos están desactivados.');
  });

  it('without the server\'s intakeAt the phone computes no date from its own clock and says where it will be confirmed (L2-07)', async () => {
    const q = provisionalQuestions('es');
    const answers = { objetivo: q[0].opciones![0], experiencia: q[1].opciones![0], dias: '3', lugar: q[3].opciones![0], comidas: '3', alergias: false };
    mockStore.set(INTAKE_DRAFT_KV, { v: 1, serviceId: 'svc1', step: 8, answers });
    // An older server: no intakeAt in the answer.
    mockSend.mockResolvedValue({ ok: true, state: 'in_review', serverTime: 1 });
    await mount();
    const confirmation = r.root.find((n) => n.props.accessibilityRole === 'checkbox' && typeof n.props.onPress === 'function');
    await act(async () => confirmation.props.onPress());
    await press('Enviar a Marcos');
    const out = textOf().join(' ');
    expect(out).toContain(i18n.t('intake.dueLater'));
    expect(out).not.toContain('a más tardar');
    expect(mockStore.has('planDueBy:svc1')).toBe(false);
  });
});

describe('one structure in light and dark (owner, 8 Dec 2026)', () => {
  beforeAll(() => i18n.changeLanguage('es'));
  it('shows the same questions, options and fields in both themes', async () => {
    const { light, dark } = await bothThemes(() => <IntakeScreen />);
    expect(light.controls.length).toBeGreaterThan(3);
    expect(dark).toEqual(light);
    await mount(); // the shared afterEach unmounts `r`
  });
});
