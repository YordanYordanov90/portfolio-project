import "server-only";

import articles from "@/articles/articles.json";
import { buildKnowledgeSnapshot, type KnowledgeInput } from "@/features/portfolio-chat/server/knowledge";
import { LEARNING_STACK, PROJECTS, TECH_STACK } from "@/lib/constants";
import { ABOUT, SERVICES } from "@/lib/profile";
import { SITE_ORIGIN } from "@/lib/site-origin";

type PublishedContent = {
  about: { intro: string; appliedAi: string; learning: string; process: string };
  services: readonly { title: string; description: string }[];
  projects: readonly { id: string; title: string; summary: string }[];
  stack: readonly string[];
  articles: readonly {
    id: string;
    title: string;
    tags: readonly string[];
    content: readonly { heading: string; body: string }[];
  }[];
};

export function buildPortfolioKnowledge({ about, services, projects, stack, articles }: PublishedContent) {
  const records: KnowledgeInput[] = projects.map(({ id, title, summary }) => ({
    kind: "project",
    id: "project:" + id,
    title,
    text: summary,
    url: SITE_ORIGIN + "/#projects",
  }));

  records.push({
    kind: "about",
    id: "about",
    title: "About Yordan",
    text: [about.intro, about.appliedAi, about.learning, about.process].join("\n\n"),
    url: SITE_ORIGIN + "/#about",
  }, {
    kind: "services",
    id: "services",
    title: "Services",
    text: services.map(service => service.title + " — " + service.description).join("\n"),
    url: SITE_ORIGIN + "/#services",
  }, {
    kind: "stack",
    id: "stack",
    title: "Tech stack",
    text: `${stack.join(", ")}\n\nCurrently learning: ${LEARNING_STACK.join(", ")}`,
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
      sections: content.map(({ heading, body }) => ({ heading, body })),
      url: SITE_ORIGIN + "/blog/" + id,
    });
  }

  return buildKnowledgeSnapshot(records);
}

export const portfolioKnowledge = buildPortfolioKnowledge({
  about: ABOUT,
  services: SERVICES,
  projects: PROJECTS,
  stack: TECH_STACK,
  articles,
});

export const articleTitles = portfolioKnowledge.records.flatMap(record =>
  record.kind === "article" ? [{ id: record.slug, title: record.title }] : [],
);
