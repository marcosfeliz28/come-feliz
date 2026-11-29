/// <reference types="jest" />
/*
 * The Come Feliz exercise catalogue (src/data/exercises.json) keeps Spanish and English side by side. These checks
 * (revision of 29 November 2026) stop one language drifting away from the other or from the structured `equipment` field.
 * Known cases where the TEXT of both languages disagrees with the `equipment` field are listed in FIELD_ALLOWLIST;
 * they are doubts for the owner (see docs/REVISION_EJERCICIOS_2026-11-29.md), not fixes.
 */
type Lang = 'es' | 'en';
interface Entry {
  id: string;
  name: Record<Lang, string>;
  about: Record<Lang, string>;
  steps: Record<Lang, string[]>;
  tips: Record<Lang, string[]>;
  equipment: string;
  unilateral: boolean;
}

const EXERCISES = (require('../../data/exercises.json') as { exercises: Entry[] }).exercises;

const fold = (s: string): string => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const text = (e: Entry, l: Lang): string => fold([e.name[l], e.about[l], ...e.steps[l], ...e.tips[l]].join(' '));

/** Implements that are unambiguous in both languages ("barra" alone is not: it is also the pull-up bar). */
const TOKENS: Record<string, Record<Lang, RegExp>> = {
  dumbbell: { es: /mancuerna/, en: /dumbbell/ },
  kettlebell: { es: /pesas? rusas?|kettlebell/, en: /kettlebell/ },
  ezbar: { es: /barra (ez|z)\b/, en: /\bez[- ]?bar/ },
  smith: { es: /smith/, en: /smith/ },
  trx: { es: /\btrx\b|entrenador de suspension/, en: /\btrx\b|suspension trainer/ },
  resistanceBand: { es: /bandas? (circular(es)?|elastica(s)?|de bucle|de resistencia)|\bliga elastica/, en: /(loop|resistance|elastic) bands?\b/ },
};
/** Looser words, used only against the `equipment` field (ES "barra" is also the pull-up bar; "banda" is also a treadmill belt). */
const FIELD_WORDS: Record<string, Record<Lang, RegExp>> = {
  barbell: { es: /\bbarras?\b/, en: /\bbarbell|\bbars?\b/ },
  cable: { es: /polea|\bcables?\b/, en: /\bcables?\b|pulley/ },
  rings: { es: /\banillas?\b/, en: /\brings?\b/ },
  band: { es: /\bbandas?\b/, en: /\bbands?\b/ },
};
const has = (e: Entry, l: Lang, token: string): boolean => (TOKENS[token] ?? FIELD_WORDS[token])[l].test(text(e, l));

/** equipment field -> token both languages must mention. */
const FIELD_TOKEN: Record<string, string> = {
  dumbbell: 'dumbbell',
  kettlebell: 'kettlebell',
  ez_bar: 'ezbar',
  smith_machine: 'smith',
  suspension_trainer: 'trx',
  barbell: 'barbell',
  cable: 'cable',
  rings: 'rings',
  loop_band: 'band',
  resistance_band: 'band',
};

/**
 * ids whose texts (both languages, in agreement) differ from the `equipment` field. Reviewed, not changed:
 * - decline-bench-press: field says dumbbell, both texts say barbell (doubt: field or text?).
 * - glute-bridge-hold, single-leg-calf-raise: bodyweight, with a dumbbell only as an optional progression.
 * - cheat-curl, close-grip-lat-pulldown, reverse-grip-lat-pulldown: both texts say only "weight" / "bar" / "handle" (no barbell or cable word).
 */
const FIELD_ALLOWLIST: ReadonlySet<string> = new Set<string>([
  'decline-bench-press',
  'glute-bridge-hold',
  'single-leg-calf-raise',
  'cheat-curl',
  'close-grip-lat-pulldown',
  'reverse-grip-lat-pulldown',
]);

/** ES/EN parity exceptions: none. A new mismatch must be fixed in the minority language, not allowlisted. */
const PARITY_ALLOWLIST: ReadonlySet<string> = new Set<string>([]);

describe('exercises.json ES/EN parity', () => {
  it('has 609 entries with all text present in both languages', () => {
    expect(EXERCISES).toHaveLength(609);
    const bad: string[] = [];
    for (const e of EXERCISES) {
      for (const l of ['es', 'en'] as Lang[]) {
        if (!e.name?.[l]?.trim() || !e.about?.[l]?.trim()) bad.push(`${e.id}:${l}:name/about`);
        if (!Array.isArray(e.steps?.[l]) || e.steps[l].length === 0 || e.steps[l].some((s) => !s.trim())) bad.push(`${e.id}:${l}:steps`);
        if (!Array.isArray(e.tips?.[l]) || e.tips[l].length === 0 || e.tips[l].some((s) => !s.trim())) bad.push(`${e.id}:${l}:tips`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('has the same number of steps in Spanish and English', () => {
    const bad = EXERCISES.filter((e) => e.steps.es.length !== e.steps.en.length).map((e) => `${e.id}: ${e.steps.es.length} vs ${e.steps.en.length}`);
    expect(bad).toEqual([]);
  });

  it('names the same dumbbell / kettlebell / EZ bar / Smith / TRX / band implements in both languages', () => {
    const bad: string[] = [];
    for (const e of EXERCISES) {
      for (const token of Object.keys(TOKENS)) {
        if (has(e, 'es', token) !== has(e, 'en', token)) bad.push(`${e.id}: ${token} only in ${has(e, 'es', token) ? 'ES' : 'EN'}`);
      }
    }
    expect(bad.filter((b) => !PARITY_ALLOWLIST.has(b.split(':')[0]))).toEqual([]);
  });

  it('keeps the equipment field consistent with both texts', () => {
    const bad: string[] = [];
    for (const e of EXERCISES) {
      if (FIELD_ALLOWLIST.has(e.id)) continue;
      const need = FIELD_TOKEN[e.equipment];
      if (need) {
        for (const l of ['es', 'en'] as Lang[]) if (!has(e, l, need)) bad.push(`${e.id}: ${l} text lacks ${need} (field ${e.equipment})`);
      }
      if (e.equipment === 'none') {
        for (const l of ['es', 'en'] as Lang[]) for (const t of ['dumbbell', 'kettlebell', 'ezbar', 'smith', 'trx']) {
          if (has(e, l, t)) bad.push(`${e.id}: ${l} text mentions ${t} but field is none`);
        }
      }
    }
    expect(bad).toEqual([]);
  });
});
