// @vitest-environment node
import { afterEach, expect, it, vi } from "vitest";
import { chatModel, createOpenAIGenerator } from "../server/answer";
import { createStreamSend } from "../client/lib/streamTransport";
import { createChatHandler, type HandlerOptions } from "../server/handler";
import { buildKnowledgeSnapshot } from "../server/knowledge";
import { reservationUnits, type UsageStore } from "../server/usage";
import { ChatUsageLimit } from "../shared/contracts";

vi.mock("server-only", () => ({}));
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const body = { message: "private question about Yordan", page: { kind: "home" }, history: [] };
const url = "https://example.org/chat";
const request = (signal?: AbortSignal, text = JSON.stringify(body)) =>
  new Request(url, { method: "POST", body: text, signal });
const source = { id: "about", title: "About", url: "https://example.org/#about" };
const allowed = { allowed: true } as const;
const denied = () => ({ allowed: false, resetAtMs: Date.now() + 60_000 } as const);
const pricing = { inputPerMillion: 1000, outputPerMillion: 200 };
const stall = () => new Promise<never>(() => {});

function fixture(overrides: Partial<HandlerOptions> = {}) {
  const log = vi.fn<HandlerOptions["log"]>();
  const generate = vi.fn<NonNullable<HandlerOptions["generate"]>>(async function* () {
    yield "private answer";
    yield " continued";
    const citation = { id: "about", claim: "private answer", quote: "Public bio" };
    return { citations: [citation, citation], inputTokens: 721, outputTokens: 3 };
  });
  const checkRate = vi.fn<UsageStore["checkRate"]>(async () => allowed);
  const reserveDaily = vi.fn<UsageStore["reserveDaily"]>(async () => allowed);
  const options: HandlerOptions = {
    snapshot: buildKnowledgeSnapshot([{ ...source, kind: "about", text: "Public bio" }]),
    identify: async () => "private identity",
    budget: { maximum: 1000, measure: () => 800 },
    pricing, usage: { checkRate, reserveDaily }, generate, log, ...overrides,
  };
  return { handle: createChatHandler(options), options, log, generate, checkRate, reserveDaily };
}

function client(handle: ReturnType<typeof createChatHandler>) {
  vi.stubGlobal("fetch", (input: string, init: RequestInit) => handle(new Request(input, init)));
  const params = {
    ...body, page: { kind: "home" } as const, signal: new AbortController().signal,
    onTextDelta: vi.fn(), onSources: vi.fn(),
  };
  return { params, send: () => createStreamSend(url)(params) };
}

it("reserves the rounded ceiling and streams only resolved sources to the Step 8 client", async () => {
  const { handle, generate, log, reserveDaily, checkRate } = fixture();
  const { send, params } = client(handle);
  await send();
  expect(checkRate).toHaveBeenCalledWith("private identity", expect.any(AbortSignal));
  expect(reservationUnits(800, pricing)).toBe(1);
  expect(reserveDaily).toHaveBeenCalledWith(2, expect.any(AbortSignal));
  expect(checkRate.mock.invocationCallOrder[0]).toBeLessThan(reserveDaily.mock.invocationCallOrder[0]);
  expect(reserveDaily.mock.invocationCallOrder[0]).toBeLessThan(generate.mock.invocationCallOrder[0]);
  expect(generate.mock.calls[0][1]).toMatchObject({ maxRetries: 0, maxOutputTokens: 500 });
  expect(params.onTextDelta.mock.calls).toEqual([["private answer"], [" continued"]]);
  expect(params.onSources.mock.calls).toEqual([[[source]]]);
  expect(log.mock.calls).toEqual([[{
    status: 200, requestId: expect.any(String), latencyMs: expect.any(Number), inputTokens: 721, outputTokens: 3,
  }]]);
  expect(JSON.stringify(log.mock.calls)).not.toContain("private");
});

it("uses the input ceiling rather than measured tokens and rejects invalid arithmetic", () => {
  expect(reservationUnits(1000, { inputPerMillion: 1000, outputPerMillion: 1 })).toBe(2);
  expect(() => reservationUnits(Number.MAX_SAFE_INTEGER, pricing)).toThrow();
});

it.each([["{", 400], ["{}", 400], ["x".repeat(65537), 413]] as const)(
  "rejects invalid input %# before rate checks", async (text, status) => {
    const { handle, generate, checkRate } = fixture();
    expect((await handle(request(undefined, text))).status).toBe(status);
    expect(checkRate).not.toHaveBeenCalled();
    expect(generate).not.toHaveBeenCalled();
  },
);

