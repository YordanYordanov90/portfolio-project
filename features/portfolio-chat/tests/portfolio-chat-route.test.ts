// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { chatLimits } from "../shared/limits";
import { POST } from "@/app/api/chat/route";
import { articleTitles } from "@/lib/portfolio-chat/knowledge";

vi.mock("server-only", () => ({}));

const slug = "ai-spec-blueprint-system-definition-layer";
const article = articleTitles.find(item => item.id === slug)!;
const body = {
  message: "Summarize this article",
  history: [],
  page: { kind: "article", slug, title: article.title },
};
const request = (text = JSON.stringify(body)) => new Request("https://example.org/api/chat", {
  method: "POST", headers: { "x-forwarded-for": "192.0.2.1" }, body: text,
});
const network = vi.fn<typeof fetch>();
const admitted = () => Response.json({ result: 0 });
const denied = () => Response.json({ result: Date.now() + 60_000 });

beforeEach(() => {
  vi.stubEnv("PORTFOLIO_CHAT_ENABLED", "true");
  vi.stubEnv("VERCEL", "1");
  vi.stubEnv("CHAT_IDENTITY_SECRET", "a".repeat(64));
  vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://example.upstash.io");
  vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "fake");
  vi.stubEnv("OPENAI_API_KEY", "fake");
  vi.stubGlobal("fetch", network.mockReset());
  vi.spyOn(console, "info").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it.each([undefined, "false", "1", "TRUE"])("rejects disabled POST without external work (%s)", async value => {
  vi.stubEnv("PORTFOLIO_CHAT_ENABLED", value);
  expect((await POST(request())).status).toBe(404);
  expect(network).not.toHaveBeenCalled();
  expect(console.info).not.toHaveBeenCalled();
});

it("streams the Step 8 article after both Redis checks with server-selected evidence", async () => {
  const title = "Chat History Is Not Project Architecture";
  const citations = [{ id: "article:" + slug, claim: title, quote: title }];
  const delta = { content: title + "§" + JSON.stringify(citations) };
  const choices = [{ index: 0, delta, finish_reason: "stop" }];
  network.mockResolvedValueOnce(admitted()).mockResolvedValueOnce(admitted())
    .mockResolvedValueOnce(new Response("data: " + JSON.stringify({ choices }) + "\n\ndata: [DONE]\n\n", {
      headers: { "content-type": "text/event-stream" },
    }));
  const result = await POST(request());
  expect(result.status).toBe(200);
  const stream = await result.text();
  expect(stream).toContain('"source-url"');
  expect(stream).toContain("/blog/" + slug);
  expect(stream).toContain('"finish"');
  expect(network).toHaveBeenCalledTimes(3);
  const [rate, daily, provider] = network.mock.calls;
  expect(JSON.parse(String(rate[1]?.body))[3]).toMatch(/^portfolio:chat:rate:[a-f0-9]{64}$/);
  expect(JSON.parse(String(daily[1]?.body)).slice(3)).toEqual(["portfolio:chat:daily", 1000000, 86400000, 1050]);
  expect(String(provider[0])).toBe("https://api.openai.com/v1/chat/completions");
  const payload = JSON.parse(String(provider[1]?.body));
  const prompt = JSON.parse(payload.messages.at(-1).content);
  expect(prompt.evidence[0]).toMatchObject({ title: article.title, id: "article:" + slug });
  expect(prompt.question).toBe(body.message);
  expect(JSON.stringify(vi.mocked(console.info).mock.calls)).not.toContain(body.message);
});

it.each([["{", 400], ["x".repeat(65537), 413]] as const)("rejects invalid input %#", async (text, status) => {
  expect((await POST(request(text))).status).toBe(status);
  expect(network).not.toHaveBeenCalled();
});

it.each(["OPENAI_API_KEY", "VERCEL", "CHAT_IDENTITY_SECRET", "UPSTASH_REDIS_REST_TOKEN"])(
  "fails closed without %s", async key => {
    vi.stubEnv(key, undefined);
    expect((await POST(request())).status).toBe(503);
    expect(network).not.toHaveBeenCalled();
  },
);

it.each([1, 2])("rejects quota exhaustion on Redis call %i", async count => {
  if (count === 2) network.mockResolvedValueOnce(admitted());
  network.mockResolvedValueOnce(denied());
  const result = await POST(request());
  expect(result.status).toBe(429);
  expect(Number(result.headers.get("retry-after"))).toBeGreaterThan(0);
  expect(network).toHaveBeenCalledTimes(count);
});

it.each([1, 2, 3])("stops without retries on service failure at call %i", async count => {
  for (let i = 1; i < count; i++) network.mockResolvedValueOnce(admitted());
  network.mockResolvedValueOnce(new Response("internal details", { status: 503 }));
  const result = await POST(request());
  expect(result.status).toBe(503);
  expect(await result.text()).not.toContain("internal details");
  expect(network).toHaveBeenCalledTimes(count);
});

it("preserves partial output without publishing sources after a provider interruption", async () => {
  const choices = [{ index: 0, delta: { content: "Partial answer" }, finish_reason: null }];
  const stream = "data: " + JSON.stringify({ choices }) + "\n\ndata: invalid\n\n";
  network.mockResolvedValueOnce(admitted()).mockResolvedValueOnce(admitted())
    .mockResolvedValueOnce(new Response(stream, { headers: { "content-type": "text/event-stream" } }));
  const result = await POST(request());
  expect(result.status).toBe(200);
  const output = await result.text();
  expect(output).toContain("Partial answer");
  expect(output).toContain('"error"');
  expect(output).not.toContain('"finish"');
  expect(output).not.toContain('"source-url"');
  expect(network).toHaveBeenCalledTimes(3);
});

it("times out stalled Redis admission without calling the provider", async () => {
  vi.useFakeTimers();
  try {
    network.mockImplementationOnce(() => new Promise<never>(() => {}));
    const pending = POST(request());
    await vi.advanceTimersByTimeAsync(chatLimits.timeoutMs + 1);
    expect((await pending).status).toBe(503);
    expect(network).toHaveBeenCalledTimes(1);
    expect(network.mock.calls[0][1]?.signal?.aborted).toBe(true);
  } finally {
    vi.useRealTimers();
  }
});
