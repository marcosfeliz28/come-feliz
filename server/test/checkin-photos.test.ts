/**
 * Point 60 (docs/AUDITORIA-PLANES.md): progress photos in the weekly check-in, end to end on real SQL. The phone
 * re-encodes, seals each part for Marcos and for itself, and uploads it; the server stores ciphertext it can't open and
 * keeps it 90 days (not the one day of an unsent PDF upload); the Central fetches, opens with the client's key and
 * checks size, hash and JPEG against the reference inside the encrypted check-in. Other clients, the coach's PDF route
 * and broken or oversized uploads are refused; the account deletion takes the photos.
 */
import { describe, expect, it } from "vitest";
import { CoachClient, createCoachKeys, publicKeys } from "../../coach-app/src/core";
import { checkInText, parseCheckIn, type CheckIn } from "../../src/lib/checkin";
import { CHECKIN_PHOTO_LIMITS, checkInPhotoRef, uploadCheckInPhoto } from "../../src/lib/checkinPhotos";
import { generateBoxKeys, seal } from "../../src/lib/e2e";
import { deleteAccount } from "../src/lib/accounts";
import { HttpError } from "../src/lib/http";
import { cleanup, RETENTION } from "../src/lib/usage";
import { handleChatFile, handleChatInfo, handleChatKey, handleChatPhotoPart, handleCoachFilePart, handleCoachMessages, handleCoachPhotoPart, handleCoachSend, handleCoachThreads } from "../src/routes/chat";
import { auth, DAY_MS, makeEnv, NOW, seedPlan } from "./helpers/setup";

const random = (n: number) => crypto.getRandomValues(new Uint8Array(n));
const A = "cf_photo_client_a";
const B = "cf_photo_client_b";

type Route = (r: Request, e: never, d?: { now?: () => number; fetchImpl?: typeof fetch }) => Promise<Response>;

/** A JPEG-looking file of `size` bytes (random content after the JPEG start). */
const jpeg = (size: number) => {
  const out = new Uint8Array(size);
  for (let at = 0; at < size; at += 65_536) out.set(random(Math.min(65_536, size - at)), at);
  out.set([0xff, 0xd8, 0xff, 0xe0], 0);
  return out;
};

function setup() {
  const coachKeys = createCoachKeys(random);
  const pub = publicKeys(coachKeys);
  const { d1, env } = makeEnv({ CHAT_ENABLED: "true", COACH_APP_PUBLIC_KEY: pub.COACH_APP_PUBLIC_KEY, COACH_BOX_KEY: pub.COACH_BOX_KEY });
  for (const id of [A, B]) {
    d1.execSql("INSERT INTO accounts (id, app_user_id, created_at) VALUES (?, ?, ?)", `acct-${id}`, id, NOW);
    seedPlan(d1, id, "active");
  }
  let clock = NOW;
  const routes: Record<string, Route> = {
    "/v1/coach-app/threads": handleCoachThreads as Route,
    "/v1/coach-app/messages": handleCoachMessages as Route,
    "/v1/coach-app/send": handleCoachSend as Route,
    "/v1/coach-app/file-part": handleCoachFilePart as Route,
    "/v1/coach-app/photo-part": handleCoachPhotoPart as Route,
  };
  const fetchImpl = (async (url: string, init?: RequestInit) =>
    routes[new URL(url).pathname]!(new Request(url, init), env as never, { now: () => clock, fetchImpl: (async () => new Response("{}")) as unknown as typeof fetch })) as unknown as typeof fetch;
  const program = new CoachClient("https://w.test", coachKeys, random, fetchImpl, () => (clock += 10));
  const call = async (h: unknown, who: string, body: unknown) => {
    const res = await (h as Route)(new Request("https://w.test/x", { method: "POST", headers: { "Content-Type": "application/json", ...(await auth(who)) }, body: JSON.stringify(body) }), env as never, { now: () => clock }).catch((e: HttpError) => e);
    return res instanceof Response ? { status: res.status, data: (await res.json()) as Record<string, any> } : { status: res.status, code: res.code };
  };
  const phones: Record<string, ReturnType<typeof generateBoxKeys>> = { [A]: generateBoxKeys(random), [B]: generateBoxKeys(random) };
  return { d1, env, pub, program, call, phones };
}

/** The phone side: registers its key, then seals and uploads each photo through /v1/chat/photo-part. */
async function upload(w: ReturnType<typeof setup>, who: string, files: Uint8Array[]) {
  const me = w.phones[who]!;
  await w.call(handleChatKey, who, { publicKey: me.publicKey });
  const coachKey = (await w.call(handleChatInfo, who, {})).data!.coachBoxKey as string;
  const refs = [];
  for (const f of files) {
    refs.push(
      await uploadCheckInPhoto(
        {
          random,
          part: async (id, idx, total, box) => {
            const r = await w.call(handleChatPhotoPart, who, { id, idx, total, box });
            if (r.status !== 200) throw new Error(String((r as { code?: string }).code));
          },
        },
        { me, coachKey },
        f,
      ),
    );
  }
  return refs;
}

const words = { title: (w: string) => `Semana ${w}`, feeling: (n: number) => `Ánimo ${n}`, weight: (kg: number) => `${kg} kg`, days: (n: number) => `${n} días`, hardest: "Difícil", proud: "Bien", question: "Pregunta" };

