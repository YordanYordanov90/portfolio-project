import "server-only";

import articles from "@/articles/articles.json";
import { buildKnowledgeSnapshot, type KnowledgeRecord } from "@/features/portfolio-chat/server/knowledge";
import { PROJECTS, TECH_STACK } from "@/lib/constants";
import { SITE_ORIGIN } from "@/lib/site-origin";

type PublishedContent = {
  projects: readonly { title: string; summary: string }[];
  stack: readonly string[];
  articles: readonly {
    id: string;
    title: string;
    tags: readonly string[];
    content: readonly { heading: string; body: string }[];
  }[];
};

export function buildPortfolioKnowledge({ projects, stack, articles }: PublishedContent) {
  const records: KnowledgeRecord[] = projects.map(({ title, summary }) => ({
    kind: "project",
    id: "project:" + title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    title,
    text: summary,
    url: SITE_ORIGIN + "/#projects",
  }));

  records.push({
    kind: "stack",
    id: "stack",
    title: "Tech stack",
    text: stack.join(", "),
    url: SITE_ORIGIN + "/#stack",
  }, {
    kind: "blog-index",
    id: "blog-index",
    title: "Blog",
    text: articles.map(post => post.title + " — " + post.tags.join(", ")).join("\n"),
    url: SITE_ORIGIN + "/blog",
  });

  for (const { id, title, content } of articles) {
    records.push({
      kind: "article",
      id: "article:" + id,
      slug: id,
      title,
      text: content.flatMap(section => [section.heading, section.body]).join("\n\n"),
      url: SITE_ORIGIN + "/blog/" + id,
    });
  }

  return buildKnowledgeSnapshot(records);
}

export const portfolioKnowledge = buildPortfolioKnowledge({
  projects: PROJECTS,
  stack: TECH_STACK,
  articles,
});
