/**
 * Minimal JPEG inspection with no dependencies: pixel size, EXIF orientation/GPS, and removal of
 * metadata before a photo is sent (the app sends JPEGs without EXIF, so the benchmark does too).
 */

export interface JpegInfo {
  width: number;
  height: number;
  /** EXIF orientation tag (1 = upright), null when absent. */
  orientation: number | null;
  hasExif: boolean;
  /** The EXIF block points to GPS data (location where the photo was taken). */
  hasGps: boolean;
}

/** Start-of-frame markers that carry the image size (not DHT C4, JPG C8 or DAC CC). */
const SOF_MARKERS = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);
const SOS = 0xda;
const EOI = 0xd9;
const APP0 = 0xe0;
const APP1 = 0xe1;
const APP2 = 0xe2;
const APP14 = 0xee;
const COM = 0xfe;

const byte = (b: Uint8Array, i: number): number => b[i] ?? 0;
const u16be = (b: Uint8Array, i: number): number => (byte(b, i) << 8) | byte(b, i + 1);

function startsWithAscii(b: Uint8Array, at: number, text: string): boolean {
  for (let k = 0; k < text.length; k++) if (byte(b, at + k) !== text.charCodeAt(k)) return false;
  return true;
}

export function isJpeg(b: Uint8Array): boolean {
  return b.length > 3 && byte(b, 0) === 0xff && byte(b, 1) === 0xd8 && byte(b, 2) === 0xff;
}

interface Segment {
  marker: number;
  /** Index of the segment's 0xFF. */
  start: number;
  /** Index just after the segment. */
  end: number;
  /** Index of the first payload byte (after the length). */
  dataStart: number;
}

/** Header segments before the first SOS, and where the scan data starts. Null if malformed. */
function headerSegments(b: Uint8Array): { segments: Segment[]; scanStart: number } | null {
  if (!isJpeg(b)) return null;
  const segments: Segment[] = [];
  let i = 2;
  while (i < b.length) {
    if (byte(b, i) !== 0xff) return null;
    let j = i;
    while (j < b.length && byte(b, j) === 0xff) j++; // fill bytes
    if (j >= b.length) return null;
    const marker = byte(b, j);
    if (marker === SOS || marker === EOI) return { segments, scanStart: j - 1 };
    if ((marker >= 0xd0 && marker <= 0xd7) || marker === 0x01) {
      i = j + 1; // markers without a length
      continue;
    }
    if (j + 2 >= b.length) return null;
    const len = u16be(b, j + 1);
    const end = j + 1 + len;
    if (len < 2 || end > b.length) return null;
    segments.push({ marker, start: i, end, dataStart: j + 3 });
    i = end;
  }
  return null;
}

function parseExif(b: Uint8Array, seg: Segment): { orientation: number | null; hasGps: boolean } {
  const none = { orientation: null, hasGps: false };
  const t = seg.dataStart + 6; // after "Exif\0\0": TIFF header
  if (t + 8 > seg.end) return none;
  const little = startsWithAscii(b, t, "II");
  if (!little && !startsWithAscii(b, t, "MM")) return none;
  const r16 = (o: number) => (little ? byte(b, o) | (byte(b, o + 1) << 8) : u16be(b, o));
  const r32 = (o: number) =>
    little
      ? (byte(b, o) | (byte(b, o + 1) << 8) | (byte(b, o + 2) << 16) | (byte(b, o + 3) << 24)) >>> 0
      : ((byte(b, o) << 24) | (byte(b, o + 1) << 16) | (byte(b, o + 2) << 8) | byte(b, o + 3)) >>> 0;
  if (r16(t + 2) !== 42) return none;
  const ifd = t + r32(t + 4);
  if (ifd + 2 > seg.end) return none;
  let orientation: number | null = null;
  let hasGps = false;
  const count = r16(ifd);
  for (let k = 0; k < count; k++) {
    const e = ifd + 2 + k * 12;
    if (e + 12 > seg.end) break;
    const tag = r16(e);
    if (tag === 0x0112) orientation = r16(e + 8);
    if (tag === 0x8825) hasGps = true;
  }
  return { orientation, hasGps };
}

/** Size and metadata flags of a JPEG, or null if it is not a readable JPEG. */
export function readJpegInfo(b: Uint8Array): JpegInfo | null {
  const header = headerSegments(b);
  if (!header) return null;
  let size: { width: number; height: number } | null = null;
  let orientation: number | null = null;
  let hasExif = false;
  let hasGps = false;
  for (const seg of header.segments) {
    if (SOF_MARKERS.has(seg.marker) && !size) {
      size = { height: u16be(b, seg.dataStart + 1), width: u16be(b, seg.dataStart + 3) };
    } else if (seg.marker === APP1 && startsWithAscii(b, seg.dataStart, "Exif\0\0")) {
      hasExif = true;
      const exif = parseExif(b, seg);
      orientation = exif.orientation;
      hasGps = exif.hasGps;
    }
  }
  if (!size || size.width === 0 || size.height === 0) return null;
  return { ...size, orientation, hasExif, hasGps };
}

function keepSegment(b: Uint8Array, seg: Segment): boolean {
  if (seg.marker === COM) return false;
  if (seg.marker < APP0 || seg.marker > 0xef) return true; // tables, frame, restart interval...
  if (seg.marker === APP0 || seg.marker === APP14) return true; // JFIF, Adobe color transform
  if (seg.marker === APP2) return startsWithAscii(b, seg.dataStart, "ICC_PROFILE\0"); // color profile
  return false; // EXIF/XMP (APP1), MPF, maker notes, IPTC...
}

/**
 * Copy of the JPEG without EXIF/XMP/IPTC/comments (location, device, date) and without data after
 * the end of the main image (extra pictures such as gain maps). Returns the input unchanged if it
 * cannot be parsed.
 */
export function stripJpegMetadata(b: Uint8Array): Uint8Array {
  const header = headerSegments(b);
  if (!header) return b;
  // End of the main image: the first FF D9 after the scan data (FF inside scan data is escaped as FF 00).
  let end = b.length;
  for (let i = header.scanStart; i + 1 < b.length; i++) {
    if (byte(b, i) === 0xff && byte(b, i + 1) === EOI) {
      end = i + 2;
      break;
    }
  }
  const parts: Uint8Array[] = [b.subarray(0, 2)];
  for (const seg of header.segments) if (keepSegment(b, seg)) parts.push(b.subarray(seg.start, seg.end));
  parts.push(b.subarray(header.scanStart, end));
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let offset = 0;
  for (const p of parts) {
    out.set(p, offset);
    offset += p.length;
  }
  return out;
}

/** A 32x24 JPEG used as a stand-in in simulations and for the free Gemini image check. */
export const PLACEHOLDER_JPEG_BASE64 =
  "/9j/2wBDAA0JCgsKCA0LCgsODg0PEyAVExISEyccHhcgLikxMC4pLSwzOko+MzZGNywtQFdBRkxOUlNSMj5aYVpQYEpRUk//2wBDAQ4ODhMREyYVFSZPNS01T09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT0//wAARCAAYACADASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAX/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFgEBAQEAAAAAAAAAAAAAAAAAAAQF/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8AuAM5WAAAAAA//9k=";
