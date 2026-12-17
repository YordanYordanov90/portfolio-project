"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { validateSources } from "./lib/validateSources";

import type {
  ConversationTurn,
  PageContext,
  SendMessageFn,
  TurnStatus,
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

export function useConversation({ page, sendMessage }: UseConversationOptions) {
  const [turns, setTurns] = useState<ConversationTurn[]>([]);
  const [draft, setDraft] = useState("");
  const [activeTurnId, setActiveTurnId] = useState<string | null>(null);

  const pageRef = useRef(page);
  useEffect(() => {
    pageRef.current = page;
  }, [page]);

  const attemptRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const sendingRef = useRef(false);

  useEffect(() => {
    return () => {
      attemptRef.current += 1;
      abortRef.current?.abort();
      abortRef.current = null;
    };
  }, []);

  const patchTurn = useCallback((turnId: string, patch: Partial<ConversationTurn>) => {
    setTurns((current) =>
      current.map((turn) => (turn.id === turnId ? { ...turn, ...patch } : turn)),
    );
  }, []);

  const send = useCallback(
    async (rawQuestion: string, origin: "composer" | "starter") => {
      const question = rawQuestion.trim();
      if (!question || sendingRef.current) {
        return;
      }
      sendingRef.current = true;

      const attemptId = ++attemptRef.current;
      const turnId = createTurnId();
      const controller = new AbortController();
      abortRef.current = controller;

      const turn: ConversationTurn = {
        id: turnId,
        question,
        pageAtSend: pageRef.current,
        answerText: "",
        sources: [],
        status: "streaming",
      };

      setTurns((current) => [...current, turn]);
      setActiveTurnId(turnId);
      if (origin === "composer") {
        setDraft("");
      }

      const isCurrentAttempt = () => attemptRef.current === attemptId;

      try {
        await sendMessage({
          message: question,
          history: completedHistory(turns),
          page: turn.pageAtSend,
          signal: controller.signal,
          onTextDelta: (delta) => {
            if (!isCurrentAttempt()) return;
            setTurns((current) =>
              current.map((item) =>
                item.id === turnId
                  ? { ...item, answerText: item.answerText + delta }
                  : item,
              ),
            );
          },
          onSources: (sources) => {
            if (!isCurrentAttempt()) return;
            patchTurn(turnId, { sources: validateSources(sources) });
          },
        });

        if (!isCurrentAttempt()) return;

        if (controller.signal.aborted) {
          patchTurn(turnId, { status: "interrupted" });
        } else {
          patchTurn(turnId, { status: "complete" });
        }
      } catch (error) {
        if (!isCurrentAttempt()) return;

        if (controller.signal.aborted) {
          patchTurn(turnId, { status: "interrupted" });
          return;
        }

        const message =
          error instanceof Error ? error.message : "Something went wrong.";
        patchTurn(turnId, {
          status: "error",
          errorMessage: message,
        });
      } finally {
        if (isCurrentAttempt()) {
          setActiveTurnId(null);
          abortRef.current = null;
        }
        sendingRef.current = false;
      }
    },
    [patchTurn, sendMessage, turns],
  );

  const stop = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const reset = useCallback(() => {
    attemptRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    sendingRef.current = false;
    setActiveTurnId(null);
    setTurns([]);
    setDraft("");
  }, []);

  const isStreaming = activeTurnId !== null;

  const statusLabel = (status: TurnStatus): string | null => {
    switch (status) {
      case "streaming":
        return "Thinking…";
      case "error":
        return "Failed";
      case "interrupted":
        return "Answer interrupted";
      default:
        return null;
    }
  };

  return {
    turns,
    draft,
    setDraft,
    send,
    stop,
    reset,
    isStreaming,
    statusLabel,
  };
}

export type ConversationController = ReturnType<typeof useConversation>;