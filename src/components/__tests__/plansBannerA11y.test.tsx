import { act, create } from 'react-test-renderer';

import { es } from '../../i18n/es';
import { PlansBanner } from '../PlansBanner';

jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({ __esModule: true, default: () => 'dark' }));
jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));
jest.mock('react-i18next', () => ({
  initReactI18next: { type: '3rdParty', init: () => {} },
  useTranslation: () => ({ t: (k: string) => `«${k}»` }),
}));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return { Ionicons: () => mockReact.createElement('Icon') };
});

describe('PlansBanner accessible name (audit E09)', () => {
  it('starts with the preview state, before the title and the description, once', () => {
    let r!: ReturnType<typeof create>;
    act(() => {
      r = create(<PlansBanner />);
    });
    const button = r.root.findAll((n) => n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function')[0];
    const label = button.props.accessibilityLabel as string;
    expect(label).toBe('«plans.previewA11y». «plans.sectionTitle». «plans.hub.banner»');
    expect(label.indexOf('previewA11y')).toBeLessThan(label.indexOf('sectionTitle'));
    expect(label.match(/previewA11y/g)).toHaveLength(1);
    act(() => r.unmount());
  });

  it('the Spanish text says «Vista previa, compra no disponible»', () => {
    expect(es.plans.previewA11y).toBe('Vista previa, compra no disponible');
  });
});