it.each<[Partial<HandlerOptions>, number]>([
  [{ identify: async () => null }, 503],
  [{ generate: undefined }, 503],
  [{ budget: { maximum: 1000, measure: () => NaN } }, 503],
  [{ budget: { maximum: 1000, measure: () => 1001 } }, 413],
  [{ pricing: { ...pricing, outputPerMillion: -1 } }, 503],
])("rejects unavailable configuration or oversized context %#", async (options, status) => {
  const { handle, generate, reserveDaily } = fixture(options);
  expect((await handle(request())).status).toBe(status);
  expect(generate).not.toHaveBeenCalled();
  expect(reserveDaily).not.toHaveBeenCalled();
});

it.each(["checkRate", "reserveDaily"] as const)("fails closed on %s outage or ambiguous result", async key => {
  const f = fixture();
  f[key].mockRejectedValueOnce(new Error("private storage details")).mockResolvedValueOnce(undefined as never);
  for (let i = 0; i < 2; i++) {
    const response = await f.handle(request());
    expect(response.status).toBe(503);
    expect(await response.text()).not.toContain("private");
  }
  expect(f.generate).not.toHaveBeenCalled();
  expect(JSON.stringify(f.log.mock.calls)).not.toContain("private");
});

it("returns actionable rate guidance before reserving", async () => {
  const f = fixture();
  f.checkRate.mockResolvedValue(denied());
  await expect(client(f.handle).send()).rejects.toBeInstanceOf(ChatUsageLimit);
  expect(f.reserveDaily).not.toHaveBeenCalled();
  expect(f.generate).not.toHaveBeenCalled();
});

it("admits only one of two handlers sharing the last reservation and reopens after reset", async () => {
  const f = fixture();
  let remaining = 2;
  f.reserveDaily.mockImplementation(async units => {
    if (units > remaining) return denied();
    remaining -= units;
    return allowed;
  });
  const second = createChatHandler({ ...f.options });
  const replies = await Promise.all([f.handle(request()), second(request())]);
  expect(replies.map(r => r.status).sort()).toEqual([200, 429]);
  expect(replies.find(r => r.status === 429)?.headers.get("retry-after")).toBe("60");
  await Promise.all(replies.map(r => r.text()));
  expect(f.generate).toHaveBeenCalledTimes(1);
  expect(remaining).toBe(0);
  remaining = 2;
  expect(await (await second(request())).text()).toContain('"finish"');
  expect(f.generate).toHaveBeenCalledTimes(2);
});

it("keeps reservations and hides provider details before and after first text", async () => {
  const f = fixture();
  f.generate.mockImplementationOnce(async function* () {
    yield " ";
    throw new Error("private details");
  }).mockImplementationOnce(async function* () {
    yield "Partial";
    throw new Error("private details");
  });
  const early = await f.handle(request());
  expect(early.status).toBe(503);
  expect(await early.text()).not.toContain("private");
  const { send, params } = client(f.handle);
  await expect(send()).rejects.toThrow("Chat response failed");
  expect(params.onTextDelta.mock.calls).toEqual([["Partial"]]);
  expect(f.reserveDaily).toHaveBeenCalledTimes(2);
  expect(f.log.mock.calls.map(([entry]) => entry.status)).toEqual([503, "stream-error"]);
  expect(JSON.stringify(f.log.mock.calls)).not.toContain("private");
});

it.each([false, true])("applies the 30s deadline with first text = %s", async partial => {
  vi.useFakeTimers();
  const f = fixture();
  f.generate.mockImplementation(async function* () {
    if (partial) yield "Partial";
    return await stall();
  });
  const pending = f.handle(request());
  await vi.advanceTimersByTimeAsync(29_999);
  expect(f.generate.mock.calls[0][1].signal.aborted).toBe(false);
  await vi.advanceTimersByTimeAsync(1);
  const response = await pending;
  expect(response.status).toBe(partial ? 200 : 503);
  const text = await response.text();
  if (partial) expect(text).toContain('"error"');
  expect(text).not.toContain('"finish"');
  expect(f.generate.mock.calls[0][1].signal.aborted).toBe(true);
  expect(f.log.mock.calls.map(([entry]) => entry.status)).toEqual(["timeout"]);
});

it("cancels a stalled body read before checking usage", async () => {
  vi.useFakeTimers();
  const f = fixture();
  const cancel = vi.fn();
  const pending = f.handle(new Request(url, {
    method: "POST", body: new ReadableStream({ cancel }), duplex: "half",
  } as RequestInit));
  await vi.advanceTimersByTimeAsync(30_000);
  expect((await pending).status).toBe(503);
  expect(cancel).toHaveBeenCalled();
  expect(f.checkRate).not.toHaveBeenCalled();
});

