/*
 * L3-37 (decision of 8 Dec 2026): the Central's accessibility. One status line is the only `aria-live` region of the
 * window (#status, outside #app), so a screen reader is not read the whole screen at each redraw; and the focus stays
 * on the same field or button when the screen is drawn again (the chat poll redraws every 15–30 s).
 */

/** Says `text` once on the status line (polite). The same text twice in a row is still said: it is cleared first. */
export function announce(text: string, doc: Document = document): void {
  const line = doc.getElementById('status');
  if (!line) return;
  line.textContent = '';
  if (text) setTimeout(() => (line.textContent = text), 30);
}

export type FocusSnapshot = { signature: string; nth: number; start: number | null; end: number | null; scroll: number } | null;

const FOCUSABLE = 'input, textarea, select, button, [tabindex]';

/** What makes a control recognisable after a redraw: its tag and its name for people (label, placeholder or text). */
function signature(node: Element): string {
  const name =
    node.id ||
    node.getAttribute('aria-label') ||
    node.getAttribute('placeholder') ||
    (node instanceof HTMLInputElement && node.type !== 'text' ? node.type : '') ||
    (node.textContent ?? '').trim().slice(0, 60);
  return `${node.tagName}|${name}`;
}

/** The focused control inside `root`, by signature and position among the controls with the same signature. */
export function focusSnapshot(root: HTMLElement, doc: Document = document): FocusSnapshot {
  const active = doc.activeElement;
  if (!active || active === doc.body || !root.contains(active)) return null;
  const sig = signature(active);
  const same = Array.from(root.querySelectorAll(FOCUSABLE)).filter((n) => signature(n) === sig);
  const text = active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement ? active : null;
  let start: number | null = null;
  let end: number | null = null;
  try {
    start = text?.selectionStart ?? null;
    end = text?.selectionEnd ?? null;
  } catch {
    // number and checkbox inputs have no selection
  }
  return { signature: sig, nth: Math.max(0, same.indexOf(active)), start, end, scroll: text?.scrollTop ?? 0 };
}

/** Puts the focus back on the same control after a redraw, with the caret where it was. Nothing if it is gone. */
export function restoreFocus(root: HTMLElement, snap: FocusSnapshot): void {
  if (!snap) return;
  const same = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((n) => signature(n) === snap.signature);
  const target = same[snap.nth] ?? null;
  if (!target || (target as HTMLButtonElement).disabled) return;
  target.focus({ preventScroll: true });
  if ((target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) && snap.start !== null) {
    try {
      target.setSelectionRange(snap.start, snap.end ?? snap.start);
    } catch {
      // not a text field
    }
    target.scrollTop = snap.scroll;
  }
}

/** Replaces what `root` shows, keeping the focus where it was (L3-37). */
export function redraw(root: HTMLElement, ...nodes: Node[]): void {
  const snap = focusSnapshot(root);
  root.replaceChildren(...nodes);
  restoreFocus(root, snap);
}
