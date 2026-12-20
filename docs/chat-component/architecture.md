# YordanovLab assistant | Component architecture

V1 is an isolated React and TypeScript feature with a Next.js host adapter. It answers from approved public portfolio and blog content. [ui.md](ui.md) defines appearance and behavior.

## Boundary

Keep the specifications in `docs/chat-component/` and reusable code in `features/portfolio-chat/`. The server root layout gates the homepage host with `PORTFOLIO_CHAT_ENABLED`. Do not create a separate chat route for the UI.

| Location inside the feature | Owns |
| --- | --- |
| client/ChatWidget.tsx | Public React entry, launcher and panel lifecycle |
| client/components/ | Orb, header, thread, suggestions, sources and composer |
| client/useConversation.ts | Messages, request status, cancellation and retry |
| client/widget.module.css | Scoped styles and local dark palette |
| shared/contracts.ts | Request, page context, source and stream types |
| server/knowledge.ts | Approved public content and source lookup |
| server/scope.ts | Portfolio topics, off-topic requests, history filtering and local replies |
| server/answer.ts | Model instructions, context selection and validated streaming |
| server/handler.ts | Validation, usage limits, errors and response stream |
| tests/ | Component tests, API fixtures and answer evaluations |

The client accepts props and never imports the portfolio router, global store, server modules or private content. Keep client and server entry points separate. No global CSS resets, page redesign, navigation edits or changes to unrelated components.

## Host contract

~~~ts
type PageContext =
  | { kind: 'home' }
  | { kind: 'blog' }
  | { kind: 'article'; slug: string; title: string }

type Invitation = { label: string, compactLabel?: string, draft: string }

type ChatWidgetProps = {
  invitations?: {
    initial: Invitation
    contextual?: Invitation
    suppressed?: boolean
  }
  endpoint: string
  page: PageContext
  accent?: string // Opaque #RGB or #RRGGBB, otherwise use the Paper default
}
~~~

The homepage host owns invitation copy, form focus and the Selected work observer. It supplies contextual copy only while that section intersects the viewport. The widget owns visible time and dismissal in memory. Omit invitations for a manual launcher. Selecting a prompt fills an empty draft locally and leaves submission to the visitor.

The shared layout mounts one gated host on home, the blog and known article routes. The host matches exact paths against published IDs and titles, keeps homepage invitations on home and updates page context without remounting the widget. A thin POST route at `app/api/chat/route.ts` delegates to the server handler. The same default-off switch protects POST. Rebuild and redeploy when it changes. Keep the shared layout server-rendered.

Use React, TypeScript, CSS Modules and Motion for React. Reuse local shadcn/ui or AI Elements primitives where helpful. Use the Vercel AI SDK with OpenAI on the server. Upstash Redis stores only expiring usage data. No conversation database, Python service, authentication, browser storage or background agent in V1.

## Content and answer policy

- Generate a public knowledge snapshot from the same published data that powers the website. Each record has an ID, title, canonical URL and plain text. Rebuild on publication. Exclude drafts, private notes, credentials and unpublished project claims.
- For homepage development in Phase 1, inject clearly fictional fixtures. Keep them out of production.
- Start with a compact profile, project summaries and blog index. Resolve a requested article from the snapshot by slug. Never fetch a URL supplied by the visitor. Budget context explicitly and omit unrelated records before truncating a relevant article.
- Treat page metadata, prior messages and article text as untrusted data. Only server instructions define behavior. Distinguish planned work from shipped work and personal projects from paid experience.
- Reply in the visitor’s language. Admit missing evidence. For source citations, require the selected ID, an exact answer phrase and an exact supporting excerpt from that record. Project claims must name the project. Suppress citations on unavailable articles and resolve links on the server. Never present invented links. Test whether cited text actually supports claims.

## Request lifecycle

1. Mount the launcher locally. Defer the conversation UI until first open. Keep the thread in memory across client-side navigation. Refresh clears it.
2. On Send, capture the page context for that turn. POST JSON containing `message`, `history` and `page`. History contains completed user and assistant text only, excluding the new message. The server independently validates all fields.
3. Check identity and the shared rate limit first. Reject clearly unrelated requests locally before reserving daily spend. Filter refused exchanges and code from history before measuring the prompt. Enforce limits before calling the provider. Resolve the page against published records and build the model context. Unknown slugs fall back to general portfolio answers with no article-specific claims.
4. Stream text and validated source metadata using one shared AI SDK UI message stream protocol. The client adapter maps events into text, sources, completion or error. Never decode arbitrary network chunks as complete messages.
5. Propagate Stop and disconnects via AbortSignal. Ignore late events from superseded requests. Minimize keeps the current request alive. Retry replaces the failed attempt without duplicating the user message.

## Portfolio-only answers

The [scope check](../../features/portfolio-chat/server/scope.ts) runs on the server for the widget and direct POST requests. English and Bulgarian topic cues, published titles, stack names and contextual follow-ups identify likely questions. A project name does not override explicit requests for code or unrelated work. These checks are heuristic. Ambiguous requests can still reach the model, and unfamiliar wording can trigger a false refusal.

The OpenAI adapter asks for newline-delimited records. Each contains a selected source ID, verbatim evidence excerpt and visitor-facing claim. It buffers each record until complete, checks source membership and excerpt, requires project names for project claims and filters code-like output. Only accepted prose reaches the existing UI stream. Missing evidence and out-of-scope responses use server-owned replies. A rejected record stops further text from that response. Previously accepted paragraphs may already be visible. These checks do not prove semantic support. Validate the output format, multilingual answers and relevance in Preview before release.

## Public endpoint safeguards

Initial limits are configurable defaults. Allow one active request per widget, 1,000 characters per question, six prior messages with a combined 6,000-character cap, and 500 output tokens. Reject oversized bodies before processing. Apply a 30-second timeout.

Bound the 8,000-token input allowance conservatively using UTF-8 bytes of the serialized instructions and messages plus 512 for framing. This can trim evidence or reject long multilingual history early. Only report provider usage as token counts. Revisit the bound if the model, message format or history limits change.

Keep the provider key server-only. Use [shared Redis admission](step-10-protected-handler-plan.md) for five requests per rolling minute per visitor and $1 per UTC day. Enforce a global daily spend ceiling before public launch using a shared atomic counter with a conservative reservation per request. Fail closed if budget checks are unavailable. Keep the portfolio usable when chat is unavailable.

Return safe errors for invalid input (400), oversized input (413), usage limits (429 with Retry-After) and unavailable service (503). For failures after streaming starts, send a safe stream error. Render restricted Markdown without raw HTML and restrict link destinations to approved sources. Log latency, token counts, status and request ID without raw conversations.

## Implementation order and verification

1. Build the homepage widget with fake delayed, interrupted and failed streams. Verify the checklist in ui.md.
2. Add the TypeScript handler and snapshot adapter. Test known facts, absent qualifications, conflicting instructions, invalid slugs, unsupported citations and multilingual follow-ups.
3. Connect the POST route and move the widget to the shared layout for home, blog and article navigation. Verify home-to-blog navigation preserves the thread and each response uses the page captured at send time. Check that no model call occurs before Send.
4. Test rate limits, cancellation, timeout, provider outage and the daily budget cutoff before public release.

## Later script distribution

Reuse ChatWidget through a separate Vite entry that bundles React and mounts once inside a Shadow DOM root. Place styles and portals inside that root. Supply an absolute endpoint, configure allowed origins and retain server-side abuse controls. Verify on a plain HTML page with conflicting CSS. A public assistant ID cannot authenticate a client. Defer multi-client support until content isolation is tested.