it("does not generate when disconnected during reservation", async () => {
  const f = fixture();
  const controller = new AbortController();
  f.reserveDaily.mockImplementation(async () => {
    controller.abort();
    return allowed;
  });
  expect((await f.handle(request(controller.signal))).status).toBe(503);
  expect(f.generate).not.toHaveBeenCalled();
});

it.each(["request", "response"])("propagates %s cancellation once", async side => {
  const f = fixture();
  f.generate.mockImplementation(async function* () {
    yield "Partial";
    return await stall();
  });
  const controller = new AbortController();
  const response = await f.handle(request(controller.signal));
  if (side === "request") {
    controller.abort();
    expect(await response.text()).not.toContain('"finish"');
  } else {
    await response.body!.cancel();
  }
  await vi.waitFor(() => expect(f.generate.mock.calls[0][1].signal.aborted).toBe(true));
  expect(f.log.mock.calls.map(([entry]) => entry.status)).toEqual(["cancelled"]);
  expect(f.reserveDaily).toHaveBeenCalledTimes(1);
});

it("stops waiting for stalled shared checks and never admits late results", async () => {
  vi.useFakeTimers();
  const f = fixture();
  const pending = Promise.withResolvers<typeof allowed>();
  f.checkRate.mockReturnValue(pending.promise);
  const response = f.handle(request());
  await vi.advanceTimersByTimeAsync(30_000);
  expect((await response).status).toBe(503);
  expect(f.checkRate.mock.calls[0][1].aborted).toBe(true);
  pending.resolve(allowed);
  await vi.advanceTimersByTimeAsync(0);
  expect(f.reserveDaily).not.toHaveBeenCalled();
  expect(f.generate).not.toHaveBeenCalled();
  expect(f.log).toHaveBeenCalledTimes(1);
});

it("retains a single charge when disconnect follows successful completion", async () => {
  const f = fixture();
  const controller = new AbortController();
  const response = await f.handle(request(controller.signal));
  await response.text();
  controller.abort();
  expect(f.reserveDaily).toHaveBeenCalledTimes(1);
  expect(f.log.mock.calls.map(([entry]) => entry.status)).toEqual([200]);
});

it.each(["sync", "async"])("isolates %s logger failures on success and rejection", async mode => {
  const log = vi.fn(() => {
    const error = new Error("private logging failure");
    if (mode === "sync") throw error;
    return Promise.reject(error);
  });
  const f = fixture({ log });
  const invalid = await f.handle(request(undefined, "{"));
  expect(invalid.status).toBe(400);
  expect(await invalid.text()).not.toContain("private");
  const success = await f.handle(request());
  expect(await success.text()).toContain('"finish"');
  expect(log).toHaveBeenCalledTimes(2);
});

it.each([false, true])("closes the generator on disconnect with partial output = %s", async partial => {
  const f = fixture();
  const controller = new AbortController();
  const waiting = Promise.withResolvers<void>();
  const cleaned = vi.fn();
  const generator = (async function* () {
    try {
      if (partial) yield "Partial";
      waiting.resolve();
      await new Promise<void>(resolve => {
        f.generate.mock.calls[0][1].signal.addEventListener("abort", () => resolve(), { once: true });
      });
      yield "late text";
      return { citations: [] };
    } finally {
      cleaned();
    }
  })();
  const close = vi.spyOn(generator, "return");
  f.generate.mockReturnValue(generator);
  const pending = f.handle(request(controller.signal));
  await waiting.promise;
  controller.abort();
  const response = await pending;
  expect(response.status).toBe(partial ? 200 : 503);
  expect(await response.text()).not.toContain("late text");
  await vi.waitFor(() => expect(cleaned).toHaveBeenCalledTimes(1));
  expect(close).toHaveBeenCalledTimes(1);
});

it.each(["disconnect", "invalid UTF-8"])("cancels a partial body on %s", async reason => {
  const f = fixture();
  const controller = new AbortController();
  const cancel = vi.fn();
  const stream = new ReadableStream<Uint8Array>({
    start(reader) { reader.enqueue(new TextEncoder().encode('{"message":"')); },
    pull(reader) {
      if (reason === "disconnect") controller.abort();
      else reader.enqueue(Uint8Array.of(255));
    },
    cancel,
  });
  const response = await f.handle(new Request(url, {
    method: "POST", body: stream, duplex: "half", signal: controller.signal,
  } as RequestInit));
  expect(response.status).toBe(reason === "disconnect" ? 503 : 400);
  expect(cancel).toHaveBeenCalledTimes(1);
  expect(f.checkRate).not.toHaveBeenCalled();
  expect(f.generate).not.toHaveBeenCalled();
});

