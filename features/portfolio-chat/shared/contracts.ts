import { z } from "zod";
import { chatLimits } from "./limits";

export const articleSlugSchema = z.string().max(chatLimits.slug).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const pageSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("home") }),
  z.strictObject({ kind: z.literal("blog") }),
  z.strictObject({
    kind: z.literal("article"),
    slug: articleSlugSchema,
    title: z.string().trim().min(1).max(chatLimits.title),
  }),
]);

const historyMessageSchema = z.strictObject({
  role: z.enum(["user", "assistant"]),
  content: z.string().refine(value => Boolean(value.trim())),
});

export const chatRequestSchema = z.strictObject({
  message: z.string().trim().min(1).max(chatLimits.question),
  page: pageSchema,
  history: z.array(historyMessageSchema).max(chatLimits.historyMessages)
    .refine(messages => messages.length % 2 === 0 && messages.every(
      (message, index) => message.role === (index % 2 === 0 ? "user" : "assistant"),
    ), "Expected complete user and assistant pairs")
    .refine(messages => messages.reduce((sum, item) => sum + item.content.length, 0)
      <= chatLimits.historyCharacters, "History exceeds the character limit"),
});

export type ChatRequest = z.infer<typeof chatRequestSchema>;
export type PageContext = ChatRequest["page"];
export type ChatHistoryMessage = ChatRequest["history"][number];

export type Invitation = {
  label: string;
  compactLabel?: string;
  draft: string;
};

export type ChatWidgetProps = {
  invitations?: {
    initial: Invitation;
    contextual?: Invitation;
    suppressed?: boolean;
  };
  endpoint: string;
  page: PageContext;
  accent?: string;
};

export type ChatSource = {
  id: string;
  title: string;
  url: string;
};

export type TurnStatus =
  | "pending"
  | "streaming"
  | "complete"
  | "error"
  | "interrupted";

export type ConversationTurn = {
  id: string;
  question: string;
  pageAtSend: PageContext;
  answerText: string;
  sources: ChatSource[];
  status: TurnStatus;
  errorMessage?: string;
  retryHistory?: ChatHistoryMessage[];
};

export type SendMessageParams = ChatRequest & {
  signal: AbortSignal;
  isRetry?: boolean;
  onTextDelta: (delta: string) => void;
  onSources: (sources: ChatSource[]) => void;
};

export type SendMessageFn = (params: SendMessageParams) => Promise<void>;

/** Internal transport wiring supplied by the live or simulated root. */
export type ChatWidgetMountProps = ChatWidgetProps & {
  prepareSend?: () => void;
  sendMessage: SendMessageFn;
  simulated?: boolean;
};

export const requestErrors = {
  400: "Check your question and try again.",
  413: "Shorten your question or start a new chat.",
} as const;

export class ChatRequestError extends Error {
  constructor(readonly status: keyof typeof requestErrors) {
    super(requestErrors[status]);
  }
}

export class ChatUsageLimit extends Error {
  constructor(readonly retryAt: Date) {
    super("Usage limit reached");
  }
}
