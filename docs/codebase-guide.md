# Codebase guide: files, responsibilities, and communication

This document explains how the repository is organized, which modules talk to which, and the request path for the **portfolio AI chat**. The public site (homepage catalogue, blog, contact form) is summarized only where the chat depends on it.

For product-level architecture, see [architecture.md](./architecture.md). For the chat build plan, see [chat-component/implementation-plan.md](./chat-component/implementation-plan.md).

---

## Repository map (high level)

| Area | Location | Role |
| --- | --- | --- |
| Next.js App Router | `app/` | Routes, layouts, `POST /api/chat`, sitemap, robots |
| Site UI | `components/` | Chrome, catalogue, contact form, **chat host** |
| Shared site data | `lib/` | Profile copy, constants, origins; **chat enable flag + knowledge assembly** |
| Articles | `articles/articles.json` | Blog content; also feeds chat knowledge |
| Chat feature | `features/portfolio-chat/` | Client widget, server handler, shared Zod contracts, Vitest suite |
| Docs & tests | `docs/`, `features/portfolio-chat/tests/` | Plans and offline verification |

---

## Portfolio site (minimal)

Only the paths the chat reuses are listed here.

| File | What it does | Chat relationship |
| --- | --- | --- |
| `lib/profile.ts` | About text and services list for the homepage | Imported by `lib/portfolio-chat/knowledge.ts` to build `about` / `services` evidence records |
| `lib/constants.ts` | Project summaries, tech stack, IDs | Projects and stack records in the knowledge snapshot |
| `articles/articles.json` | Full article bodies | Full text for `article:*` records (not sent to the client host except id + title) |
| `lib/site-origin.ts` | Canonical `https://…` origin | Citation URLs inside knowledge records |
| `app/layout.tsx` | Root layout | When `PORTFOLIO_CHAT_ENABLED=true`, mounts `PortfolioChatHost` with `articleTitles` from knowledge |
| `app/page.tsx` | Homepage | Passes `chatEnabled` into catalogue (e.g. “open assistant” affordances) |
| `components/portfolio-chat-host.tsx` | Client bridge from route → widget | Maps `usePathname()` to `PageContext`, dynamic-imports `ChatRoot` |
| `components/profile-catalogue/open-assistant-button.tsx` | Homepage CTA | Dispatches `portfolio-chat:open` via `openPortfolioChat()` |

Everything else on the site (blog pages, contact → Web3Forms, galaxy backdrop, etc.) is independent of the chat pipeline.

---

## Portfolio AI chat — end-to-end flow

```mermaid
sequenceDiagram
  participant Browser as ChatWidget (browser)
  participant Transport as streamTransport
  participant Route as app/api/chat/route.ts
  participant Handler as server/handler.ts
  participant Redis as Upstash Redis
  participant OpenAI as OpenAI (streamText)

  Browser->>Transport: sendMessage(message, history, page)
  Transport->>Route: POST JSON body
  Route->>Handler: createChatHandler(...)(request)
  Handler->>Handler: parseRequest (Zod)
  Handler->>Handler: identifyVisitor (HMAC IP)
  Handler->>Redis: checkRate + reserveDaily
  alt Out of scope (scope.ts)
    Handler-->>Transport: UI message stream (fixed refusal text)
  else In scope
    Handler->>Handler: prepareAnswer (evidence selection)
    Handler->>OpenAI: streamText (JSON-lines citations)
    OpenAI-->>Handler: text deltas + usage
    Handler->>Handler: resolveCitations → source-url chunks
    Handler-->>Transport: createUIMessageStreamResponse
  end
  Transport-->>Browser: onTextDelta / onSources
  Browser->>Browser: useConversation updates turns
```

**Feature flag:** `lib/portfolio-chat/enabled.ts` exports `portfolioChatEnabled()` — only the exact string `PORTFOLIO_CHAT_ENABLED=true` turns on the layout widget and makes `POST /api/chat` do real work. Otherwise the route returns **404** and the host is not rendered.

