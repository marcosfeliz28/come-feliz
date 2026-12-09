import React from 'react';
import { View } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import MacrosScreen from '../../../app/macros';
import i18n from '../../../i18n';

const mockGoals = { kcal: 2100, protein: 150, carbs: 220, fat: 70, waterMl: 2500, custom: false };
let mockStoreState: { profile: null | Record<string, unknown>; goals: null | typeof mockGoals } = { profile: null, goals: null };

jest.mock('../../../config', () => ({ FEATURES: { qaMacrosAdvanced: false } }));
const mockFeatures = (jest.requireMock('../../../config') as { FEATURES: { qaMacrosAdvanced: boolean } }).FEATURES;

jest.mock('../../../store/app', () => ({
  useApp: (selector: (state: typeof mockStoreState) => unknown) => selector(mockStoreState),
}));

jest.mock('../../ui', () => ({
  ...(() => {
    const mockReact = jest.requireActual<typeof import('react')>('react');
    const { Pressable: MockPressable, View: MockView } = jest.requireActual<typeof import('react-native')>('react-native');
    return {
      PageHeader: (props: { eyebrow: string; title: string; subtitle: string }) => mockReact.createElement('MockPageHeader', props),
      Screen: ({ children }: { children: React.ReactNode }) => mockReact.createElement(MockView, null, children),
      Card: ({ children }: { children: React.ReactNode }) => mockReact.createElement(MockView, null, children),
      Body: ({ children }: { children: React.ReactNode }) => mockReact.createElement('MockBody', null, children),
      Small: ({ children }: { children: React.ReactNode }) => mockReact.createElement('MockSmall', null, children),
      Segmented: ({ options, onChange }: { options: { value: string; label: string }[]; onChange: (value: string) => void }) =>
        mockReact.createElement(MockView, null, options.map((option) => mockReact.createElement(MockPressable, {
          key: option.value,
          accessibilityLabel: option.label,
          onPress: () => onChange(option.value),
        }))),
    };
  })(),
}));

// The editorial sub-screen (back bar, serif title) and card are not under test here: the title props are.
jest.mock('../../edSubScreen', () => ({
  EdSubScreen: ({ children, ...props }: { children: React.ReactNode }) => jest.requireActual<typeof import('react')>('react').createElement('MockEdSubScreen', props, children),
}));
jest.mock('../../editorial', () => ({
  EdCard: ({ children }: { children: React.ReactNode }) => jest.requireActual<typeof import('react')>('react').createElement('MockEdCard', null, children),
}));
jest.mock('../MacrosSimple', () => ({
  MacrosSimple: ({ baseProfile, initialGoals, onResult }: { baseProfile: null | Record<string, unknown>; initialGoals: typeof mockGoals | null; onResult: (value: typeof mockGoals) => void }) => {
    const mockReact = jest.requireActual<typeof import('react')>('react');
    const { Pressable: MockPressable, Text: MockText, View: MockView } = jest.requireActual<typeof import('react-native')>('react-native');
    return mockReact.createElement(MockView, null,
      mockReact.createElement(MockText, null, baseProfile === null ? 'guest-ready' : 'profile-ready'),
      mockReact.createElement(MockText, null, `initial-${initialGoals?.kcal ?? 'empty'}`),
      mockReact.createElement(MockPressable, { accessibilityLabel: 'calculate', onPress: () => onResult(mockGoals) }),
    );
  },
}));

beforeEach(async () => {
  await i18n.changeLanguage('es');
  mockStoreState = { profile: null, goals: null };
  mockFeatures.qaMacrosAdvanced = false;
});

jest.mock('../MacrosAdvanced', () => ({
  MacrosAdvanced: ({ decision, goals: value }: { decision: { access: string; reason: string }; goals: typeof mockGoals | null }) => {
    const mockReact = jest.requireActual<typeof import('react')>('react');
    const { Text: MockText } = jest.requireActual<typeof import('react-native')>('react-native');
    return mockReact.createElement(MockText, null, `advanced-${value?.kcal ?? 'empty'}-${decision.access}-${decision.reason}`);
  },
}));

test('point 75: without a way to unlock it, Avanzado is not shown at all (no locked teaser, no Simple/Avanzado switch)', () => {
  let renderer!: ReactTestRenderer;
  act(() => { renderer = create(<MacrosScreen />); });
  try {
    expect(renderer.root.findAllByProps({ children: 'guest-ready' }).length).toBeGreaterThan(0);
    act(() => renderer.root.findByProps({ accessibilityLabel: 'calculate' }).props.onPress());
    expect(JSON.stringify(renderer.toJSON())).not.toContain('advanced-');
    expect(renderer.root.findAllByProps({ accessibilityLabel: 'Macros Avanzada · De pago' })).toHaveLength(0);
    expect(renderer.root.findAllByProps({ accessibilityLabel: 'Simple · Gratis' })).toHaveLength(0);
    expect(renderer.root.findAll((node) => node.type === View && node.props.style?.display === 'none')).toHaveLength(0);
  } finally {
    act(() => renderer.unmount());
  }
});

