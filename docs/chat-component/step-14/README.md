# Step 14 acceptance review

20 December 2026 · Local production builds based on `8302a2b` plus the working-tree fixes. **Keep public chat disabled.** The seven findings from the December 20 YordanovLab Chat Design QA report passed their local reproductions. Physical accessibility checks, fresh answer review and deployed controls remain open.

## 14A and 14B · Fixes and browser verification

Headless Chromium 159.0.8154.6, English (US), DPR 1, emulated touch, dark chat theme. Captures use CSS pixels. The server ran on loopback with fake service credentials. Browser requests to chat were intercepted with synthetic streams. The [December 17 design handoff](../design-system/README.md) supplies dimensions and token values. Its 55% Paper previews support qualitative comparison only.

| Finding | Retest and outcome | Evidence |
| --- | --- | --- |
| 01 · Mobile Send loses focus | At 390 × 844, Tab to Send and press Enter. Focus returned to the composer on send and failure. Tabbing to Stop before completion also restored focus when it disappeared. Retry recovered. | [Keyboard tests](../../../features/portfolio-chat/tests/portfolio-chat-panel-shell.test.tsx) |
| 02 · Long reply inaccessible by keyboard | Shift+Tab reached the named conversation region. Page Up moved from 431 px to 0 and Page Down scrolled forward. | [Focused thread](scroll.png) |
| 03 · Rapid reopen | Escape followed immediately by Enter restored textarea focus three times with motion enabled. Closing restored launcher focus and body scrolling. | [Reopen regression](../../../features/portfolio-chat/tests/portfolio-chat-widget.test.tsx) |
| 04 · Enlarged text | At 320 × 568, doubling computed font sizes produced a wrapped header with its own action row. No horizontal overflow. The reading area scrolls independently. | [Normal](narrow.png) and [simulated 200%](enlarged.png) |
| 05 · Short composer | At 320 × 300 with a 1,001-character draft, Send stayed disabled, the notice ended at y = 291 and the thread retained 93 px. A simulated visual viewport resize from 844 to 365 px kept the composer within the visible area. | [Short screen](short.png) and [simulated keyboard bounds](keyboard-simulation.png) |
| 06 · Small source links | A single-line source at 390 × 844 measured 356 × 44 px. | [Source](source.png) |
| 07 · Missing top gutter | The 639 × 420 modal switched to a 380 × 312 panel at 640 × 420 with 16 px above it. At 1440 × 940 the panel remained 380 × 540. | [Modal](modal.png), [gutter](gutter.png), [desktop](desktop.png) |

Axe reported no violations within the empty, cited and long-answer dialogs. The [forced-colors blog view](forced.png) had no running panel animations under reduced motion. A [long URL and code block](code.png) left the thread at 388 px with no horizontal overflow. The 4,704 px code line scrolled inside a 354 px block. The [article view](article.png) used its published title. Live-region tests check transitions and one completion without token chatter. No spoken output was tested.

### Portfolio comparison

The skip link reached Projects, the case-study link reached AI Spec Blueprint, and the unknown article recovery link returned to the blog. The first test used the generic 404 label. The corrected test exercised the blog-specific “All articles” link. The [contact area](contact.png) exposed two mail links and an unobstructed Send message button. No form or email was sent. At 390 × 844 the launcher sits close to the lower right corner of the Ghosty AI link. The label and center remain clear. Check edge taps on a physical phone.

[Step 1](../step-1-progress.md) has no archived baseline screenshots. Compared the same revision with the switch off and on instead. The visible layout matched apart from the launcher and animated star field. The captures are not pixel-identical and cannot establish historical parity.

| View | Disabled | Enabled, closed |
| --- | --- | --- |
| 1440 × 940 | [Desktop](off-desktop.png) | [Desktop](closed-desktop.png) |
| 390 × 844 | [Mobile](off-mobile.png) | [Mobile](closed-mobile.png) |

## 14C · Production boundaries

- No chat request before submission. Four intentional synthetic requests including one retry. No browser errors on the completed run. Local and session storage were empty after interaction.
- Static client asset search found no server credential names, OpenAI endpoint, mock command markers, Lantern Notes fixture or sampled article body heading. With chat off, no launcher appeared and a direct POST returned 404.
- Real Upstash passed the isolated race and shortened reset tests with a synthetic generator. No production keys were modified. No Vercel deployment was listed for `feature/chat-component`. The current fixes are local.
- The [prior paid evaluation](../step-11-privacy-and-evaluation.md) predates the revised citation format. This review made no paid calls. Do not count synthetic streams as evidence of answer quality.

## 14D · Commands and release blockers

| Check | Result |
| --- | --- |
| `npm run test:chat` | 162 passed, one opt-in integration test skipped |
| `CHAT_REDIS_TEST=1 node --env-file=.env node_modules/vitest/vitest.mjs run portfolio-chat-admission` | All four passed, including the live Upstash test |
| `npm run lint` and `npx tsc --noEmit` | Passed |
| `npm run build` and local `next start` | Passed with chat enabled and disabled. Last build disabled. |

Before release, verify physical touch, safe areas and software keyboard behavior, native text enlargement and zoom, and spoken screen-reader output. Review the revised citations against source text in an authorized private evaluation. Verify trusted ingress, rate and budget refusals, provider failure handling and the disable switch on a protected deployment of this revision. Record the missing historical baseline as a limitation.
