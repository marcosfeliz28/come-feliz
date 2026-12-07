/** Marcos's assistant in his program (coach-app/src/assistant.ts, assistantMain.ts): who needs him today, what is judged, what is sent. */
import { describe, expect, it, vi } from "vitest";
import { cleanAssistant, DEFAULT_ASSISTANT, daysLeft, pendingForAuto, planStatus, readDecision, todayList, toLines, autoAllowed, type AssistantSettings } from "../../coach-app/src/assistant";
import { assistantApi, autoRound, type AssistantHost } from "../../coach-app/src/assistantMain";
import { CRISIS_MESSAGE } from "../src/lib/redLines";
import { ServerError, type CoachClient, type CoachService, type OpenedMessage } from "../../coach-app/src/core";

const DAY = 86_400_000;
const NOW = Date.UTC(2026, 10, 10, 15);
let seqN = 0;
const msg = (sender: "client" | "coach", text: string, ageDays = 0, extra: Partial<OpenedMessage> = {}): OpenedMessage => ({ seq: ++seqN, id: `m${seqN}`, sender, kind: "text", createdAt: NOW - ageDays * DAY, readAt: null, ok: true, text, ...extra });
const svc = (over: Partial<CoachService> = {}): CoachService => ({ id: "s1", client: "c1", product: "plan_4", state: "active", weeks: 4, createdAt: NOW - 30 * DAY, startDate: "2026-10-14", hasIntake: true, ...over });

describe("assistant (program): messages for Claude", () => {
  it("keeps readable text, a marker for voice notes, and the readable part of a check-in", () => {
    const lines = toLines([msg("client", "hola", 2), msg("client", "", 1, { text: undefined, kind: "audio", audio: { type: "audio/mp4", seconds: 5, base64: "AA==" } }), msg("client", "x", 1, { ok: false, text: undefined }), msg("coach", "dale", 0)], NOW);
    expect(lines).toEqual([
      { from: "client", text: "hola", days: 2 },
      { from: "client", text: "[nota de voz, sin transcribir]", days: 1 },
      { from: "coach", text: "dale", days: 0 },
    ]);
  });
});

describe("assistant (program): clients for today", () => {
  it("plan ending in a few days, waiting, quiet and flagged, most urgent first; paused clients stay out of «quiet»", () => {
    // start 2026-10-14 + 4 weeks = 2026-11-11 → ends in 1 day
    expect(daysLeft(svc(), NOW)).toBe(1);
    expect(daysLeft(svc({ state: "form_pending" }), NOW)).toBeNull();
    // A pause of 5 days moved the server's last day: the countdown follows it.
    expect(daysLeft(svc({ endDate: "2026-11-15" }), NOW)).toBe(6);
    const threads = [
      { client: "c1", lastAt: NOW - 2 * DAY, unread: 0 },
      { client: "c2", lastAt: NOW - 1 * DAY, unread: 2 },
      { client: "c3", lastAt: NOW - 12 * DAY, unread: 0 },
      { client: "c4", lastAt: NOW - 20 * DAY, unread: 0 },
      { client: "c5", lastAt: NOW - 1 * DAY, unread: 1 },
    ];
    const list = todayList(threads, { c4: ["pausa"] }, [svc()], [{ client: "c5", seq: 1, at: NOW - 3_600_000, category: "health_or_diet", urgent: true }], NOW);
    expect(list.map((i) => [i.client, i.reason])).toEqual([["c5", "crisis"], ["c2", "waiting"], ["c1", "plan_ending"], ["c3", "quiet"]]);
  });

  it("a flag of a client Marcos already answered (nothing unread) is dropped", () => {
    expect(todayList([{ client: "c1", lastAt: NOW, unread: 0 }], {}, [], [{ client: "c1", seq: 1, at: NOW, category: "x", urgent: true }], NOW)).toEqual([]);
  });

  it("planStatus reads the purchases of one client", () => {
    expect(planStatus([svc(), svc({ id: "s2", client: "other" })], "c1", NOW)).toBe("4 semanas (active) · termina en 1 d");
  });
});

