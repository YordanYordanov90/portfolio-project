"use client";

import { lazy, Suspense, useState, type CSSProperties } from "react";

import type { ChatWidgetMountProps } from "../shared/contracts";
import { Orb } from "./components/Orb";
import { useConversation } from "./useConversation";
import styles from "./widget.module.css";

const ChatPanel = lazy(() =>
  import("./ChatPanel").then((module) => ({ default: module.ChatPanel })),
);

function accentStyle(accent?: string): CSSProperties | undefined {
  if (!accent || !/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(accent)) return;

  const hex = accent.length === 4 ? accent.replace(/[^#]/g, "$&$&") : accent;
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  // Prefer black when it meets the 4.5:1 text contrast threshold.
  return {
    "--signal": accent,
    "--chat-on-signal": (luminance + 0.05) / 0.05 >= 4.5 ? "#000" : "#fff",
  } as CSSProperties;
}

export function ChatWidget({
  page,
  sendMessage,
  simulated = false,
  accent,
}: ChatWidgetMountProps) {
  const [open, setOpen] = useState(false);
  const [panelMounted, setPanelMounted] = useState(false);

  const conversation = useConversation({ page, sendMessage });

  const togglePanel = () => {
    setPanelMounted(true);
    setOpen((value) => !value);
  };

  return (
    <div
      className={`${styles.widget} ${styles.root}`}
      data-testid="portfolio-chat-widget"
      style={accentStyle(accent)}
    >
      <button
        type="button"
        className={styles.launcher}
        aria-label="Ask YordanovLab AI"
        aria-expanded={open}
        onClick={togglePanel}
      >
        <Orb size={52} />
        <span className={styles.launcherLabel} aria-hidden="true">
          Ask YordanovLab AI
        </span>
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