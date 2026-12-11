import { applyTextSize, type } from '../../theme';
import { cappedLineHeight, darkSmallText, maxMultiplierFor } from '../typography';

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

describe('darkSmallText (dark mode, §3.8)', () => {
  it('lightens small text one weight step and loosens it 0.01 em', () => {
    expect(darkSmallText({ fontSize: 13, fontWeight: '600' })).toEqual({ letterSpacing: 0.13 });
    expect(darkSmallText([{ fontSize: 12 }, { fontWeight: '700', letterSpacing: 0.12 }])).toEqual({ fontWeight: '600', letterSpacing: 0.24 });
    expect(darkSmallText({ fontSize: 12 })).toEqual({ letterSpacing: 0.12 });
    expect(darkSmallText({ fontSize: 14 })).toBeNull(); // above the 13 body
  });

  it('leaves larger text alone, so the bottom bar labels (16 or more) never change', () => {
    expect(darkSmallText({ fontSize: 16, fontWeight: '700', letterSpacing: -0.48 })).toBeNull();
    expect(darkSmallText(type.h1)).toBeNull();
    expect(darkSmallText(undefined)).toBeNull();
  });
});

describe('cappedLineHeight (the line follows the capped glyph size)', () => {
  it('leaves the line alone up to the cap', () => {
    expect(cappedLineHeight({ fontSize: 14, lineHeight: 20 }, 1.5, 1)).toBeUndefined();
    expect(cappedLineHeight({ fontSize: 14, lineHeight: 20 }, 1.5, 1.5)).toBeUndefined();
    expect(cappedLineHeight({ fontSize: 14 }, 1.5, 2)).toBeUndefined();
  });

  it('at 2.0 the drawn line (value x font scale) is the base x the cap: 1.5 body, 1.25 large', () => {
    expect(cappedLineHeight({ lineHeight: 20 }, 1.5, 2)! * 2).toBeCloseTo(30);
    expect(cappedLineHeight([{ lineHeight: 40 }], 1.25, 2)! * 2).toBeCloseTo(50);
    expect(cappedLineHeight({ lineHeight: 20 }, 1.5, 1.7)! * 1.7).toBeCloseTo(30);
  });
});