test('an existing custom goal is preserved instead of being recalculated', () => {
  mockStoreState = {
    profile: {
      sex: 'female', birthYear: 1990, heightCm: 165, weightKg: 68, activity: 'light',
      goal: 'maintain', weeklyRateKg: 0, units: 'metric', macroStyle: 'balanced',
    },
    goals: { ...mockGoals, kcal: 1999, custom: true },
  };
  mockFeatures.qaMacrosAdvanced = true;
  let renderer: ReactTestRenderer;
  act(() => { renderer = create(<MacrosScreen />); });

  expect(renderer!.root.findAllByProps({ children: 'profile-ready' }).length).toBeGreaterThan(0);
  expect(renderer!.root.findAllByProps({ children: 'initial-1999' }).length).toBeGreaterThan(0);
  expect(renderer!.root.findAllByProps({ children: 'advanced-1999-granted-local_capability' }).length).toBeGreaterThan(0);

  act(() => renderer!.unmount());
});

test('where Avanzado can be opened, the guest result survives Simple → Avanzado → Simple and the copy follows the language', async () => {
  mockFeatures.qaMacrosAdvanced = true;
  let renderer!: ReactTestRenderer;
  act(() => { renderer = create(<MacrosScreen />); });
  try {
    expect(renderer.root.findAllByProps({ eyebrow: 'Área Macros', title: 'Una guía clara, a tu ritmo' })).not.toHaveLength(0);
    expect(JSON.stringify(renderer.toJSON())).not.toContain('Simple funciona sin cuenta');
    act(() => renderer.root.findByProps({ accessibilityLabel: 'calculate' }).props.onPress());
    act(() => renderer.root.findByProps({ accessibilityLabel: 'Macros Avanzada · De pago' }).props.onPress());
    expect(renderer.root.findAll((node) => node.type === View && node.props.style?.display === 'none')).toHaveLength(1);

    await act(async () => { await i18n.changeLanguage('en'); });

    expect(renderer.root.findAllByProps({ eyebrow: 'Macros', title: 'Clear guidance, at your pace' })).not.toHaveLength(0);
    expect(renderer.root.findByProps({ accessibilityLabel: 'Advanced Macros · Paid' })).toBeDefined();
    expect(renderer.root.findAllByProps({ children: 'advanced-2100-granted-local_capability' }).length).toBeGreaterThan(0);
    act(() => renderer.root.findByProps({ accessibilityLabel: 'Simple · Free' }).props.onPress());
    expect(renderer.root.findAllByProps({ children: 'guest-ready' }).length).toBeGreaterThan(0);
    expect(renderer.root.findAllByProps({ accessibilityLabel: 'Macros Avanzada · De pago' })).toHaveLength(0);
    expect(mockStoreState).toEqual({ profile: null, goals: null });
  } finally {
    act(() => renderer.unmount());
  }
});

test('the offline QA build grants only the local synthetic Macros capability', () => {
  mockFeatures.qaMacrosAdvanced = true;
  let renderer!: ReactTestRenderer;
  act(() => { renderer = create(<MacrosScreen />); });
  try {
    expect(renderer.root.findAllByProps({ children: 'advanced-empty-granted-local_capability' })).not.toHaveLength(0);
    act(() => renderer.root.findByProps({ accessibilityLabel: 'calculate' }).props.onPress());
    expect(renderer.root.findAllByProps({ children: 'advanced-2100-granted-local_capability' })).not.toHaveLength(0);
    expect(mockStoreState).toEqual({ profile: null, goals: null });
  } finally {
    act(() => renderer.unmount());
  }
});

describe('L3-14: «¿Qué es esto?»', () => {
  it('is a short optional link, closed by default, that opens and closes in place', () => {
    let r!: ReactTestRenderer;
    act(() => {
      r = create(<MacrosScreen />);
    });
    const link = () => r.root.find((n) => n.props.testID === 'macros-what-is' && typeof n.props.onPress === 'function');
    const shown = () => r.root.findAll((n) => n.type === ('MockBody' as never)).length;
    expect(link().props.accessibilityState).toEqual({ expanded: false });
    expect(shown()).toBe(0);
    // The calculator stays on screen: nothing to get past first.
    expect(r.root.findAll((n) => n.props.children === 'guest-ready').length).toBeGreaterThan(0);
    act(() => link().props.onPress());
    expect(link().props.accessibilityState).toEqual({ expanded: true });
    expect(r.root.findAll((n) => n.type === ('MockBody' as never))[0]!.props.children).toBe(i18n.t('macrosArea.whatIsBody'));
    act(() => link().props.onPress());
    expect(shown()).toBe(0);
    act(() => r.unmount());
  });
});
