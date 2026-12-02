import React from 'react';
import { View } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import MacrosScreen from '../../../app/macros';

const mockGoals = { kcal: 2100, protein: 150, carbs: 220, fat: 70, waterMl: 2500, custom: false };
let mockStoreState: { profile: null | Record<string, unknown>; goals: null | typeof mockGoals } = { profile: null, goals: null };

jest.mock('../../../store/app', () => ({
  useApp: (selector: (state: typeof mockStoreState) => unknown) => selector(mockStoreState),
}));

jest.mock('../../ui', () => ({
  ...(() => {
    const mockReact = jest.requireActual<typeof import('react')>('react');
    const { Pressable: MockPressable, View: MockView } = jest.requireActual<typeof import('react-native')>('react-native');
    return {
      PageHeader: () => mockReact.createElement(MockView),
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

beforeEach(() => {
  mockStoreState = { profile: null, goals: null };
});

jest.mock('../MacrosAdvanced', () => ({
  MacrosAdvanced: ({ goals: value }: { goals: typeof mockGoals | null }) => {
    const mockReact = jest.requireActual<typeof import('react')>('react');
    const { Text: MockText } = jest.requireActual<typeof import('react-native')>('react-native');
    return mockReact.createElement(MockText, null, `advanced-${value?.kcal ?? 'empty'}`);
  },
}));

test('guest result survives Simple → Advanced → Simple without profile writes', () => {
  let renderer: ReactTestRenderer;
  act(() => { renderer = create(<MacrosScreen />); });

  expect(renderer!.root.findAllByProps({ children: 'guest-ready' }).length).toBeGreaterThan(0);
  act(() => renderer!.root.findByProps({ accessibilityLabel: 'calculate' }).props.onPress());
  expect(renderer!.root.findAllByProps({ children: 'advanced-2100' }).length).toBeGreaterThan(0);

  act(() => renderer!.root.findByProps({ accessibilityLabel: 'Avanzado · De pago' }).props.onPress());
  const wrappersAfterAdvance = renderer!.root.findAll((node) => node.type === View && node.props.style?.display === 'none');
  expect(wrappersAfterAdvance).toHaveLength(1);

  act(() => renderer!.root.findByProps({ accessibilityLabel: 'Simple · Gratis' }).props.onPress());
  expect(renderer!.root.findAllByProps({ children: 'advanced-2100' }).length).toBeGreaterThan(0);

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
  expect(renderer!.root.findAllByProps({ children: 'advanced-1999' }).length).toBeGreaterThan(0);

  act(() => renderer!.unmount());
});
