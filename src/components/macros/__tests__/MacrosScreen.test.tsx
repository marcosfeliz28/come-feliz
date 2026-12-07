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
      Segmented: ({ options, onChange }: { options: { value: string; label: string }[]; onChange: (value: string) => void }) =>
        mockReact.createElement(MockView, null, options.map((option) => mockReact.createElement(MockPressable, {
          key: option.value,
          accessibilityLabel: option.label,
          onPress: () => onChange(option.value),
        }))),
    };
  })(),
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

test('guest result survives Simple → Advanced → Simple without profile writes', () => {
  let renderer: ReactTestRenderer;
  act(() => { renderer = create(<MacrosScreen />); });

  expect(renderer!.root.findAllByProps({ children: 'guest-ready' }).length).toBeGreaterThan(0);
  act(() => renderer!.root.findByProps({ accessibilityLabel: 'calculate' }).props.onPress());
  expect(renderer!.root.findAllByProps({ children: 'advanced-2100-denied-not_owned' }).length).toBeGreaterThan(0);

  act(() => renderer!.root.findByProps({ accessibilityLabel: 'Avanzado · De pago' }).props.onPress());
  const wrappersAfterAdvance = renderer!.root.findAll((node) => node.type === View && node.props.style?.display === 'none');
  expect(wrappersAfterAdvance).toHaveLength(1);

  act(() => renderer!.root.findByProps({ accessibilityLabel: 'Simple · Gratis' }).props.onPress());
  expect(renderer!.root.findAllByProps({ children: 'advanced-2100-denied-not_owned' }).length).toBeGreaterThan(0);

  act(() => renderer!.unmount());
});

test('an existing custom goal is preserved instead of being recalculated', () => {
  mockStoreState = {
    profile: {
      sex: 'female', birthYear: 1990, heightCm: 165, weightKg: 68, activity: 'light',
      goal: 'maintain', weeklyRateKg: 0, units: 'metric', macroStyle: 'balanced',
    },
    goals: { ...mockGoals, kcal: 1999, custom: true },
  };
  let renderer: ReactTestRenderer;
  act(() => { renderer = create(<MacrosScreen />); });

  expect(renderer!.root.findAllByProps({ children: 'profile-ready' }).length).toBeGreaterThan(0);
  expect(renderer!.root.findAllByProps({ children: 'initial-1999' }).length).toBeGreaterThan(0);
  expect(renderer!.root.findAllByProps({ children: 'advanced-1999-denied-not_owned' }).length).toBeGreaterThan(0);

  act(() => renderer!.unmount());
});

test('the Macros entry updates its copy and preserves the guest result when changing language', async () => {
  let renderer!: ReactTestRenderer;
  act(() => { renderer = create(<MacrosScreen />); });
  try {
    expect(renderer.root.findAllByProps({ eyebrow: 'Área Macros', title: 'Una guía clara, a tu ritmo' })).not.toHaveLength(0);
    expect(renderer.root.findAllByProps({ subtitle: 'Simple funciona sin cuenta. Avanzado conserva su acceso separado y nunca obliga a entrar en un reto.' })).not.toHaveLength(0);
    act(() => renderer.root.findByProps({ accessibilityLabel: 'calculate' }).props.onPress());
    act(() => renderer.root.findByProps({ accessibilityLabel: 'Avanzado · De pago' }).props.onPress());

    await act(async () => { await i18n.changeLanguage('en'); });

    expect(renderer.root.findAllByProps({ eyebrow: 'Macros', title: 'Clear guidance, at your pace' })).not.toHaveLength(0);
    expect(renderer.root.findAllByProps({ subtitle: 'Simple works without an account. Advanced has separate access, and you never have to join a challenge.' })).not.toHaveLength(0);
    expect(renderer.root.findByProps({ accessibilityLabel: 'Advanced · Paid' })).toBeDefined();
    expect(renderer.root.findAllByProps({ children: 'advanced-2100-denied-not_owned' }).length).toBeGreaterThan(0);
    act(() => renderer.root.findByProps({ accessibilityLabel: 'Simple · Free' }).props.onPress());
    expect(renderer.root.findAllByProps({ children: 'guest-ready' }).length).toBeGreaterThan(0);
    expect(renderer.root.findAllByProps({ accessibilityLabel: 'Avanzado · De pago' })).toHaveLength(0);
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
