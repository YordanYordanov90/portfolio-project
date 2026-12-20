import { ArrowUpRight } from "lucide-react";
import type { PageContext } from "../../shared/contracts";
import { chatStartersFor } from "../lib/chatStarters";
import styles from "../widget.module.css";

type ChatSuggestionsProps = {
  page: PageContext;
  disabled: boolean;
  onSelect: (question: string) => void;
};

export function ChatSuggestions({ page, disabled, onSelect }: ChatSuggestionsProps) {
  const { intro, suggestions } = chatStartersFor(page);

  return (
    <div className={styles.suggestions} data-testid="chat-suggestions">
      <p className={styles.suggestionsIntro}>{intro}</p>
      <ul className={styles.suggestionList}>
        {suggestions.map((question) => (
          <li key={question}>
            <button
              type="button"
              className={styles.suggestionButton}
              disabled={disabled}
              onClick={() => onSelect(question)}
            >
              {question}
              <ArrowUpRight size={17} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
