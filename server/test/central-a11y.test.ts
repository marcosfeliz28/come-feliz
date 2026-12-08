// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

import { announce, focusSnapshot, redraw, restoreFocus } from "../../coach-app/src/renderer/a11y";

/* L3-37: one status line is the only live region; the focus survives a redraw; the editors' fields have labels. */

const COACH_APP = join(__dirname, "../../coach-app");
const read = (p: string) => readFileSync(join(COACH_APP, p), "utf8");

function page(): HTMLElement {
  document.body.innerHTML = '<main id="app"></main><p id="status" role="status" aria-live="polite"></p>';
  return document.getElementById("app")!;
}

function form(value = ""): HTMLElement {
  const box = document.createElement("div");
  const search = document.createElement("input");
  search.setAttribute("aria-label", "Buscar cliente");
  search.value = value;
  const a = document.createElement("textarea");
  a.setAttribute("aria-label", "Rutina del día 1");
  const b = document.createElement("textarea");
  b.setAttribute("aria-label", "Rutina del día 2");
  b.value = "Sentadilla 3x12";
  const save = document.createElement("button");
  save.textContent = "Guardar";
  for (const n of [search, a, b, save]) box.appendChild(n);
  return box;
}

afterEach(() => vi.useRealTimers());

describe("L3-37: Central accessibility", () => {
  it("aria-live only on the status line, outside the screen that is redrawn", () => {
    const html = read("src/renderer/index.html");
    expect(html).toContain('<main id="app"></main>');
    expect(html.match(/aria-live/g)).toHaveLength(1);
    expect(html).toMatch(/<p id="status"[^>]*role="status"[^>]*aria-live="polite"/);
    // No other live region is created by the window's code.
    for (const f of ["src/renderer/app.ts", "src/renderer/assistantUi.ts"]) {
      expect(read(f)).not.toMatch(/aria-live|role: 'status'|'role', 'status'/);
    }
  });

  it("announce() writes the status line (again even with the same text)", () => {
    vi.useFakeTimers();
    page();
    announce("Plan entregado.");
    vi.advanceTimersByTime(50);
    expect(document.getElementById("status")!.textContent).toBe("Plan entregado.");
    announce("Plan entregado.");
    expect(document.getElementById("status")!.textContent).toBe("");
    vi.advanceTimersByTime(50);
    expect(document.getElementById("status")!.textContent).toBe("Plan entregado.");
  });

  it("the focus and the caret stay on the same field after the screen is drawn again", () => {
    const root = page();
    redraw(root, form());
    const second = root.querySelectorAll("textarea")[1]!;
    second.focus();
    second.setSelectionRange(4, 4);
    redraw(root, form());
    const now = document.activeElement as HTMLTextAreaElement;
    expect(now).not.toBe(second);
    expect(now.getAttribute("aria-label")).toBe("Rutina del día 2");
    expect(now.selectionStart).toBe(4);
  });

  it("the search box keeps the focus while typing; nothing is focused when the field is gone", () => {
    const root = page();
    redraw(root, form("an"));
    const search = root.querySelector("input")!;
    search.focus();
    search.setSelectionRange(2, 2);
    redraw(root, form("ana"));
    expect((document.activeElement as HTMLElement).getAttribute("aria-label")).toBe("Buscar cliente");
    const snap = focusSnapshot(root);
    root.replaceChildren(document.createElement("p"));
    restoreFocus(root, snap);
    expect(document.activeElement).toBe(document.body);
  });

  it("the challenge editor's fields and the plan editors' fields have labels", () => {
    const app = read("src/renderer/app.ts");
    for (const label of ["alimento ${i + 1}", "gramos del alimento", "Ejercicio ${i + 1}", "Series del ejercicio", "Unidad del ejercicio", "Cantidad del ejercicio", "Quitar el ejercicio", "aria-pressed", "Tu respuesta al cliente", "Frase de la copia de la llave"]) {
      expect(app).toContain(label);
    }
  });
});
