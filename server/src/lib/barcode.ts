/**
 * Barcodes (GTIN: EAN-8, UPC-E, UPC-A, EAN-13, GTIN-14) → one key per product.
 *
 * The same product reaches us written in different ways: a scanner reads a UPC-A as 12 digits or as
 * an EAN-13 with a leading 0, the USDA publishes GTIN-14 with two more zeros, and UPC-E is a
 * compressed UPC-A. The key is the GTIN without leading zeros (GS1 pads every GTIN with zeros to 14
 * digits, so they never collide). Shared by the product importer and the Worker.
 */

/** GS1 check digit (mod 10, weights 3/1 from the right) of a string of digits without its check digit. */
function checkDigit(body: string): number {
  let sum = 0;
  for (let i = 0; i < body.length; i++) {
    const digit = body.charCodeAt(body.length - 1 - i) - 48;
    sum += i % 2 === 0 ? digit * 3 : digit;
  }
  return (10 - (sum % 10)) % 10;
}

/** Leading zeros don't change the check digit, so any length from 8 to 14 is checked the same way. */
function validGtin(digits: string): boolean {
  return /^\d{8,14}$/.test(digits) && checkDigit(digits.slice(0, -1)) === Number(digits.at(-1));
}

/** UPC-E (8 digits, number system 0 or 1) → the UPC-A it stands for, or null. */
export function expandUpcE(code: string): string | null {
  if (!/^[01]\d{7}$/.test(code)) return null;
  const [ns, d1, d2, d3, d4, d5, d6, check] = code.split("") as [string, string, string, string, string, string, string, string];
  let body: string;
  if (d6 === "0" || d6 === "1" || d6 === "2") body = `${d1}${d2}${d6}0000${d3}${d4}${d5}`;
  else if (d6 === "3") body = `${d1}${d2}${d3}00000${d4}${d5}`;
  else if (d6 === "4") body = `${d1}${d2}${d3}${d4}00000${d5}`;
  else body = `${d1}${d2}${d3}${d4}${d5}0000${d6}`;
  const upcA = `${ns}${body}${check}`;
  return validGtin(upcA) ? upcA : null;
}

const key = (gtin: string) => gtin.replace(/^0+/, "");

/**
 * GS1 numbers that don't name one product everywhere: store and variable-weight codes (EAN-13
 * 02…, 04…, 20–29…; EAN-8 0… and 2…), coupons (05…, 98…, 99…) and case codes (GTIN-14 with an
 * indicator digit). The same number is a different product in each store or country.
 */
export function isRestricted(gtinKey: string): boolean {
  if (gtinKey.length > 13) return true;
  const gtin13 = gtinKey.padStart(13, "0");
  if (gtin13.startsWith("00000")) return /^[02]/.test(gtin13.slice(5)); // GTIN-8
  return /^(0[245]|2|9[89])/.test(gtin13);
}

/**
 * The keys a scanned or published code may stand for, most likely first: the code itself when its
 * check digit is right and, for 8 digits starting with 0 or 1, the UPC-A of a UPC-E. Empty when the
 * code can't be a barcode.
 */
export function validBarcodeKeys(raw: string): string[] {
  const digits = raw.replace(/\D/g, "");
  const keys: string[] = [];
  if (validGtin(digits)) keys.push(key(digits));
  if (digits.length === 8) {
    const upcA = expandUpcE(digits);
    if (upcA) keys.push(key(upcA));
  }
  return [...new Set(keys)];
}

/** validBarcodeKeys without store, coupon and case codes: the keys worth looking up. */
export function barcodeKeys(raw: string): string[] {
  return validBarcodeKeys(raw).filter((k) => !isRestricted(k));
}
