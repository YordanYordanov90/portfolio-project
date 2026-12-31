"use client";

import { useMemo } from "react";
import type { ChatWidgetProps, SendMessageFn } from "../shared/contracts";
import { ChatWidget } from "./ChatWidget";

const loadTransport = () => import("./lib/streamTransport");

function prepareSend() {
  // A failed preload can be retried through the normal send error handling.
  void loadTransport().catch(() => {});
}

export function ChatRoot(props: ChatWidgetProps) {
  const { endpoint } = props;
  const send = useMemo<SendMessageFn>(() => {
    let transport: SendMessageFn | undefined;
    return async (params) => {
      const { createStreamSend } = await loadTransport();
      params.signal.throwIfAborted();
      transport ??= createStreamSend(endpoint);
      return transport(params);
    };
  }, [endpoint]);
  return <ChatWidget {...props} prepareSend={prepareSend} sendMessage={send} />;
}
