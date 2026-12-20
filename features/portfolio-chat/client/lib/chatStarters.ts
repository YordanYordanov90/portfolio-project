import type { PageContext } from "../../shared/contracts";

export type ChatStarters = {
  intro: string;
  suggestions: string[];
};

export const HOME_INTRO =
  "Ask me about Yordan's projects, skills or writing.";

const STARTERS: Record<PageContext["kind"], ChatStarters> = {
  home: {
    intro: HOME_INTRO,
    suggestions: [
      "How did Yordan build this assistant?",
      "Which AI projects has Yordan shipped?",
      "How does Yordan test AI features?",
    ],
  },
  blog: {
    intro: "Ask about Yordan's posts, topics, and where to start reading.",
    suggestions: [
      "What topics does Yordan cover?",
      "Where should I start?",
      "Which posts discuss AI?",
    ],
  },
  article: {
    intro: "Ask about this article or try a starter below.",
    suggestions: [
      "Summarize this article",
      "Explain the main idea",
      "What should I try first?",
    ],
  },
};

export function chatStartersFor(page: PageContext): ChatStarters {
  return STARTERS[page.kind];
}