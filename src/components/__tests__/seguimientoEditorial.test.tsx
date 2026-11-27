import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import { PlanProgress, type PlanProgressView } from '../seguimientoEditorial';

jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});

const noop = () => {};
const texts = (r: ReactTestRenderer) => r.root.findAll((n) => (n.type as unknown) === 'Text').map((n) => [n.props.children].flat().join(''));
function show(view: PlanProgressView, heading = true, example = false) {
  let r!: ReactTestRenderer;
  act(() => {
    r = create(<PlanProgress view={view} onFillForm={noop} onOpenPlan={noop} heading={heading} example={example} />);
  });
  const out = texts(r);
  act(() => r.unmount());
  return out;
}

afterAll(() => i18n.changeLanguage('es'));

describe.each([
  ['es', 'Seguimiento', 'Plan personalizado', 'Ejemplo de seguimiento', 'Tu formulario ya está con Marcos.'],
  ['en', 'Plan progress', 'Personal plan', 'Example plan progress', 'Your form is already with Marcos.'],
])('Seguimiento in %s', (lang, title, subtitle, badge, received) => {
  beforeAll(() => i18n.changeLanguage(lang));

  it('localizes the header, the subtitle and the example badge', () => {
    const out = show('inReview', true, true);
    expect(out).toEqual(expect.arrayContaining([title, subtitle, badge]));
    expect(show('inReview', false, false)).not.toContain(title);
  });

  it('says the form arrived only when the server state is inReview or later', () => {
    expect(show('inReview')).toContain(received);
    expect(show('formPending')).not.toContain(received);
    expect(show('formPending').join(' ')).not.toMatch(/ya está con Marcos|already with Marcos|llegó|arrived/);
  });
});
