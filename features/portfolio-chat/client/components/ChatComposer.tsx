import { ArrowUp, Square } from "lucide-react";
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
      <label className={styles.visuallyHidden} htmlFor="portfolio-chat-input">
        Ask a question
      </label>
      <div className={styles.inputRow}>
        <textarea
          ref={inputRef}
          rows={1}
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
        {isStreaming ? (
          <button
            key="stop"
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
            disabled={!draft.trim()}
          >
            <ArrowUp size={21} aria-hidden="true" />
          </button>
        )}
      </div>
      <p className={styles.notice}>
        {simulated
          ? "Simulated answers. Nothing is sent to OpenAI."
          : "Messages go to OpenAI. Avoid sensitive details."}
      </p>
    </form>
  );
}
