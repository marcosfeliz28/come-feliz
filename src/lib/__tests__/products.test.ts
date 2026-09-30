/// <reference types="jest" />
/*
 * Barcode lookup: our server first (USDA Branded Foods + Open Food Facts copy), then Open Food Facts
 * when the server doesn't have the product, isn't set up or can't be reached.
 */
import { parseReference } from '../dataSources';
import { lookupBarcode, resetServerSkip, serverProductToItem } from '../products';

jest.mock('../../config', () => ({ API_URL: 'https://api.test', OFF_USER_AGENT: 'ComeFeliz-test' }));

const COKE = {
  code: '049000028904',
  name: 'Coca-Cola Fridge Pack Cans, 12 fl oz, 12 Pack',
  brand: 'Coca-Cola',
  per100g: { kcal: 39, protein: 0, carbs: 10.6, fat: 0, sugar: 10.6, sodium: 13 },
  serving: { label: '1 Can', grams: 355 },
  source: 'usda',
  ref: '2182832',
};

const OFF_PRODUCT = {
  status: 1,
  product: { code: '049000028904', product_name: 'Coca-Cola (OFF)', nutriments: { 'energy-kcal_100g': 42, proteins_100g: 0, carbohydrates_100g: 10.6, fat_100g: 0 } },
};

type Reply = { status: number; body?: unknown } | Error;

function mockFetch(server: Reply, off: Reply = { status: 200, body: OFF_PRODUCT }) {
  const calls: string[] = [];
  globalThis.fetch = jest.fn(async (url: string) => {
    calls.push(url);
    const reply = url.startsWith('https://api.test/') ? server : off;
    if (reply instanceof Error) throw reply;
    return { ok: reply.status >= 200 && reply.status < 300, status: reply.status, json: async () => reply.body } as Response;
  }) as unknown as typeof fetch;
  return calls;
}

beforeEach(() => resetServerSkip());

describe('server product → food', () => {
  it('a USDA label product: its own key, the serving of the label and its USDA record', () => {
    const item = serverProductToItem(COKE, '049000028904', '1 porción');
    expect(item).toEqual({
      key: 'brand:049000028904',
      source: 'brand',
      name: COKE.name,
      brand: 'Coca-Cola',
      barcode: '049000028904',
      per100g: { kcal: 39, protein: 0, carbs: 10.6, fat: 0, sugar: 10.6, sodium: 13 },
      servings: [
        { label: '1 porción (1 Can)', grams: 355 },
        { label: '100 g', grams: 100 },
      ],
      reference: 'usda:2182832',
    });
    expect(parseReference(item?.reference)?.url).toBe('https://fdc.nal.usda.gov/food-details/2182832/nutrients');
  });

  it('an Open Food Facts product keeps the same key as when it comes from Open Food Facts directly', () => {
    const item = serverProductToItem({ ...COKE, source: 'off', ref: '0049000028904', serving: null }, '049000028904', '1 porción');
    expect(item).toMatchObject({ key: 'off:049000028904', source: 'off', reference: 'off:0049000028904', servings: [{ label: '100 g', grams: 100 }] });
    expect(parseReference(item?.reference)).toEqual({ table: 'Open Food Facts', id: '0049000028904', url: 'https://world.openfoodfacts.org/product/0049000028904' });
  });

  it('ignores an answer without a name or with impossible values', () => {
    expect(serverProductToItem({ ...COKE, name: ' ' }, '1', 'x')).toBeNull();
    expect(serverProductToItem({ ...COKE, per100g: { ...COKE.per100g, fat: -1 } }, '1', 'x')).toBeNull();
    expect(serverProductToItem({ ...COKE, source: 'other' }, '1', 'x')).toBeNull();
  });
});

describe('lookupBarcode', () => {
  it('uses the server when it has the product (Open Food Facts is not asked)', async () => {
    const calls = mockFetch({ status: 200, body: { product: COKE } });
    const item = await lookupBarcode('049000028904', 'es', '1 porción');
    expect(item?.source).toBe('brand');
    expect(calls).toEqual(['https://api.test/v1/products/049000028904']);
  });

  it('asks Open Food Facts when the server does not have it, and keeps asking the server next time', async () => {
    const calls = mockFetch({ status: 404, body: { error: 'product_not_found' } });
    expect((await lookupBarcode('049000028904', 'es', '1 porción'))?.name).toBe('Coca-Cola (OFF)');
    await lookupBarcode('049000028904', 'es', '1 porción');
    expect(calls.filter((u) => u.startsWith('https://api.test/'))).toHaveLength(2);
    expect(calls.filter((u) => u.includes('openfoodfacts'))).toHaveLength(2);
  });

  it('when the server is not set up or down, falls back and skips it for a while', async () => {
    for (const failure of [{ status: 503, body: { error: 'products_unavailable' } }, new TypeError('Network request failed')]) {
      resetServerSkip();
      const calls = mockFetch(failure);
      expect((await lookupBarcode('049000028904', 'es', '1 porción'))?.source).toBe('off');
      expect((await lookupBarcode('049000028904', 'es', '1 porción'))?.source).toBe('off');
      expect(calls.filter((u) => u.startsWith('https://api.test/'))).toHaveLength(1);
    }
  });

  it('returns null when nobody has it', async () => {
    mockFetch({ status: 404 }, { status: 200, body: { status: 0 } });
    expect(await lookupBarcode('3012345678902', 'es', '1 porción')).toBeNull();
  });
});
