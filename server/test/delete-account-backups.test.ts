/** /delete-account says in both languages that the server's backup copies keep deleted data for up to 14 more days. */
import { expect, it } from "vitest";
import worker from "../src/index";
import { makeEnv } from "./helpers/setup";

const ctx = { waitUntil: () => undefined, passThroughOnException: () => undefined } as unknown as ExecutionContext;
const page = async (query: string) => {
  const { env } = makeEnv();
  return (await worker.fetch(new Request(`https://worker.test/delete-account${query}`) as never, env, ctx)).text();
};

it("both languages tell apart the active data and the 14 days of backup copies", async () => {
  expect(await page("")).toContain("hasta 14 días más");
  const en = await page("?lang=en");
  expect(en).toContain("Your active data is deleted right away.");
  expect(en).toContain("encrypted, for up to 14 more days");
  expect(en).not.toContain("It is deleted at once");
});
