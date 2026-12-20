// @vitest-environment node
import { afterEach, expect, it, vi } from "vitest";
import { createUsageStore, identifyVisitor } from "../server/admission";
import { createChatHandler } from "../server/handler";
import { buildKnowledgeSnapshot } from "../server/knowledge";
import { chatModel, inputBudget } from "../server/answer";
import { reservationUnits } from "../server/usage";

vi.mock("server-only", () => ({}));
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const request = (ip = "192.0.2.1") => new Request("https://example.org/chat", {
  method: "POST", headers: { "x-forwarded-for": ip },
  body: JSON.stringify({ message: "What has Yordan built?", history: [], page: { kind: "home" } }),
});
const signal = new AbortController().signal;

it("requires Vercel, one valid IP and a secret, and normalizes IPv6", async () => {
  vi.stubEnv("VERCEL", undefined);
  vi.stubEnv("CHAT_IDENTITY_SECRET", "a".repeat(64));
  expect(await identifyVisitor(request())).toBeNull();
  vi.stubEnv("VERCEL", "1");
  for (const ip of ["", "invalid", "192.0.2.1, 192.0.2.2"]) {
    expect(await identifyVisitor(request(ip))).toBeNull();
  }
  const id = await identifyVisitor(request("::1"));
  expect(id).toMatch(/^[a-f0-9]{64}$/);
  expect(await identifyVisitor(request("0:0:0:0:0:0:0:1"))).toBe(id);
  expect(await identifyVisitor(request())).not.toBe(id);
  vi.stubEnv("CHAT_IDENTITY_SECRET", "");
  expect(await identifyVisitor(request())).toBeNull();
});

it("fails closed on ambiguous Redis replies and invalid credentials", async () => {
  vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://example.upstash.io");
  vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "fake");
  const fetchRedis = vi.fn();
  vi.stubGlobal("fetch", fetchRedis);
  const store = createUsageStore();
  for (const reply of [{}, { result: "0" }, { result: -1 }, { result: 0, error: "failed" }]) {
    fetchRedis.mockResolvedValueOnce(Response.json(reply));
    await expect(store.reserveDaily(1, signal)).rejects.toThrow();
  }
  vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
  await expect(store.reserveDaily(1, signal)).rejects.toThrow();
  expect(fetchRedis).toHaveBeenCalledTimes(4);
});

it.runIf(process.env.CHAT_REDIS_TEST === "1")("races isolated Upstash handlers and verifies both resets", async () => {
  const scope = { id: crypto.randomUUID(), windowMs: 2000, dayMs: 6000 };
  const a = createUsageStore(scope);
  const b = createUsageStore(scope);
  const identity = "a".repeat(64);
  const admissions = await Promise.all(Array.from({ length: 6 }, (_, index) =>
    (index % 2 ? a : b).checkRate(identity, signal)));
  expect(admissions.filter(r => r.allowed)).toHaveLength(5);
  const denied = admissions.find(r => !r.allowed);
  if (!denied || denied.allowed) throw new Error("Missing rate reset");
  await new Promise(resolve => setTimeout(resolve, denied.resetAtMs - Date.now() + 150));
  expect(await b.checkRate(identity, signal)).toEqual({ allowed: true });

  const generate = vi.fn(async function* () {
    yield "Synthetic";
    return { citations: [] };
  });
  const handler = (usage: typeof a) => createChatHandler({
    usage, identify: async () => "b".repeat(64), log: () => {}, generate,
    snapshot: buildKnowledgeSnapshot([{ kind: "about", id: "about", title: "About",
      text: "Synthetic evidence", url: "https://example.org/" }]),
    pricing: chatModel.pricing, budget: inputBudget,
  });
  const units = reservationUnits(inputBudget.maximum, chatModel.pricing);
  // Start close to the beginning of a shortened UTC period.
  await new Promise(resolve => setTimeout(resolve, scope.dayMs - Date.now() % scope.dayMs + 150));
  expect(await a.reserveDaily(1_000_000 - units, signal)).toEqual({ allowed: true });
  const replies = await Promise.all([handler(a)(request()), handler(b)(request())]);
  expect(replies.map(r => r.status).sort()).toEqual([200, 429]);
  expect(Number(replies.find(r => r.status === 429)?.headers.get("retry-after"))).toBeGreaterThan(0);
  await Promise.all(replies.map(r => r.text()));
  expect(generate).toHaveBeenCalledTimes(1);
  const exhausted = await b.reserveDaily(1, signal);
  if (exhausted.allowed) throw new Error("Double admission");
  expect(exhausted.resetAtMs % scope.dayMs).toBe(0);
  await new Promise(resolve => setTimeout(resolve, exhausted.resetAtMs - Date.now() + 150));
  expect(await (await handler(b)(request())).text()).toContain('"finish"');
  expect(generate).toHaveBeenCalledTimes(2);
}, 30_000);

it("uses the production limits, forwards cancellation and never stores raw identity", async () => {
  vi.stubEnv("VERCEL", "1");
  vi.stubEnv("CHAT_IDENTITY_SECRET", "a".repeat(64));
  vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://example.upstash.io");
  vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "fake");
  const fetchRedis = vi.fn<typeof fetch>(async () => Response.json({ result: 0 }));
  vi.stubGlobal("fetch", fetchRedis);
  const store = createUsageStore();
  const identity = await identifyVisitor(request());
  if (!identity) throw new Error("Missing identity");
  await store.checkRate(identity, signal);
  await store.reserveDaily(reservationUnits(inputBudget.maximum, chatModel.pricing), signal);
  const commands = fetchRedis.mock.calls.map(([, options]) => {
    expect(options?.signal).toBe(signal);
    expect(options?.body).not.toContain("192.0.2.1");
    return JSON.parse(String(options?.body)).slice(3);
  });
  expect(commands).toEqual([
    ["portfolio:chat:rate:" + identity, 5, 60000, expect.any(String)],
    ["portfolio:chat:daily", 1000000, 86400000, 1050],
  ]);
});
