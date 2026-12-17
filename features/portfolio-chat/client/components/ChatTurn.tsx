import type { ConversationTurn, TurnStatus } from "../../shared/contracts";
import { AssistantMarkdown } from "./AssistantMarkdown";
import { ChatSources } from "./ChatSources";
import styles from "../widget.module.css";

type ChatTurnProps = {
  turn: ConversationTurn;
  statusLabel: (status: TurnStatus) => string | null;
};

export function ChatTurn({ turn, statusLabel }: ChatTurnProps) {
  return (
    <article aria-label="Conversation turn">
      <div className={styles.userBubble}>{turn.question}</div>
      {turn.answerText ? (
        <AssistantMarkdown content={turn.answerText} sources={turn.sources} />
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
      <ChatSources sources={turn.sources} />
    </article>
  );
}
