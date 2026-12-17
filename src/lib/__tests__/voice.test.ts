import { interpretMeal, buildVoiceCatalog, VoiceCatalog, VoiceResult } from "../voice";

describe("voice", () => {
  // Helper: create minimal mock catalog
  function makeMockCatalog(): VoiceCatalog {
    return {
      entries: [],
      protectedPhrases: [],
      words: new Set(),
    };
  }

  it("interpretMeal devuelve VoiceResult con items array", () => {
    const catalog = makeMockCatalog();
    const result = interpretMeal("comí pollo con arroz", catalog);
    expect(result).toHaveProperty("items");
    expect(Array.isArray(result.items)).toBe(true);
    expect(result).toHaveProperty("meal");
  });

  it("interpretMeal detecta meal breakfast", () => {
    const catalog = makeMockCatalog();
    const result = interpretMeal("para el desayuno comí huevos", catalog);
    expect(result.meal).toBe("breakfast");
  });

  it("interpretMeal devuelve UNKNOWN meal si no hay cue", () => {
    const catalog = makeMockCatalog();
    const result = interpretMeal("hola mundo", catalog);
    expect(result.meal).toBeNull();
  });

  it("buildVoiceCatalog devuelve catálogo válido", () => {
    const catalog = buildVoiceCatalog([], [], "es");
    expect(catalog).toHaveProperty("entries");
    expect(Array.isArray(catalog.entries)).toBe(true);
    expect(catalog).toHaveProperty("protectedPhrases");
    expect(Array.isArray(catalog.protectedPhrases)).toBe(true);
    expect(catalog).toHaveProperty("words");
    expect(catalog.words instanceof Set).toBe(true);
  });
});