import type { Ref } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Components } from "react-markdown";

import type { ChatSource } from "../../shared/contracts";
import { citationUrl } from "../lib/citationUrl";
import styles from "../widget.module.css";

type AssistantMarkdownProps = {
  answerRef?: Ref<HTMLDivElement>;
  content: string;
  sources: ChatSource[];
};

export function AssistantMarkdown({ answerRef, content, sources }: AssistantMarkdownProps) {
  const allowedUrls = new Set(sources.map((source) => citationUrl(source.url)));

  const components: Components = {
    a({ href, children }) {
      const canonical = href ? citationUrl(href) : null;
      if (!canonical || !allowedUrls.has(canonical)) {
        return <span className={styles.markdownPlainLink}>{children}</span>;
      }
      return (
        <a href={canonical} target="_blank" rel="noreferrer">
          {children}
        </a>
      );
    },
    img: () => null,
    iframe: () => null,
    video: () => null,
    audio: () => null,
    script: () => null,
  };

  return (
    <div ref={answerRef} className={styles.markdown} data-testid="assistant-answer">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
