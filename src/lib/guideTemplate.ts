import type { GuideMeal, RoutineItem } from './guideExample';
import { parseDayTip, type DayTip } from './guideTips';
import type { MealType } from './types';

/*
 * The 28-day challenge (owner, 7 Dec 2026; it was 21) as Marcos writes it in his desktop program (docs/CENTRAL_COACH.md, batch C7): one day per
 * entry with its meals (built-in foods and grams) and its routine (the challenge's exercises with sets and
 * repetitions, seconds or minutes). The server publishes it signed with PLANS_SIGNING_KEY; the app checks the
 * signature and this shape before using it instead of the example (guideExample.ts). «Aumento» is derived from
 * these days as before (more of the same), unless the template brings its own.
 */

export const TEMPLATE_DAYS = 28;
/**
 * A challenge published before it lasted 28 days has 21: the app no longer accepts it (it falls back to the example) and
 * the Central opens it with days 22 to 28 filled from the example, for Marcos to review and publish again.
 */
export const LEGACY_TEMPLATE_DAYS = 21;
export const TEMPLATE_SIGNED_PREFIX = 'come-feliz/guide-template/v1';
const MEALS: readonly MealType[] = ['breakfast', 'lunch', 'snack', 'dinner'];

/**
 * `tip`: the day's short tip (ES and EN, at most TIP_MAX_CHARS each; guideTips.ts), shown at the top of the day and sent as the
 * 8:00 notification (retoTips.ts). `tipBulk`: Aumento's tip for this day when the template has no `bulk` of its own (Aumento is
 * then derived from these days). Both optional: a challenge published before tips existed stays valid, without tips.
 */
export type TemplateDay = { rest: boolean; meals: GuideMeal[]; routine: RoutineItem[]; tip?: DayTip; tipBulk?: DayTip };
/**
 * `messages`: Marcos's message for each day (coaching improvement 3, «mensajes automáticos»), TEMPLATE_DAYS entries, '' for a day
 * without one. The phone shows it on that day of the challenge, without Marcos having to be online.
 */
export type GuideTemplate = { v: 1; id: string; title: string; cut: TemplateDay[]; bulk?: TemplateDay[]; messages?: string[] };

export const TEMPLATE_MESSAGE_CHARS = 600;

export type TemplateCatalog = { foods: ReadonlySet<string>; exercises: ReadonlySet<string> };

const fail = (why: string): never => {
  throw new Error(`bad_template:${why}`);
};

const isInt = (v: unknown, min: number, max: number): v is number => Number.isInteger(v) && (v as number) >= min && (v as number) <= max;

function parseDay(raw: unknown, i: number, cat: TemplateCatalog): TemplateDay {
  if (!raw || typeof raw !== 'object') return fail(`day${i}`);
  const d = raw as Record<string, unknown>;
  if (typeof d.rest !== 'boolean' || !Array.isArray(d.meals) || !Array.isArray(d.routine)) return fail(`day${i}`);
  const seen = new Set<string>();
  const meals = d.meals.map((m, j): GuideMeal => {
    const meal = (m ?? {}) as Record<string, unknown>;
    if (typeof meal.meal !== 'string' || !(MEALS as readonly string[]).includes(meal.meal) || seen.has(meal.meal)) fail(`day${i}.meal${j}`);
    seen.add(meal.meal as string);
    if (!Array.isArray(meal.items) || meal.items.length === 0 || meal.items.length > 12) fail(`day${i}.meal${j}.items`);
    return {
      meal: meal.meal as MealType,
      items: (meal.items as unknown[]).map((it, k) => {
        const item = (it ?? {}) as Record<string, unknown>;
        if (typeof item.food !== 'string' || !cat.foods.has(item.food)) fail(`day${i}.meal${j}.food${k}`);
        if (!isInt(item.grams, 1, 1000)) fail(`day${i}.meal${j}.grams${k}`);
        return { food: item.food as string, grams: item.grams as number };
      }),
    };
  });
  if (meals.length === 0 || meals.length > 4) fail(`day${i}.meals`);
  if (d.routine.length > 12) fail(`day${i}.routine`);
  const routine = d.routine.map((r, j): RoutineItem => {
    const it = (r ?? {}) as Record<string, unknown>;
    if (typeof it.exercise !== 'string' || !cat.exercises.has(it.exercise)) fail(`day${i}.exercise${j}`);
    if (!isInt(it.sets, 1, 10)) fail(`day${i}.sets${j}`);
    const amounts = [it.reps, it.seconds, it.minutes].filter((v) => v !== undefined);
    if (amounts.length !== 1) fail(`day${i}.amount${j}`);
    const out: RoutineItem = { exercise: it.exercise as string, sets: it.sets as number };
    if (it.reps !== undefined) out.reps = isInt(it.reps, 1, 100) ? it.reps : fail(`day${i}.reps${j}`);
    if (it.seconds !== undefined) out.seconds = isInt(it.seconds, 5, 600) ? it.seconds : fail(`day${i}.seconds${j}`);
    if (it.minutes !== undefined) out.minutes = isInt(it.minutes, 1, 120) ? it.minutes : fail(`day${i}.minutes${j}`);
    if (it.perSide === true) out.perSide = true;
    return out;
  });
  const tip = parseDayTip(d.tip);
  if (tip === null) fail(`day${i}.tip`);
  const tipBulk = parseDayTip(d.tipBulk);
  if (tipBulk === null) fail(`day${i}.tipBulk`);
  return {
    rest: d.rest,
    meals: meals.sort((a, b) => MEALS.indexOf(a.meal) - MEALS.indexOf(b.meal)),
    routine,
    ...(tip ? { tip } : {}),
    ...(tipBulk ? { tipBulk } : {}),
  };
}

