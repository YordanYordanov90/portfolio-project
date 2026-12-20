import type { ChatSource } from "../../shared/contracts";
import styles from "../widget.module.css";

type ChatSourcesProps = {
  sources: ChatSource[];
};

export function ChatSources({ sources }: ChatSourcesProps) {
  if (sources.length === 0) {
    return null;
  }

  return (
    <div className={styles.sources}>
      {sources.map((source) => (
        <a key={source.id} href={source.url} target="_blank" rel="noreferrer">
          {source.title}
        </a>
      ))}
    </div>
  );
}