describe("point 60: photos and measurements in the check-in", () => {
  it("round trip: sealed on the phone, stored unreadable, opened and checked in the Central", async () => {
    const w = setup();
    const files = [jpeg(200_000), jpeg(CHECKIN_PHOTO_LIMITS.partBytes + 5000)];
    const refs = await upload(w, A, files);
    expect(refs.map((r) => r.parts)).toEqual([1, 2]);
    expect(w.d1.query("SELECT COUNT(*) AS n FROM chat_file_parts")[0]?.n).toBe(3);
    expect(w.d1.query("SELECT DISTINCT sender FROM chat_files")).toEqual([{ sender: "client" }]);

    // The check-in text names the photos and carries the measurements; the Central reads them from it.
    const checkIn: CheckIn = { v: 1, week: "2026-09-28", feeling: 4, waistCm: 82.4, hipCm: 101, photos: refs };
    const parsed = parseCheckIn(checkInText(checkIn, words));
    expect(parsed).toMatchObject({ waistCm: 82.4, hipCm: 101, photos: refs });

    await w.program.threads();
    const { clientKey } = await w.program.messages(A);
    for (const [i, ref] of parsed!.photos!.entries()) {
      const got = await w.program.checkInPhoto(A, clientKey, ref);
      expect(Buffer.from(got).equals(Buffer.from(files[i]!))).toBe(true);
    }
  });

  it("the Central refuses a photo whose reference does not match, or that is another client's", async () => {
    const w = setup();
    const [ref] = await upload(w, A, [jpeg(50_000)]);
    await upload(w, B, [jpeg(10_000)]);
    const { clientKey } = await w.program.messages(A);
    await expect(w.program.checkInPhoto(A, clientKey, { ...ref!, sha256: "0".repeat(64) })).rejects.toThrow("bad_photo");
    // Under client B the photo of A does not exist.
    const b = await w.program.messages(B);
    await expect(w.program.checkInPhoto(B, b.clientKey, ref!)).rejects.toThrow();
  });

  it("refuses wrong uploads: not sealed by the phone's key, too many parts, an id already used by a PDF or another client", async () => {
    const w = setup();
    await upload(w, A, [jpeg(1000)]);
    const coachKey = w.pub.COACH_BOX_KEY;
    const other = generateBoxKeys(random);
    const notMine = seal(jpeg(100), other, [coachKey, other.publicKey], random);
    expect(await w.call(handleChatPhotoPart, A, { id: "photo_id_000000000001", idx: 0, total: 1, box: notMine })).toMatchObject({ status: 400, code: "wrong_sender" });
    const me = w.phones[A]!;
    const box = seal(jpeg(100), me, [coachKey, me.publicKey], random);
    expect(await w.call(handleChatPhotoPart, A, { id: "photo_id_000000000002", idx: 0, total: CHECKIN_PHOTO_LIMITS.parts + 1, box })).toMatchObject({ status: 400 });
    expect((await w.call(handleChatPhotoPart, A, { id: "photo_id_000000000003", idx: 0, total: 1, box })).status).toBe(200);
    // The same id from client B, or a coach PDF part with it: refused.
    await w.call(handleChatKey, B, { publicKey: w.phones[B]!.publicKey });
    const boxB = seal(jpeg(100), w.phones[B]!, [coachKey, w.phones[B]!.publicKey], random);
    expect(await w.call(handleChatPhotoPart, B, { id: "photo_id_000000000003", idx: 0, total: 1, box: boxB })).toMatchObject({ status: 409, code: "id_in_use" });
    const { clientKey } = await w.program.messages(A);
    await expect(w.program.request("/v1/coach-app/file-part", { client: A, id: "photo_id_000000000003", idx: 0, total: 1, box: seal(jpeg(100), (w.program as unknown as { keys: { box: never } }).keys.box, [clientKey], random) })).rejects.toThrow();
    // The client's own PDF route does not serve a photo (no PDF message carries it).
    expect(await w.call(handleChatFile, A, { id: "photo_id_000000000003", idx: 0 })).toMatchObject({ status: 404 });
  });

  it("a photo is a JPEG within the limit before it is sealed", () => {
    expect(() => checkInPhotoRef("photo_id_000000000004", new TextEncoder().encode("%PDF-1.7 not a photo"))).toThrow("not_jpeg");
    expect(() => checkInPhotoRef("photo_id_000000000004", jpeg(CHECKIN_PHOTO_LIMITS.partBytes * CHECKIN_PHOTO_LIMITS.parts + 1))).toThrow("too_big");
    expect(() => checkInPhotoRef("photo_id_000000000004", new Uint8Array())).toThrow("empty");
  });

  it("kept 90 days (an unsent PDF upload goes after one), and deleted with the account", async () => {
    const w = setup();
    await upload(w, A, [jpeg(1000)]);
    await cleanup(w.env.DB, NOW + 2 * DAY_MS);
    expect(w.d1.query("SELECT COUNT(*) AS n FROM chat_files")[0]?.n).toBe(1);
    await cleanup(w.env.DB, NOW + (RETENTION.checkinPhotoDays + 1) * DAY_MS);
    expect(w.d1.query("SELECT COUNT(*) AS n FROM chat_files")[0]?.n).toBe(0);
    expect(w.d1.query("SELECT COUNT(*) AS n FROM chat_file_parts")[0]?.n).toBe(0);

    await upload(w, A, [jpeg(1000)]);
    await deleteAccount(w.env.DB, `acct-${A}`, { appUserId: A, now: NOW });
    expect(w.d1.query("SELECT COUNT(*) AS n FROM chat_files")[0]?.n).toBe(0);
  });
});
