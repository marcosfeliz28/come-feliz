import { en } from '../../i18n/en';
import { es } from '../../i18n/es';
import { capsWordWidth, cardTextColumn, coachScrollBottomInset, SERVICES_BUTTON_FALLBACK_HEIGHT, SERVICES_BUTTON_GAP, shouldStackCard } from '../coachLayout';

// Measured on the web build at 320 and 390 wide (audit of 28 Nov 2026): the words that broke were 14 and 9 letters long.
const ROLE = { text: 'Coach de fitness y de transformación', size: 16, tracking: 1.4 };
const BADGE = { text: 'Vista previa · contenido de ejemplo', size: 16, tracking: 1.6 };

describe('shouldStackCard', () => {
  it('stacks the coach card at 320 and keeps it in one row at 390', () => {
    expect(shouldStackCard(cardTextColumn(320, 20, 24, 72, 16), [ROLE])).toBe(true);
    expect(shouldStackCard(cardTextColumn(390, 20, 24, 72, 16), [ROLE])).toBe(false);
  });

  it('stacks the preview banner at 320 and keeps it in one row at 390', () => {
    expect(shouldStackCard(cardTextColumn(320, 20, 16, 96, 12, 12 + 20 + 2), [BADGE])).toBe(true);
    expect(shouldStackCard(cardTextColumn(390, 20, 16, 96, 12, 12 + 20 + 2), [BADGE])).toBe(false);
  });

  it('stacks sooner when the phone enlarges text', () => {
    const column = cardTextColumn(390, 20, 24, 72, 16);
    expect(shouldStackCard(column, [ROLE], 1)).toBe(false);
    expect(shouldStackCard(column, [ROLE], 1.3)).toBe(true);
  });

  it('measures the longest word, not the whole label', () => {
    expect(capsWordWidth('aa bbbbbb c', 16, 1)).toBe(capsWordWidth('bbbbbb', 16, 1));
    expect(shouldStackCard(Infinity, [ROLE])).toBe(false);
    expect(shouldStackCard(NaN, [ROLE])).toBe(false);
  });
});

describe('guide totals line', () => {
  // The unit stays with its number: only the spaces around «·» may break a line.
  const NBSP = ' ';
  for (const [lang, dict] of [['es', es], ['en', en]] as const) {
    it(`keeps each «letter number g» together in ${lang}`, () => {
      const text: string = dict.plans.guide.totals;
      for (const key of ['kcal', 'protein', 'carbs', 'fat']) {
        expect(text).toContain(`{{${key}}}${NBSP}`);
        expect(text).toMatch(new RegExp(`[PCGF]${NBSP}\\{\\{`));
      }
      expect(text.split(' · ')).toHaveLength(4);
      // No ordinary space inside a group.
      for (const group of text.split(' · ')) expect(group).not.toContain(' ');
    });
  }
});

describe('coachScrollBottomInset («Enviar chequeo» never glued to «Ver servicios»)', () => {
  it('uses the fallback height before measuring and never goes below the base padding', () => {
    expect(coachScrollBottomInset(null)).toBe(SERVICES_BUTTON_FALLBACK_HEIGHT + SERVICES_BUTTON_GAP);
    expect(coachScrollBottomInset(Number.NaN)).toBe(SERVICES_BUTTON_FALLBACK_HEIGHT + SERVICES_BUTTON_GAP);
    expect(coachScrollBottomInset(0, 200)).toBe(200);
  });
  it.each([79, 96.2, 131.4, 180])('covers a measured block of %p dp plus the gap (320/360/390 dp, large text)', (h) => {
    expect(coachScrollBottomInset(h)).toBeGreaterThanOrEqual(h + SERVICES_BUTTON_GAP);
  });
});
