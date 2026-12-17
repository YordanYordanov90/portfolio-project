"use client";

import dynamic from "next/dynamic";

const DevChatRoot =
  process.env.NODE_ENV === "development"
    ? dynamic(
        () =>
          import("@/features/portfolio-chat/client/DevChatRoot").then(
            (module) => module.DevChatRoot,
          ),
        { ssr: false },
      )
    : null;

export function PortfolioChatHost() {
  return DevChatRoot ? <DevChatRoot /> : null;
}
