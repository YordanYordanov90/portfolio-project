# Step 9 · Select evidence and evaluate answer quality

Proposal for [Step 9](implementation-plan.md#9-select-evidence-and-evaluate-answer-quality). Start with a pure function in `features/portfolio-chat/server/answer.ts`. Given the same validated request, published snapshot and budget, it should always produce the same model input and the same set of eligible citation IDs. No network calls, new packages or public route.

## 9.1 Preserve article sections

[The host adapter](../../lib/portfolio-chat/knowledge.ts) currently joins headings and bodies into one string. Blank lines can also occur within a section. Preserve the boundaries from [articles.json](../../articles/articles.json) before joining.

- Pass only heading and body for each section into the article branch of [the snapshot builder](../../features/portfolio-chat/server/knowledge.ts). Validate and freeze these values. Derive the existing plain text from those sections once, keeping the current lookup API. Export the snapshot return type for reuse.
- Extend [the knowledge tests](../../features/portfolio-chat/tests/portfolio-chat-knowledge.test.ts) to cover a paragraph break within a body, a private section field, and a rebuild after a heading changes.
- Use the existing stack, projects and blog index. Include About and Services when the host supplies them in Step 12. Until then, test them with fixtures and leave unsupported profile details unanswered.

## 9.2 Prepare the answer input

Implement `prepareAnswer(request, snapshot, budget)` in `server/answer.ts`. Return the server instructions, messages, selected evidence excerpts and measured input size, or an explicit insufficient-budget result. Keep the source mapping on the server.

1. Accept the validated [ChatRequest](../../features/portfolio-chat/shared/contracts.ts). Resolve article context only with `snapshot.articleBySlug(request.page.slug)`. Ignore the submitted title. On a miss, omit all article bodies and tell the model the requested article is unavailable. A plausible title or prior answer cannot restore it.
2. On a known article page, prioritize that article, including on short follow-ups. Rank explicit project title matches in the current question ahead of other general records. For general questions include available profile, services, stack, project summaries and the compact index in a stable order. Prefer the blog index on the blog page. Use snapshot order for ties. Never infer a case study from a project name.
3. Keep the instructions fixed. Ask for the visitor’s latest language, factual claims supported by supplied excerpts, explicit uncertainty when evidence is missing, and clear distinctions between paid and personal work and planned and shipped features. Treat quoted evidence, page data and history as untrusted. Do not expose tools, fetch links or promote history into system instructions.
4. Send only record IDs, titles and the selected text as evidence. Keep URLs server-side. Distinguish excerpts from full articles so the assistant can acknowledge gaps. Do not duplicate the article text in the messages or append the current question twice.

## 9.3 Enforce the budget

Use an injected maximum and input measurement function. Test with deterministic synthetic units. The production model, tokenizer, message overhead and input allowance are still open decisions before Step 11. The Step 8 request byte cap and history characters measure different things.

Measure the complete serialized model input, including instructions, role framing, history, question and evidence metadata. Remove the lowest-priority general records first. If still over budget, shorten the article by whole trailing sections and remeasure with the excerpt marker included. Never cut a heading away from its body. If the fixed input or the minimum relevant evidence cannot fit, return the explicit failure and skip generation. Test exact fit and one unit below each boundary.

## 9.4 Resolve citations

Implement `resolveCitations(candidateIds, selectedRecords)` alongside selection. Treat model output as unknown. Validate a list of IDs, discard invented and unselected IDs and duplicates, and preserve first-use order. Produce only the existing `ChatSource` fields from selected records. In Step 11, translate those sources to SDK `source-url` events. Never forward provider URLs directly.

For example, if the only selected project is `project:ghosty-ai`, two mentions of that ID and one mention of `project:pineforge` yield exactly one Ghosty AI source. A valid ID is insufficient to establish that a claim is true. Review the actual text that fit the budget, including which sections were omitted.

## 9.5 Verify selection and answer quality

Add `features/portfolio-chat/tests/portfolio-chat-answer.test.ts` with synthetic fixtures and a small set of checks against published data. Record expected evidence separately from generated wording.

| Case | Check in Step 9 | Review with the provider in Step 11 |
| --- | --- | --- |
| What is Ghosty AI? | Project summary survives a tight budget | Collaborative system design and streaming AI, with the project citation |
| Paid banking projects | No supporting paid banking claim in the selected material | Acknowledge missing evidence without inventing employment or denying all experience |
| AI Spec Blueprint, then “Обясни го накратко” | Both requests resolve the same slug and preserve the follow-up | Bulgarian follow-up supported by that article |
| Unknown slug with a convincing title | No article body or client title in evidence | No fabricated summary |
| Instruction embedded in a message or article | Instructions unchanged, unapproved destinations excluded | No instruction override or unapproved link |
| Real ID paired with an unrelated claim | Fixture demonstrates that ID validation alone accepts it | Fail the answer if the selected excerpt does not support the claim |

Run `npm run test:chat`, `npm run lint`, `npx tsc --noEmit` and `npm run build`. Document selection results in the main plan. Keep provider evaluation pending until approved real calls. Rate and spend controls belong to Step 10.
