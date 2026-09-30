import { describe, expect, it } from "vitest";
import { CODE_ALPHABET, formatCode, generateCode, isWellFormedCode, normalizeCode } from "../src/lib/codes";

describe("coach codes", () => {
  it("alphabet has no ambiguous characters", () => {
    for (const ch of ["0", "O", "1", "I", "L"]) expect(CODE_ALPHABET).not.toContain(ch);
    expect(new Set(CODE_ALPHABET).size).toBe(CODE_ALPHABET.length);
  });

  it("generates well-formed MF-XXXX-XXXX codes", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 500; i++) {
      const { code, displayCode } = generateCode();
      expect(displayCode).toMatch(/^MF-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}$/);
      expect(code).toBe(displayCode.replace(/-/g, ""));
      expect(isWellFormedCode(code)).toBe(true);
      expect(normalizeCode(displayCode)).toBe(code);
      seen.add(code);
    }
    expect(seen.size).toBe(500);
  });

  it("normalizes case, spaces and dashes", () => {
    expect(normalizeCode("mf-ab7k-9qxz")).toBe("MFAB7K9QXZ");
    expect(normalizeCode("  MF AB7K 9QXZ ")).toBe("MFAB7K9QXZ");
    expect(normalizeCode("MF–AB7K—9QXZ")).toBe("MFAB7K9QXZ"); // en/em dashes from phone keyboards
    expect(normalizeCode("MFAB7K9QXZ")).toBe("MFAB7K9QXZ");
  });

  it("adds the MF prefix when only the 8 random characters are typed", () => {
    expect(normalizeCode("ab7k-9qxz")).toBe("MFAB7K9QXZ");
  });

  it("rejects malformed codes", () => {
    expect(isWellFormedCode("MFAB7K9QX")).toBe(false);
    expect(isWellFormedCode("MFAB7K9QX0")).toBe(false); // 0 not in alphabet
    expect(isWellFormedCode("XXAB7K9QXZ")).toBe(false);
    expect(isWellFormedCode("")).toBe(false);
  });

  it("formats normalized codes for display", () => {
    expect(formatCode("MFAB7K9QXZ")).toBe("MF-AB7K-9QXZ");
  });
});
