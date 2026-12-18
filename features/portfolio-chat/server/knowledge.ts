import { z } from "zod";
import type { ChatSource } from "../shared/contracts";

const fields = z.object({
  id: z.string().trim().min(1),
  title: z.string().trim().min(1),
  url: z.url({ protocol: /^https$/ }),
  text: z.string().trim().min(1),
});

const recordSchema = z.discriminatedUnion("kind", [
  fields.extend({ kind: z.enum(["about", "services", "stack", "project", "blog-index"]) }),
  fields.extend({ kind: z.literal("article"), slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) }),
]);

export type KnowledgeRecord = Readonly<ChatSource & z.infer<typeof recordSchema>>;

export function buildKnowledgeSnapshot(input: readonly KnowledgeRecord[]) {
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
