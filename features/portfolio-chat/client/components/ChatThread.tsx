import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ConversationTurn, PageContext } from "../../shared/contracts";
import { ChatSuggestions } from "./ChatSuggestions";
import { ChatTurn } from "./ChatTurn";
import styles from "../widget.module.css";

type ChatThreadProps = {
  page: PageContext;
  turns: ConversationTurn[];
  latest?: ConversationTurn;
  isStreaming: boolean;
  onRetry: (id: string) => void;
  onSendSuggestion: (question: string) => void;
};

export function ChatThread({
  page,
  turns,
  latest,
  isStreaming,
  onRetry,
  onSendSuggestion,
}: ChatThreadProps) {
  const thread = useRef<HTMLDivElement>(null);
  const [following, setFollowing] = useState(true);
  const live = useRef<HTMLDivElement>(null);
  const answer = useRef<HTMLDivElement>(null);
  const status = latest?.status;
  const previous = useRef({ status, id: latest?.id });

  // Announce transitions only. Reopening a thread must not replay old answers.
  useEffect(() => {
    if (!live.current) return;
    if (previous.current.status === status && previous.current.id === latest?.id) return;
    previous.current = { status, id: latest?.id };
    switch (status) {
      case "pending":
        live.current.textContent = "Thinking…";
        break;
      case "streaming":
        live.current.textContent = "Answer started.";
        break;
      case "complete":
        live.current.textContent = "Answer complete. " + (answer.current?.textContent ?? "");
        break;
      case "interrupted":
        live.current.textContent = "Answer interrupted.";
        break;
      case "error":
        live.current.textContent = latest?.errorMessage ?? "Unable to answer.";
        break;
      default:
        live.current.textContent = "";
    }
  }, [status, latest?.id, latest?.errorMessage]);

  useLayoutEffect(() => {
    const node = thread.current;
    if (!node || !following || !turns.length) return;
    node.scrollTop = node.scrollHeight;
  }, [turns, following]);

  return (
    <>
      <div ref={live} role="status" aria-atomic="true" className={styles.visuallyHidden} />
      <div
        ref={thread}
        role="region"
        aria-label="Conversation"
        tabIndex={0}
        className={styles.thread}
        data-testid="chat-thread"
        onScroll={(event) => {
          const node = event.currentTarget;
          setFollowing(node.scrollHeight - node.clientHeight - node.scrollTop <= 48);
        }}
      >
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
          <ChatTurn
            key={turn.id}
            turn={turn}
            answerRef={turn.id === latest?.id ? answer : undefined}
            isStreaming={isStreaming}
            onRetry={onRetry}
          />
        ))}
      </div>
      {!following && turns.length > 0 && (
        <button
          type="button"
          className={`${styles.button} ${styles.jump}`}
          onClick={() => {
            setFollowing(true);
            thread.current?.focus({ preventScroll: true });
          }}
        >
          Jump to latest
        </button>
      )}
    </>
  );
}