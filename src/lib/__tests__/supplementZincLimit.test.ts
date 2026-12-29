/// <reference types="jest" />
import { allSupplements } from '../supplementCatalog';

const HC = 'https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/dietary-reference-intakes/tables/reference-values-elements.html';

it('every single-ingredient zinc sheet states the 40 mg adult upper limit and links its source', () => {
  const zinc = allSupplements().filter((s) => /^zinc(-|$)/.test(s.id));
  expect(zinc.map((s) => s.id).sort()).toEqual(['zinc', 'zinc-bisglycinate', 'zinc-citrate', 'zinc-gluconate', 'zinc-lozenges', 'zinc-picolinate', 'zinc-sulfate']);
  for (const s of zinc) {
    expect(s.dose?.text.es).toMatch(/[Ll]ímite superior.*40 mg al día/);
    expect(s.dose?.text.en).toMatch(/[Uu]pper limit.*40 mg per day/);
    expect(s.sources.map((x) => x.url)).toContain(HC);
  }
});

it('a zinc amount over that limit says so next to it', () => {
  for (const s of allSupplements().filter((x) => ['zinc-citrate', 'zinc-sulfate', 'zinc-bisglycinate', 'zinc-lozenges'].includes(x.id))) {
    expect(s.dose?.text.es).toContain('supera');
    expect(s.dose?.text.en).toMatch(/\bover\b/);
  }
});

it('African mango amounts are attributed to the source, not given as an instruction', () => {
  const s = allSupplements().find((x) => x.id === 'african-wild-mango')!;
  expect(s.dose?.text.es).toMatch(/^Según la fuente/);
  expect(s.dose?.text.en).toMatch(/^According to the source/);
});

it('ZMA states the adult upper limit of each of its three nutrients', () => {
  const { es, en } = allSupplements().find((x) => x.id === 'zma')!.dose!.text;
  expect(es).toMatch(/Límites superiores.*zinc 40 mg; magnesio 350 mg.*vitamina B6 100 mg/);
  expect(en).toMatch(/Upper limits.*zinc 40 mg; magnesium 350 mg.*vitamin B6 100 mg/);
});
