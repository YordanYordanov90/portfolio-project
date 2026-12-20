"use client";

import { openPortfolioChat } from "@/features/portfolio-chat/client/lib/portfolioChatOpen";
import { Sparkles } from "lucide-react";
import s from "./catalogue.module.css";

type Props = {
  enabled: boolean;
};

export function OpenAssistantButton({ enabled }: Props) {
  if (!enabled) return null;

  return (
    <button
      type="button"
      className={s.action}
      onClick={(event) => openPortfolioChat({ opener: event.currentTarget })}
    >
      Try the assistant <Sparkles aria-hidden="true" />
    </button>
  );
}