"use client";

import { ChatWidget } from "./ChatWidget";
import { createDevMockSend } from "./devMockTransport";

const devSend = createDevMockSend();

export function DevChatRoot() {
  return (
    <ChatWidget
      endpoint="/api/chat"
      page={{ kind: "home" }}
      theme="dark"
      sendMessage={devSend}
      simulated
    />
  );
}