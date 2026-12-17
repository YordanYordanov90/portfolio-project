"use client";

import { useEffect, useRef, useState } from "react";

import { ChatUsageLimit } from "../shared/contracts";
import { validateSources } from "./lib/validateSources";

import type {
  ConversationTurn,
  PageContext,
  SendMessageFn,
  ChatHistoryMessage,
} from "../shared/contracts";

function createTurnId(): string {
  return `turn-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function completedHistory(turns: ConversationTurn[]) {
  return turns
    .filter((turn) => turn.status === "complete" && turn.answerText.trim())
    .flatMap((turn) => [
      { role: "user" as const, content: turn.question },
      { role: "assistant" as const, content: turn.answerText },
    ]);
}

export type UseConversationOptions = {
  page: PageContext;
  sendMessage: SendMessageFn;
};

type Attempt = {
  id: number;
  turnId: string;
  controller: AbortController;
};

function limitMessage(error: ChatUsageLimit) {
  const time = error.retryAt.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "medium",
  });
  return `Usage limit reached. Try again after ${time}.`;
}

export function useConversation({ page, sendMessage }: UseConversationOptions) {
  const [turns, setTurns] = useState<ConversationTurn[]>([]);
  const [draft, setDraft] = useState("");
  const [latestId, setLatestId] = useState<string>();
  const sequence = useRef(0);
  const active = useRef<Attempt | null>(null);

  function cancel() {
    const attempt = active.current;
    active.current = null;
    attempt?.controller.abort();
    return attempt;
  }

  useEffect(() => {
    return () => { cancel(); };
  }, []);

  function patchTurn(id: string, patch: Partial<ConversationTurn>) {
    setTurns((current) =>
      current.map((turn) => turn.id === id ? { ...turn, ...patch } : turn),
    );
  }

  async function run(
    turn: ConversationTurn,
    history: ChatHistoryMessage[],
    isRetry: boolean,
  ) {
    const id = ++sequence.current;
    const controller = new AbortController();
    active.current = { id, turnId: turn.id, controller };
    setLatestId(turn.id);
    const isCurrent = () => active.current?.id === id;
    let answerText = "";

    try {
      await sendMessage({
        message: turn.question,
        history,
        page: turn.pageAtSend,
        signal: controller.signal,
        isRetry,
        onTextDelta(delta) {
          if (!isCurrent() || !delta) return;
          answerText += delta;
          patchTurn(turn.id, { answerText, status: "streaming" });
        },
        onSources(sources) {
          if (isCurrent()) patchTurn(turn.id, { sources: validateSources(sources) });
        },
      });
      if (isCurrent()) patchTurn(turn.id, { status: "complete" });
    } catch (error) {
      if (!isCurrent()) return;
      const limited = error instanceof ChatUsageLimit;
      patchTurn(turn.id, {
        status: "error",
        errorMessage: limited
          ? limitMessage(error)
          : "Unable to finish the answer. Check your connection and retry.",
        retryHistory: limited ? undefined : history,
      });
    } finally {
      if (isCurrent()) active.current = null;
    }
  }

  function send(rawQuestion: string, origin: "composer" | "starter") {
    const question = rawQuestion.trim();
    if (!question || active.current) return;
    const turn: ConversationTurn = {
      id: createTurnId(),
      question,
      pageAtSend: page,
      answerText: "",
      sources: [],
      status: "pending",
    };
    setTurns((current) => [...current, turn]);
    if (origin === "composer") setDraft("");
    return run(turn, completedHistory(turns), false);
  }

  function retry(turnId: string) {
    const turn = turns.find((item) => item.id === turnId);
    if (active.current || !turn?.retryHistory) return;
    patchTurn(turnId, {
      status: "pending",
      answerText: "",
      sources: [],
      errorMessage: undefined,
      retryHistory: undefined,
    });
    return run(turn, turn.retryHistory, true);
  }

  function stop() {
    const attempt = cancel();
    if (attempt) patchTurn(attempt.turnId, { status: "interrupted" });
  }

  function reset() {
    cancel();
    setLatestId(undefined);
    setTurns([]);
    setDraft("");
  }

  const latest = turns.find((turn) => turn.id === latestId);
  const isStreaming = latest?.status === "pending" || latest?.status === "streaming";
  return { turns, draft, setDraft, send, retry, stop, reset, isStreaming, latest };
}

export type ConversationController = ReturnType<typeof useConversation>;
