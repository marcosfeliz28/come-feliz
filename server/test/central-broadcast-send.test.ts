/**
 * «Un mensaje a cada cliente» en la Central (coach-app/src/broadcastSend.ts): quién recibe, quién se omite y por qué, el
 * horario de Santo Domingo con reloj inyectado, el id fijo por (anuncio, cliente), el envío en tandas y el reintento.
 * coach-app no tiene runner propio: estas pruebas corren con el vitest del servidor (cd server && npx vitest run
 * test/central-broadcast-send.test.ts) y no tocan la red ni envían nada.
 */
import { describe, expect, it } from "vitest";
import {
  BATCH_PAUSE_MS,
  BATCH_SIZE,
  BROADCAST_SEND_MAX,
  OUTSIDE_HOURS_MESSAGE,
  broadcastMessageId,
  cleanRun,
  isActiveClient,
  newAnnouncementId,
  newRun,
  planBroadcastSend,
  planKeepsChat,
  planSummary,
  reportLine,
  retryFailed,
  runBroadcast,
  santoDomingoClock,
  sendWindow,
  type RunDeps,
  type ServiceLike,
} from "../../coach-app/src/broadcastSend";
import { MESSAGE_ID } from "../src/lib/chat";

const cid = (n: number) => `cf_${String(n).padStart(43, "a")}`;
/** 2026-12-14 (lunes) a esta hora de Santo Domingo, como instante UTC. */
const sd = (h: number, m = 0, day = 14) => Date.UTC(2026, 11, day, h + 4, m);
const NOON = sd(12);

const svc = (client: string, state: string, extra: Partial<ServiceLike> = {}): ServiceLike => ({ client, state, ...extra });
const thread = (n: number, keyChanged = false) => ({ client: cid(n), clientKey: `key${n}`, keyChanged });
const plan = (over: Partial<Parameters<typeof planBroadcastSend>[0]> = {}) =>
  planBroadcastSend({ text: "Hola, buen día.", threads: [], services: [], now: NOON, chatEnabled: true, ...over });

describe("horario de Santo Domingo (8:00 a 20:00, UTC-4)", () => {
  it("abre a las 8:00 y cierra a las 20:00", () => {
    expect(sendWindow(sd(7, 59)).open).toBe(false);
    expect(sendWindow(sd(8, 0)).open).toBe(true);
    expect(sendWindow(sd(12)).open).toBe(true);
    expect(sendWindow(sd(19, 59)).open).toBe(true);
    expect(sendWindow(sd(20, 0)).open).toBe(false);
    expect(sendWindow(sd(23, 30)).open).toBe(false);
    expect(sendWindow(sd(0, 0)).open).toBe(false);
  });
  it("usa la hora de Santo Domingo, no la de UTC: las 23:00 UTC son las 19:00 allá (abierto); las 12:00 UTC son las 8:00 (abierto) y las 11:59 UTC no", () => {
    expect(sendWindow(Date.UTC(2026, 11, 14, 23, 0)).open).toBe(true);
    expect(sendWindow(Date.UTC(2026, 11, 14, 12, 0)).open).toBe(true);
    expect(sendWindow(Date.UTC(2026, 11, 14, 11, 59)).open).toBe(false);
    expect(sendWindow(Date.UTC(2026, 11, 15, 0, 0)).open).toBe(false); // 20:00 allá
  });
  it("no cambia en verano del hemisferio norte (sin horario de verano)", () => {
    expect(sendWindow(Date.UTC(2026, 6, 14, 12, 0)).open).toBe(true);
    expect(sendWindow(Date.UTC(2026, 6, 14, 11, 59)).open).toBe(false);
  });
  it("el mensaje fuera de horario es el acordado y abierto no lleva mensaje", () => {
    expect(OUTSIDE_HOURS_MESSAGE).toBe("Disponible de 8:00 a. m. a 8:00 p. m.");
    expect(sendWindow(sd(21)).message).toBe(OUTSIDE_HOURS_MESSAGE);
    expect(sendWindow(sd(9)).message).toBeNull();
  });
  it("un instante no válido cuenta como cerrado", () => {
    expect(sendWindow(Number.NaN).open).toBe(false);
  });
  it("la fecha de Santo Domingo cruza el día a las 20:00 UTC-4 = 00:00 UTC", () => {
    expect(santoDomingoClock(Date.UTC(2026, 11, 15, 3, 59))).toMatchObject({ date: "2026-12-14", hour: 23, minute: 59 });
    expect(santoDomingoClock(Date.UTC(2026, 11, 15, 4, 0))).toMatchObject({ date: "2026-12-15", hour: 0 });
  });
});

