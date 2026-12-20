// @vitest-environment node
import { expect, it, vi } from "vitest";
import articles from "@/articles/articles.json";
import { PROJECTS, TECH_STACK } from "@/lib/constants";
import { ABOUT, SERVICES } from "@/lib/profile";
import { SITE_ORIGIN } from "@/lib/site-origin";
import { articleTitles, buildPortfolioKnowledge, portfolioKnowledge } from "@/lib/portfolio-chat/knowledge";
import { buildKnowledgeSnapshot, type KnowledgeInput } from "../server/knowledge";

vi.mock("server-only", () => ({}));

const article = {
  id: "sample-post",
  title: "Published title",
  tags: ["Design"],
  content: [{ heading: "First", body: "Public body", notes: "PRIVATE" }],
  notes: "PRIVATE",
};
const project = { id: "sample-app", title: "Sample App", summary: "Public summary", secret: "PRIVATE" };
const input = { about: ABOUT, services: SERVICES, projects: [project], stack: ["React"], articles: [article] };

it("resolves only trusted article metadata and rebuilds from changed content", () => {
  const snapshot = buildPortfolioKnowledge(input);
  const page = { slug: article.id, title: "Forged" };
  const record = snapshot.articleBySlug(page.slug);
  expect(record).toEqual({
    kind: "article", id: "article:sample-post", slug: article.id,
    sections: [{ heading: "First", body: "Public body" }],
    title: article.title, text: "First\n\nPublic body",
    url: `${SITE_ORIGIN}/blog/sample-post`,
  });
  expect(snapshot.byId("article:sample-post")).toBe(record);
  expect(snapshot.articleBySlug("missing")).toBeUndefined();
  expect(snapshot.byId("missing")).toBeUndefined();
  expect(JSON.stringify(snapshot.records)).not.toContain("PRIVATE");
  expect(snapshot.byId("blog-index")?.text).toBe("Published title — Design");
  const changed = { ...article, content: [{ ...article.content[0], heading: "Updated" }] };
  expect(buildPortfolioKnowledge({ ...input, articles: [changed] }).articleBySlug(article.id))
    .toEqual({ ...record, sections: [{ heading: "Updated", body: "Public body" }], text: "Updated\n\nPublic body" });
});

const about = {
  kind: "about", id: "about", title: "About", text: "Public bio",
  url: "https://example.org/#about", notes: "PRIVATE",
} as const;

it("copies only approved profile and service fields", () => {
  const services = { ...about, kind: "services", id: "services", title: "Services",
    text: "Web apps", url: "https://example.org/#services" } as const;
  const snapshot = buildKnowledgeSnapshot([about, services]);
  expect(snapshot.byId("services")?.text).toBe("Web apps");
  expect(JSON.stringify(snapshot.records)).not.toContain("PRIVATE");
});

it.each([{ id: " " }, { title: "" }, { text: "\n" }, { url: "broken" },
  { url: "javascript:alert(1)" }, { url: "http://example.org" }])("rejects invalid fields %o", fields => {
  expect(() => buildKnowledgeSnapshot([{ ...about, ...fields }])).toThrow();
});

it.each(["../post", "%2e%2e", "a/b", "post?query", ""])("rejects unsafe slug %s", id => {
  expect(() => buildPortfolioKnowledge({ ...input, articles: [{ ...article, id }] })).toThrow();
});

it("rejects duplicate IDs, project slug collisions and duplicate article slugs", () => {
  expect(() => buildKnowledgeSnapshot([about, about])).toThrow(/id/i);
  expect(() => buildPortfolioKnowledge({ ...input, projects: [project, { ...project, title: "Sample-App" }] })).toThrow(/id/i);
  const post: KnowledgeInput = { ...about, kind: "article", slug: "post", sections: article.content };
  expect(() => buildKnowledgeSnapshot([post, { ...post, id: "other" }])).toThrow(/slug/i);
});

it("maps the published collection without inferring case studies", () => {
  expect(portfolioKnowledge.records).toHaveLength(PROJECTS.length + articles.length + 4);
  expect(portfolioKnowledge.byId("project:ghosty-ai")).toMatchObject({
    title: "Ghosty AI", text: PROJECTS.find(p => p.title === "Ghosty AI")?.summary,
    url: `${SITE_ORIGIN}/#projects`,
  });
  expect(portfolioKnowledge.byId("stack")?.text).toContain(TECH_STACK[0]);
  expect(portfolioKnowledge.byId("stack")?.text).toContain("Currently learning:");
  for (const post of articles) {
    expect(portfolioKnowledge.articleBySlug(post.id)?.text).toBe(
      post.content.flatMap(section => [section.heading, section.body]).join("\n\n"),
    );
  }
});

it("keeps paragraph breaks inside immutable sections and rejects missing content", () => {
  const post = {
    ...about, kind: "article" as const, slug: "sample",
    sections: [{ heading: "Intro", body: "One\n\nTwo", private: "PRIVATE" }],
  };
  const record = buildKnowledgeSnapshot([post]).articleBySlug("sample");
  if (record?.kind !== "article") throw new Error("Missing article");
  expect(record.text).toBe("Intro\n\nOne\n\nTwo");
  expect(record.sections).toEqual([{ heading: "Intro", body: "One\n\nTwo" }]);
  expect(Object.isFrozen(record.sections)).toBe(true);
  expect(Object.isFrozen(record.sections[0])).toBe(true);
  expect(() => buildKnowledgeSnapshot([{ ...post, sections: [] }])).toThrow();
  expect(() => buildKnowledgeSnapshot([{ ...post, sections: [{ heading: "Intro", body: " " }] }])).toThrow();
});

it("shares the published profile and exposes only article route metadata", () => {
  expect(portfolioKnowledge.byId("about")).toMatchObject({
    url: `${SITE_ORIGIN}/#about`,
    text: [ABOUT.intro, ABOUT.appliedAi, ABOUT.learning, ABOUT.process].join("\n\n"),
  });
  expect(portfolioKnowledge.byId("services")).toMatchObject({
    url: `${SITE_ORIGIN}/#services`,
    text: SERVICES.map(service => service.title + " — " + service.description).join("\n"),
  });
  expect(articleTitles).toEqual(articles.map(({ id, title }) => ({ id, title })));
});
