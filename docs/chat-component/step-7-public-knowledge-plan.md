# Step 7 · Public knowledge snapshot

Proposal for [Step 7](implementation-plan.md#7-build-the-public-knowledge-snapshot) following the [chat architecture](architecture.md). The deliverable is a tested server-side collection of public facts that can later support answers and citations. No route, model calls, embeddings, database or widget changes are needed.

## 1. Start with one fictional article

Add `features/portfolio-chat/tests/portfolio-chat-knowledge.test.ts` with a fictional article and project. Keep fixtures under tests. Write a failing test that builds a snapshot, finds the article by its exact slug, then looks up the same record by ID. Changing its heading and rebuilding must update the text without changing its ID or URL.

Implement the pure builder in `features/portfolio-chat/server/knowledge.ts`. Import only the existing [ChatSource type](../../features/portfolio-chat/shared/contracts.ts) from the feature. Proposed API

```ts
type KnowledgeRecord = Readonly<ChatSource & { text: string } & (
  | { kind: "article"; slug: string }
  | { kind: "about" | "services" | "stack" | "project" | "blog-index" }
)>;

type KnowledgeSnapshot = {
  records: readonly KnowledgeRecord[];
  byId(id: string): KnowledgeRecord | undefined;
  articleBySlug(slug: string): KnowledgeRecord | undefined;
};
```

Have `buildKnowledgeSnapshot(records)` validate and copy approved fields into fresh records in input order. Keep two private Maps. Reject blank IDs, titles, text and article slugs, duplicate IDs or slugs, and malformed or non-HTTPS destinations. Do not silently overwrite a record. Allow different records to share a destination. Return undefined for misses. Accept no title or URL as a lookup key.

## 2. Map the published portfolio

Keep portfolio imports in a server-only host adapter such as `lib/portfolio-chat/knowledge.ts`. Keep the mapping function testable with supplied data and the production entry free of fixture imports. Use the same origin as [the sitemap](../../app/sitemap.ts) by extracting its existing constant into a shared site module. Generate absolute URLs because [citationUrl](../../features/portfolio-chat/client/lib/citationUrl.ts) parses without a base.

| Input | ID | Text and destination |
| --- | --- | --- |
| [PROJECTS](../../lib/constants.ts) | project:ghosty-ai and equivalent title slugs | Published title and summary. Start with /#projects for all eight projects. Avoid guessing article relationships. |
| TECH_STACK | stack | Visible technology names at /#stack |
| [Article list](../../articles/articles.json) | blog-index | Titles and published topics at /blog |
| Each article | article:{id} | Preserve section order and join headings and bodies with blank lines. Use the original ID as slug and /blog/{id} as destination. |
| [Catalogue](../../components/profile-catalogue/profile-catalogue.tsx) | about, services | About and QA copy at /#about, service titles and descriptions at /#services |

Use a deterministic title slug for projects because they currently lack IDs. Reject collisions. Renaming a project changes its ID. Omit status and focus pending approval because the catalogue displays summaries. Construct destinations from known routes and validated single-segment slugs. Never fetch embedded links or copy entire source objects. Only feed published entries to the mapper. The current blog publishes the entire JSON collection.

**Step 7 boundary.** Test About and Services with fixtures. Leave their inline JSX extraction for [Step 12](implementation-plan.md#12-wire-the-server-route-and-published-data). The interim real-data check should produce 17 records from eight projects, seven articles, the stack and the blog index. Derive test expectations from the inputs so new publications require no test edits.

## 3. Verify before moving to Step 8

- [x] Check that an unknown slug returns undefined and a forged page title cannot change the canonical title. Step 8 handles request validation and Step 9 handles fallback evidence.
- [x] Test invalid records, duplicate keys, unsafe destinations, path traversal and a private sentinel field on an otherwise valid input. Inspect every output field for leakage.
- [x] Compare Ghosty AI and the AI Spec Blueprint article with their rendered pages. Ghosty AI has no case study field value. Confirm the blog index contains no article bodies.
- [x] Run `npm run test:chat`, `npm run lint`, `npx tsc --noEmit` and `npm run build`. Exercise the real adapter in verification even before a route imports it. A Next.js build alone may skip unused modules.
- [x] Record the results in the main plan.
- [x] In Step 12, include snapshot validation in the publication build and wire the validated data into the protected handler. Keep full records out of client props and public files.
