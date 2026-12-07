/*
 * Point 79 (Dot's revision 2, checked 7 Dec 2026): Dominican search terms. Only terms that lead to a food or combo the app can
 * log with real values were added; chenchén, domplines and corn arepitas have no verified values yet and stay out.
 */
import { LOCAL_FOODS } from '../../data/foods-latam';
import { combosMatching } from '../combos';
import { searchLocalFoods } from '../search';

const top = (q: string) => searchLocalFoods(LOCAL_FOODS, q, 'es', 5).map((f) => f.key);

describe('point 79: Dominican search', () => {
  it('«habichuela» (any accent, case or spacing) finds the stewed beans before the dessert', () => {
    for (const q of [' HABICHUÉLA  ', 'habichuela', 'habichuelas', 'habichuelas guisadas']) expect(top(q)[0]).toBe('local:do-habichuelas-rojas');
    expect(top('habichuelas con dulce')[0]).toBe('local:do-habichuelas-con-dulce');
  });

  it('cassava fritters keep their place', () => {
    expect(top('arepitas de yuca')[0]).toBe('local:do-bollitos-yuca');
    expect(top('bollitos de yuca')[0]).toBe('local:do-bollitos-yuca');
  });

  it('«cerveza presidente» finds the beer; «presidente light» never gets the regular beer', () => {
    expect(top('cerveza presidente')[0]).toBe('local:dr-cerveza');
    expect(top('presidente light')).not.toContain('local:dr-cerveza');
  });

  it('terms without verified values find nothing loggable', () => {
    for (const q of ['chenchen', 'domplines', 'arepitas de maiz']) expect(top(q)).toEqual([]);
  });

  it('combos: a name, an alias, or how a name begins (two words or more)', () => {
    for (const q of ['bandera', 'la bandera', 'Bandera dominicana', 'bandera con pollo', 'dominican flag meal']) expect(combosMatching(q).map((c) => c.id)).toEqual(['bandera']);
    expect(combosMatching('andera')).toEqual([]);
    expect(combosMatching('co')).toEqual([]);
    expect(combosMatching('pan sobao').map((c) => c.id)).toEqual(['pan-sobao-huevo-cafe']);
    // A single ingredient or a stray word is a food search, never a combo chip.
    for (const q of ['con', 'pollo', 'huevo', 'arroz', 'pan', 'mangu', 'yuca', 'con huevo', 'aguacate']) expect(combosMatching(q)).toEqual([]);
  });
});
