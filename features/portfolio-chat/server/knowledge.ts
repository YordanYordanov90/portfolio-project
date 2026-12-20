import { z } from "zod";
import { articleSlugSchema, type ChatSource } from "../shared/contracts";

const fields = z.object({
  id: z.string().trim().min(1),
  title: z.string().trim().min(1),
  url: z.url({ protocol: /^https$/ }),
});

const sectionSchema = z.object({
  heading: z.string().trim().min(1),
  body: z.string().trim().min(1),
}).readonly();

export function articleText(sections: readonly z.infer<typeof sectionSchema>[]) {
  return sections.flatMap(({ heading, body }) => [heading, body]).join("\n\n");
}

const recordSchema = z.discriminatedUnion("kind", [
  fields.extend({
    kind: z.enum(["about", "services", "stack", "project", "blog-index"]),
    text: z.string().trim().min(1),
  }),
  fields.extend({
    kind: z.literal("article"),
    slug: articleSlugSchema,
    sections: z.array(sectionSchema).min(1).readonly(),
  }),
]).transform(record => record.kind === "article"
  ? { ...record, text: articleText(record.sections) }
  : record);

export type KnowledgeInput = z.input<typeof recordSchema>;
export type KnowledgeRecord = Readonly<ChatSource & z.infer<typeof recordSchema>>;
export type KnowledgeSnapshot = ReturnType<typeof buildKnowledgeSnapshot>;

export function buildKnowledgeSnapshot(input: readonly KnowledgeInput[]) {
  const ids = new Map<string, KnowledgeRecord>();
  const articles = new Map<string, KnowledgeRecord>();

  const records = input.map(value => {
    // Parsing also strips any fields outside the public record schema.
    const record = Object.freeze(recordSchema.parse(value));
    if (ids.has(record.id)) throw new Error("Duplicate knowledge ID");
    ids.set(record.id, record);
    if (record.kind === "article") {
      if (articles.has(record.slug)) throw new Error("Duplicate article slug");
      articles.set(record.slug, record);
    }
    return record;
  });

  return {
    records: Object.freeze(records),
    byId: (id: string) => ids.get(id),
    articleBySlug: (slug: string) => articles.get(slug),
  };
}
