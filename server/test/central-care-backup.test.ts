import { describe, expect, it } from "vitest";

import { CARE_BACKUP_KIND, careCounts, cleanCare, openCare, sealCare, type CareData } from "../../coach-app/src/careBackup";
import { createCoachKeys } from "../../coach-app/src/core";
import { backupSecret, restoreSecret } from "../../src/lib/e2e";
import { randomBytes } from "node:crypto";

/* L3-29: the encrypted copy of the Central's notes and drafts, with a recovery rehearsal on invented data. */

const random = (n: number) => new Uint8Array(randomBytes(n));
const N = 2 ** 14; // fast in tests; the Central uses BACKUP_SCRYPT_N
const id = (n: number) => `cf_${String(n).padStart(43, "b")}`;
const PHRASE = "una frase de prueba larga";

function invented(): CareData {
  return {
    names: { [id(1)]: "Cliente Prueba Uno", [id(2)]: "Cliente Prueba Dos" },
    notes: { [id(1)]: "Rodilla derecha: sin saltos. Le gusta el mangú." },
    tags: { [id(1)]: ["rodilla", "perder grasa"], [id(2)]: ["pausa"] },
    replies: ["¡Hola {nombre}! Ya vi tu mensaje.", "Recuerda tomar agua."],
    checkins: { [id(1)]: { seq: 12, week: "2026-11-30", at: 1_764_000_000_000, reviewedSeq: 12 } },
    drafts: {
      "svc_prueba_0001": { title: "Plan de prueba", notes: "", weeks: "4", days: [{ label: "Día 1", meals: { Desayuno: "Mangú — 150 g", Almuerzo: "", Merienda: "", Cena: "" }, exercises: "Sentadilla 3x12", note: "Nota inventada" }] },
    },
  };
}

describe("L3-29: copy of notes and drafts", () => {
  it("rehearsal: save, restore with the right phrase, everything comes back the same", () => {
    const data = invented();
    const file = sealCare(data, PHRASE, random, 1_765_000_000_000, N);
    expect(file).toMatchObject({ kind: CARE_BACKUP_KIND, v: 1, createdAt: 1_765_000_000_000, counts: { names: 2, notes: 1, tags: 2, replies: 2, drafts: 1 } });
    const text = JSON.stringify(file, null, 2);
    // Nothing readable in the file: no names, notes or drafts in clear.
    for (const secret of ["Cliente Prueba", "Rodilla", "mangú", "Plan de prueba", id(1)]) expect(text).not.toContain(secret);
    expect(openCare(text, PHRASE)).toEqual(data);
  });

  it("a wrong phrase, a changed file or another file restore nothing", () => {
    const file = sealCare(invented(), PHRASE, random, 1, N);
    const text = JSON.stringify(file);
    expect(() => openCare(text, "otra frase de doce o más")).toThrow("bad_passphrase");
    const tampered = { ...file, box: { ...file.box, ct: file.box.ct.slice(0, -4) + (file.box.ct.endsWith("AAAA") ? "BBBB" : "AAAA") } };
    expect(() => openCare(JSON.stringify(tampered), PHRASE)).toThrow("bad_passphrase");
    // The key copy is not a copy of notes (and the other way round).
    const keyCopy = backupSecret("{}", PHRASE, random, N);
    expect(() => openCare(JSON.stringify(keyCopy), PHRASE)).toThrow("not_care_backup");
    expect(() => openCare("no es json", PHRASE)).toThrow("not_care_backup");
    expect(() => sealCare(invented(), "corta", random, 1, N)).toThrow("weak_passphrase");
  });

  it("the copy never carries a key, even if one is passed in by mistake", () => {
    const keys = createCoachKeys(random);
    const withKeys = { ...invented(), keys, signingSecret: keys.signingSecret } as unknown as CareData;
    const file = sealCare(withKeys, PHRASE, random, 1, N);
    const plain = restoreSecret(file.box, PHRASE);
    expect(plain).not.toContain(keys.signingSecret);
    expect(plain).not.toContain(keys.box.secretKey);
    expect(Object.keys(JSON.parse(plain)).sort()).toEqual(["checkins", "drafts", "names", "notes", "replies", "tags", "v"]);
  });

  it("an edited file is cleaned like settings.bin: no odd keys, limits kept", () => {
    const raw = {
      names: { [id(1)]: "Ana", __proto__: { x: 1 }, constructor: "y", cualquiera: "z" },
      notes: { [id(1)]: "n".repeat(10_000) },
      tags: { [id(1)]: "A, a, B" },
      replies: ["x", "x", 3],
      checkins: { [id(1)]: { seq: -4 } },
      drafts: { "../../malo": { days: [] }, svc_bueno_0001: { title: "T", notes: "", weeks: "4", days: Array.from({ length: 50 }, () => ({ label: "D" })) } },
    };
    const clean = cleanCare(raw);
    expect(Object.keys(clean.names)).toEqual([id(1)]);
    expect(clean.notes[id(1)]).toHaveLength(4000);
    expect(clean.tags[id(1)]).toEqual(["a", "b"]);
    expect(clean.replies).toEqual(["x"]);
    expect(clean.checkins).toEqual({});
    expect(Object.keys(clean.drafts)).toEqual(["svc_bueno_0001"]);
    expect(clean.drafts.svc_bueno_0001!.days).toHaveLength(31);
    expect(careCounts(clean).drafts).toBe(1);
  });
});

describe("L3-29: the Central's side", () => {
  it("restoring sets the current files aside first and leaves the key alone", async () => {
    const { readFileSync } = await import("node:fs");
    const main = readFileSync(new URL("../../coach-app/src/main.ts", import.meta.url), "utf8");
    const restore = main.slice(main.indexOf("handle('care:import'"), main.indexOf("handle('settings:server'"));
    expect(restore.indexOf("antes-de-restaurar")).toBeGreaterThan(0);
    expect(restore.indexOf("antes-de-restaurar")).toBeLessThan(restore.indexOf("writeProtected('settings.bin'"));
    expect(restore).not.toMatch(/keys\.bin|keys =/);
    expect(readFileSync(new URL("../../coach-app/src/preload.ts", import.meta.url), "utf8")).toMatch(/'care:export',\s*'care:import'/);
  });
});
