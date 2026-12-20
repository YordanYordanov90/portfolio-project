"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const ChatRoot = dynamic(
  () => import("@/features/portfolio-chat/client/ChatRoot").then(module => module.ChatRoot),
  { ssr: false },
);

const DevChatRoot =
  process.env.NODE_ENV === "development"
    ? dynamic(
        () =>
          import("@/features/portfolio-chat/client/DevChatRoot").then(
            (module) => module.DevChatRoot,
          ),
        { ssr: false },
      )
    : null;

const initial = {
  label: "Ask me about my projects",
  compactLabel: "Ask about my projects",
  draft: "What projects has Yordan built?",
};

const contextual = {
  label: "Curious how I built these?",
  compactLabel: "How I built these",
  draft: "How did Yordan build the projects in Selected work?",
};

export function PortfolioChatHost({ endpoint }: { endpoint?: string }) {
  const pathname = usePathname();
  const [workVisible, setWorkVisible] = useState(false);
  const [suppressed, setSuppressed] = useState(false);

  useEffect(() => {
    const work = document.querySelector('section[aria-labelledby="work-title"]');
    if (!work || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver((entries) => {
      setWorkVisible(entries[entries.length - 1].isIntersecting);
    });
    observer.observe(work);
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    const syncFocus = () => {
      const field = document.activeElement;
      setSuppressed(
        !!field?.matches('input, textarea, select, [contenteditable="true"]'),
      );
    };
    syncFocus();
    document.addEventListener("focusin", syncFocus);
    document.addEventListener("focusout", syncFocus);
    return () => {
      document.removeEventListener("focusin", syncFocus);
      document.removeEventListener("focusout", syncFocus);
    };
  }, []);

  const invitations = {
    initial,
    contextual: workVisible ? contextual : undefined,
    suppressed,
  };
  if (endpoint) {
    if (pathname !== "/") return null;
    return <ChatRoot endpoint={endpoint} page={{ kind: "home" }} invitations={invitations} />;
  }
  return DevChatRoot ? <DevChatRoot invitations={invitations} /> : null;
}
