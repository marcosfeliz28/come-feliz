/**
 * L3-44 (decision of 8 Dec 2026): smoke test of the Central's window, headless. The real window code
 * (coach-app/src/renderer/app.ts) runs in jsdom against a fake main process (the same `window.central.invoke` bridge
 * preload.ts exposes): it opens, filters the clients, opens a plan in «Planes por hacer», edits it (title, a food from
 * the list, «Duplicar día») and the draft is saved. Electron itself is not started here (CI installs with
 * --ignore-scripts, so there is no Electron binary); the run on the PC is in coach-app/README.md.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const COACH_APP = join(__dirname, "../../coach-app");
const ANA = `cf_${"a".repeat(43)}`;
const BETO = `cf_${"b".repeat(43)}`;
const SERVICE = "svc_prueba_0001";

type Call = { channel: string; args: unknown[] };
const calls: Call[] = [];
const saved: { id: string; draft: any }[] = [];

const answers: Record<string, (...args: any[]) => unknown> = {
  "lock:status": () => ({ locked: false, minutes: 0, hasPin: false, waitMs: 0, options: [0, 5, 10] }),
  "lock:activity": () => true,
  "setup:status": () => ({ hasKeys: true, keyFile: "ok", backupDone: true, encryption: true }),
  "settings:coachFilter": () => "all",
  "chat:threads": () => [
    { client: ANA, clientKey: "k1", lastAt: Date.now() - 3_600_000, unread: 0, name: "Ana Prueba", note: "", tags: ["rodilla"], attention: { reason: "checkin_unreviewed", days: 0, order: 0 }, keyChange: null, coach: "marcos", checkin: { seq: 3, reviewedSeq: null } },
    { client: BETO, clientKey: "k2", lastAt: Date.now() - 7_200_000, unread: 1, name: "Beto Prueba", note: "", tags: [], attention: { reason: "waiting", days: 0, order: 1 }, keyChange: null, coach: "genesis" },
  ],
  "services:list": () => ({ services: [{ id: SERVICE, client: ANA, product: "plan_4", line: "plan", state: "in_review", weeks: 4, createdAt: Date.now() - 86_400_000, startDate: null, hasIntake: false, name: "Ana Prueba", coach: "marcos" }], clientPurchases: [] }),
  "services:planLimit": () => ({ limit: 10, usedThisWeek: 1 }),
  "services:history": () => ({ history: [] }),
  "drafts:load": () => ({}),
  "drafts:save": (id: string, draft: unknown) => {
    saved.push({ id, draft: JSON.parse(JSON.stringify(draft)) });
    return { saved: true };
  },
  "replies:list": () => [],
};

const settle = async (times = 6) => {
  for (let i = 0; i < times; i++) await new Promise((r) => setTimeout(r, 5));
};
const app = () => document.getElementById("app")!;
const buttonNamed = (text: string) => [...app().querySelectorAll("button")].find((b) => (b.textContent ?? "").includes(text)) as HTMLButtonElement | undefined;
const type = (input: HTMLInputElement | HTMLTextAreaElement, value: string) => {
  input.value = value;
  input.dispatchEvent(new window.Event("input", { bubbles: true }));
};

let document: Document;
let window: Window & typeof globalThis;

beforeAll(async () => {
  // jsdom is set up by hand (the root's copy, as in CI), and the window code imported by a path in a variable: the
  // server's type check (Workers types) does not take in DOM code, which the Central's own `npm run typecheck` checks.
  const jsdomName = "jsdom";
  const { JSDOM } = (await import(/* @vite-ignore */ jsdomName)) as { JSDOM: new (html: string, opts: object) => { window: Window & typeof globalThis } };
  const html = readFileSync(join(COACH_APP, "src/renderer/index.html"), "utf8").replace(/<script[\s\S]*?<\/script>/g, "").replace(/<link[^>]*>/g, "").replace(/<meta http-equiv[^>]*>/g, "");
  const dom = new JSDOM(html, { url: "file:///central/index.html", pretendToBeVisual: true });
  window = dom.window;
  document = window.document;
  const g = globalThis as Record<string, unknown>;
  for (const name of ["window", "document", "navigator", "HTMLElement", "HTMLInputElement", "HTMLTextAreaElement", "HTMLSelectElement", "HTMLButtonElement", "Element", "Node", "Event", "KeyboardEvent", "MouseEvent"]) {
    Object.defineProperty(g, name, { value: (window as unknown as Record<string, unknown>)[name], configurable: true, writable: true });
  }
  g.confirm = window.confirm = () => true;
  g.alert = window.alert = () => undefined;
  (window as any).central = {
    invoke: async (channel: string, ...args: unknown[]) => {
      calls.push({ channel, args });
      const answer = answers[channel];
      return answer ? { ok: true, data: answer(...args) } : { ok: false, error: `sin respuesta de prueba: ${channel}` };
    },
    onChanged: () => undefined,
    onLocked: () => undefined,
  };
  const windowCode = join(COACH_APP, "src/renderer/app.ts");
  await import(/* @vite-ignore */ windowCode);
  await settle();
});