describe("cliente con plan vigente (la regla del chat)", () => {
  it.each(["form_pending", "in_review", "delivered", "active", "paused"])("%s mantiene el chat", (state) => {
    expect(planKeepsChat(svc("x", state), NOON)).toBe(true);
  });
  it.each(["refunded", "not_viable", "deleted", "algo_raro", ""])("%s no lo mantiene", (state) => {
    expect(planKeepsChat(svc("x", state), NOON)).toBe(false);
  });
  it("un plan de prueba nunca cuenta", () => {
    expect(planKeepsChat(svc("x", "active", { test: true }), NOON)).toBe(false);
  });
  it("terminado: 7 días de gracia desde el último día del plan; sin fecha no cuenta", () => {
    expect(planKeepsChat(svc("x", "finished", { endDate: "2026-12-14" }), NOON)).toBe(true);
    expect(planKeepsChat(svc("x", "finished", { endDate: "2026-12-07" }), NOON)).toBe(true); // justo 7 días
    expect(planKeepsChat(svc("x", "finished", { endDate: "2026-12-06" }), NOON)).toBe(false);
    expect(planKeepsChat(svc("x", "finished"), NOON)).toBe(false);
    expect(planKeepsChat(svc("x", "finished", { endDate: null }), NOON)).toBe(false);
    expect(planKeepsChat(svc("x", "finished", { endDate: "basura" }), NOON)).toBe(false);
  });
  it("isActiveClient: basta un plan vigente entre varios del mismo cliente", () => {
    const list = [svc(cid(1), "refunded"), svc(cid(1), "active"), svc(cid(2), "refunded")];
    expect(isActiveClient(cid(1), list, NOON)).toBe(true);
    expect(isActiveClient(cid(2), list, NOON)).toBe(false);
    expect(isActiveClient(cid(3), list, NOON)).toBe(false);
  });
});