**Conversation lifetime:** Thread state lives in React (`useConversation`) only. Client-side navigation among `/`, `/blog`, and `/blog/[slug]` keeps the widget mounted; leaving those routes or a full refresh clears history.

---

## Chat folder: `features/portfolio-chat/`

### `shared/` — contracts both sides trust

| File | Purpose | Used by |
| --- | --- | --- |
| `shared/contracts.ts` | Zod `chatRequestSchema`, types (`ChatRequest`, `PageContext`, `ConversationTurn`, `SendMessageFn`, errors) | `parseRequest`, client hooks, tests |
| `shared/limits.ts` | Numeric caps (question length, history pairs, body size, timeout, output tokens) | Contracts refinements, handler timeout, composer UI, `buildHistory` |

The POST body shape is fixed here: `{ message, page, history }` with `page` as `home` | `blog` | `article` (+ slug/title on articles). History must be alternating user/assistant pairs within character and count limits.

### `server/` — Node-only pipeline (import `"server-only"` where needed)

| File | Purpose | Calls / called by |
| --- | --- | --- |
| `server/parseRequest.ts` | Streams and size-limits the body; `chatRequestSchema.safeParse` | Called first inside `handler.ts` |
| `server/handler.ts` | **`createChatHandler`**: admission, scope check, budget, streaming response, logging, abort/timeout | Wired in `app/api/chat/route.ts`; uses `answer`, `scope`, `parseRequest`, `usage` types |
| `server/scope.ts` | Regex/heuristic **in-scope** detection, refusal copy, **`portfolioHistory`** filter (drops jailbreak turns) | Handler (fast path refusal stream); `answer.ts` (history + generator guardrails) |
| `server/knowledge.ts` | Zod-validated **knowledge records**, `buildKnowledgeSnapshot`, `articleText` | `lib/portfolio-chat/knowledge.ts` builds inputs; `prepareAnswer` reads `KnowledgeSnapshot` |
| `server/answer.ts` | **`prepareAnswer`** (pick/shrink evidence to fit budget), **`resolveCitations`** (quote must exist in evidence), **`createOpenAIGenerator`** (JSON-lines → streamed claims) | Injected into handler via route; `inputBudget` + `chatModel.pricing` from same module |
| `server/admission.ts` | **`identifyVisitor`**: HMAC-SHA256 of normalized `x-forwarded-for` (Vercel + `CHAT_IDENTITY_SECRET`); **`createUsageStore`**: Upstash Lua scripts for rate + daily micro-USD budget | Passed into `createChatHandler` from route |
| `server/usage.ts` | `UsageStore` interface, **`reservationUnits`** from max input tokens + model pricing | Handler reserves daily units before calling OpenAI |

**Handler decision order (simplified):**

1. Parse body → 400/413 on failure.
2. Require generator + non-empty snapshot → 503 if misconfigured.
3. Identify visitor → 503 if not on trusted Vercel ingress.
4. `checkRate(identity)` → 429 with `Retry-After` when limited.
5. If `!isPortfolioRequest(...)` → stream `portfolioReply()` without LLM (no daily reservation).
6. `prepareAnswer` → 413 if evidence cannot fit budget; attach article page context.
7. `reserveDaily(units)` → 429 when daily cap exceeded.
8. Stream model output; map citation metadata to `source-url` UI chunks; log latency/tokens.

### `lib/portfolio-chat/` — app-level wiring (outside the feature folder)

| File | Purpose |
| --- | --- |
| `enabled.ts` | Server-only feature flag (`PORTFOLIO_CHAT_ENABLED`) |
| `knowledge.ts` | **`buildPortfolioKnowledge`**: merges `ABOUT`, `SERVICES`, `PROJECTS`, `TECH_STACK`, `articles.json` into records; exports **`portfolioKnowledge`** snapshot and **`articleTitles`** for the host |

