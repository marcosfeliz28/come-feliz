/*
 * QA 55 (B, Android 10): two GButtons in the guide had an accessibility name starting with «, » (the icon glyph joined to the
 * title). Their name is now the title itself, and the icon is hidden from screen readers.
 */
import { create, act } from 'react-test-renderer';

import { GButton } from '../Galaxy';

jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return { Ionicons: (p: object) => mockReact.createElement('Icon', p) };
});

it('names the button by its title and hides the icon; an explicit label wins', () => {
  let r!: ReturnType<typeof create>;
  act(() => { r = create(<GButton title="Marcar el día como cumplido" icon="checkmark-outline" onPress={() => undefined} />); });
  const btn = r.root.findAll((n) => n.props.accessibilityRole === 'button')[0]!;
  expect(btn.props.accessibilityLabel).toBe('Marcar el día como cumplido');
  const icon = r.root.findAll((n) => n.type === ('Icon' as never))[0]!;
  expect(icon.props.accessible).toBe(false);
  act(() => { r = create(<GButton title="x" accessibilityLabel="Otro nombre" onPress={() => undefined} />); });
  expect(r.root.findAll((n) => n.props.accessibilityRole === 'button')[0]!.props.accessibilityLabel).toBe('Otro nombre');
});
