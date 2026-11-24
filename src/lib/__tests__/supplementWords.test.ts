import batch01 from '../../data/supplements/batch-01.json';
import { FORBIDDEN, parseSupplements, USE_FORBIDDEN } from '../supplements';

const hits = (list: { label: string; re: RegExp }[], text: string) => list.filter((f) => f.re.test(text)).map((f) => f.label);

describe('forbidden words in supplement texts', () => {
  it.each(['previene', 'Previenen', 'prevenir', 'Prevents', 'preventing', 'Prevent'])('refuses "%s" in what people use it for', (word) => {
    expect(hits(USE_FORBIDDEN, `Ayuda a ${word} algo`)).toEqual(['prevention promise']);
  });

  it('keeps the prevention rule to the uses: the notes may quote the sources', () => {
    expect(hits(FORBIDDEN, 'NCCIH says it has not been shown to prevent dementia')).toEqual([]);
    expect(FORBIDDEN.map((f) => f.label)).not.toContain('prevention promise');
  });

  it.each(['diariamente', 'daily dose', 'daily doses'])('refuses dose wording such as "%s"', (text) => {
    expect(hits(FORBIDDEN, `Se toma ${text} con comida`)).toContain('dose wording');
  });
});

describe('batch-01 with the new rules', () => {
  const parsed = parseSupplements(batch01);

  it('still parses all 50 entries', () => {
    expect(parsed).toHaveLength(50);
  });

  it('has no promise of prevention in its uses', () => {
    for (const s of parsed) {
      for (const line of [...s.usedFor.es, ...s.usedFor.en]) {
        expect(hits(USE_FORBIDDEN, line)).toEqual([]);
      }
    }
  });

  it('reads berberine as limited evidence, with a cautious note', () => {
    const berberine = parsed.find((s) => s.id === 'berberine')!;
    expect(berberine.evidence).toBe('limitada');
    expect(berberine.evidenceNote.es).toMatch(/limitada/);
    expect(berberine.evidenceNote.en).toMatch(/limited/);
  });
});
