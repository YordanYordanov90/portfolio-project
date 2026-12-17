export type PageContext =
  | { kind: "home" }
  | { kind: "blog" }
  | { kind: "article"; slug: string; title: string };

export type ChatWidgetProps = {
  endpoint: string;
  page: PageContext;
  theme?: "light" | "dark" | "system";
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
};

export type ChatHistoryMessage = {
  role: "user" | "assistant";
  content: string;
};

export type SendMessageParams = {
  message: string;
  history: ChatHistoryMessage[];
  page: PageContext;
  signal: AbortSignal;
  onTextDelta: (delta: string) => void;
  onSources: (sources: ChatSource[]) => void;
};

export type SendMessageFn = (params: SendMessageParams) => Promise<void>;

/** Dev and test wiring only — not part of the public host contract. */
export type ChatWidgetMountProps = ChatWidgetProps & {
  sendMessage: SendMessageFn;
  simulated?: boolean;
};