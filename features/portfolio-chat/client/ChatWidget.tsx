"use client";

import { lazy, Suspense, useState } from "react";

import type { ChatWidgetMountProps } from "../shared/contracts";
import { useConversation } from "./useConversation";
import styles from "./widget.module.css";

const ChatPanel = lazy(() =>
  import("./ChatPanel").then((module) => ({ default: module.ChatPanel })),
);

export function ChatWidget({
  page,
  sendMessage,
  simulated = false,
}: ChatWidgetMountProps) {
  const [open, setOpen] = useState(false);
  const [panelMounted, setPanelMounted] = useState(false);

  const conversation = useConversation({ page, sendMessage });

  const togglePanel = () => {
    setPanelMounted(true);
    setOpen((value) => !value);
  };

  return (
    <div className={styles.root} data-testid="portfolio-chat-widget">
      <button
        type="button"
        className={styles.launcher}
        aria-label="Ask YordanovLab AI"
        aria-expanded={open}
        onClick={togglePanel}
      >
        Ask YordanovLab AI
      </button>
      {panelMounted ? (
        <Suspense fallback={null}>
          <ChatPanel
            open={open}
            simulated={simulated}
            conversation={conversation}
            onMinimize={() => setOpen(false)}
          />
        </Suspense>
      ) : null}
    </div>
  );
}