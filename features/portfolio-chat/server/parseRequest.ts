import { chatRequestSchema, type ChatRequest } from "../shared/contracts";
import { chatLimits } from "../shared/limits";

type ParseResult = { ok: true; data: ChatRequest } | { ok: false; status: 400 | 413 };

export async function parseRequest(request: Request): Promise<ParseResult> {
  const invalid = { ok: false, status: 400 } as const;
  const oversized = { ok: false, status: 413 } as const;
  if (Number(request.headers.get("content-length")) > chatLimits.bodyBytes) return oversized;
  if (!request.body) return invalid;

  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let body = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > chatLimits.bodyBytes) {
        void reader.cancel().catch(() => {});
        return oversized;
      }
      body += decoder.decode(value, { stream: true });
    }
    const result = chatRequestSchema.safeParse(JSON.parse(body + decoder.decode()));
    return result.success ? { ok: true, data: result.data } : invalid;
  } catch {
    return invalid;
  } finally {
    reader.releaseLock();
  }
}
