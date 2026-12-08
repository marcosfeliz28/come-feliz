/* Point 87: 48 dp targets for «Terminé de anotar» and the favorites heart, and macro names in words (AA text colors). */
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import { palettes } from '../../theme';
import { MacroSplit } from '../charts';
import { SwitchRow } from '../ui';

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins inspect a route source file. */
const fs = require('node:fs') as { readFileSync(path: string, encoding: string): string };
const path = require('node:path') as { join(...parts: string[]): string };
/* eslint-enable @typescript-eslint/no-require-imports */

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));

const flat = (style: unknown): Record<string, unknown> => Object.assign({}, ...[style].flat(5).filter(Boolean));
const textOf = (node: ReactTestInstance | string): string => (typeof node === 'string' ? node : node.children.map(textOf).join(''));

test('«Terminé de anotar este día»: the whole row is the switch, at least 48 tall', async () => {
  let r!: ReactTestRenderer;
  await act(async () => { r = create(<SwitchRow title="Terminé de anotar este día" value={false} onValueChange={jest.fn()} />); });
  const row = r.root.findAll((n) => n.props.accessibilityRole === 'switch' && typeof n.props.onPress === 'function')[0];
  expect(Number(flat(row.props.style).minHeight)).toBeGreaterThanOrEqual(48);
  await act(async () => r.unmount());
});

test('the favorites heart on «¿Qué como ahora?» is a 48 dp button', () => {
  const source = fs.readFileSync(path.join(process.cwd(), 'src', 'app', 'what-to-eat.tsx'), 'utf8');
  const heart = source.slice(source.indexOf("onPress={() => onToggleFavorite(item)}"), source.indexOf("name={favorite ? 'heart' : 'heart-outline'}"));
  expect(heart).toMatch(/width: 48,\s*height: 48,/);
  expect(heart).not.toMatch(/hitSlop=/);
});

test('the calorie bar of a meal names each part in words, carbs and fat in their AA text colors', async () => {
  // Spanish labels, Spanish percent format («10 %» with a narrow no-break space, DS-074).
  await i18n.changeLanguage('es');
  let r!: ReactTestRenderer;
  await act(async () => {
    r = create(<MacroSplit protein={10} carbs={41} fat={49} labels={{ protein: 'Proteína', carbs: 'Carbohidratos', fat: 'Grasa' }} />);
  });
  const all = textOf(r.root).replace(/[\u00A0\u202F]/g, ' ');
  expect(all).toContain('Proteína 10 %');
  expect(all).toContain('Carbohidratos 41 %');
  expect(all).toContain('Grasa 49 %');
  const colorOf = (word: string) => flat(r.root.findAll((n) => (n.type as unknown) === 'Text' && n.children.join('') === word)[0].props.style).color;
  expect(colorOf('Carbohidratos')).toBe(palettes.light.carbsText);
  expect(colorOf('Grasa')).toBe(palettes.light.fatText);
  await act(async () => r.unmount());
});