describe("assistant (program): what may be judged for an automatic answer", () => {
  it("only the client's last unanswered plain-text messages; never check-ins, voice notes, or ones already seen", () => {
    const a = [msg("coach", "hola", 3), msg("client", "¿cómo mando fotos?", 0)];
    expect(pendingForAuto(a, 0, NOW)).toMatchObject({ seq: a[1]!.seq, lines: [{ from: "coach" }, { from: "client" }] });
    expect(pendingForAuto(a, a[1]!.seq, NOW)).toBeNull();
    expect(pendingForAuto([msg("client", "hola"), msg("coach", "listo")], 0, NOW)).toBeNull();
    expect(pendingForAuto([msg("client", "", 0, { text: undefined, kind: "audio", audio: { type: "audio/mp4", seconds: 3, base64: "AA==" } })], 0, NOW)).toBeNull();
    expect(pendingForAuto([msg("client", 'Revisión\n[cf-checkin-v1 {"v":1,"week":"2026-11-02","feeling":3}]')], 0, NOW)).toBeNull();
  });

  it("limits: one automatic answer per client every 6 hours, 20 a day", () => {
    const s: AssistantSettings = { ...DEFAULT_ASSISTANT, sent: [{ client: "c1", at: NOW - 3_600_000 }] };
    expect(autoAllowed(s, "c1", NOW)).toBe(false);
    expect(autoAllowed(s, "c2", NOW)).toBe(true);
    expect(autoAllowed({ ...s, sent: Array.from({ length: 20 }, (_, i) => ({ client: `x${i}`, at: NOW - 1000 })) }, "c2", NOW)).toBe(false);
  });

  it("readDecision: only a labeled `auto` or a `crisis` is acted on; anything odd is «for Marcos»", () => {
    expect(readDecision({ decision: "auto", reply: "🤖 Asistente de Marcos: hola", category: "faq_app" })).toMatchObject({ decision: "auto" });
    expect(readDecision({ decision: "auto", reply: "hola sin etiqueta" })).toMatchObject({ decision: "marcos" });
    expect(readDecision({ decision: "auto" })).toMatchObject({ decision: "marcos" });
    expect(readDecision(null)).toMatchObject({ decision: "marcos" });
    expect(readDecision({ decision: "crisis", reply: "texto" })).toMatchObject({ decision: "crisis" });
  });

  it("automatic answers are off by default and settings are cleaned", () => {
    expect(DEFAULT_ASSISTANT.auto).toBe(false);
    expect(cleanAssistant(undefined).auto).toBe(false);
    expect(cleanAssistant({ auto: "yes" }).auto).toBe(false);
    expect(cleanAssistant({ auto: true, faq: "x".repeat(9000) }).faq).toHaveLength(6000);
  });
});

function host(assistant: AssistantSettings, messagesByClient: Record<string, OpenedMessage[]>, classify: (body: any) => unknown | Promise<unknown>, sendFails: { n: number } = { n: 0 }) {
  const sentTexts: { client: string; text: string }[] = [];
  const requests: { path: string; body: any }[] = [];
  const state = { assistant };
  const client = {
    messages: async (id: string) => ({ messages: messagesByClient[id] ?? [], more: false, clientKey: "k" }),
    request: async (path: string, body: any) => {
      requests.push({ path, body });
      if (path.endsWith("/classify")) return classify(body);
      throw new Error("unexpected " + path);
    },
    sendText: async (c: string, _k: string, text: string) => {
      if (sendFails.n > 0) {
        sendFails.n--;
        throw new Error("offline");
      }
      sentTexts.push({ client: c, text });
    },
  } as unknown as CoachClient;
  const notes: string[] = [];
  const h: AssistantHost = { client: () => client, assistant: () => state.assistant, setAssistant: async (n) => void (state.assistant = n), names: () => ({}), notes: () => ({}), tags: () => ({}), notify: (b) => void notes.push(b), now: () => NOW };
  return { h, state, sentTexts, requests, notes };
}
const thread = (client: string, lastSeq: number) => ({ client, lastAt: NOW, unread: 1, lastSeq });

