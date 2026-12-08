/*
 * L3-16 (DS-073): with no color the traffic light is one short line with the reason, not an empty colored card. A food with
 * a color keeps its card. The screen reader hears the longer explanation too.
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { Text, View } from 'react-native';

import { FoodLightCard } from '../FoodLight';
import i18n from '../../i18n';
import { evaluateFood, type FoodQuality } from '../../lib/foodQuality';

const zero = { fiber: 0, vitA: 0, vitC: 0, calcium: 0, iron: 0, magnesium: 0, potassium: 0, satFat: 0, sugar: 0, sodium: 0 };
const food = (q: FoodQuality) => ({ per100g: { kcal: 100, protein: 20, carbs: 20, fat: 1 }, quality: q });

let r: ReactTestRenderer;
afterEach(() => act(() => r.unmount()));
beforeAll(() => i18n.changeLanguage('es'));

it('no data: a single line «Semáforo · Sin color: faltan datos», with the detail for the screen reader', () => {
  const e = evaluateFood(food({ group: 'veg', addedSugar: 'none', nutrients: { ...zero, vitC: undefined } }));
  expect(e.light).toBeNull();
  act(() => {
    r = create(<FoodLightCard evaluation={e} />);
  });
  const line = r.root.find((n) => n.props.testID === 'food-light-none' && typeof n.props.children === 'string');
  expect(line.props.children).toBe('Semáforo · Sin color: faltan datos');
  expect(line.props.accessibilityLabel).toContain('vitamina C');
  // No card around it: no colored background, no dot.
  expect(r.root.findAll((n) => n.type === View && n.props.style?.backgroundColor !== undefined)).toHaveLength(0);
});

it('a food with a color keeps its card with the words', () => {
  const e = evaluateFood(food({ group: 'veg', addedSugar: 'none', nutrients: zero }));
  expect(e.light).toBe('green');
  act(() => {
    r = create(<FoodLightCard evaluation={e} />);
  });
  expect(r.root.findAll((n) => n.props.testID === 'food-light-none')).toHaveLength(0);
  expect(r.root.findAllByType(Text).some((n) => n.props.children === i18n.t('light.long.green'))).toBe(true);
});
