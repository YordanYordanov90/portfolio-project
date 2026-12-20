"use client";

import { useMemo } from "react";
import type { ChatWidgetProps } from "../shared/contracts";
import { ChatWidget } from "./ChatWidget";
import { createStreamSend } from "./lib/streamTransport";

export function ChatRoot(props: ChatWidgetProps) {
  const send = useMemo(() => createStreamSend(props.endpoint), [props.endpoint]);
  return <ChatWidget {...props} sendMessage={send} />;
}