it.each([
  { allowed: "true" },
  { allowed: false, resetAtMs: Number.NaN },
  { allowed: false, resetAtMs: 0 },
])("rejects malformed or expired admission result %#", async invalid => {
  const f = fixture();
  f.reserveDaily.mockResolvedValue(invalid as never);
  const response = await f.handle(request());
  expect(response.status).toBe(503);
  expect(response.headers.has("retry-after")).toBe(false);
  expect(f.generate).not.toHaveBeenCalled();
});

function providerFixture(providerFetch: typeof fetch) {
  vi.stubEnv("OPENAI_API_KEY", "simulated-key");
  const generate = createOpenAIGenerator(providerFetch);
  const { handle, log } = fixture({ generate });
  return { ...client(handle), log };
}

function simulatedStream(reason: string) {
  const events = ['{"id":"ab', 'out","claim":"Answer', ' here","quote":"Public bio"}\n', ""].map(content => {
    const delta = { content };
    const choices = [{ index: 0, delta, finish_reason: content ? null : reason }];
    return "data: " + JSON.stringify({ choices }) + "\n\n";
  });
  return new Response(events.join("") + "data: [DONE]\n\n", {
    headers: { "content-type": "text/event-stream" },
  });
}

it("streams through the OpenAI adapter and resolves split citation metadata", async () => {
  const fetchProvider = vi.fn<typeof fetch>(async () => simulatedStream("stop"));
  const { send, params } = providerFixture(fetchProvider);
  await send();
  const payload = JSON.parse(String(fetchProvider.mock.calls[0][1]?.body));
  expect(payload).toMatchObject({
    model: "gpt-6-luna", reasoning_effort: "none", max_completion_tokens: 500, store: false, stream: true,
  });
  expect(JSON.parse(payload.messages.at(-1).content)).toEqual({
    page: "home", question: body.message,
    evidence: [{ id: "about", title: "About", text: "Public bio" }],
  });
  expect(JSON.stringify(payload)).not.toContain("private identity");
  expect(JSON.stringify(payload)).not.toContain(source.url);
  expect(params.onTextDelta.mock.calls.flat().join("")).toBe("Answer here");
  expect(params.onSources).toHaveBeenCalledWith([source]);
});

it("does not retry a provider outage or log the response", async () => {
  const provider = vi.fn(async () => new Response("private failure", { status: 503 }));
  const { send, log } = providerFixture(provider);
  await expect(send()).rejects.toThrow();
  expect(provider).toHaveBeenCalledTimes(1);
  expect(log).toHaveBeenCalledWith(expect.objectContaining({ status: 503 }));
  expect(JSON.stringify(log.mock.calls)).not.toContain("private");
});

it("preserves partial text without publishing sources on a token limit", async () => {
  const { send, params } = providerFixture(async () => simulatedStream("length"));
  await expect(send()).rejects.toThrow();
  expect(params.onTextDelta.mock.calls.flat().join("")).toBe("Answer here");
  expect(params.onSources).not.toHaveBeenCalled();
});

it("propagates a disconnect to provider fetch and ignores a late answer", async () => {
  const started = Promise.withResolvers<AbortSignal>();
  const late = Promise.withResolvers<Response>();
  const { send, params } = providerFixture(async (_, init) => {
    started.resolve(init!.signal!);
    return late.promise;
  });
  const controller = new AbortController();
  params.signal = controller.signal;
  const pending = send();
  const upstream = await started.promise;
  controller.abort();
  expect(upstream.aborted).toBe(true);
  late.resolve(simulatedStream("stop"));
  await expect(pending).rejects.toThrow();
  expect(params.onTextDelta).not.toHaveBeenCalled();
  expect(params.onSources).not.toHaveBeenCalled();
});

it("reserves Luna input and output in micro-USD without cache discounts", () => {
  expect(reservationUnits(8_000, chatModel.pricing)).toBe(1_050);
});

it("suppresses even a matching blog index citation for an unavailable article", async () => {
  const { handle } = fixture({
    snapshot: buildKnowledgeSnapshot([{ ...source, id: "blog-index", kind: "blog-index", text: "Public blog index" }]),
    generate: async function* () {
      const claim = "Public blog index";
      yield claim;
      return { citations: [{ id: "blog-index", claim, quote: claim }] };
    },
  });
  const page = { kind: "article", title: "Unknown", slug: "missing" };
  const response = await handle(request(undefined, JSON.stringify({ ...body, page })));
  const stream = await response.text();
  expect(stream).toContain('"finish"');
  expect(stream).not.toContain("source-url");
});
