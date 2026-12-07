import { describe, expect, it } from "vitest";

import { brandWarnings, cleanByClient, cleanNote, cleanReplies, cleanTags, DEFAULT_REPLIES, fillReply, isClientId, needsAttention, QUIET_DAYS } from "../../coach-app/src/clientCare";

const DAY = 86_400_000;
const NOW = Date.UTC(2026, 10, 5, 12);

describe("Central: needsAttention", () => {
  it("puts unread clients first (oldest first), then quiet ones (longest first)", () => {
    const list = needsAttention(
      [
        { client: "a", lastAt: NOW - 1 * DAY, unread: 2 },
        { client: "b", lastAt: NOW - 3 * DAY, unread: 1 },
        { client: "c", lastAt: NOW - 10 * DAY, unread: 0 },
        { client: "d", lastAt: NOW - 20 * DAY, unread: 0 },
        { client: "e", lastAt: NOW - 2 * DAY, unread: 0 },
      ],
      {},
      NOW,
    );
    expect(list).toEqual([
      { client: "b", reason: "waiting", days: 3 },
      { client: "a", reason: "waiting", days: 1 },
      { client: "d", reason: "quiet", days: 20 },
      { client: "c", reason: "quiet", days: 10 },
    ]);
  });

  it("is quiet from exactly QUIET_DAYS days, and never for a thread without messages", () => {
    const list = needsAttention(
      [
        { client: "x", lastAt: NOW - QUIET_DAYS * DAY, unread: 0 },
        { client: "y", lastAt: NOW - (QUIET_DAYS * DAY - 1), unread: 0 },
        { client: "z", lastAt: null, unread: 0 },
      ],
      {},
      NOW,
    );
    expect(list.map((a) => a.client)).toEqual(["x"]);
  });

  it("leaves clients tagged «pausa» out of quiet, but not out of waiting", () => {
    const tags = { p: ["pausa"], q: ["pausa"] };
    const list = needsAttention(
      [
        { client: "p", lastAt: NOW - 30 * DAY, unread: 0 },
        { client: "q", lastAt: NOW - 30 * DAY, unread: 1 },
      ],
      tags,
      NOW,
    );
    expect(list).toEqual([{ client: "q", reason: "waiting", days: 30 }]);
  });

  it("does not count a clock in the future as negative days", () => {
    expect(needsAttention([{ client: "f", lastAt: NOW + DAY, unread: 1 }], {}, NOW)).toEqual([{ client: "f", reason: "waiting", days: 0 }]);
  });
});

describe("Central: notes, tags and saved replies", () => {
  it("cleans tags from text or a list", () => {
    expect(cleanTags(" Perder grasa,rodilla , ,PAUSA, rodilla")).toEqual(["perder grasa", "rodilla", "pausa"]);
    expect(cleanTags(["a", 3, "b"])).toEqual(["a", "b"]);
    expect(cleanTags({})).toEqual([]);
    expect(cleanTags(Array.from({ length: 20 }, (_, i) => `t${i}`))).toHaveLength(8);
    expect(cleanTags(["x".repeat(50)])[0]).toHaveLength(24);
  });

  it("limits notes and replies", () => {
    expect(cleanNote("  hola  ")).toBe("hola");
    expect(cleanNote(5)).toBe("");
    expect(cleanNote("a".repeat(5000))).toHaveLength(4000);
    expect(cleanReplies([" uno ", "", "uno", 7, "dos"])).toEqual(["uno", "dos"]);
    expect(cleanReplies("no")).toEqual([]);
    expect(cleanReplies(Array.from({ length: 40 }, (_, i) => `r${i}`))).toHaveLength(30);
  });

  it("fills {nombre} and tidies the spaces when there is no name", () => {
    expect(fillReply("¡Hola {nombre}! Bien, {Nombre}.", "Ana")).toBe("¡Hola Ana! Bien, Ana.");
    expect(fillReply("¡Hola {nombre}! Buen trabajo esta semana, {nombre}!", null)).toBe("¡Hola! Buen trabajo esta semana!");
  });

  it("starting replies follow the brand rules", () => {
    for (const r of DEFAULT_REPLIES) {
      expect(r).not.toMatch(/garantiz|suplement|nutricionista|médico de|transformación/i);
    }
  });

  it("warns about the brand rules, without blocking", () => {
    expect(brandWarnings("¡Resultados garantizados en 21 días!")).toEqual(["No prometas resultados garantizados."]);
    expect(brandWarnings("Toma este suplemento y soy nutricionista")).toHaveLength(2);
    expect(brandWarnings("Si te duele, consulta con tu médico.")).toEqual([]);
    expect(brandWarnings("¡Día 1! Vamos con todo.")).toEqual([]);
  });
});

describe("Central: client ids as keys of names, notes and tags (security audit of 7 December 2026)", () => {
  const ID = "cf_" + "A".repeat(43);

  it("accepts only an app user id", () => {
    expect(isClientId(ID)).toBe(true);
    expect(isClientId("cf_-_" + "b".repeat(41))).toBe(true);
    for (const bad of ["", "__proto__", "constructor", "toString", "cf_short", "cf_" + "A".repeat(44), " " + ID, ID + "\n", "cf_" + "A".repeat(42) + "/", 5, null, undefined, {}]) {
      expect(isClientId(bad), String(bad)).toBe(false);
    }
  });

  it("rebuilds a map read from the file with only valid ids and valid values, and a plain prototype", () => {
    const raw = JSON.parse(`{"__proto__": ["x"], "constructor": "y", "${ID}": ["a", "b"], "cf_short": ["z"], "cf_${"B".repeat(43)}": 7}`);
    const clean = cleanByClient(raw, (v) => (Array.isArray(v) ? cleanTags(v) : null));
    expect(Object.keys(clean)).toEqual([ID]);
    expect(clean[ID]).toEqual(["a", "b"]);
    expect(Object.getPrototypeOf(clean)).toBe(Object.prototype);
    expect(Array.isArray(Object.getPrototypeOf(clean))).toBe(false);
  });

  it("returns an empty map for anything that is not an object", () => {
    for (const raw of [null, undefined, "x", 5, [ID], true]) expect(cleanByClient(raw, (v) => v)).toEqual({});
  });
});
