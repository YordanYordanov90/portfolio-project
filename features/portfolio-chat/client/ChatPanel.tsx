"use client";

import type { ConversationController } from "./useConversation";
import styles from "./widget.module.css";

type ChatPanelProps = {
  open: boolean;
  simulated: boolean;
  conversation: ConversationController;
  onMinimize: () => void;
};

export function ChatPanel({
  open,
  simulated,
  conversation,
  onMinimize,
}: ChatPanelProps) {
  if (!open) {
    return null;
  }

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
      aria-label="YordanovLab AI"
      data-testid="chat-panel"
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
    </div>
  );
}