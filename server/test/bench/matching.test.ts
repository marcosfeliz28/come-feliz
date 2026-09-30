import { describe, expect, it } from "vitest";
import { buildAliasIndex, canonicalName, matchItems, nameSimilarity, normalizeName, stem } from "../../bench/matching";

const sim = (a: string, b: string) => nameSimilarity(canonicalName(a), canonicalName(b));

describe("normalizeName", () => {
  it("drops case, accents, punctuation and small words", () => {
    expect(normalizeName("  Moro de Guandules!! ")).toBe("moro guandules");
    expect(normalizeName("Ñame con AJÍ")).toBe("name aji");
    expect(normalizeName("Chicharrón de pollo (frito)")).toBe("chicharron pollo frito");
    expect(normalizeName("")).toBe("");
  });

  it("folds plurals", () => {
    expect(stem("guandules")).toBe("guandul");
    expect(stem("tostones")).toBe("toston");
    expect(stem("habichuelas")).toBe("habichuela");
    expect(stem("aguacates")).toBe("aguacate");
    expect(stem("arroz")).toBe("arroz");
  });
});

describe("nameSimilarity", () => {
  it("treats spelling, accent and plural variants as the same food", () => {
    expect(sim("Tostón", "tostones")).toBe(1);
    expect(sim("Mangú", "mangu")).toBe(1);
    expect(sim("habichuelas guisadas", "Habichuela guisada")).toBe(1);
    expect(sim("Moro de guandules", "moro de guandul")).toBe(1);
  });

  it("gives partial names a match above the default threshold", () => {
    expect(sim("arroz", "arroz blanco")).toBeGreaterThanOrEqual(0.6);
    expect(sim("Habichuelas guisadas", "Habichuelas rojas guisadas")).toBeGreaterThanOrEqual(0.6);
    expect(sim("Ensalada verde", "Ensalada de lechuga")).toBeGreaterThanOrEqual(0.6);
  });

  it("ignores cooking words: same food matches, different foods do not", () => {
    expect(sim("Pollo guisado", "pollo frito")).toBe(1);
    expect(sim("Salami frito", "salami dominicano")).toBe(1);
    expect(sim("Huevo frito", "queso frito")).toBeLessThan(0.6);
    expect(sim("Pescado frito", "pollo frito")).toBeLessThan(0.6);
  });

  it("scores different foods low", () => {
    expect(sim("Arroz blanco", "pollo guisado")).toBeLessThan(0.3);
    expect(sim("Tostones", "plátano maduro frito")).toBeLessThan(0.3);
    expect(sim("Carne guisada", "pollo guisado")).toBeLessThan(0.3);
  });
});

describe("alias map", () => {
  const aliases = buildAliasIndex({
    "Moro de guandules": ["arroz con guandules", "rice with pigeon peas"],
    tostones: ["patacones"],
  });

  it("maps synonyms to the canonical name, ignoring case and accents", () => {
    expect(canonicalName("Arroz con Guandules", aliases)).toBe("moro guandules");
    expect(canonicalName("Rice with pigeon peas", aliases)).toBe("moro guandules");
    expect(canonicalName("Patacones", aliases)).toBe("tostones");
    expect(canonicalName("Aguacate", aliases)).toBe("aguacate");
  });

  it("lets synonyms that share no letters match", () => {
    expect(matchItems(["Moro de guandules"], ["Rice with pigeon peas"])).toHaveLength(0);
    expect(matchItems(["Moro de guandules"], ["Rice with pigeon peas"], { aliases })).toEqual([{ truthIndex: 0, predIndex: 0, score: 1 }]);
  });
});

describe("matchItems", () => {
  it("pairs each true food with its best prediction, one to one", () => {
    const pairs = matchItems(["Arroz blanco", "Pollo guisado"], ["pollo", "arroz", "ensalada verde"]);
    expect(pairs.map((p) => [p.truthIndex, p.predIndex])).toEqual([
      [0, 1],
      [1, 0],
    ]);
  });

  it("never uses a prediction twice and prefers the exact name", () => {
    expect(matchItems(["arroz"], ["arroz blanco", "Arroz"]).map((p) => p.predIndex)).toEqual([1]);
    const pairs = matchItems(["Pollo guisado", "Pollo frito"], ["pollo frito", "pollo guisado"]);
    expect(pairs.map((p) => [p.truthIndex, p.predIndex])).toEqual([
      [0, 1],
      [1, 0],
    ]);
  });

  it("respects the threshold", () => {
    expect(matchItems(["arroz blanco"], ["arroz"], { threshold: 0.9 })).toHaveLength(0);
    expect(matchItems(["arroz blanco"], ["arroz"], { threshold: 0.6 })).toHaveLength(1);
  });
});
