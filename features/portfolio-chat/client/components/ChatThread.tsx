import type { ConversationTurn, PageContext, TurnStatus } from "../../shared/contracts";
import { ChatSuggestions } from "./ChatSuggestions";
import { ChatTurn } from "./ChatTurn";
import styles from "../widget.module.css";

type ChatThreadProps = {
  page: PageContext;
  turns: ConversationTurn[];
  isStreaming: boolean;
  statusLabel: (status: TurnStatus) => string | null;
  onSendSuggestion: (question: string) => void;
};

export function ChatThread({
  page,
  turns,
  isStreaming,
  statusLabel,
  onSendSuggestion,
}: ChatThreadProps) {
  return (
    <div className={styles.thread} data-testid="chat-thread">
      {page.kind === "article" ? (
        <div
          className={styles.pageContext}
          data-testid="chat-page-context"
          data-article-slug={page.slug}
        >
          <p className={styles.pageContextLabel}>Reading now</p>
          <p className={styles.pageContextTitle}>{page.title}</p>
        </div>
      ) : null}
      {turns.length === 0 ? (
        <ChatSuggestions
          page={page}
          disabled={isStreaming}
          onSelect={onSendSuggestion}
        />
      ) : null}
      {turns.map((turn) => (
        <ChatTurn key={turn.id} turn={turn} statusLabel={statusLabel} />
      ))}
    </div>
  );
}