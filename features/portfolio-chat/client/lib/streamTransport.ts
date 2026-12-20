import { DefaultChatTransport } from "ai";
import { ChatRequestError, ChatUsageLimit, type ChatSource, type SendMessageFn } from "../../shared/contracts";
import { validateSources } from "./validateSources";

export function createStreamSend(endpoint: string): SendMessageFn {
  const transport = new DefaultChatTransport({
    api: endpoint,
    prepareSendMessagesRequest: ({ body }) => ({ body: body ?? {} }),
    async fetch(input, init) {
      const response = await fetch(input, init);
      if (response.status === 400 || response.status === 413) {
        throw new ChatRequestError(response.status);
      }
      if (response.status === 429) {
        const retry = response.headers.get("retry-after");
        if (retry) {
          const time = /^\d+$/.test(retry) ? Date.now() + Number(retry) * 1000 : Date.parse(retry);
          const retryAt = new Date(time);
          if (Number.isFinite(retryAt.getTime())) throw new ChatUsageLimit(retryAt);
        }
      }
      if (!response.ok) throw new Error("Chat request failed");
      return response;
    },
  });

  return async ({ message, history, page, signal, onTextDelta, onSources }) => {
    const stream = await transport.sendMessages({
      trigger: "submit-message",
      chatId: "portfolio",
      messageId: undefined,
      messages: [],
      abortSignal: signal,
      body: { message, history, page },
    });
    const reader = stream.getReader();
    const sources: ChatSource[] = [];
    try {
      while (true) {
        const { done, value } = await reader.read();
        signal.throwIfAborted();
        if (done) throw new Error("Incomplete chat response");
        switch (value.type) {
          case "text-delta":
            onTextDelta(value.delta);
            break;
          case "source-url":
            sources.push({ id: value.sourceId, title: value.title ?? "", url: value.url });
            break;
          case "finish":
            if (value.finishReason && value.finishReason !== "stop") {
              throw new Error("Incomplete chat response");
            }
            onSources(validateSources(sources));
            return;
          case "abort":
          case "error":
            throw new Error("Chat response failed");
        }
      }
    } finally {
      void reader.cancel().catch(() => {});
      reader.releaseLock();
    }
  };
}
