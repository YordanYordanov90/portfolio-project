import type { Ref } from "react";
import type { ConversationTurn } from "../../shared/contracts";
import { AssistantMarkdown } from "./AssistantMarkdown";
import { ChatSources } from "./ChatSources";
import styles from "../widget.module.css";

type ChatTurnProps = {
  turn: ConversationTurn;
  answerRef?: Ref<HTMLDivElement>;
  onRetry: (id: string) => void;
  isStreaming: boolean;
};

export function ChatTurn({ turn, answerRef, onRetry, isStreaming }: ChatTurnProps) {
  return (
    <article aria-label="Conversation turn">
      <div className={styles.userBubble}>{turn.question}</div>
      {turn.answerText ? (
        <AssistantMarkdown answerRef={answerRef} content={turn.answerText} sources={turn.sources} />
      ) : null}
      {turn.status === "pending" && <p className={styles.status}>Thinking…</p>}
      {turn.status === "interrupted" && <p className={styles.status}>Answer interrupted</p>}
      {turn.status === "error" && (
        <div className={styles.recovery}>
          <p className={styles.status}>{turn.errorMessage}</p>
          {turn.retryHistory && (
            <button
              type="button"
              className={styles.button}
              disabled={isStreaming}
              onClick={() => onRetry(turn.id)}
            >
              Retry
            </button>
          )}
        </div>
      )}
      <ChatSources sources={turn.sources} />
    </article>
  );
}
