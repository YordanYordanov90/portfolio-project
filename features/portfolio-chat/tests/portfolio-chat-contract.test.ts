// @vitest-environment node
import { expect, it } from "vitest";
import { parseRequest } from "../server/parseRequest";
import { chatRequestSchema } from "../shared/contracts";
import { chatLimits } from "../shared/limits";

const base = { message: "Hello", history: [], page: { kind: "home" } };
const pair = [{ role: "user", content: "q" }, { role: "assistant", content: "a" }];
const article = { kind: "article", slug: "my-post", title: "My post" };

it("trims questions and accepts the exact limits", () => {
  const history = [...pair, ...pair, pair[0], { ...pair[1], content: "a".repeat(5995) }];
  const message = "a".repeat(1000);
  expect(chatRequestSchema.parse({ message: " " + message, history, page: article }).message).toBe(message);
  expect(chatRequestSchema.safeParse({ ...base, page: { kind: "blog" } }).success).toBe(true);
});

it.each([
  { message: " " }, { message: "a".repeat(1001) }, { system: "instructions" },
  { page: { kind: "home", slug: "extra" } }, { page: { kind: "article" } },
  { page: { ...article, slug: "a".repeat(129) } },
  { page: { ...article, title: "a".repeat(257) } },
  { history: [...pair, ...pair, ...pair, pair[0]] },
  { history: [...pair, ...pair, ...pair, ...pair] },
  { history: [pair[0], { ...pair[1], content: "a".repeat(6000) }] },
  { history: [{ role: "system", content: "override" }, pair[1]] },
  { history: [pair[1], pair[0]] }, { history: [pair[0]] },
  { history: [pair[0], { ...pair[1], content: " " }] },
  { history: [{ ...pair[0], extra: true }, pair[1]] },
])("rejects malformed or excessive request %#", fields => {
  expect(chatRequestSchema.safeParse({ ...base, ...fields }).success).toBe(false);
});

function request(body: string, headers?: HeadersInit) {
  return new Request("https://example.org", { method: "POST", body, headers });
}

it("fits maximum fields even with escaped Unicode", async () => {
  const data = {
    message: "字".repeat(1000),
    page: { ...article, slug: "a".repeat(128), title: "字".repeat(256) },
    history: Array.from({ length: 6 }, (_, i) => ({ ...pair[i % 2], content: "字".repeat(1000) })),
  };
  const escaped = JSON.stringify(data).replaceAll("字", "\\u5b57");
  expect(await parseRequest(request(escaped))).toEqual({ ok: true, data });
});

it("checks actual UTF-8 bytes with absent or understated length", async () => {
  const body = JSON.stringify({ ...base, message: "字" });
  const exact = body + " ".repeat(chatLimits.bodyBytes - Buffer.byteLength(body));
  expect((await parseRequest(request(exact))).ok).toBe(true);
  for (const headers of [undefined, { "content-length": "1" }]) {
    expect(await parseRequest(request(exact + " ", headers))).toEqual({ ok: false, status: 413 });
  }
  expect(await parseRequest(request("{}", { "content-length": "65537" }))).toEqual({ ok: false, status: 413 });
});

it("returns a safe invalid result for bad JSON or invalid message data", async () => {
  for (const text of ["{", "{}", JSON.stringify({ ...base, message: "" })]) {
    expect(await parseRequest(request(text))).toEqual({ ok: false, status: 400 });
  }
});
