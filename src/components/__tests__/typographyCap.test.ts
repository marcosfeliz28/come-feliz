import { applyTextSize, type } from '../../theme';
import { maxMultiplierFor } from '../typography';

/** Per-role cap of the phone's text size (docs/LEVANTAMIENTO-TIPOGRAFIA.md §3.4). */
describe('maxMultiplierFor', () => {
  afterEach(() => applyTextSize('normal'));

  it('lets body, labels, captions and section titles grow to 1.5', () => {
    for (const role of ['body', 'bodySmall', 'label', 'caption', 'button', 'subtitle', 'title', 'h2', 'numMd'] as const) {
      expect([role, maxMultiplierFor(type[role])]).toEqual([role, 1.5]);
    }
    expect(maxMultiplierFor(undefined)).toBe(1.5);
  });

  it('caps h1, display, num-lg and overlines at 1.25, at every text size', () => {
    for (const size of ['small', 'normal', 'large', 'xlarge'] as const) {
      applyTextSize(size);
      for (const role of ['h1', 'display', 'numLg', 'overline'] as const) expect([size, role, maxMultiplierFor([{ color: 'red' }, type[role]])]).toEqual([size, role, 1.25]);
      expect(maxMultiplierFor(type.h2)).toBe(1.5);
    }
  });
});
