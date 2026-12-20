# Portfolio evidence baseline (Phase 0)

Recorded from the repository on 20 December 2026. Production screenshots, Lighthouse runs, and rollback deployment IDs still require manual capture.

## Published inventory

| Articles (9) | Project order in `lib/constants.ts` (pre–Phase 3) |
| --- | --- |
| `ai-portfolio-assistant`, `chat-keyboard-qa`, `ai-spec-blueprint-system-definition-layer`, `three-ai-skills-that-improve-my-workflow`, `finerel-ai-relationship-intelligence`, `my-nextjs-ai-journey`, `ghosty-ai-collaborative-system-design`, `pineforge-ai-pine-script-generator`, `spec-driven-development` | Ghosty AI, Architectural Guardrails, GoBot Packs, Website Audit Tool, AI Spec Blueprint, PineForge, Finerel, LeverCast AI, AI Portfolio Assistant |

## Evidence notes

- Portfolio assistant treated as live when `PORTFOLIO_CHAT_ENABLED=true` at build and runtime (owner confirmation per implementation plan).
- Claims must trace to `articles/articles.json`, `lib/constants.ts`, `lib/profile.ts`, chat tests, or owner confirmation.
- Unrelated project deployment URLs (e.g. `*.vercel.app` demos) remain intentional third-party links.

## Manual follow-up (Phase 0 exit)

- [ ] Production screenshots at 1440, 375, 390×780, and 320px with browser and `prefers-reduced-motion` noted.
- [ ] Save previous production deployment ID for rollback.
- [ ] Median Lighthouse / interaction timings (3 mobile runs) on home, blog, and assistant article before further UI changes.