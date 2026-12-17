import type { Ref } from "react";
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

export function ChatComposer({
  inputRef,
  simulated,
  draft,
  isStreaming,
  onDraftChange,
  onSubmit,
  onStop,
}: ChatComposerProps) {
  return (
    <form
      className={styles.composer}
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <p className={styles.notice}>
        {simulated
          ? "Simulated answers. Nothing is sent to OpenAI."
          : "Messages go to OpenAI. Avoid sensitive details."}
      </p>
      <label className={styles.visuallyHidden} htmlFor="portfolio-chat-input">
        Ask a question
      </label>
      <textarea
        ref={inputRef}
        autoFocus
        id="portfolio-chat-input"
        className={styles.textarea}
        value={draft}
        onChange={(event) => onDraftChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) {
            return;
          }
          event.preventDefault();
          onSubmit();
        }}
        placeholder="Ask a question…"
        readOnly={isStreaming}
      />
      <div className={styles.actions}>
        {isStreaming ? (
          <button
            type="button"
            className={`${styles.button} ${styles.buttonPrimary}`}
            onClick={onStop}
          >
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
  );
}