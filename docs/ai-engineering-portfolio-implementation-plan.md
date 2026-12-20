# Portfolio implementation plan for full-stack and applied AI engineering

Prepared 20 December 2026 for [Yordan Yordanov](https://www.yordanovlab.com/).

## Outcome and boundaries

A hiring manager should be able to identify Yordan's role, try a working AI feature, inspect an engineering decision and find a way to contact him in one visit. A reader arriving through a technical article should have the same opportunities. A visitor asking about Python should get an accurate account of work in progress.

Keep the current dark, single-column catalogue, warm orange accent, portrait, galaxy, typography, spacing, navigation, project preview, cards and assistant orb. Reuse existing links, buttons, tags and disclosure patterns. Preserve Ghosty AI as the flagship. No new homepage theme, framework migration, chat rewrite or second chat instance.

Use [product goals](product.md), [architecture](architecture.md) and [design references](profile/README.md) as the baseline. Read installed Next.js guidance for metadata, special files, rendering and images before implementation. Update product and architecture docs alongside approved changes. This document proposes work only. Domain configuration, deployment, external profile edits and a separate Python application are distinct actions.

## Delivery sequence

| Phase | Deliverable | Dependency |
| --- | --- | --- |
| 0 | Evidence and visual baseline | Before editing |
| 1 | Correct production URLs | Independent first fix |
| 2 | Shared identity and truthful content | Phase 0 |
| 3 | Project evidence and homepage order | Phase 2 |
| 4 | Live assistant integration and answer quality | Phases 1–3 |
| 5 | Metadata, preview assets and articles | Phases 1–2, can run alongside 3–4 |
| 6 | Résumé and professional profiles | Phases 1–3 |
| 7 | Release verification and follow-up | Each release, full pass after 1–6 |
| 8 | Python project and ongoing writing | Independent follow-up, does not delay portfolio |

Keep each phase reviewable. Ship the domain correction independently if possible. Release homepage copy, assistant knowledge and corresponding metadata together once consistent. Pair the new Try action with its working integration.

## Phase 0 — Establish the evidence and design baseline

- [ ] Capture the homepage, blog, assistant article, assistant open and closed, contact area and unknown article on production. Compare with the checked-in references at 1440 and 375 CSS pixels. Include 390 × 780 for the observed collision and 320px for reflow. Record browser, motion preference and viewport.
- [ ] Record current project order, article IDs, links, metadata and redirects. Save the previous production deployment identifier for rollback. Keep historical screenshots and case-study dates intact.
- [ ] Establish an evidence list for claims using project code, published articles, tests and owner confirmation. Check contribution, public availability and results individually. Treat the assistant as live and working per Yordan. Opening the composer on the custom domain was independently verified. No paid generation was used for this plan.
- [ ] Benchmark a production build on home, blog and assistant article before adding UI. Record median and range from three comparable mobile runs, transferred JS, image bytes, layout shifts, loading and chat opening time. Separate cold loads from warm interactions.

**Exit check** — Every planned capability claim has evidence or a clear learning label. Screenshots and measurements allow a before/after comparison.

## Phase 1 — Correct the public domain everywhere

On 20 December the live home, blog and assistant article returned 200 on www.yordanovlab.com but declared yordanov.vercel.app canonicals. The live robots file and sitemap also advertised the old domain. Both old-host and apex requests to the assistant article returned 308 to the correct www path. Preserve these working redirects.

- [ ] Set [SITE_ORIGIN](../lib/site-origin.ts) to `https://www.yordanovlab.com` without trailing slash. Import it in [root layout](../app/layout.tsx), [robots](../app/robots.ts) and [article metadata](../app/blog/%5Bid%5D/page.tsx). Remove local base URL copies. Use the existing [sitemap](../app/sitemap.ts) and [knowledge builder](../lib/portfolio-chat/knowledge.ts) consumers.
- [ ] Resolve metadataBase, canonical, Open Graph URLs, images, Person and WebSite identifiers, article publisher references and assistant sources consistently. Declare the home canonical on [home](../app/page.tsx) so a missing article cannot inherit it. Preserve per-route canonicals for valid articles and blog.
- [ ] Search active content, navigation, article resources, structured data, generated previews, README and résumé for stale self-links. Retain dated historical evidence and intentional negative test fixtures. Keep unrelated project deployment URLs unchanged.
- [ ] Update knowledge and navigation expectations. Inspect admission tests separately. Preserve trusted request handling, host validation and intentional invalid-origin cases. Never relax a server check to make a domain test pass.
- [ ] Check the apex and Vercel redirects on home, blog, a deep article and a query-bearing URL. Verify one permanent hop where configured, path and query preservation, and no redirect loop. Avoid duplicate application redirects. Investigate hosting settings only if a real failure remains.

**Exit check** — All published URLs resolve directly on www. A production crawl finds one self-canonical per valid page, correct sitemap and robots links, no old host in active first-party metadata or assistant citations, and a real 404 with no homepage canonical. Sitemap contains home, blog and each published article exactly once.

## Phase 2 — Align identity, services and skills

Use [lib/profile.ts](../lib/profile.ts) for shared role, short introduction, About and service copy. Keep technology and project data in [lib/constants.ts](../lib/constants.ts). Derive repeated public copy where identical. Keep page-specific editorial descriptions separate. Avoid a second biography in the chat prompt.

### Proposed copy

| Surface | Draft |
| --- | --- |
| Name and H1 | Yordan Yordanov |
| Role | Full-Stack & AI Engineer |
| Hero under the name | Full-stack & AI engineer building web apps, AI assistants and developer tools. |
| About | I’m based in Plovdiv, Bulgaria. My background in manual and automation QA shapes how I build software. I look for failure cases, validate inputs and test what happens when something goes wrong. |
| Applied AI | I built the assistant on this site with TypeScript, Next.js and the Vercel AI SDK. It answers questions from published portfolio content and links readers to its sources. |
| Learning | I’m learning Python, FastAPI, Pydantic and Pydantic AI to build backend services and AI applications. |
| Contact | Have an AI feature, web app or automation project in mind? Let’s talk about what you’re building. |

- [ ] Keep a single name heading and concise introduction in the existing profile card. Put details in About. Avoid implying years of AI employment, model training, Python production experience or expertise in every tool.
- [ ] Group existing tags by applied AI, frontend, backend and data, and testing. Include documented OpenAI integration, streaming, grounding, Vitest and accessibility testing. Retain existing web tools. Give Python, FastAPI, Pydantic and Pydantic AI a separate **Currently learning** label visible in text, including on mobile.
- [ ] Keep one authoritative list for learning tools. Generate the learning sentence or list from it. Keep established stack names compatible with the scope matcher in [scope.ts](../features/portfolio-chat/server/scope.ts). Publish learning facts in About with their qualification intact.
- [ ] Replace generic service text with concrete deliverables. Offer AI assistants grounded in client content with source links and limits, full-stack products with authentication, databases and APIs, and developer workflows with validation and human review. Keep website improvements available as a fourth service unless Yordan decides to retire it. Check existing card layout at narrow widths.
- [ ] Preserve section links, résumé link, direct email, form fallback, and contact validation. Update [product.md](product.md) and [architecture.md](architecture.md) for the approved identity, content ownership and learning distinction.

**Exit check** — A reader can state what Yordan built and what he is learning from the homepage alone. The visible page, assistant source records and résumé use the same distinction. No unsupported outcomes, client claims, certifications or production Python services.

## Phase 3 — Make engineering work easy to inspect

Edit [ProfileCatalogue](../components/profile-catalogue/profile-catalogue.tsx) and project data. Reuse the current card and AI Spec Blueprint disclosure patterns.

- [ ] Arrange sections as profile, navigation, Ghosty AI, assistant, selected work, services, About and stack, latest writing, contact. Keep existing anchor IDs and skip link functional. Preserve three newest posts sorted by date. Verify keyboard and DOM order match the visual order.
- [ ] Keep Ghosty AI’s existing preview and primary action. Add a secondary case-study link. Give the assistant a compact, permanent card directly below it with a short summary, Try the assistant and Read the case study. Remove duplicate rows for both featured projects. Keep source code access where public.
- [ ] Use stable project identifiers for anchors and featured selection. Replace the title check and ambiguous unused featured flags with one clear ordering rule. Keep icons associated with the right projects when reordering. Preserve the selected-work observer used by chat invitations.
- [ ] Order the remaining projects as Finerel, PineForge, AI Spec Blueprint, Architectural Guardrails, GoBot Packs, Website Audit Tool and LeverCast AI. Distinguish application features from prompt collections and engineering methods.
- [ ] Add concise challenge, personal contribution, technical decision and observable result to Ghosty AI, the assistant, Finerel and PineForge where supported. Reuse existing story data. Collect missing evidence before making claims. Avoid invented usage counts, time savings or accuracy percentages.

| Project | Published article ID to link |
| --- | --- |
| Ghosty AI | ghosty-ai-collaborative-system-design |
| AI Portfolio Assistant | ai-portfolio-assistant |
| Finerel | finerel-ai-relationship-intelligence |
| PineForge | pineforge-ai-pine-script-generator |
| AI Spec Blueprint | ai-spec-blueprint-system-definition-layer |

**Assistant card draft**

> I built the assistant on this site to answer questions about my work. It uses published sources, streams replies and links you to the relevant project or article. I tested how it handles unrelated requests, interrupted replies and keyboard navigation.

- [ ] Update the project status to Live and remove the current gated-access summary. In [articles.json](../articles/articles.json), add a dated deployment update using the verified update date. Put the original disabled-state passage in the past tense. Retain local simulated-reply captions and distinguish completed checks from outstanding real-device, screen-reader and answer evaluation work. Review both chat articles for contradictions.
- [ ] Add relevant project, assistant or contact links at article endings using existing resource patterns. Maintain navigation back to the index and portfolio. Cross-link the assistant build and keyboard QA articles.

**Exit check** — Every project appears once in the catalogue. Both featured projects have an action and evidence. Every internal article link resolves to a published ID. A visitor can reach the assistant case study even if the widget is disabled.

## Phase 4 — Connect the live widget and improve answer quality

### Interaction

- [ ] Wire the new action to the existing [host](../components/portfolio-chat-host.tsx) and ChatRoot open behavior. Use the smallest shared client control needed. Retain lazy loading, a single mounted thread and the existing server enablement switch. Do not fetch a model response on open or overwrite a draft.
- [ ] Show the Try action only when the enabled widget can handle it. Keep a working case-study link before hydration and when disabled. Restore focus to the actual opener after dismissal. Preserve desktop non-modal and mobile focus behavior, Escape, minimized threads and route continuity.
- [ ] At 390 × 780 reproduce the orb and invitation covering Ghosty AI. Suppress the invitation when it would obscure a primary action, input or feedback. Ensure the orb itself cannot prevent access. Test short screens, safe areas, keyboard open, scroll, reduced motion and form errors. Keep the existing visual treatment.
- [ ] Change only homepage [starters](../features/portfolio-chat/client/lib/chatStarters.ts) initially. Use “How did Yordan build this assistant?”, “Which AI projects has Yordan shipped?” and “How does Yordan test AI features?” Preserve blog and article-specific starters.

### Knowledge and regression tests

- [ ] Extend the published snapshot input with verified role, challenge, approach and result where available. Prioritize a specific case study or stable project anchor over the shared projects anchor. Verify links render correctly across routes. Keep all source URLs constrained to approved published records.
- [ ] Check snapshot size and retrieval relevance after adding details. Avoid sending entire unrelated stories. Keep historical article text from overriding current live status. If short Python questions miss retrieval, add a narrowly scoped portfolio-topic match with tests. Preserve unrelated code-request refusals.
- [ ] Extend knowledge, answer, handler, invitation, navigation and widget tests in [the chat suite](../features/portfolio-chat/tests). Use deterministic fixtures for CI. Keep stream interruption, usage limits, privacy notice and disabled-mode tests intact.

| Evaluation question or action | Required result |
| --- | --- |
| How was this assistant built? | Describes the actual TypeScript implementation and links its case study |
| Is the assistant live? | Reflects current public availability without claiming uninterrupted uptime |
| Has Yordan shipped a Python backend? | States current learning status and avoids unsupported deployments |
| What is Yordan learning? | Names Python, FastAPI, Pydantic and Pydantic AI as learning topics |
| Which projects use AI? | Names supported examples and explains what AI does in each |
| How does Yordan test AI features? | Gives documented QA examples and distinguishes UI tests from model quality evaluations |
| Write a Python API for me | Maintains the existing portfolio-only refusal |
| Open from the card, minimize, navigate, reopen | Same thread and draft, current page captured on submission, correct focus return |

**Exit check** — All offline cases pass. Review a small authorized live sample separately for factual accuracy, source relevance and useful refusals. Record failures, model configuration and sample size without retaining visitor conversations. A passing UI suite does not establish answer quality.

## Phase 5 — Search results, social previews and writing

### Page metadata

| Page | Proposed title | Proposed description |
| --- | --- | --- |
| Home | Yordan Yordanov — Full-Stack & AI Engineer | Explore the AI assistants, web apps and developer tools I build, how I test them and the engineering decisions behind them. |
| Blog | AI & Full-Stack Engineering Blog — Yordan Yordanov | Articles on building AI assistants, integrating language models, testing software and developing full-stack applications. |
| Assistant article | AI Portfolio Assistant — Yordan Yordanov | How I built a page-aware portfolio assistant with streaming answers, published sources, usage limits and keyboard-accessible chat. |

- [ ] Use shared identity and domain values for browser titles, descriptions, Open Graph and X cards. Keep X creator and social links. Use one name suffix per title. Keep the homepage invitation to try chat accurate when enabled. Explicitly include the missing blog Open Graph image.
- [ ] Give every article a curated plain-text description. Cover all nine current records and require future entries to supply one. Review each for complete sentences, uniqueness, article intent and accuracy. Replace the first-body slice in article metadata. Reuse descriptions in blog previews where appropriate. Retain the original article bodies, dates and slugs.
- [ ] Preserve Person and WebSite identities with stable www IDs. Add verified role, portrait, description and demonstrated topics to Person. Keep sameAs and publisher references. Exclude learning-only technologies from expertise claims. Add BlogPosting per published article with headline, description, canonical page, URL, image, publication date, author and publisher references. Add modification dates only for actual revisions and reuse in sitemap where available. Serialize JSON-LD safely and validate the rendered output.
- [ ] Add checks for unique IDs and descriptions, valid project article references, correct canonical and social URLs, accessible images, correct author linkage and no duplicated titles. Inspect actual production HTML for home, blog, all articles and a missing article. Verify the 404 remains non-indexable.

### Social assets

- [ ] Replace [the legacy preview](../public/og.png) with a 1200 × 630 image using the current portrait, near-black palette, Space Grotesk, warm orange and restrained orb or galaxy detail. Use name, role and www.yordanovlab.com. Keep the text readable at thumbnail scale.
- [ ] Reuse the same composition for blog and article cards with topic and title. Test the longest title. Prefer a shared static design or the existing framework’s image generation support after reading installed guidance. Provide dimensions and descriptive alt text for actual images. Keep a working fallback.
- [ ] Inspect app/icon.png, Apple icon declarations and public favicon assets at small sizes on light and dark browser chrome. Change only inconsistent assets. Check references before retiring og.jpg, og.svg or duplicate icons. Preserve useful historic URLs and avoid deleting files without approval.
- [ ] Fetch preview images directly and check status, content type, size, cropping and cache behavior. Use a new URL if stale previews persist. Check representative sharing previews after deployment.

**Exit check** — Every public page has intentional metadata and a working preview. Blog shares no longer lack an image. Article descriptions read naturally. No active preview displays the old visual identity or Vercel hostname.

## Phase 6 — Align the résumé and external profiles

- [ ] Locate the editable résumé source or prepare an editable replacement while preserving factual dates, qualifications and employment titles. Update [cv.pdf](../public/cv.pdf) at the same path. Replace “Web Developer” and “Exploring AI & Agents” in the personal introduction with the shared positioning.
- [ ] Lead with the assistant and Ghosty AI. Add case-study links, evidenced AI integration work, validation, QA and testing. Separate the Python learning list from skills used in shipped projects. Use the www domain everywhere. Avoid attributing team outcomes or unsupported metrics to Yordan.
- [ ] Check PDF appearance, selectable text, reading order, link targets, document title and filename. Download from the homepage to confirm the public file is current.
- [ ] Review LinkedIn headline and About, GitHub profile README and pinned repositories, and X bio and website link. Draft channel-appropriate wording using the same evidence. Verify current content before editing. Publish external changes only with authorization.

**Exit check** — The website, downloaded résumé and approved profile drafts agree on role, shipped experience, learning status and domain. Track external publication separately.

## Phase 7 — Release and verification

### Automated and manual gates

- [ ] Run `npm run lint`, `npx tsc --noEmit`, `npm run test:chat` and `npm run build`. Confirm prebuild snapshot validation runs. Check that new metadata tests are actually collected by Vitest. Record failures and skips explicitly. The earlier audit observed 188 passes and one skip. Inspect the skip before drawing conclusions.
- [ ] Test production builds with chat enabled and disabled using matching build and runtime flags. Keep the deployed setting enabled. Verify disabled requests return 404 before external work. Keep secrets server-side. Maintain protected admission, limits and failure handling. Use mocks for rate-limit, offline and interrupted-stream tests.
- [ ] Compare captures at 320, 375, 390, 768 and 1440px plus both sides of actual responsive breakpoints. Include short viewports, 200% text, 400% browser zoom, reduced motion and keyboard-only use. Check headings, landmarks, skip links, focus order and visibility, tap targets, contrast and unobscured actions.
- [ ] On real iOS and Android devices check safe areas, typing, chat scrolling and the contact form. With a screen reader check launcher, source links, message announcements and error recovery. Record device and reader or mark untested. Verify the contact fallback without sending a real message.
- [ ] Repeat Phase 0 measurements under equivalent conditions. Investigate slower interaction, avoidable layout shifts, duplicate JS or oversized assets. Confirm the galaxy respects reduced motion and the chat defers work. Compare field data separately when available.
- [ ] Walk the visitor paths from homepage to demo to case study to contact, and from article to project to résumé. Check external links without submitting forms. Validate metadata on a production build, then recheck public URLs after the authorized release.

### Rollout and monitoring

- [ ] Review the preview before release. Keep a known-good deployment available. Roll back the affected release if routing, contact, chat safeguards or navigation break. Recheck the custom domain and enabled assistant after rollback.
- [ ] After release, verify redirects, canonical tags, sitemap, robots, social preview and source links on www. In an authorized Search Console property, submit the updated sitemap and inspect representative pages for selected canonical and indexing. Recheck after recrawl.
- [ ] If existing analytics permit, compare assistant opens, case-study visits, résumé downloads and contact clicks over comparable periods. Keep question text and personal data out of analytics. Without analytics, run short usability sessions asking visitors to identify a shipped AI feature, explain Python experience and find supporting evidence. Record where they hesitate.

**Release criterion** — A first-time visitor can find a working AI demonstration and its engineering evidence, distinguish learning from shipped skills, and make contact on desktop and mobile. Document any remaining gaps and assign follow-up work.

## Phase 8 — Build Python evidence over time

Treat this as a separate proposed project requiring its own scope and architecture decision. The portfolio remains on its current stack.

1. **Small end-to-end example.** Build a document analysis API using Python, FastAPI and Pydantic with a sample public document, a typed response and pytest coverage. Start with one format and fixture data.
2. **Model integration.** Add Pydantic AI for a narrow extraction task. Validate returned fields and source references. Handle missing evidence, malformed output, timeouts and cost limits. Treat documents as untrusted. Use no private uploads for a public demo.
3. **Evaluation.** Create fixed examples with expected fields and evidence. Record field correctness, unsupported claims, latency and cost with sample size and model version. Publish limitations and representative failures. Keep mocked tests separate from live evaluations.
4. **Delivery.** Publish a reproducible README, API examples and tests. Add Docker, PostgreSQL or a Next.js client only when deployment, persistence or demonstration needs justify them. Distinguish a local prototype, a public repository and a deployed service.
5. **Portfolio update.** Link the repository and case study. Move individual tools from learning to project experience when Yordan can show the implementation and explain its trade-offs. Describe a demo as a demo. Claim production use only when supported by actual deployment and operation. Update About, stack, chat knowledge, résumé and relevant metadata together.

### Writing backlog tied to evidence

| Topic | Publish when there is evidence |
| --- | --- |
| Evaluating the portfolio assistant’s answers | Reviewed examples with sources, failures and corrections |
| AI costs and usage controls | Verified limits and anonymized measurements |
| First FastAPI and Pydantic API | Running endpoint, validation examples and tests |
| Moving from TypeScript to Python | Concrete implementation differences from the project |
| Typed extraction with Pydantic AI | Working model integration and source validation |
| Handling invalid model output | Reproducible failed cases and recovery tests |
| Vercel AI SDK and Pydantic AI | Same small task implemented and compared fairly |

**Exit check** — Visitors can inspect actual Python work and see the level of experience accurately represented. No planned feature appears as an accomplishment before it exists.
