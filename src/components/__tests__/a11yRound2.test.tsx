import { Platform } from 'react-native';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import ExercisesScreen from '../../app/exercises';
import i18n from '../../i18n';
import { webPressed } from '../../lib/webA11y';
import { Segmented as EditorialSegmented } from '../coachServicesEditorial';
import { FormChoice } from '../formEditorial';
import { GCheckLine } from '../GalaxyParts';
import { OptionCard, Segmented } from '../ui';

jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('expo-router', () => ({ router: { push: jest.fn(), back: jest.fn(), canGoBack: () => false }, useRouter: () => ({ push: jest.fn(), back: jest.fn() }) }));
jest.mock('@expo/vector-icons', () => {

// Renders the whole Library screen; under the full parallel suite it can pass 5 s.
jest.setTimeout(30000);
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});

const mounted: ReactTestRenderer[] = [];
afterEach(() => act(() => mounted.splice(0).forEach((r) => r.unmount())));
beforeEach(() => i18n.changeLanguage('es'));

async function render(el: React.ReactElement): Promise<ReactTestRenderer> {
  let r!: ReactTestRenderer;
  await act(async () => {
    r = create(el);
  });
  mounted.push(r);
  return r;
}
/** The element that carries the prop (the pressable, whichever layer of the tree holds it). */
const withRole = (r: ReactTestRenderer, role: string): ReactTestInstance[] => r.root.findAll((n) => !!n.props && n.props.accessibilityRole === role && 'onPress' in n.props);

describe('web states the screen reader can read (ronda 2)', () => {
  it('OptionCard (onboarding: activity, goal, result) says aria-checked on each radio', async () => {
    const r = await render(
      <>
        <OptionCard title="Poco activa" selected={false} onPress={jest.fn()} />
        <OptionCard title="Activa" selected onPress={jest.fn()} />
      </>,
    );
    const radios = withRole(r, 'radio');
    expect(radios.map((n) => n.props['aria-checked'])).toEqual([false, true]);
  });

  it('the plan forms (FormChoice) say aria-checked as radio and as checkbox', async () => {
    const r = await render(
      <>
        <FormChoice label="Sí" selected onPress={jest.fn()} />
        <FormChoice label="No" selected={false} onPress={jest.fn()} />
        <FormChoice multi label="Acepto" selected onPress={jest.fn()} />
      </>,
    );
    expect(withRole(r, 'radio').map((n) => n.props['aria-checked'])).toEqual([true, false]);
    expect(withRole(r, 'checkbox').map((n) => n.props['aria-checked'])).toEqual([true]);
  });

  it('the consent line (GCheckLine) says aria-checked', async () => {
    const r = await render(<GCheckLine label="Acepto" checked={false} onChange={jest.fn()} />);
    expect(withRole(r, 'checkbox')[0].props['aria-checked']).toBe(false);
  });

  it('the editorial Segmented (plan product) says aria-checked on its radios', async () => {
    const r = await render(
      <EditorialSegmented label="Duración" options={[{ key: 'a', label: '4 semanas' }, { key: 'b', label: '8 semanas' }]} selected="b" onSelect={jest.fn()} />,
    );
    expect(withRole(r, 'radio').map((n) => n.props['aria-checked'])).toEqual([false, true]);
  });
});

describe('webPressed', () => {
  const original = Platform.OS;
  afterEach(() => {
    Platform.OS = original;
  });

  it('says aria-pressed on the web and nothing on the phone', () => {
    Platform.OS = 'web';
    expect(webPressed(true)).toEqual({ 'aria-pressed': true });
    expect(webPressed(false)).toEqual({ 'aria-pressed': false });
    Platform.OS = 'ios';
    expect(webPressed(true)).toEqual({});
  });

  // QA 52: Segmented is one choice of a few, announced as radios with their checked state (aria-checked on the web).
  it('the Segmented options carry aria-checked on the web', async () => {
    Platform.OS = 'web';
    const r = await render(<Segmented value="a" onChange={jest.fn()} options={[{ value: 'a', label: 'Uno' }, { value: 'b', label: 'Dos' }]} />);
    const radios = withRole(r, 'radio');
    expect(radios.map((n) => n.props['aria-checked'])).toEqual([true, false]);
  });
});

describe('Biblioteca de ejercicios', () => {
  it('the search field is at least 44 tall (it was 36 inside a 52 row)', async () => {
    const r = await render(<ExercisesScreen />);
    const input = r.root.findAll((n) => n.props.accessibilityLabel === 'Buscar ejercicio' && 'onChangeText' in n.props)[0];
    const style = Object.assign({}, ...[input.props.style].flat(5).filter(Boolean)) as { minHeight?: number };
    expect(style.minHeight).toBeGreaterThanOrEqual(44);
  });
});
