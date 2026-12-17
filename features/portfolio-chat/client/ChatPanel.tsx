"use client";

import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";
import type { ConversationController } from "./useConversation";
import { BorderBeam } from "./components/BorderBeam";
import styles from "./widget.module.css";

type ChatPanelProps = {
  open: boolean;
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
  simulated,
  conversation,
  onMinimize,
}: Omit<ChatPanelProps, "open">) {
  const present = useIsPresent();
  const reduced = useReducedMotion();
  const closed = { opacity: 0, scale: reduced ? 1 : 0.78, y: reduced ? 0 : 32 };

  const {
    turns,
    draft,
    setDraft,
    send,
    stop,
    reset,
    isStreaming,
    statusLabel,
  } = conversation;

  const submitDraft = () => {
    if (isStreaming || !draft.trim()) {
      return;
    }
    void send(draft);
  };

  return (
    <div
      className={styles.panel}
      role="dialog"
      inert={!present}
      aria-hidden={!present}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !event.nativeEvent.isComposing) onMinimize();
      }}
      aria-label="YordanovLab AI"
      data-testid="chat-panel"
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
        <header className={styles.header}>
          <span>YordanovLab AI</span>
          <div className={styles.actions}>
            <button type="button" className={styles.button} onClick={reset}>
              New chat
            </button>
            <button type="button" className={styles.button} onClick={onMinimize}>
              Minimize
            </button>
          </div>
        </header>

        <div className={styles.thread} data-testid="chat-thread">
          {turns.map((turn) => (
            <article key={turn.id} aria-label="Conversation turn">
              <div className={styles.userBubble}>{turn.question}</div>
              {turn.answerText ? (
                <div className={styles.assistantBlock} data-testid="assistant-answer">
                  {turn.answerText}
                </div>
              ) : null}
              {turn.status === "streaming" && !turn.answerText ? (
                <p className={styles.status} role="status">
                  Thinking…
                </p>
              ) : null}
              {statusLabel(turn.status) && turn.status !== "streaming" ? (
                <p className={styles.status}>{statusLabel(turn.status)}</p>
              ) : null}
              {turn.status === "error" && turn.errorMessage ? (
                <p className={styles.status}>{turn.errorMessage}</p>
              ) : null}
              {turn.sources.length > 0 ? (
                <div className={styles.sources}>
                  {turn.sources.map((source) => (
                    <a
                      key={source.id}
                      href={source.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {source.title}
                    </a>
                  ))}
                </div>
              ) : null}
            </article>
          ))}
        </div>

        <form
          className={styles.composer}
          onSubmit={(event) => {
            event.preventDefault();
            submitDraft();
          }}
        >
          {simulated ? (
            <p className={styles.notice}>
              Simulated answers. Nothing is sent to OpenAI.
            </p>
          ) : null}
          <label className={styles.visuallyHidden} htmlFor="portfolio-chat-input">
            Ask a question
          </label>
          <textarea
            autoFocus
            id="portfolio-chat-input"
            className={styles.textarea}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) {
                return;
              }
              event.preventDefault();
              submitDraft();
            }}
            placeholder="Ask a question…"
            disabled={isStreaming}
          />
          <div className={styles.actions}>
            {isStreaming ? (
              <button type="button" className={`${styles.button} ${styles.buttonPrimary}`} onClick={stop}>
                Stop
              </button>
            ) : null}
            <button
              type="submit"
              className={`${styles.button} ${styles.buttonPrimary}`}
              disabled={isStreaming || !draft.trim()}
            >
              Send
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}