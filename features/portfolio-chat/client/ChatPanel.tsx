"use client";

import { useLayoutEffect, useRef } from "react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";
import { ChatComposer } from "./components/ChatComposer";
import { ChatHeader } from "./components/ChatHeader";
import { ChatThread } from "./components/ChatThread";
import { useMobileChatModal } from "./lib/useChatPanelShell";
import type { PageContext } from "../shared/contracts";
import type { ConversationController } from "./useConversation";
import { BorderBeam } from "./components/BorderBeam";
import styles from "./widget.module.css";

type ChatPanelProps = {
  open: boolean;
  page: PageContext;
  simulated: boolean;
  conversation: ConversationController;
  onMinimize: () => void;
};

export function ChatPanel({ open, ...props }: ChatPanelProps) {
  return (
    <AnimatePresence>
      {open && <PanelContents key="panel" {...props} />}
    </AnimatePresence>
  );
}

function PanelContents({
  page,
  simulated,
  conversation,
  onMinimize,
}: Omit<ChatPanelProps, "open">) {
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const present = useIsPresent();
  const reduced = useReducedMotion();
  const { mobileModal, panelRef } = useMobileChatModal(present);
  // An interrupted exit reuses the textarea, so mount-only autofocus misses reopens.
  useLayoutEffect(() => {
    if (present) inputRef.current?.focus({ preventScroll: true });
  }, [present]);

  const closed = { opacity: 0, scale: reduced ? 1 : 0.78, y: reduced ? 0 : 32 };

  const {
    turns,
    draft,
    setDraft,
    send,
    stop,
    reset,
    isStreaming,
    latest,
    retry,
  } = conversation;

  const submitDraft = () => {
    if (isStreaming || !draft.trim()) {
      return;
    }
    // Send is replaced by Stop while the request is active.
    inputRef.current?.focus({ preventScroll: true });
    void send(draft, "composer");
  };

  return (
    <div
      ref={panelRef}
      className={`${styles.panel} ${mobileModal ? styles.panelModal : ""}`}
      role="dialog"
      inert={!present}
      aria-hidden={!present}
      aria-modal={mobileModal ? true : undefined}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !event.nativeEvent.isComposing) onMinimize();
      }}
      aria-label="YordanovLab AI"
      data-testid="chat-panel"
      data-mobile-modal={mobileModal || undefined}
    >
      <motion.div
        aria-hidden="true"
        className={styles.shell}
        initial={closed}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}
        exit={{ ...closed, transition: { duration: reduced ? 0 : 0.2, ease: "easeIn" } }}
      >
        <BorderBeam />
      </motion.div>
      <motion.div
        className={styles.content}
        initial={{ opacity: 0, y: reduced ? 0 : 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: reduced ? 0 : 0.08, duration: reduced ? 0 : 0.2 }}
        exit={{ opacity: 0, transition: { duration: reduced ? 0 : 0.09 } }}
      >
        <ChatHeader status={latest?.status} onReset={reset} onMinimize={onMinimize} />
        <ChatThread
          page={page}
          turns={turns}
          latest={latest}
          isStreaming={isStreaming}
          onRetry={(id) => {
            inputRef.current?.focus({ preventScroll: true });
            void retry(id);
          }}
          onSendSuggestion={(question) => {
            if (isStreaming || !question.trim()) {
              return;
            }
            inputRef.current?.focus({ preventScroll: true });
            void send(question, "starter");
          }}
        />
        <ChatComposer
          inputRef={inputRef}
          simulated={simulated}
          draft={draft}
          isStreaming={isStreaming}
          onDraftChange={setDraft}
          onSubmit={submitDraft}
          onStop={() => {
            stop();
            inputRef.current?.focus({ preventScroll: true });
          }}
        />
      </motion.div>
    </div>
  );
}