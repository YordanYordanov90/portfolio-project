import type { ChatHistoryMessage, ConversationTurn } from "../../shared/contracts";
import { chatLimits } from "../../shared/limits";

export function buildHistory(turns: readonly ConversationTurn[]): ChatHistoryMessage[] {
  const history: ChatHistoryMessage[] = [];
  let remaining: number = chatLimits.historyCharacters;

  for (let i = turns.length - 1; i >= 0; i--) {
    const { status, question, answerText } = turns[i];
    if (status !== "complete" || !answerText.trim()) continue;
    remaining -= question.length + answerText.length;
    // Keep a contiguous suffix of complete exchanges, never half a pair.
    if (remaining < 0 || history.length + 2 > chatLimits.historyMessages) break;
    history.unshift(
      { role: "user", content: question },
      { role: "assistant", content: answerText },
    );
  }
  return history;
}
