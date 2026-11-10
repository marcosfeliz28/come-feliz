/*
 * Official food composition tables the app's values come from, and how to cite them. Licences:
 * USDA FoodData Central is public domain (CC0). UK CoFID 2021 is under the Open Government
 * Licence v3.0, which asks for the attribution shown in Settings (settings.dataSources). Some
 * verified popular foods take their value from AU AFCD Release 3 (FSANZ) or BR TACO 4 (NEPA/UNICAMP),
 * cited there too; AFCD's licence terms are pending the owner's check. Open Food Facts is under the
 * ODbL 1.0: attribution in Settings and on the server's /data page.
 */

export type DataReference = { table: string; id: string; url: string | null };

/**
 * 'usda:173735' → USDA FoodData Central #173735 (with its public page); 'cofid:13-210' → CoFID 2021;
 * 'afcd:F000449' → AFCD Release 3; 'taco:13' → TACO 4ª ed.; 'off:7460123456789' → the product's page in Open Food Facts.
 */
export function parseReference(reference: string | undefined | null): DataReference | null {
  if (!reference) return null;
  const [kind, id] = reference.split(':');
  if (!id) return null;
  if (kind === 'usda' && /^\d+$/.test(id)) {
    return { table: 'USDA FoodData Central', id, url: `https://fdc.nal.usda.gov/food-details/${id}/nutrients` };
  }
  if (kind === 'cofid') return { table: 'CoFID 2021 (UK)', id, url: null };
  if (kind === 'afcd') return { table: 'AFCD Release 3 (Australia)', id, url: null };
  if (kind === 'taco') return { table: 'TACO 4ª ed. (Brasil)', id, url: null };
  if (kind === 'off' && /^\d+$/.test(id)) return { table: 'Open Food Facts', id, url: `https://world.openfoodfacts.org/product/${id}` };
  return null;
}