Build step runs `vitest run portfolio-chat-knowledge` (`package.json` `prebuild`) so duplicate IDs/slugs fail before production build.

### `app/api/chat/route.ts` — composition root for production chat

This thin route:

1. Returns 404 if chat disabled.
2. Builds `createChatHandler({ snapshot: portfolioKnowledge, identify: identifyVisitor, usage: createUsageStore(), budget: inputBudget, pricing: chatModel.pricing, generate: createOpenAIGenerator() | undefined, log })`.
3. Delegates `POST` to the handler.

No business logic lives in the route; it only binds env (OpenAI key) and shared singletons.

---

## Chat client: UI and transport

### Mount chain

```
app/layout.tsx
  → PortfolioChatHost (components/portfolio-chat-host.tsx)
       → dynamic ChatRoot (features/portfolio-chat/client/ChatRoot.tsx)
            → ChatWidget + createStreamSend(endpoint)
```

`PortfolioChatHost` responsibilities:

- Derive **`page`** from pathname + `articles` prop (`home` / `blog` / `article`).
- Return `null` on unsupported routes (chat hidden on 404 pages, etc.).
- Homepage-only **invitations** (IntersectionObserver on work section / featured CTA; suppress when user focuses form fields).
- In development without `endpoint`, optional **`DevChatRoot`** (mock transport) for UI work.

### Core client modules

| File | Responsibility | Communicates with |
| --- | --- | --- |
| `client/ChatRoot.tsx` | `useMemo` → `createStreamSend(props.endpoint)`; passes `sendMessage` into widget | `streamTransport`, `ChatWidget` |
| `client/ChatWidget.tsx` | Launcher orb, invitation, lazy `ChatPanel`, open/minimize, listens for `portfolio-chat:open` | `useConversation`, `useChatInvitation` |
| `client/useConversation.ts` | Turn list state machine: send, retry, stop, reset; builds history per send | `buildHistory`, `sendMessage`, `validateSources` on sources |
| `client/lib/streamTransport.ts` | **`createStreamSend`**: `DefaultChatTransport` from `ai` package; maps HTTP errors to `ChatRequestError` / `ChatUsageLimit`; reads UI stream chunks | `POST /api/chat` body from contracts |
| `client/lib/buildHistory.ts` | Last N **complete** turn pairs under char limit | Sent as `history` on each request |
| `client/lib/validateSources.ts` | Client-side sanity on `source-url` payloads | Before rendering sources list |
| `client/lib/citationUrl.ts` | Safe link handling for sources | `ChatSources` component |
| `client/lib/portfolioChatOpen.ts` | Custom event `portfolio-chat:open` + `openPortfolioChat()` | Used by catalogue button and tests |
| `client/lib/chatStarters.ts` | Suggested prompts copy | `ChatSuggestions` |
| `client/lib/useChatInvitation.ts` | When to show floating invitation | `ChatInvitation` |
| `client/lib/useChatPanelShell.ts` | Mobile modal / focus trap behavior | `ChatPanel` |
| `client/devMockTransport.ts` | Fake `SendMessageFn` for Vitest and `DevChatRoot` | No network |

### UI components (presentation only)

| File | Role |
| --- | --- |
| `client/ChatPanel.tsx` | Shell: header, thread, composer; motion + mobile modal |
| `client/components/ChatThread.tsx` / `ChatTurn.tsx` | Renders Q/A turns and status (pending, streaming, error, interrupted) |
| `client/components/ChatComposer.tsx` | Textarea, length limit, send/stop |
| `client/components/AssistantMarkdown.tsx` | Markdown rendering for assistant text |
| `client/components/ChatSources.tsx` | Citation links from validated sources |
| `client/components/ChatHeader.tsx`, `ChatInvitation.tsx`, `Orb.tsx`, `BorderBeam.tsx` | Chrome and marketing motion |

None of these call the API directly; all network I/O goes through `sendMessage` injected from `ChatRoot` or dev mock.

---