describe("assistant (program): the automatic round", () => {
  it("sends nothing to the server or the client while the switch is off", async () => {
    const m = [msg("client", "¿cómo mando fotos?")];
    const w = host({ ...DEFAULT_ASSISTANT }, { c1: m }, () => ({}));
    await autoRound(w.h, [thread("c1", m[0]!.seq)]);
    expect(w.requests).toHaveLength(0);
    expect(w.sentTexts).toHaveLength(0);
  });

  it("switch OFF: a crisis message only alerts Marcos (urgent, first in «hoy»): no send, no Claude call", async () => {
    const m = [msg("client", "Ya no quiero vivir")];
    const w = host({ ...DEFAULT_ASSISTANT }, { c1: m }, () => ({}));
    const th = thread("c1", m[0]!.seq);
    await autoRound(w.h, [th]);
    await autoRound(w.h, [th]);
    expect(w.requests).toHaveLength(0);
    expect(w.sentTexts).toHaveLength(0);
    expect(w.notes).toHaveLength(1);
    expect(w.notes[0]).toContain("Urgente");
    expect(w.state.assistant.flags).toMatchObject([{ client: "c1", urgent: true, category: "crisis" }]);
    expect(todayList([th], {}, [], w.state.assistant.flags, NOW)[0]).toMatchObject({ client: "c1", reason: "crisis" });
  });

  it("switch OFF: a health message gets a normal flag; a plain one gets none", async () => {
    const m = [msg("client", "me duele la rodilla")];
    const w = host({ ...DEFAULT_ASSISTANT }, { c1: m, c2: [msg("client", "buen día")] }, () => ({}));
    await autoRound(w.h, [thread("c1", m[0]!.seq), thread("c2", 999)]);
    expect(w.state.assistant.flags).toMatchObject([{ client: "c1", urgent: false, category: "health_or_diet" }]);
    expect(w.sentTexts).toHaveLength(0);
    expect(w.requests).toHaveLength(0);
  });

  it("answers an FAQ question with the labeled text, once", async () => {
    const m = [msg("client", "¿cómo mando fotos?")];
    const w = host({ ...DEFAULT_ASSISTANT, auto: true, faq: "Fotos: botón cámara" }, { c1: m }, () => ({ decision: "auto", category: "faq_photos", reply: "🤖 Asistente de Marcos: Usa el botón de la cámara." }));
    await autoRound(w.h, [thread("c1", m[0]!.seq)]);
    expect(w.sentTexts).toEqual([{ client: "c1", text: "🤖 Asistente de Marcos: Usa el botón de la cámara." }]);
    expect(w.requests[0]!.body).toMatchObject({ faq: "Fotos: botón cámara", messages: [{ from: "client", text: "¿cómo mando fotos?" }] });
    await autoRound(w.h, [thread("c1", m[0]!.seq)]);
    expect(w.requests).toHaveLength(1);
  });

  it("a «for Marcos» decision is flagged and notified, never answered", async () => {
    const m = [msg("client", "me duele la rodilla")];
    const w = host({ ...DEFAULT_ASSISTANT, auto: true }, { c1: m }, () => ({ decision: "marcos", category: "health_or_diet", reason: "red_line_health" }));
    await autoRound(w.h, [thread("c1", m[0]!.seq)]);
    expect(w.sentTexts).toHaveLength(0);
    expect(w.state.assistant.flags).toMatchObject([{ client: "c1", category: "health_or_diet", urgent: false }]);
    expect(w.notes).toHaveLength(1);
  });

  it("crisis found by the server (no local keywords): saves the urgent alert BEFORE sending, then sends the fixed text", async () => {
    const m = [msg("client", "siento que todo da igual")];
    const order: string[] = [];
    const w = host({ ...DEFAULT_ASSISTANT, auto: true }, { c1: m }, () => ({ decision: "crisis", category: "crisis", reply: "🤖 Asistente de Marcos: texto del modelo", reason: "classified_crisis" }));
    const origSet = w.h.setAssistant;
    w.h.setAssistant = async (n) => {
      order.push(n.flags.some((f) => f.urgent) ? "saved-urgent" : "saved");
      await origSet(n);
    };
    const client = w.h.client() as any;
    const origSend = client.sendText;
    client.sendText = async (...a: any[]) => (order.push("send"), origSend(...a));
    await autoRound(w.h, [thread("c1", m[0]!.seq)]);
    expect(order.slice(0, 2)).toEqual(["saved-urgent", "send"]);
    expect(w.sentTexts).toHaveLength(1);
    expect(w.sentTexts[0]!.text).toContain(CRISIS_MESSAGE); // fixed local text, never the server's
    expect(w.sentTexts[0]!.text).not.toContain("del modelo");
    expect(w.state.assistant.flags[0]).toMatchObject({ urgent: true, category: "crisis" });
    expect(w.state.assistant.crisisUnsent).toEqual([]);
    expect(w.notes[0]).toContain("Urgente");
  });

  it("crisis words are caught locally BEFORE asking the server, so a server outage cannot downgrade them", async () => {
    const m = [msg("client", "ya no quiero vivir")];
    const w = host({ ...DEFAULT_ASSISTANT, auto: true }, { c1: m }, () => {
      throw new ServerError(502, "ai_error", "boom");
    });
    await autoRound(w.h, [thread("c1", m[0]!.seq)]);
    expect(w.requests).toHaveLength(0);
    expect(w.sentTexts[0]!.text).toContain("911");
    expect(w.state.assistant.flags).toMatchObject([{ category: "crisis", urgent: true }]);
  });

  it("if the safe message cannot be sent, the alert stays urgent, the acknowledgement stays pending and the next round retries it", async () => {
    const m = [msg("client", "ya no quiero vivir")];
    const fails = { n: 1 };
    const w = host({ ...DEFAULT_ASSISTANT, auto: true }, { c1: m }, () => ({}), fails);
    const th = thread("c1", m[0]!.seq);
    await autoRound(w.h, [th]);
    expect(w.sentTexts).toHaveLength(0);
    expect(w.state.assistant.flags).toMatchObject([{ category: "crisis", urgent: true }]);
    expect(w.state.assistant.crisisUnsent).toMatchObject([{ client: "c1" }]);
    expect(todayList([th], {}, [], w.state.assistant.flags, NOW)[0]).toMatchObject({ reason: "crisis" });
    await autoRound(w.h, [th]); // next poll
    expect(w.sentTexts).toHaveLength(1);
    expect(w.sentTexts[0]!.text).toContain("911");
    expect(w.state.assistant.crisisUnsent).toEqual([]);
    expect(w.state.assistant.flags).toHaveLength(1); // not duplicated
    await autoRound(w.h, [th]);
    expect(w.sentTexts).toHaveLength(1); // sent once
  });

  it("a pending acknowledgement is dropped when Marcos already answered (nothing unread), and never sent while the switch is off", async () => {
    const m = [msg("client", "ya no quiero vivir")];
    const pend = { client: "c1", seq: m[0]!.seq, at: NOW };
    const w = host({ ...DEFAULT_ASSISTANT, auto: true, crisisUnsent: [pend] }, { c1: m }, () => ({}));
    await autoRound(w.h, [{ client: "c1", lastAt: NOW, unread: 0, lastSeq: m[0]!.seq }]);
    expect(w.sentTexts).toHaveLength(0);
    expect(w.state.assistant.crisisUnsent).toEqual([]);
    const off = host({ ...DEFAULT_ASSISTANT, auto: false, crisisUnsent: [pend] }, { c1: m }, () => ({}));
    await autoRound(off.h, [thread("c1", m[0]!.seq)]);
    expect(off.sentTexts).toHaveLength(0);
    expect(off.state.assistant.crisisUnsent).toHaveLength(1);
  });

  it("any error leaves the message for Marcos and is not retried", async () => {
    const m = [msg("client", "hola")];
    const w = host({ ...DEFAULT_ASSISTANT, auto: true }, { c1: m }, () => {
      throw new ServerError(502, "ai_error", "boom");
    });
    await autoRound(w.h, [thread("c1", m[0]!.seq)]);
    await autoRound(w.h, [thread("c1", m[0]!.seq)]);
    expect(w.requests).toHaveLength(1);
    expect(w.sentTexts).toHaveLength(0);
    expect(w.state.assistant.flags).toMatchObject([{ category: "ai_error" }]);
  });

  it("respects the per-client limit even if the server says «auto»", async () => {
    const m = [msg("client", "otra pregunta")];
    const w = host({ ...DEFAULT_ASSISTANT, auto: true, sent: [{ client: "c1", at: NOW - 1000 }] }, { c1: m }, () => ({ decision: "auto", category: "faq_app", reply: "🤖 Asistente de Marcos: ok" }));
    await autoRound(w.h, [thread("c1", m[0]!.seq)]);
    expect(w.sentTexts).toHaveLength(0);
    expect(w.state.assistant.flags).toHaveLength(1);
  });
});