function parseDays(raw: unknown, cat: TemplateCatalog, field: string): TemplateDay[] {
  if (!Array.isArray(raw) || raw.length !== TEMPLATE_DAYS) return fail(field);
  return raw.map((d, i) => parseDay(d, i + 1, cat));
}

/** The template, checked against the foods and exercises this app knows; throws saying which part is wrong. */
export function parseGuideTemplate(raw: unknown, cat: TemplateCatalog): GuideTemplate {
  if (!raw || typeof raw !== 'object') return fail('template');
  const t = raw as Record<string, unknown>;
  if (t.v !== 1) fail('version');
  if (typeof t.id !== 'string' || !/^[a-z0-9-]{3,40}$/.test(t.id)) fail('id');
  if (typeof t.title !== 'string' || t.title.trim() === '' || t.title.length > 80) fail('title');
  const cut = parseDays(t.cut, cat, 'cut');
  const bulk = t.bulk === undefined ? undefined : parseDays(t.bulk, cat, 'bulk');
  const messages = t.messages === undefined ? undefined : parseMessages(t.messages);
  return { v: 1, id: t.id as string, title: (t.title as string).trim(), cut, ...(bulk ? { bulk } : {}), ...(messages ? { messages } : {}) };
}

/** TEMPLATE_DAYS texts ('' = no message that day); left out when every day is empty. */
function parseMessages(raw: unknown): string[] | undefined {
  if (!Array.isArray(raw) || raw.length !== TEMPLATE_DAYS) return fail('messages');
  const out = raw.map((m, i) => {
    if (typeof m !== 'string' || m.length > TEMPLATE_MESSAGE_CHARS) return fail(`message${i + 1}`);
    return m.trim();
  });
  return out.some(Boolean) ? out : undefined;
}

/** The exact text the server signs: the prefix and the template's JSON as published (byte for byte). */
export const templateSignedText = (body: string) => `${TEMPLATE_SIGNED_PREFIX}\n${body}`;

/**
 * A challenge published when it lasted LEGACY_TEMPLATE_DAYS (21) days, made TEMPLATE_DAYS long with the missing days (and
 * Aumento's, if it has its own) taken from `example`, and no message on them; null when `raw` is not such a challenge. It
 * is only a starting point for the Central: the result still goes through parseGuideTemplate and must be published again.
 */
export function extendLegacyTemplate(raw: unknown, example: GuideTemplate): unknown {
  if (typeof raw !== 'object' || raw === null) return null;
  const t = raw as Record<string, unknown>;
  if (!Array.isArray(t.cut) || t.cut.length !== LEGACY_TEMPLATE_DAYS) return null;
  const pad = <T,>(days: readonly T[], from: readonly T[]): T[] => [...days, ...from.slice(days.length, TEMPLATE_DAYS)];
  return {
    ...t,
    cut: pad(t.cut, example.cut),
    ...(Array.isArray(t.bulk) ? { bulk: pad(t.bulk, example.bulk ?? example.cut) } : {}),
    ...(Array.isArray(t.messages) ? { messages: [...t.messages, ...Array.from({ length: TEMPLATE_DAYS - t.messages.length }, () => '')] } : {}),
  };
}

/**
 * The Central's starting point for a challenge published before the daily tips existed (no tip on any day): every day gets the
 * example's for that day (Secado's `tip`, Aumento's `tipBulk`, or the own Aumento day's `tip`), for Marcos to review before he
 * publishes again. `filled`: how many tips came from the example. The phone never does this: it shows only published tips.
 */
export function fillTipsFromExample(t: GuideTemplate, example: GuideTemplate): { template: GuideTemplate; filled: number } {
  // Published with tips: left as Marcos wrote it (a tip he cleared on purpose does not come back).
  if (t.cut.some((d) => d.tip || d.tipBulk) || t.bulk?.some((d) => d.tip)) return { template: t, filled: 0 };
  let filled = 0;
  const take = (tip: DayTip | undefined) => {
    if (tip) filled++;
    return tip;
  };
  const cut = t.cut.map((d, i): TemplateDay => {
    const ex = example.cut[i];
    const tip = d.tip ?? take(ex?.tip);
    const tipBulk = t.bulk ? d.tipBulk : (d.tipBulk ?? take(ex?.tipBulk ?? example.bulk?.[i]?.tip));
    return { ...d, ...(tip ? { tip } : {}), ...(tipBulk ? { tipBulk } : {}) };
  });
  const bulk = t.bulk?.map((d, i): TemplateDay => {
    const tip = d.tip ?? take(example.bulk?.[i]?.tip);
    return { ...d, ...(tip ? { tip } : {}) };
  });
  return { template: { ...t, cut, ...(bulk ? { bulk } : {}) }, filled };
}
