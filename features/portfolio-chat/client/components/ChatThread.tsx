import type { ConversationTurn, TurnStatus } from "../../shared/contracts";
import styles from "../widget.module.css";

type ChatThreadProps = {
  turns: ConversationTurn[];
  statusLabel: (status: TurnStatus) => string | null;
};

export function ChatThread({ turns, statusLabel }: ChatThreadProps) {
  return (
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
  );
}