afterAll(() => vi.restoreAllMocks());

describe("L3-44: smoke test of the Central's window", () => {
  it("opens on the client list, with «Necesitan atención» and the check-in reason", () => {
    expect(document.title).toBe("Central Come Feliz");
    const text = app().textContent ?? "";
    expect(text).toContain("Ana Prueba");
    expect(text).toContain("Beto Prueba");
    expect(text).toContain("Necesitan atención (2)");
    expect(text).toContain("Revisión semanal recibida hoy, sin revisar");
    expect(calls.map((c) => c.channel)).toEqual(expect.arrayContaining(["lock:status", "setup:status", "chat:threads"]));
    // Only the status line is a live region.
    expect(document.querySelectorAll("[aria-live]")).toHaveLength(1);
  });

  it("filters the clients by name, keeping the focus in the search box", async () => {
    const search = app().querySelector<HTMLInputElement>('input[type="search"]')!;
    search.focus();
    type(search, "beto");
    await settle();
    const all = app().querySelectorAll("ul")[1]!;
    expect(all.textContent).toContain("Beto Prueba");
    expect(all.textContent).not.toContain("Ana Prueba");
    expect((document.activeElement as HTMLElement).getAttribute("aria-label")).toBe("Buscar cliente");
    type(app().querySelector<HTMLInputElement>('input[type="search"]')!, "");
    await settle();
  });

  it("opens a plan to prepare, edits it and the draft is saved", async () => {
    buttonNamed("Planes por hacer")!.click();
    await settle();
    expect(app().textContent).toContain("Por preparar (1)");
    const row = app().querySelector<HTMLElement>(".todo-row")!;
    row.click();
    await settle();
    // The editor of this purchase.
    const title = app().querySelector<HTMLInputElement>('input[placeholder^="Título"]')!;
    expect(title).toBeTruthy();
    type(title, "Plan de prueba de humo");
    // A food from the app's catalogue, in grams, into breakfast of day 1.
    const food = app().querySelector<HTMLInputElement>('input[list="plan-foods"]')!;
    food.value = "Mangú";
    const grams = app().querySelector<HTMLInputElement>('input[aria-label="Gramos del alimento, día 1"]')!;
    grams.value = "150";
    buttonNamed("+ Alimento")!.click();
    const breakfast = app().querySelector<HTMLTextAreaElement>('textarea[aria-label="Desayuno del día 1"]')!;
    expect(breakfast.value).toBe("Mangú — 150 g");
    expect(app().querySelector(".day-totals")!.textContent).toContain("233 kcal");
    // «Duplicar día» (confirmed): two days now.
    buttonNamed("Duplicar día")!.click();
    await settle();
    expect(app().querySelectorAll('textarea[aria-label^="Desayuno del día"]')).toHaveLength(2);
    // The draft is saved shortly after the last change (600 ms).
    await new Promise((r) => setTimeout(r, 750));
    const last = saved.filter((s) => s.id === SERVICE).at(-1)!;
    expect(last).toBeTruthy();
    expect(last.draft.title).toBe("Plan de prueba de humo");
    expect(last.draft.days).toHaveLength(2);
    expect(last.draft.days[1].meals.Desayuno).toBe("Mangú — 150 g");
  });

  it("every channel the window may use has a handler in the main process, and the other way round", () => {
    const preload = readFileSync(join(COACH_APP, "src/preload.ts"), "utf8");
    const main = readFileSync(join(COACH_APP, "src/main.ts"), "utf8");
    const listed = [...preload.slice(preload.indexOf("const CHANNELS"), preload.indexOf("] as const")).matchAll(/'([a-z]+:[A-Za-z]+)'/g)].map((m) => m[1]!).sort();
    const handled = [...main.matchAll(/handle\('([a-z]+:[A-Za-z]+)'/g)].map((m) => m[1]!).sort();
    expect(listed).toEqual(handled);
    // And every channel the window calls is listed.
    const renderer = ["src/renderer/app.ts", "src/renderer/assistantUi.ts"].map((f) => readFileSync(join(COACH_APP, f), "utf8")).join("\n");
    const used = new Set([...renderer.matchAll(/(?:call|invoke|todoAction)(?:<[^>]*>)?\('([a-z]+:[A-Za-z]+)'/g)].map((m) => m[1]!));
    for (const c of used) expect(listed).toContain(c);
  });
});
