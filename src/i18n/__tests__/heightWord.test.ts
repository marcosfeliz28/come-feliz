/// <reference types="jest" />
/** QA 55 (E): Perfil says «Estatura»; Macros said «Altura». Both use «Estatura» (EN «Height»). */
import { es } from '../es';
import { en } from '../en';

it('Macros names the height «Estatura» like Perfil, in Spanish and English', () => {
  const m = (es as unknown as { macrosArea: Record<string, string> }).macrosArea;
  expect(m.height).toBe('Estatura');
  expect(m.heightFeet).toBe('Estatura (pies)');
  expect(m.heightInches).toBe('Estatura (pulgadas)');
  const e = (en as unknown as { macrosArea: Record<string, string> }).macrosArea;
  expect(e.height).toBe('Height');
  expect(Object.values(m).join(' ')).not.toMatch(/\bAltura\b|\baltura\b/);
});
