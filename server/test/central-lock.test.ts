import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { cleanLock, DEFAULT_LOCK_MINUTES, hashPin, idleTooLong, isPin, LOCK_MINUTES, LOCK_OPEN_CHANNELS, pinWaitMs, verifyPin } from "../../coach-app/src/lock";

/* L3-31: the Central locks after a configurable time without use; the main process enforces it. */

const N = 2 ** 14; // fast in tests

describe("L3-31: PIN", () => {
  it("only a salted hash is kept; the right PIN opens, any other does not", () => {
    const h = hashPin("2468", undefined, N);
    expect(JSON.stringify(h)).not.toContain("2468");
    expect(verifyPin("2468", h)).toBe(true);
    expect(verifyPin("2469", h)).toBe(false);
    expect(verifyPin("", h)).toBe(false);
    // Two hashes of the same PIN differ (salt).
    expect(hashPin("2468", undefined, N).hash).not.toBe(h.hash);
    expect(verifyPin("2468", { ...h, salt: "corta" })).toBe(false);
  });

  it("a PIN has 4 to 32 characters, no spaces around it", () => {
    expect(isPin("1234")).toBe(true);
    expect(isPin("123")).toBe(false);
    expect(isPin(" 1234")).toBe(false);
    expect(isPin("x".repeat(33))).toBe(false);
    expect(isPin(1234)).toBe(false);
  });

  it("after 5 wrong tries each one waits, doubling up to 15 minutes", () => {
    expect([0, 4].map(pinWaitMs)).toEqual([0, 0]);
    expect(pinWaitMs(5)).toBe(30_000);
    expect(pinWaitMs(6)).toBe(60_000);
    expect(pinWaitMs(30)).toBe(15 * 60_000);
  });
});

describe("L3-31: settings and time", () => {
  it("the time is configurable from a fixed list; a time without a PIN is off; anything odd is off", () => {
    expect(LOCK_MINUTES).toContain(0);
    expect(LOCK_MINUTES).toContain(DEFAULT_LOCK_MINUTES);
    const pin = hashPin("2468", undefined, N);
    expect(cleanLock({ minutes: 15, pin })).toEqual({ minutes: 15, pin });
    expect(cleanLock({ minutes: 15, pin: null })).toEqual({ minutes: 0, pin: null });
    expect(cleanLock({ minutes: 7, pin })).toEqual({ minutes: 0, pin });
    expect(cleanLock({ minutes: 15, pin: { ...pin, N: 2 } })).toEqual({ minutes: 0, pin: null });
    expect(cleanLock("x")).toEqual({ minutes: 0, pin: null });
  });

  it("locks once the chosen minutes pass without use, never when off", () => {
    const pin = hashPin("2468", undefined, N);
    const t0 = 1_000_000;
    expect(idleTooLong({ minutes: 10, pin }, t0, t0 + 9 * 60_000)).toBe(false);
    expect(idleTooLong({ minutes: 10, pin }, t0, t0 + 10 * 60_000)).toBe(true);
    expect(idleTooLong({ minutes: 0, pin }, t0, t0 + 999 * 60_000)).toBe(false);
    expect(idleTooLong({ minutes: 10, pin: null }, t0, t0 + 999 * 60_000)).toBe(false);
  });
});

describe("L3-31: enforced by the main process", () => {
  const main = readFileSync(new URL("../../coach-app/src/main.ts", import.meta.url), "utf8");
  const preload = readFileSync(new URL("../../coach-app/src/preload.ts", import.meta.url), "utf8");

  it("while locked, handle() refuses every channel but the lock's own", () => {
    expect(main).toMatch(/if \(locked && !LOCK_OPEN_CHANNELS\.includes\(channel\)\) return \{ ok: false/);
    expect([...LOCK_OPEN_CHANNELS].sort()).toEqual(["lock:activity", "lock:recover", "lock:status", "lock:unlock"]);
    // No channel that reads clients, drafts or settings is open while locked.
    for (const c of LOCK_OPEN_CHANNELS) expect(c.startsWith("lock:")).toBe(true);
  });

  it("it opens locked with the lock on, locks on idle, on Windows lock and on sleep; the chat polls do not count as use", () => {
    expect(main).toContain("locked = settings.lock.pin !== null && settings.lock.minutes > 0;");
    expect(main).toMatch(/idleTooLong\(cleanLock\(settings\.lock\), lastActivity, Date\.now\(\)\)\) lockNow\(\)/);
    expect(main).toContain("powerMonitor.on('lock-screen'");
    expect(main).toContain("powerMonitor.on('suspend'");
    // Only lock:activity (keys and mouse in the window) moves lastActivity besides unlocking and setting the lock.
    expect(main.match(/lastActivity = Date\.now\(\)/g)!.length).toBeLessThanOrEqual(5);
    expect(main).not.toMatch(/handle\('chat:messages'[\s\S]{0,200}lastActivity/);
  });

  it("a forgotten PIN is replaced only with the copy of THIS PC's key", () => {
    const recover = main.slice(main.indexOf("handle('lock:recover'"), main.indexOf("handle('lock:set'"));
    expect(recover).toContain("theirs.signingSecret !== keys.signingSecret || theirs.box.secretKey !== keys.box.secretKey");
    expect(recover).toContain("settings.lock = { minutes: 0, pin: null }");
  });

  it("the window can reach the lock channels and hears when it locks", () => {
    for (const c of ["lock:status", "lock:activity", "lock:unlock", "lock:recover", "lock:set", "lock:now"]) expect(preload).toContain(`'${c}'`);
    expect(preload).toContain("ipcRenderer.on('central:locked'");
  });
});
