"use client";

import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties } from "react";

import type { ChatWidgetMountProps } from "../shared/contracts";
import { ChatInvitation } from "./components/ChatInvitation";
import { useChatInvitation } from "./lib/useChatInvitation";
import { Orb } from "./components/Orb";
import { useConversation } from "./useConversation";
import {
  PORTFOLIO_CHAT_OPEN_EVENT,
  type PortfolioChatOpenDetail,
} from "./lib/portfolioChatOpen";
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
  prepareSend,
  sendMessage,
  invitations,
  simulated = false,
  accent,
}: ChatWidgetMountProps) {
  const launcher = useRef<HTMLButtonElement>(null);
  const cardOpener = useRef<HTMLButtonElement | null>(null);
  const [open, setOpen] = useState(false);
  const [panelMounted, setPanelMounted] = useState(false);

  useEffect(() => {
    if (open) prepareSend?.();
  }, [open, prepareSend]);

  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const syncVisibility = () => setHidden(document.hidden);
    syncVisibility();
    document.addEventListener("visibilitychange", syncVisibility);
    return () => document.removeEventListener("visibilitychange", syncVisibility);
  }, []);

  const conversation = useConversation({ page, sendMessage });

  const [hovered, setHovered] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const invitation = useChatInvitation(
    invitations, hidden, hovered || keyboardFocus, panelMounted,
  );

  const togglePanel = (draft?: string) => {
    cardOpener.current = null;
    if (draft && !conversation.draft) conversation.setDraft(draft);
    setPanelMounted(true);
    setOpen((value) => !value);
  };

  const setDraft = conversation.setDraft;

  useEffect(() => {
    const onOpen = (event: Event) => {
      const detail = (event as CustomEvent<PortfolioChatOpenDetail>).detail;
      cardOpener.current = detail?.opener ?? null;
      setPanelMounted(true);
      setOpen(true);
      if (detail?.draft) {
        setDraft((current) => (current ? current : detail.draft!));
      }
    };
    window.addEventListener(PORTFOLIO_CHAT_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(PORTFOLIO_CHAT_OPEN_EVENT, onOpen);
  }, [setDraft]);

  return (
    <div
      className={`${styles.widget} ${styles.root}`}
      data-hidden={hidden || undefined}
      data-testid="portfolio-chat-widget"
      style={accentStyle(accent)}
    >
      {invitation.copy && (
        <ChatInvitation
          copy={invitation.copy}
          visible={invitation.visible}
          onFocusChange={invitation.setFocused}
          onSelect={togglePanel}
        />
      )}
      <button
        type="button"
        ref={launcher}
        className={styles.launcher}
        aria-label="Ask YordanovLab AI"
        aria-expanded={open}
        data-hovered={hovered && !open || undefined}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={(event) => setKeyboardFocus(event.currentTarget.matches(":focus-visible"))}
        onBlur={() => setKeyboardFocus(false)}
        onClick={() => togglePanel()}
      >
        <Orb size={52} status={conversation.latest?.status} />
        {!invitation.visible && (
          <span
            className={styles.launcherPrompt}
            aria-hidden="true"
            hidden={open}
            inert={open}
          >
            Ask <span className={styles.promptBrand}>YordanovLab&nbsp;</span>AI
          </span>
        )}
      </button>
      {panelMounted ? (
        <Suspense fallback={null}>
          <ChatPanel
            open={open}
            page={page}
            simulated={simulated}
            conversation={conversation}
            onMinimize={() => {
              const opener = cardOpener.current;
              const target = opener?.isConnected ? opener : launcher.current;
              target?.focus({ preventScroll: true });
              setOpen(false);
            }}
          />
        </Suspense>
      ) : null}
    </div>
  );
}