describe("planBroadcastSend", () => {
  const services = [svc(cid(1), "active"), svc(cid(2), "delivered"), svc(cid(3), "active"), svc(cid(4), "refunded")];
  it("reparte: reciben los de plan vigente con llave igual; se omiten llave cambiada y sin plan", () => {
    const p = plan({ threads: [thread(1), thread(2), thread(3, true), thread(4), thread(5)], services });
    expect(p.blocked).toBeNull();
    expect(p.recipients.map((r) => r.client)).toEqual([cid(1), cid(2)]);
    expect(p.skipped).toEqual([
      { client: cid(3), reason: "key_changed" },
      { client: cid(4), reason: "no_plan" },
      { client: cid(5), reason: "no_plan" },
    ]);
    expect(p.counts).toEqual({ recipients: 2, skipped: 3, keyChanged: 1, noPlan: 2, alreadySent: 0, threads: 5 });
    expect(p.summary).toBe("Se enviará a 2 clientes (3 omitidos: 1 con la llave de chat cambiada, 2 sin plan vigente)");
  });
  it("llave cambiada gana sobre sin plan (se cuenta como llave cambiada)", () => {
    const p = plan({ threads: [thread(4, true), thread(1)], services });
    expect(p.skipped).toEqual([{ client: cid(4), reason: "key_changed" }]);
  });
  it("lleva la llave de cada destinatario para sellar", () => {
    expect(plan({ threads: [thread(1)], services }).recipients).toEqual([{ client: cid(1), clientKey: "key1" }]);
  });
  it("hilos repetidos cuentan una vez", () => {
    const p = plan({ threads: [thread(1), thread(1)], services });
    expect(p.counts.recipients).toBe(1);
    expect(p.counts.threads).toBe(1);
  });
  it("singular y sin omitidos", () => {
    expect(plan({ threads: [thread(1)], services }).summary).toBe("Se enviará a 1 cliente");
    expect(planSummary({ recipients: 0, skipped: 0, keyChanged: 0, noPlan: 0, alreadySent: 0, threads: 0 })).toBe("Se enviará a 0 clientes");
  });
  it("chat apagado bloquea con su mensaje, antes que todo lo demás", () => {
    const p = plan({ threads: [thread(1)], services, chatEnabled: false, now: sd(23) });
    expect(p.blocked).toEqual({ reason: "chat_off", message: "El chat está apagado; no se puede enviar." });
  });
  it("fuera de horario bloquea con el mensaje acordado, aunque haya destinatarios", () => {
    const p = plan({ threads: [thread(1)], services, now: sd(20, 0) });
    expect(p.blocked).toEqual({ reason: "outside_hours", message: "Disponible de 8:00 a. m. a 8:00 p. m." });
    expect(p.recipients).toHaveLength(1);
  });
  it("texto vacío o solo espacios bloquea", () => {
    expect(plan({ text: "   \n ", threads: [thread(1)], services }).blocked?.reason).toBe("empty_text");
  });
  it("tope de longitud: 280 pasa, 281 no; se cuentan caracteres, no bytes (emoji = 1)", () => {
    const base = { threads: [thread(1)], services };
    expect(plan({ ...base, text: "a".repeat(BROADCAST_SEND_MAX) }).blocked).toBeNull();
    expect(plan({ ...base, text: "a".repeat(BROADCAST_SEND_MAX + 1) }).blocked?.reason).toBe("text_too_long");
    expect(plan({ ...base, text: "😀".repeat(BROADCAST_SEND_MAX) }).blocked).toBeNull();
    // Los espacios de los extremos no cuentan.
    expect(plan({ ...base, text: ` ${"a".repeat(BROADCAST_SEND_MAX)} ` }).blocked).toBeNull();
  });
  it("el texto planeado va sin espacios sobrantes", () => {
    expect(plan({ text: "  Hola  ", threads: [thread(1)], services }).text).toBe("Hola");
  });
  it("nadie a quien enviar bloquea", () => {
    expect(plan({ threads: [thread(4)], services }).blocked?.reason).toBe("nobody");
    expect(plan({ threads: [], services }).blocked?.reason).toBe("nobody");
  });
  it("continuar: los que ya lo recibieron se omiten y no se cuentan como sin plan", () => {
    const p = plan({ threads: [thread(1), thread(2)], services, alreadySent: new Set([cid(1)]) });
    expect(p.recipients.map((r) => r.client)).toEqual([cid(2)]);
    expect(p.skipped).toEqual([{ client: cid(1), reason: "already_sent" }]);
    expect(p.summary).toContain("1 ya lo recibieron");
  });
  it("sin promesas: ningún texto de la interfaz del envío dice «garantizado» ni promete resultados", () => {
    const p = plan({ threads: [thread(1), thread(3, true), thread(5)], services });
    const all = [p.summary, OUTSIDE_HOURS_MESSAGE, ...(plan({ chatEnabled: false }).blocked ? [plan({ chatEnabled: false }).blocked!.message] : [])].join(" ");
    expect(all).not.toMatch(/garantiz|garantí|asegurad|curar|cura\b/i);
  });
});

