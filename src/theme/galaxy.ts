/**
 * The «Retos y planes» style (ChatGPT's proposal, revision 2, approved by the owner on 4 October 2026;
 * docs/AUDITORIA.md). Always dark, whatever the phone's theme: it is the look of that area only, and the
 * rest of the app keeps its own palette. Text pairs measured with the WCAG formula, all at least 4.5:1:
 * text on card 15.5:1, muted on card 9.8:1, white on the button 5.6:1, coral on the background 8.5:1,
 * the soft pills 9.5–11.4:1 and light violet on card 7.2:1 (the base violet is only for shapes).
 */
export const galaxy = {
  bg: '#090B18',
  /** The blue and graphite glows of the background. */
  glowTop: '#1D2443',
  glowSide: '#242130',
  card: '#191D2C',
  /** Secondary buttons, unselected chips, inputs. */
  raised: '#242B3B',
  bar: '#111624',
  border: '#394052',
  text: '#F7F5FF',
  textMuted: '#C4C4D9',
  /** Meaning of the colors: food, exercise, health/water/progress, motivation. */
  food: '#FF8A63',
  move: '#9B6BFF',
  moveText: '#B39BFF',
  health: '#2DD4BF',
  healthText: '#5EEAD4',
  gold: '#FFC857',
  button: '#B83E24',
  onButton: '#FFFFFF',
  /** A chosen option (Secado/Aumento, a portion): white on it is 9.6:1. */
  chosen: '#713222',
} as const;

export type GalaxyAccent = 'food' | 'move' | 'health' | 'gold';

/** Each accent: its line color, a soft background and a text color readable on that background. */
export const ACCENTS: Record<GalaxyAccent, { line: string; soft: string; text: string }> = {
  food: { line: galaxy.food, soft: '#302521', text: '#FFD0B9' },
  move: { line: galaxy.move, soft: '#2B243D', text: '#D8C7FF' },
  health: { line: galaxy.health, soft: '#1C3333', text: '#A3EBDF' },
  gold: { line: galaxy.gold, soft: '#33291A', text: '#FFE3A3' },
};

/** Cards 23, controls 16 (the proposal's corners). */
export const galaxyRadius = { card: 23, control: 16 } as const;
