import { expect, it } from "vitest";
import { buildHistory } from "../client/lib/buildHistory";
import type { ConversationTurn } from "../shared/contracts";

function turn(question: string, answerText = "answer"): ConversationTurn {
  return {
    id: question, question, answerText, pageAtSend: { kind: "home" },
    status: "complete", sources: [],
  };
}

it("keeps the newest three complete exchanges in order", () => {
  const turns = ["one", "two", "three", "four"].map(q => turn(q));
  for (const status of ["pending", "error", "interrupted", "streaming"] as const) {
    turns.push({ ...turn("skip"), status });
  }
  expect(buildHistory(turns).map(item => item.content)).toEqual([
    "two", "answer", "three", "answer", "four", "answer",
  ]);
});

it("keeps pairs intact at the character limit", () => {
  const last = turn("q", "a".repeat(5999));
  expect(buildHistory([turn("old"), last])).toHaveLength(2);
  expect(buildHistory([turn("old"), turn("qq", last.answerText)])).toEqual([]);
});
