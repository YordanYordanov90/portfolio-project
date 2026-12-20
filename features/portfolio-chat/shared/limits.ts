export const chatLimits = {
  outputTokens: 500,
  timeoutMs: 30_000,
  question: 1_000,
  historyMessages: 6,
  historyCharacters: 6_000,
  slug: 128,
  title: 256,
  bodyBytes: 64 * 1024,
} as const;