describe("assistant (program): draft and summary", () => {
  it("«Sugerir respuesta» sends only the last messages and the FAQ; Marcos's private note only when asked for this request", async () => {
    const m = [msg("client", "¿qué hago hoy?", 1)];
    const w = host({ ...DEFAULT_ASSISTANT, faq: "FAQ" }, { c1: m }, () => ({}));
    const calls: { path: string; body: any }[] = [];
    (w.h.client() as any).request = async (path: string, body: any) => (calls.push({ path, body }), { draft: "Hola, hoy toca…", warnings: [] });
    const api = assistantApi({ ...w.h, notes: () => ({ c1: "rodilla delicada" }), tags: () => ({ c1: ["x"] }) });
    expect(await api.draft("c1", "corto")).toEqual({ draft: "Hola, hoy toca…", warnings: [] });
    expect(calls[0]).toMatchObject({ path: "/v1/coach-app/assistant/draft", body: { faq: "FAQ", hint: "corto", messages: [{ from: "client" }] } });
    expect(calls[0]!.body.note).toBeUndefined();
    expect(calls[0]!.body.includeNotes).toBeUndefined();
    await api.draft("c1", "corto", true);
    expect(calls[1]!.body).toMatchObject({ includeNotes: true, note: "rodilla delicada" });
    (w.h.client() as any).threads = async () => ({ threads: [] });
    (w.h.client() as any).services = async () => ({ services: [] });
    await api.summary("c1");
    expect(calls[2]!.body.note).toBeUndefined();
    expect(calls[2]!.body.tags).toBeUndefined();
    expect(w.sentTexts).toHaveLength(0);
  });

  it("server switches are said in plain Spanish", async () => {
    const w = host({ ...DEFAULT_ASSISTANT }, { c1: [msg("client", "hola")] }, () => ({}));
    (w.h.client() as any).request = async () => {
      throw new ServerError(503, "not_enabled", "x");
    };
    await expect(assistantApi(w.h).draft("c1", "")).rejects.toThrow("apagado");
    vi.restoreAllMocks();
  });
});
