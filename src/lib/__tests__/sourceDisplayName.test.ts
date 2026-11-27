import i18n from '../../i18n';
import { sourceDisplayName } from '../supplements';

const mf = { name: 'Etiqueta del fabricante', url: 'https://example-brand.com/p', kind: 'fabricante' as const };
const official = { name: 'NIH Office of Dietary Supplements', url: 'https://ods.od.nih.gov/x', kind: 'oficial' as const };

describe('sourceDisplayName', () => {
  it.each([
    ['es', 'Etiqueta del fabricante'],
    ['en', 'Manufacturer label'],
  ] as const)('localizes manufacturer sources (%s) and keeps official names', async (lng, label) => {
    await i18n.changeLanguage(lng);
    const t = (k: string) => i18n.t(k);
    expect(sourceDisplayName(mf, t)).toBe(label);
    expect(sourceDisplayName(official, t)).toBe(official.name);
    expect(sourceDisplayName({ name: 'Sin tipo' }, t)).toBe('Sin tipo');
  });
});
