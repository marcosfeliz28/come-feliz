import { Appearance } from 'react-native';

import { resolveScheme } from '../lib/appearance';
import { getAppearance, palettes, type Colors } from './index';

/**
 * «Retos y planes» used to have its own dark violet theme (the «galaxia»). On 25 November 2026 it was
 * removed (docs/PLAN_REDISENO_AUDITORIA.md, phase 1): the area now wears the app's own tokens
 * (src/theme/index.ts), light and dark. This module keeps the names the area's components already use
 * (`galaxy.card`, `ACCENTS.food`...) but every value is read from the app palette of the phone's
 * current scheme each time it is used, so no screen of the area has a color of its own.
 * Text pairs are the app's own and are measured in src/theme/__tests__/contrast.test.ts.
 */
const current = (): Colors => (resolveScheme(getAppearance(), Appearance.getColorScheme()) === 'dark' ? palettes.dark : palettes.light);

/** The area's names for the app's tokens. Getters: they follow the scheme at the moment of use. */
export const galaxy = {
  get bg() {
    return current().background;
  },
  get card() {
    return current().surface;
  },
  /** Secondary buttons, unselected chips, inputs. */
  get raised() {
    return current().surfaceAlt;
  },
  get border() {
    return current().border;
  },
  get text() {
    return current().text;
  },
  get textMuted() {
    return current().textMuted;
  },
  /** Meaning of the colors: food, exercise, health/water/progress, motivation. */
  get food() {
    return current().primary;
  },
  get move() {
    return current().success;
  },
  get moveText() {
    return current().success;
  },
  get health() {
    return current().water;
  },
  get healthText() {
    return current().water;
  },
  get gold() {
    return current().warningText;
  },
  get button() {
    return current().primary;
  },
  get onButton() {
    return current().onPrimary;
  },
  /** A chosen option (Secado/Aumento, a portion): the primary action color, with its own text color. */
  get chosen() {
    return current().primary;
  },
};

export type GalaxyAccent = 'food' | 'move' | 'health' | 'gold';

type Accent = { line: string; soft: string; text: string };

function accent(pick: (c: Colors) => { line: string; soft: string }): Accent {
  return {
    get line() {
      return pick(current()).line;
    },
    get soft() {
      return pick(current()).soft;
    },
    get text() {
      return current().text;
    },
  };
}

/** Each accent: its line color, a soft background and a text color readable on that background. */
export const ACCENTS: Record<GalaxyAccent, Accent> = {
  food: accent((c) => ({ line: c.primary, soft: c.primarySoft })),
  move: accent((c) => ({ line: c.success, soft: c.surfaceAlt })),
  health: accent((c) => ({ line: c.water, soft: c.waterSoft })),
  gold: accent((c) => ({ line: c.warningText, soft: c.surfaceAlt })),
};

/** Cards 20, controls 16 (the plan's corners). */
export const galaxyRadius = { card: 20, control: 16 } as const;
