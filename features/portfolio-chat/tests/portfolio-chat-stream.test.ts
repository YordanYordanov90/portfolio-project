// @vitest-environment node
import { createUIMessageStreamResponse, type UIMessageChunk } from "ai";
import { afterEach, expect, it, vi } from "vitest";
import { createStreamSend } from "../client/lib/streamTransport";
import { ChatUsageLimit } from "../shared/contracts";

afterEach(() => { vi.unstubAllGlobals(); });

function params() {
  return {
    message: "question", history: [], page: { kind: "home" } as const,
    signal: new AbortController().signal, onTextDelta: vi.fn(), onSources: vi.fn(),
  };
}

function response(...chunks: UIMessageChunk[]) {
  return createUIMessageStreamResponse({
    stream: new ReadableStream({
      start(controller) {
        for (const chunk of chunks) controller.enqueue(chunk);
        controller.close();
      },
    }),
  });
}

const start = { type: "text-start", id: "1" } as const;
const delta = { type: "text-delta", id: "1", delta: "Hello 字" } as const;

it("decodes split UTF-8 and combined SDK events exactly once and only posts contract fields", async () => {
  const source = { type: "source-url", sourceId: "a", title: "About", url: "https://example.org/" } as const;
  const original = response(start, delta, { ...delta, delta: "!" }, { type: "text-end", id: "1" },
    source, source, { ...source, sourceId: "b", url: "javascript:alert(1)" }, { type: "finish" });
  const bytes = new Uint8Array(await original.arrayBuffer());
  const split = bytes.indexOf(0xe5) + 1;
  expect(split).toBeGreaterThan(0);
  const fetchMock = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async () => new Response(new ReadableStream({
    start(controller) {
      controller.enqueue(bytes.slice(0, split));
      controller.enqueue(bytes.slice(split));
      controller.close();
    },
  }), { headers: original.headers }));
  vi.stubGlobal("fetch", fetchMock);
  const input = params();
  await createStreamSend("/api/chat")(input);
  const [url, init] = fetchMock.mock.calls[0];
  expect(url).toBe("/api/chat");
  expect(init.signal).toBe(input.signal);
  expect(JSON.parse(String(init.body))).toEqual({ message: "question", history: [], page: { kind: "home" } });
  expect(input.onTextDelta.mock.calls).toEqual([["Hello 字"], ["!"]]);
  expect(input.onSources.mock.calls).toEqual([[[{ id: "a", title: "About", url: source.url }]]]);
});

it("fails safely after partial text on errors or missing finish", async () => {
  for (const reply of [response(start, delta), response(start, delta, { type: "error", errorText: "private" })]) {
    vi.stubGlobal("fetch", async () => reply);
    const input = params();
    await expect(createStreamSend("/api/chat")(input)).rejects.toThrow(/^(Chat response failed|Incomplete chat response)$/);
    expect(input.onTextDelta).toHaveBeenCalledTimes(1);
  }
});

it("maps Retry-After to the existing usage limit state", async () => {
  vi.stubGlobal("fetch", async () => new Response(null, { status: 429, headers: { "Retry-After": "30" } }));
  await expect(createStreamSend("/api/chat")(params())).rejects.toBeInstanceOf(ChatUsageLimit);
});