describe("id fijo por (anuncio, cliente)", () => {
  it("es determinista, cumple el patrón del servidor y distingue anuncio y cliente", () => {
    const a = broadcastMessageId("AbCdEfGhIjKl", cid(1));
    expect(a).toBe(broadcastMessageId("AbCdEfGhIjKl", cid(1)));
    expect(MESSAGE_ID.test(a)).toBe(true);
    expect(a).not.toBe(broadcastMessageId("AbCdEfGhIjKl", cid(2)));
    expect(a).not.toBe(broadcastMessageId("ZzCdEfGhIjKl", cid(1)));
  });
  it("clientes reales distintos (ids de 43 caracteres aleatorios) dan ids distintos", () => {
    const rand = (i: number) => `cf_${Buffer.from(`user-${i}`.padEnd(32, "x")).toString("base64url").slice(0, 43).padEnd(43, "Q")}`;
    const ids = new Set(Array.from({ length: 500 }, (_, i) => broadcastMessageId("AbCdEfGhIjKl", rand(i))));
    expect(ids.size).toBe(500);
  });
  it("rechaza anuncio o cliente mal formados", () => {
    expect(() => broadcastMessageId("corto", cid(1))).toThrow();
    expect(() => broadcastMessageId("AbCdEfGhIjKl", "cf_corto")).toThrow();
    expect(() => broadcastMessageId("AbCdEfGh IjKl", cid(1))).toThrow();
  });
  it("newAnnouncementId: 12 caracteres válidos", () => {
    const id = newAnnouncementId((n) => new Uint8Array(n).map((_, i) => i * 37));
    expect(id).toMatch(/^[A-Za-z0-9]{12}$/);
  });
});

/* ---------- el envío en tandas ---------- */

class Clock {
  t: number;
  sleeps: number[] = [];
  constructor(start: number) {
    this.t = start;
  }
  deps(over: Partial<RunDeps> & { send: RunDeps["send"] }): RunDeps {
    return {
      isKeyChanged: (e) => e instanceof Error && e.message === "key_changed",
      now: () => this.t,
      sleep: async (ms) => {
        this.sleeps.push(ms);
        this.t += ms;
      },
      ...over,
    };
  }
}
const clients = (n: number) => Array.from({ length: n }, (_, i) => cid(i + 1));

