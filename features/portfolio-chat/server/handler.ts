import "server-only";

import { createUIMessageStreamResponse, type UIMessageChunk } from "ai";
import { requestErrors } from "../shared/contracts";
import { chatLimits } from "../shared/limits";
import { prepareAnswer, resolveCitations, type AnswerInput, type Budget, type GenerationOptions } from "./answer";
import type { KnowledgeSnapshot } from "./knowledge";
import { isPortfolioRequest, portfolioReply } from "./scope";
import { parseRequest } from "./parseRequest";
import { reservationUnits, type Admission, type Pricing, type UsageStore } from "./usage";

type Generation = AsyncGenerator<string, { citations: unknown; inputTokens?: number; outputTokens?: number }>;
type LogEntry = {
  requestId: string;
  status: number | "stream-error" | "cancelled" | "timeout";
  latencyMs: number;
  inputTokens?: number;
  outputTokens?: number;
};

export type HandlerOptions = {
  snapshot: KnowledgeSnapshot;
  identify: (request: Request, signal: AbortSignal) => Promise<string | null>;
  usage: UsageStore;
  budget: Budget;
  pricing: Pricing;
  generate?: (input: AnswerInput, options: GenerationOptions) => Generation;
  log: (entry: LogEntry) => void | Promise<void>;
};

// Bound the wait even if a storage or provider adapter ignores cancellation.
async function waitFor<T>(work: Promise<T>, signal: AbortSignal) {
  const cancelled = Promise.withResolvers<never>();
  const abort = () => cancelled.reject(new Error("Cancelled"));
  signal.addEventListener("abort", abort, { once: true });
  if (signal.aborted) abort();
  try {
    const value = await Promise.race([work, cancelled.promise]);
    signal.throwIfAborted();
    return value;
  } finally {
    signal.removeEventListener("abort", abort);
  }
}

const errors = {
  400: requestErrors[400],
  413: requestErrors[413],
  429: "Usage limit reached. Try again later.",
  503: "Chat is temporarily unavailable. Please try again.",
};

export function createChatHandler(options: HandlerOptions) {
  return async function handle(request: Request): Promise<Response> {
    const started = Date.now();
    const requestId = crypto.randomUUID();
    const controller = new AbortController();
    const signal = AbortSignal.any([request.signal, controller.signal]);
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, chatLimits.timeoutMs);
    let inputTokens: number | undefined;
    let finished = false;
    let activeGeneration: Generation | undefined;

    async function closeGeneration(generation: Generation) {
      controller.abort();
      await generation.return({ citations: [] });
    }

    function finish(status: LogEntry["status"], outputTokens?: number) {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      if (timedOut) status = "timeout";
      else if (signal.aborted) status = "cancelled";
      if (status !== 200 && activeGeneration) {
        // An iterator may still be awaiting provider I/O. Never delay the response on cleanup.
        void closeGeneration(activeGeneration).catch(() => {});
      }
      const entry = { requestId, status, latencyMs: Date.now() - started, inputTokens, outputTokens };
      try {
        void options.log(entry)?.catch(() => {});
      } catch {
        // Logging failures must not change admission or stream completion.
      }
    }

    function fail(status: keyof typeof errors, retrySeconds?: number) {
      finish(status);
      return Response.json({ error: errors[status] }, {
        status,
        headers: retrySeconds ? { "Retry-After": String(retrySeconds) } : undefined,
      });
    }

    function rejection(result: Admission) {
      if (result.allowed === true) return;
      if (result.allowed !== false || !Number.isSafeInteger(result.resetAtMs)) return fail(503);
      const seconds = Math.ceil((result.resetAtMs - Date.now()) / 1000);
      return seconds > 0 ? fail(429, seconds) : fail(503);
    }

    try {
      const parsed = await parseRequest(request, signal);
      signal.throwIfAborted();
      if (!parsed.ok) return fail(parsed.status);
      if (!options.generate || !options.snapshot.records.length) return fail(503);
      const identity = await waitFor(options.identify(request, signal), signal);
      if (!identity?.trim()) return fail(503);
      const limited = rejection(await waitFor(options.usage.checkRate(identity, signal), signal));
      if (limited) return limited;

      if (!isPortfolioRequest(parsed.data, options.snapshot)) {
        const delta = portfolioReply(parsed.data.message);
        const stream = new ReadableStream<UIMessageChunk>({
          start(writer) {
            writer.enqueue({ type: "text-start", id: "answer" });
            writer.enqueue({ type: "text-delta", id: "answer", delta });
            writer.enqueue({ type: "text-end", id: "answer" });
            writer.enqueue({ type: "finish", finishReason: "stop" });
            writer.close();
          },
        });
        finish(200);
        return createUIMessageStreamResponse({ stream });
      }

      const answer = prepareAnswer(parsed.data, options.snapshot, options.budget);
      if (!answer.ok) return fail(answer.reason === "insufficient-budget" ? 413 : 503);

      const units = reservationUnits(options.budget.maximum, options.pricing);
      signal.throwIfAborted();
      const exhausted = rejection(await waitFor(options.usage.reserveDaily(units, signal), signal));
      if (exhausted) return exhausted;

      signal.throwIfAborted();
      const generation = options.generate(answer.input, {
        selected: answer.selected, question: parsed.data.message,
        signal, maxOutputTokens: chatLimits.outputTokens, maxRetries: 0,
      });
      activeGeneration = generation;
      let first = "";
      while (!first.trim()) {
        const part = await waitFor(generation.next(), signal);
        if (part.done) return fail(503);
        first += part.value;
      }

      const stream = new ReadableStream<UIMessageChunk>({
        async start(writer) {
          const id = "answer";
          let text = first;
          try {
            writer.enqueue({ type: "text-start", id });
            writer.enqueue({ type: "text-delta", id, delta: first });
            while (true) {
              const part = await waitFor(generation.next(), signal);
              if (!part.done) {
                text += part.value;
                writer.enqueue({ type: "text-delta", id, delta: part.value });
                continue;
              }
              const { citations, outputTokens, inputTokens: actual } = part.value;
              if (actual !== undefined && Number.isSafeInteger(actual) && actual >= 0) inputTokens = actual;
              const sources = answer.unavailable ? [] : resolveCitations(citations, text, answer.selected);
              writer.enqueue({ type: "text-end", id });
              for (const { id: sourceId, title, url } of sources) {
                writer.enqueue({ type: "source-url", sourceId, title, url });
              }
              writer.enqueue({ type: "finish", finishReason: "stop" });
              finish(200, typeof outputTokens === "number" && outputTokens >= 0 && Number.isSafeInteger(outputTokens)
                ? outputTokens : undefined);
              break;
            }
          } catch {
            if (finished) return;
            finish("stream-error");
            writer.enqueue({ type: "error", errorText: errors[503] });
          }
          writer.close();
        },
        cancel() {
          controller.abort();
          finish("cancelled");
        },
      });
      return createUIMessageStreamResponse({ stream });
    } catch {
      return fail(503);
    }
  };
}
