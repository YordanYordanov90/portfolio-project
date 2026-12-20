import { ArrowUp, Square } from "lucide-react";
import type { Ref } from "react";
import { chatLimits } from "../../shared/limits";
import styles from "../widget.module.css";

type ChatComposerProps = {
  inputRef: Ref<HTMLTextAreaElement>;
  simulated: boolean;
  draft: string;
  isStreaming: boolean;
  onDraftChange: (value: string) => void;
  onSubmit: () => void;
  onStop: () => void;
};

// A response can finish while the visitor has tabbed to Stop.
function restoreStopFocus(button: HTMLButtonElement | null) {
  if (!button) return;
  return () => {
    if (document.activeElement === button) {
      button.form?.querySelector("textarea")?.focus({ preventScroll: true });
    }
  };
}

export function ChatComposer({
  inputRef,
  simulated,
  draft,
  isStreaming,
  onDraftChange,
  onSubmit,
  onStop,
}: ChatComposerProps) {
  const tooLong = draft.trim().length > chatLimits.question;
  return (
    <form
      className={styles.composer}
      onSubmit={(event) => {
        event.preventDefault();
        if (!tooLong) onSubmit();
      }}
    >
      <label className={styles.visuallyHidden} htmlFor="portfolio-chat-input">
        Ask a question
      </label>
      <div className={styles.inputRow}>
        <textarea
          ref={inputRef}
          rows={1}
          id="portfolio-chat-input"
          className={styles.textarea}
          aria-invalid={tooLong || undefined}
          aria-describedby={tooLong ? "portfolio-chat-length" : undefined}
          value={draft}
          onChange={(event) => onDraftChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) {
              return;
            }
            event.preventDefault();
            if (!tooLong) onSubmit();
          }}
          placeholder="Ask a question…"
          readOnly={isStreaming}
        />
        {isStreaming ? (
          <button
            key="stop"
            ref={restoreStopFocus}
            type="button"
            aria-label="Stop"
            className={styles.submitAction}
            onClick={onStop}
          >
            <Square size={15} fill="currentColor" aria-hidden="true" />
          </button>
        ) : (
          <button
            key="send"
            type="submit"
            aria-label="Send"
            className={styles.submitAction}
            disabled={tooLong || !draft.trim()}
          >
            <ArrowUp size={21} aria-hidden="true" />
          </button>
        )}
      </div>
      {tooLong && (
        <p id="portfolio-chat-length" role="alert" className={styles.notice}>
          Shorten your question to {chatLimits.question} characters or fewer.
        </p>
      )}
      <p className={styles.notice}>
        {simulated
          ? "Simulated answers. Nothing is sent to OpenAI."
          : "OpenAI receives your question and recent chat history. Avoid sensitive details."}
      </p>
    </form>
  );
}
