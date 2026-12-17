"use client";

import type { ChatWidgetProps } from "../shared/contracts";
import { ChatWidget } from "./ChatWidget";
import { createDevMockSend } from "./devMockTransport";

const devSend = createDevMockSend();

export function DevChatRoot({ invitations }: Pick<ChatWidgetProps, "invitations">) {
  return (
    <ChatWidget
      invitations={invitations}
      endpoint="/api/chat"
      page={{ kind: "home" }}
      sendMessage={devSend}
      simulated
    />
  );
}