/// <reference types="jest" />
/*
 * L3-01 (GPT-011): rice, beans and starchy roots say «crudo» or «cocido» in the food list. The 20 searches below are the
 * staples people look for most (rice, beans, plantain and the víveres); the first built-in result of each must carry the label,
 * and the USDA records of the same staples get it from their English name.
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { FoodRow } from '../../components/FoodRow';
import { LOCAL_FOODS } from '../../data/foods-latam';
import i18n from '../../i18n';
import { cookStateFromUsdaName, LOCAL_COOK_STATE } from '../cookState';
import { getGenericFood, type Queryable } from '../genericFoods';
import { localFoodToItem, searchLocalFoods } from '../search';

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const path = require('node:path') as { join(...parts: string[]): string };
const { DatabaseSync } = require('node:sqlite') as {
  DatabaseSync: new (file: string, opts?: object) => { prepare: (sql: string) => { all: (...p: unknown[]) => Record<string, unknown>[] } };
};
/* eslint-enable @typescript-eslint/no-require-imports */
declare const __dirname: string;

const sqlite = new DatabaseSync(path.join(__dirname, '..', '..', '..', 'assets', 'data', 'generic-foods.db'), { readOnly: true });
const db: Queryable = { getAllAsync: async <T,>(sql: string, ...params: (string | number)[]) => sqlite.prepare(sql).all(...params) as T[] };

const TOP_SEARCHES = [
  'arroz', 'arroz blanco', 'arroz integral', 'concon', 'moro', 'habichuelas', 'habichuelas negras', 'habichuelas blancas',
  'guandules', 'lentejas', 'platano', 'platano maduro', 'tostones', 'maduros', 'yuca', 'yuca frita', 'batata', 'yautia',
  'guineitos', 'papa',
];

describe('L3-01: raw or cooked on rice, beans and starchy roots', () => {
  it('every built-in id with a state exists', () => {
    const ids = new Set(LOCAL_FOODS.map((f) => f.id));
    for (const id of Object.keys(LOCAL_COOK_STATE)) expect({ id, exists: ids.has(id) }).toEqual({ id, exists: true });
  });

  it.each(TOP_SEARCHES)('the first result for «%s» says raw or cooked', (q) => {
    const first = searchLocalFoods(LOCAL_FOODS, q, 'es')[0];
    expect(first).toBeDefined();
    expect({ q, key: first!.key, state: first!.cookState }).toEqual({ q, key: first!.key, state: 'cooked' });
  });

  it('other foods carry no label', () => {
    const egg = LOCAL_FOODS.find((f) => f.id === 'do-huevo-frito')!;
    expect(localFoodToItem(egg, 'es').cookState).toBeUndefined();
  });

  it('reads the state of USDA staples from their English name, and nothing for others or unclear names', () => {
    expect(cookStateFromUsdaName('Rice, white, long-grain, regular, raw, enriched')).toBe('raw');
    expect(cookStateFromUsdaName('Rice, white, long-grain, parboiled, enriched, dry')).toBe('raw');
    expect(cookStateFromUsdaName('Rice, white, long-grain, regular, enriched, cooked')).toBe('cooked');
    expect(cookStateFromUsdaName('Beans, black, mature seeds, raw')).toBe('raw');
    expect(cookStateFromUsdaName('Beans, black, mature seeds, cooked, boiled, without salt')).toBe('cooked');
    expect(cookStateFromUsdaName('Pigeonpeas, immature seeds, cooked, boiled, drained, without salt')).toBe('cooked');
    expect(cookStateFromUsdaName('Cassava, raw')).toBe('raw');
    expect(cookStateFromUsdaName('Plantains, green, fried')).toBe('cooked');
    expect(cookStateFromUsdaName('Yam, raw')).toBe('raw');
    expect(cookStateFromUsdaName('Taro, cooked, without salt')).toBe('cooked');
    // Not a staple, or no state in the name.
    expect(cookStateFromUsdaName('Strawberries, raw')).toBeUndefined();
    expect(cookStateFromUsdaName('Beans, snap, green, raw')).toBeUndefined();
    expect(cookStateFromUsdaName('Rice noodles, cooked')).toBeUndefined();
    expect(cookStateFromUsdaName('Flour, cassava')).toBeUndefined();
    expect(cookStateFromUsdaName('Restaurant, Latino, chicken and rice, entree, prepared')).toBeUndefined();
  });

  it('the generic records of rice, beans and roots come with their state', async () => {
    const want: Record<string, 'raw' | 'cooked'> = {
      US168877: 'raw', US168878: 'cooked', US173734: 'raw', US173735: 'cooked', US169985: 'raw', US2709564: 'cooked',
      US168215: 'raw', US168216: 'cooked', US168482: 'raw', US168484: 'cooked', US170026: 'raw', US170440: 'cooked',
    };
    for (const [id, state] of Object.entries(want)) {
      const food = await getGenericFood(db, id, 'es');
      expect({ id, state: food?.cookState }).toEqual({ id, state });
    }
  });

  it('the list row shows the label, in Spanish and English', async () => {
    const rice = localFoodToItem(LOCAL_FOODS.find((f) => f.id === 'do-arroz-blanco')!, 'es');
    const texts = (r: ReactTestRenderer) => r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
    await i18n.changeLanguage('es');
    let r!: ReactTestRenderer;
    act(() => {
      r = create(<FoodRow item={rice} onPress={() => {}} />);
    });
    expect(texts(r)).toContain('Cocido');
    act(() => r.unmount());
    await i18n.changeLanguage('en');
    act(() => {
      r = create(<FoodRow item={{ ...rice, cookState: 'raw' }} onPress={() => {}} />);
    });
    expect(texts(r)).toContain('Raw');
    act(() => r.unmount());
    await i18n.changeLanguage('es');
  });
});
