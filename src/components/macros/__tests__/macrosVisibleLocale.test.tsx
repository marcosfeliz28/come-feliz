import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../../i18n';
import { Button, Field, OptionCard, Segmented } from '../../ui';
import { MacrosAdvanced } from '../MacrosAdvanced';
import { MacrosAreaNav } from '../MacrosAreaNav';
import { MacrosSimple } from '../MacrosSimple';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));

const visibleText = (node: ReactTestInstance | string): string =>
  typeof node === 'string' ? node : node.children.map(visibleText).join('');

describe('Macros visible language', () => {
  beforeEach(async () => { await i18n.changeLanguage('es'); });
  afterEach(async () => { await i18n.changeLanguage('es'); });

  it('translates a live guest form, its existing validation error and result without recalculating', async () => {
    const onResult = jest.fn();
    let renderer!: ReactTestRenderer;
    await act(async () => { renderer = create(<MacrosSimple baseProfile={null} initialGoals={null} onResult={onResult} />); });
    try {
      const button = (title: string) => renderer.root.findAllByType(Button).find((item) => item.props.title === title)!;
      await act(async () => button('Calcular con la fórmula de Come Feliz').props.onPress());
      expect(visibleText(renderer.root)).toContain('Completa los datos marcados');
      await act(async () => { await i18n.changeLanguage('en'); });
      expect(visibleText(renderer.root)).toContain('Fill in the marked fields');
      expect(visibleText(renderer.root)).not.toContain('Completa los datos marcados');
      expect(renderer.root.findByType(MacrosAreaNav).props.items.map((item: { label: string }) => item.label)).toEqual(['Estimate', 'Result', 'Help']);
      const field = (label: string) => renderer.root.findAllByType(Field).find((item) => item.props.label === label)!;
      const option = (title: string) => renderer.root.findAllByType(OptionCard).find((item) => item.props.title === title)!;
      const sex = renderer.root.findAllByType(Segmented).find((item) => item.props.options[0].value === 'female')!;
      await act(async () => {
        sex.props.onChange('male');
        field('Birth year').props.onChangeText('1990');
        field('Height').props.onChangeText('175');
        field('Weight').props.onChangeText('70');
        option('Moderate').props.onPress();
        option('Maintain weight').props.onPress();
      });
      await act(async () => button('Calculate with the Come Feliz formula').props.onPress());
      expect(onResult).toHaveBeenCalledTimes(1);
      expect(onResult.mock.calls[0][0]).toEqual(expect.objectContaining({ kcal: expect.any(Number) }));
      expect(visibleText(renderer.root)).toContain('Starting point');
      expect(visibleText(renderer.root)).toContain('kcal / day');
      await act(async () => { await i18n.changeLanguage('es'); });
      expect(visibleText(renderer.root)).toContain('Punto de partida');
      expect(visibleText(renderer.root)).toContain('kcal / día');
      expect(onResult).toHaveBeenCalledTimes(1);
    } finally {
      await act(async () => renderer.unmount());
    }
  });

  it('translates the actual Advanced access notice and tabs without exposing purchases', async () => {
    let renderer!: ReactTestRenderer;
    await act(async () => {
      renderer = create(<MacrosAdvanced goals={null} decision={{ access: 'denied', reason: 'not_owned', verification: 'none', needsRefresh: false }} />);
    });
    try {
      expect(visibleText(renderer.root)).toContain('Avanzado todavía no se puede comprar');
      await act(async () => { await i18n.changeLanguage('en'); });
      expect(visibleText(renderer.root)).toContain('Advanced is not available yet.');
      expect(visibleText(renderer.root)).toContain('Advanced cannot be bought yet');
      expect(visibleText(renderer.root)).not.toContain('Avanzado todavía no se puede comprar');
      expect(renderer.root.findByType(MacrosAreaNav).props.items.map((item: { label: string }) => item.label)).toEqual(['Goals', 'Distribution', 'History']);
      expect(renderer.root.findAllByType(Button)).toHaveLength(0);
    } finally {
      await act(async () => renderer.unmount());
    }
  });

  it('shows the synthetic QA Advanced content in Spanish and English without purchase controls', async () => {
    const goals = { kcal: 2100, protein: 150, carbs: 220, fat: 70, waterMl: 2500, custom: false };
    let renderer!: ReactTestRenderer;
    await act(async () => {
      renderer = create(<MacrosAdvanced goals={goals} decision={{ access: 'granted', reason: 'local_capability', verification: 'local', needsRefresh: false }} />);
    });
    try {
      expect(visibleText(renderer.root)).toContain('Tu punto de referencia');
      expect(visibleText(renderer.root)).not.toContain('Avanzado todavía no se puede comprar');
      expect(renderer.root.findAllByType(Button)).toHaveLength(0);
      await act(async () => { await i18n.changeLanguage('en'); });
      expect(visibleText(renderer.root)).toContain('Your starting targets');
      expect(visibleText(renderer.root)).not.toContain('Advanced cannot be bought yet');
      expect(renderer.root.findByType(MacrosAreaNav).props.items.map((item: { label: string }) => item.label)).toEqual(['Goals', 'Distribution', 'History']);
      expect(renderer.root.findAllByType(Button)).toHaveLength(0);
    } finally {
      await act(async () => renderer.unmount());
    }
  });
});
