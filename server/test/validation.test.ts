import { describe, expect, it } from "vitest";
import { MAX_IMAGE_CHARS, sniffMediaType, validateAnalyzeBody } from "../src/lib/validation";

const b64 = (bytes: number[]) => btoa(String.fromCharCode(...bytes));
const JPEG = b64([0xff, 0xd8, 0xff, 0xe0, 0, 0x10, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1]);
const PNG = b64([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0x0d, 0x49, 0x48, 0x44, 0x52, 0, 0]);
const WEBP = b64([...Array.from("RIFF", (c) => c.charCodeAt(0)), 0x24, 0, 0, 0, ...Array.from("WEBPVP8 ", (c) => c.charCodeAt(0)), 0, 0]);
const GIF = b64([...Array.from("GIF89a", (c) => c.charCodeAt(0)), 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0]);

describe("analyze-photo body validation", () => {
  it("accepts a valid JPEG body", () => {
    expect(validateAnalyzeBody({ image: JPEG, mediaType: "image/jpeg", locale: "en" })).toEqual({
      ok: true,
      value: { image: JPEG, mediaType: "image/jpeg", locale: "en" },
    });
  });

  it("defaults the locale to Spanish", () => {
    const res = validateAnalyzeBody({ image: PNG, mediaType: "image/png" });
    expect(res.ok && res.value.locale).toBe("es");
    const res2 = validateAnalyzeBody({ image: PNG, mediaType: "image/png", locale: "fr" });
    expect(res2.ok && res2.value.locale).toBe("es");
  });

  it("detects the real type when the declared one is wrong", () => {
    const res = validateAnalyzeBody({ image: PNG, mediaType: "image/jpeg", locale: "es" });
    expect(res.ok && res.value.mediaType).toBe("image/png");
  });

  it("strips a data: prefix and line breaks", () => {
    const res = validateAnalyzeBody({
      image: `data:image/jpeg;base64,${JPEG.slice(0, 8)}\n${JPEG.slice(8)}`,
      mediaType: "image/jpeg",
    });
    expect(res.ok && res.value.image).toBe(JPEG);
  });

  it("rejects bad bodies with 400 bad_request", () => {
    const cases: unknown[] = [
      null,
      [],
      "x",
      {},
      { image: JPEG },
      { image: JPEG, mediaType: "image/gif" },
      { image: 123, mediaType: "image/jpeg" },
      { image: "", mediaType: "image/jpeg" },
      { image: "not base64!!", mediaType: "image/jpeg" },
      { image: GIF, mediaType: "image/jpeg" },
    ];
    for (const body of cases) {
      expect(validateAnalyzeBody(body)).toMatchObject({ ok: false, status: 400, error: "bad_request" });
    }
  });

  it("rejects images over the size limit with 413", () => {
    const big = JPEG + "A".repeat(MAX_IMAGE_CHARS);
    expect(validateAnalyzeBody({ image: big, mediaType: "image/jpeg" })).toMatchObject({
      ok: false,
      status: 413,
      error: "image_too_large",
    });
  });

  it("sniffs media types", () => {
    expect(sniffMediaType(JPEG)).toBe("image/jpeg");
    expect(sniffMediaType(PNG)).toBe("image/png");
    expect(sniffMediaType(WEBP)).toBe("image/webp");
    expect(sniffMediaType(GIF)).toBeNull();
  });
});
