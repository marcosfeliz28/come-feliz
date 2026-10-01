import { describe, expect, it } from "vitest";
import { extractText, resolveEffort } from "../src/ai/analyze";
import { cleanNumber, cleanString, MAX_ITEMS, sanitizeAnalysis } from "../src/ai/sanitize";

describe("AI output sanitization", () => {
  it("keeps a well-formed answer and rounds numbers to 1 decimal", () => {
    const res = sanitizeAnalysis({
      items: [
        {
          name: "  Arroz   blanco ",
          portion: "1 taza",
          grams: 160.04,
          calories: 208.26,
          protein: 4.349,
          carbs: 45,
          fat: 0.46,
          confidence: "medium",
        },
      ],
      notes: " Aceite no visible. ",
    });
    expect(res).toEqual({
      items: [
        {
          name: "Arroz blanco",
          portion: "1 taza",
          grams: 160,
          calories: 208.3,
          protein: 4.3,
          carbs: 45,
          fat: 0.5,
          confidence: "medium",
        },
      ],
      notes: "Aceite no visible.",
    });
  });

  it("clamps numbers to sane ranges and fixes bad values", () => {
    const res = sanitizeAnalysis({
      items: [
        { name: "X", portion: 3, grams: "150.04", calories: 1e9, protein: "12.34", carbs: NaN, fat: null, confidence: "very" },
      ],
      notes: 42,
    })!;
    expect(res.items[0]).toEqual({
      name: "X",
      portion: "",
      grams: 150,
      calories: 10000,
      protein: 12.3,
      carbs: 0,
      fat: 0,
      confidence: "low",
      // 10000 kcal in 150 g is denser than pure fat (V10 coherence check).
      check: "inconsistent",
    });
    expect(res.notes).toBe("");
  });

  it("drops items with grams <= 0 or non-numeric grams", () => {
    const res = sanitizeAnalysis({
      items: [
        { name: "Negativo", grams: -5, calories: 100 },
        { name: "Cero", grams: 0, calories: 100 },
        { name: "Casi cero", grams: 0.04, calories: 100 },
        { name: "NaN", grams: "abc", calories: 100 },
        { name: "Infinito", grams: Infinity, calories: 100 },
        { name: "Sin gramos", calories: 100 },
        { name: "Enorme", grams: 1e12, calories: 100 },
        { name: "Bueno", grams: 80, calories: 100 },
      ],
      notes: "",
    })!;
    expect(res.items.map((i) => i.name)).toEqual(["Enorme", "Bueno"]);
    expect(res.items[0]!.grams).toBe(5000);
  });

  it("drops items without a name and caps the list", () => {
    const many = Array.from({ length: 40 }, (_, i) => ({ name: `Item ${i}`, grams: 10 }));
    const res = sanitizeAnalysis({ items: [{ name: "   " }, null, "x", ...many], notes: "" })!;
    expect(res.items).toHaveLength(MAX_ITEMS);
    expect(res.items[0]!.name).toBe("Item 0");
  });

  it("allows empty items with notes", () => {
    expect(sanitizeAnalysis({ items: [], notes: "No se ve comida en la foto." })).toEqual({
      items: [],
      notes: "No se ve comida en la foto.",
    });
  });

  it("rejects non-object output", () => {
    expect(sanitizeAnalysis(null)).toBeNull();
    expect(sanitizeAnalysis([])).toBeNull();
    expect(sanitizeAnalysis({ notes: "x" })).toBeNull();
  });

  it("truncates long strings without splitting emoji", () => {
    const s = cleanString("🍛".repeat(100), 10);
    expect(Array.from(s)).toHaveLength(10);
    expect(s.endsWith("…")).toBe(true);
    expect(cleanString("a\u0000b\n\tc", 20)).toBe("a b c");
  });

  it("cleanNumber handles edge cases", () => {
    expect(cleanNumber(Infinity, 100)).toBe(0);
    expect(cleanNumber(0.04, 100)).toBe(0);
    expect(cleanNumber(0.05, 100)).toBe(0.1);
    expect(cleanNumber(250, 100)).toBe(100);
  });
});

describe("Claude response helpers", () => {
  it("reads the text after the last fallback block", () => {
    expect(
      extractText([
        { type: "thinking" },
        { type: "text", text: '{"partial"' },
        { type: "fallback" },
        { type: "thinking" },
        { type: "text", text: '{"items":[],' },
        { type: "text", text: '"notes":""}' },
      ]),
    ).toBe('{"items":[],"notes":""}');
    expect(extractText([{ type: "text", text: " {} " }])).toBe("{}");
  });

  it("validates effort", () => {
    expect(resolveEffort("medium")).toBe("medium");
    expect(resolveEffort(" HIGH ")).toBe("high");
    expect(resolveEffort("turbo")).toBe("medium");
    expect(resolveEffort(undefined)).toBe("medium");
  });
});
