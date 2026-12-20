"use client";

import type { PageContext } from "@/features/portfolio-chat/shared/contracts";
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

type ArticleTitle = { id: string; title: string };

function pageFor(pathname: string, articles: readonly ArticleTitle[]): PageContext | null {
  if (pathname === "/") return { kind: "home" };
  if (pathname === "/blog") return { kind: "blog" };
  const article = articles.find(item => pathname === `/blog/${item.id}`);
  return article ? { kind: "article", slug: article.id, title: article.title } : null;
}

type HostProps = { endpoint?: string; articles?: readonly ArticleTitle[] };

export function PortfolioChatHost({ endpoint, articles = [] }: HostProps) {
  const pathname = usePathname();
  const [workVisible, setWorkVisible] = useState(false);
  const [featuredActionVisible, setFeaturedActionVisible] = useState(false);
  const [suppressed, setSuppressed] = useState(false);

  useEffect(() => {
    if (pathname !== "/") return;
    const work = document.querySelector('section[aria-labelledby="work-title"]');
    if (!work || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver((entries) => {
      setWorkVisible(entries[entries.length - 1].isIntersecting);
    });
    observer.observe(work);
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    if (pathname !== "/") return;
    const action = document.querySelector("#featured-primary-action");
    if (!action || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver((entries) => {
      setFeaturedActionVisible(entries[entries.length - 1].isIntersecting);
    }, { threshold: 0.6 });
    observer.observe(action);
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
    suppressed: suppressed || featuredActionVisible,
  };
  if (endpoint) {
    const page = pageFor(pathname, articles);
    if (!page) return null;
    return (
      <ChatRoot
        endpoint={endpoint}
        page={page}
        invitations={page.kind === "home" ? invitations : undefined}
      />
    );
  }
  return DevChatRoot ? <DevChatRoot invitations={invitations} /> : null;
}