describe("runBroadcast", () => {
  it("envía en tandas de 20 con 1 minuto entre tandas (45 clientes = 3 tandas, 2 pausas)", async () => {
    const clock = new Clock(sd(9));
    const calls: string[] = [];
    const state = await runBroadcast(newRun("AbCdEfGhIjKl", "Hola", clients(45), clock.t), clock.deps({ send: async (c) => void calls.push(c) }));
    expect(state.status).toBe("done");
    expect(state.sent).toHaveLength(45);
    expect(state.pending).toHaveLength(0);
    expect(clock.sleeps).toEqual([BATCH_PAUSE_MS, BATCH_PAUSE_MS]);
    expect(calls).toEqual(clients(45));
  });
  it("respeta el límite del coach: a lo sumo BATCH_SIZE peticiones por minuto, 1200 por hora (< 2000)", () => {
    expect(BATCH_SIZE).toBe(20);
    expect((BATCH_SIZE * 3600_000) / BATCH_PAUSE_MS).toBeLessThan(2000);
  });
  it("cada cliente recibe un id fijo y el mismo id al repetir", async () => {
    const clock = new Clock(sd(9));
    const ids = new Map<string, string>();
    await runBroadcast(newRun("AbCdEfGhIjKl", "Hola", clients(3), clock.t), clock.deps({ send: async (c, id) => void ids.set(c, id) }));
    for (const [c, id] of ids) expect(id).toBe(broadcastMessageId("AbCdEfGhIjKl", c));
  });
  it("llave cambiada: se salta y se cuenta aparte; un fallo no detiene al resto", async () => {
    const clock = new Clock(sd(9));
    const state = await runBroadcast(
      newRun("AbCdEfGhIjKl", "Hola", clients(4), clock.t),
      clock.deps({
        send: async (c) => {
          if (c === cid(2)) throw new Error("key_changed");
          if (c === cid(3)) throw new Error("Error del servidor");
        },
      }),
    );
    expect(state.sent).toEqual([cid(1), cid(4)]);
    expect(state.keyChanged).toEqual([cid(2)]);
    expect(state.failed).toEqual([{ client: cid(3), error: "Error del servidor" }]);
    expect(state.status).toBe("done");
    expect(reportLine(state)).toBe("Enviados 2 · omitidos por llave cambiada 1 · fallidos 1 · pendientes 0");
  });
  it("si cierra el horario entre tandas se detiene (paused_hours) y lo que falta queda pendiente", async () => {
    const clock = new Clock(sd(19, 30));
    const calls: string[] = [];
    // La pausa de 1 min no basta para cerrar; hacemos que la primera tanda tarde hasta las 20:00.
    const state = await runBroadcast(
      newRun("AbCdEfGhIjKl", "Hola", clients(45), clock.t),
      clock.deps({
        send: async (c) => {
          calls.push(c);
          if (calls.length === 20) clock.t = sd(20, 0);
        },
      }),
    );
    expect(state.status).toBe("paused_hours");
    expect(calls).toHaveLength(20);
    expect(state.sent).toHaveLength(20);
    expect(state.pending).toEqual(clients(45).slice(20));
  });
  it("fuera de horario desde el principio no envía nada", async () => {
    const clock = new Clock(sd(21));
    const calls: string[] = [];
    const state = await runBroadcast(newRun("AbCdEfGhIjKl", "Hola", clients(3), clock.t), clock.deps({ send: async (c) => void calls.push(c) }));
    expect(calls).toEqual([]);
    expect(state.status).toBe("paused_hours");
    expect(state.pending).toHaveLength(3);
  });
  it("detener: termina la tanda en curso y deja el resto pendiente", async () => {
    const clock = new Clock(sd(9));
    let stop = false;
    const state = await runBroadcast(
      newRun("AbCdEfGhIjKl", "Hola", clients(45), clock.t),
      clock.deps({
        send: async () => {
          stop = true;
        },
        shouldStop: () => stop,
      }),
    );
    expect(state.status).toBe("stopped");
    expect(state.sent).toHaveLength(20);
    expect(state.pending).toHaveLength(25);
  });
  it("guarda el avance tras cada tanda", async () => {
    const clock = new Clock(sd(9));
    const seen: number[] = [];
    await runBroadcast(newRun("AbCdEfGhIjKl", "Hola", clients(45), clock.t), clock.deps({ send: async () => undefined, onProgress: (s) => void seen.push(s.sent.length) }));
    expect(seen).toEqual([20, 40, 45, 45]);
  });
  it("reintento solo de los fallidos: mismos ids, y lo ya enviado no se vuelve a enviar", async () => {
    const clock = new Clock(sd(9));
    const sentTo: Record<string, string[]> = {};
    let failOnce = true;
    const send = async (c: string, id: string) => {
      if (c === cid(2) && failOnce) throw new Error("red");
      (sentTo[c] ??= []).push(id);
    };
    const first = await runBroadcast(newRun("AbCdEfGhIjKl", "Hola", clients(3), clock.t), clock.deps({ send }));
    expect(first.failed.map((f) => f.client)).toEqual([cid(2)]);
    failOnce = false;
    const again = await runBroadcast(retryFailed(first), clock.deps({ send }));
    expect(again.failed).toEqual([]);
    expect(again.sent.sort()).toEqual(clients(3).sort());
    expect(sentTo[cid(1)]).toHaveLength(1);
    expect(sentTo[cid(3)]).toHaveLength(1);
    expect(sentTo[cid(2)]).toEqual([broadcastMessageId("AbCdEfGhIjKl", cid(2))]);
  });
});

describe("cleanRun (el avance guardado)", () => {
  it("acepta un avance válido y descarta lo ajeno", () => {
    const good = { announcementId: "AbCdEfGhIjKl", text: "Hola", startedAt: 5, pending: [cid(1), "nada"], sent: [cid(2)], keyChanged: [], failed: [{ client: cid(3), error: "x" }, { client: "mal", error: "y" }], status: "paused_hours" };
    expect(cleanRun(good)).toEqual({ announcementId: "AbCdEfGhIjKl", text: "Hola", startedAt: 5, pending: [cid(1)], sent: [cid(2)], keyChanged: [], failed: [{ client: cid(3), error: "x" }], status: "paused_hours" });
  });
  it("un avance guardado «running» (la Central se cerró) vuelve como detenido", () => {
    expect(cleanRun({ announcementId: "AbCdEfGhIjKl", text: "Hola", status: "running" })?.status).toBe("stopped");
  });
  it.each([null, 5, "x", {}, { announcementId: "corto", text: "Hola" }, { announcementId: "AbCdEfGhIjKl", text: "" }])("rechaza %j", (raw) => {
    expect(cleanRun(raw)).toBeNull();
  });
});