## Knowledge → model → citations (data shape)

1. **Snapshot** (`portfolioKnowledge.records`): frozen list of records (`about`, `services`, `stack`, `project`, `blog-index`, `article`). Each has `id`, `title`, `url`, `text` (articles flatten sections via `articleText`).

2. **Selection** (`prepareAnswer` in `answer.ts`):
   - On an article page, that article’s record is prioritized; if slug unknown, context is `article-unavailable` (model must not invent summary).
   - General records sorted by relevance (project name in question, blog index on `/blog`, etc.).
   - Loop drops records or truncates article sections until `inputBudget.measure` ≤ `maximum` (8k byte budget + 512 headroom).

3. **Provider message**: System instructions (portfolio-only rules) + filtered history + one user JSON blob `{ page, evidence[], question }`.

4. **Output format**: Model emits newline-delimited JSON objects `{ id, quote, claim }` or `{"status":"outside"|"missing"}`. Generator yields **claim** text to the stream; handler accumulates and runs **`resolveCitations`**: quote must be substring of evidence, claim substring of answer, project claims must mention project title.

5. **Client**: `source-url` chunks become `ChatSource[]`; thread shows answer text + link cards.

---

## External services and environment

| Variable | Consumer | Effect if missing/invalid |
| --- | --- | --- |
| `PORTFOLIO_CHAT_ENABLED` | `enabled.ts`, layout, route | Chat hidden; API 404 |
| `OPENAI_API_KEY` | `route.ts` → `createOpenAIGenerator` | Handler returns 503 (no generation) |
| `UPSTASH_REDIS_REST_URL` / `TOKEN` | `createUsageStore` | Admission throws → 503 |
| `CHAT_IDENTITY_SECRET` (≥32 chars) | `identifyVisitor` | No identity → 503 |
| Vercel (`VERCEL=1`, trusted `x-forwarded-for`) | `identifyVisitor` | Required for production admission |

Rate limit: 5 requests per 60s per identity. Daily limit: shared pool in micro-USD (`admission.ts` policy + `reservationUnits` from model pricing).

---

## Tests (where behavior is locked)

All under `features/portfolio-chat/tests/`, run via `npm run test:chat` (see `package.json`). They map roughly to:

| Test file | Covers |
| --- | --- |
| `portfolio-chat-handler.test.ts` | Full handler: admission mocks, scope, streaming, errors |
| `portfolio-chat-route.test.ts` | Route composition with enabled flag |
| `portfolio-chat-answer.test.ts` | Evidence selection, citations, generator parsing |
| `portfolio-chat-admission.test.ts` | Redis scripts (test scope) |
| `portfolio-chat-knowledge.test.ts` | Snapshot build + `prebuild` validation |
| `portfolio-chat-contract.test.ts` | Zod request schema edge cases |
| `portfolio-chat-stream.test.ts` | Transport chunk handling |
| `portfolio-chat-*.test.tsx` | Widget, navigation, markdown, invitations, a11y smoke |

---

## Quick reference: one user question

1. User submits in `ChatComposer` → `useConversation.send` appends a turn, `buildHistory(turns)`.
2. `createStreamSend` POSTs validated-shaped JSON to `/api/chat`.
3. Route enables handler with live snapshot and stores.
4. Handler admits, checks scope, prepares evidence, streams OpenAI via AI SDK `createUIMessageStreamResponse`.
5. Transport invokes `onTextDelta` / `onSources`; turn becomes `complete` or `error`/`interrupted`.
6. Next message includes updated `history` (complete pairs only); server runs `portfolioHistory` again before the model sees it.

---

## Related documentation

- [architecture.md](./architecture.md) — routes, content ownership, contact boundary
- [chat-component/step-10-protected-handler-plan.md](./chat-component/step-10-protected-handler-plan.md) — safeguards and deployment expectations
- [features/portfolio-chat/README.md](../features/portfolio-chat/README.md) — pointer to implementation plan