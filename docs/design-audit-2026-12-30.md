# Portfolio design audit: Hallmark, frontend-design and anti-slop review

**Scope:** homepage (`/`) and blog, checked in the code and on a live dev server at 1440 px and 375 px. **No code was changed.**
**Reference:** [adrien-ninet.com](https://adrien-ninet.com/?ref=yt). The site borrows its structure: a narrow centred column, a profile card with an icon strip, a featured card with one main action, and short project rows.

---

## TL;DR

The bones are good. The single column is calm, the copy is honest (no made-up stats), the accessibility basics are solid, and nothing overflows or wraps on mobile. The site **doesn't yet look like Yordan's**, though. It has Adrien's layout with a generic "dark AI tool" skin on top: a WebGL starfield, frosted-glass cards, silver buttons with an orbiting light, and a cyan glow. That skin is one of the most common AI-generated looks right now. Meanwhile the one thing that really sets you apart, **a QA engineer who builds AI products**, hardly shows up visually. Your real product screenshots (in `public/projects/`) aren't on the homepage at all.

**Hallmark self-critique score:** Philosophy 3 · Hierarchy 2 · Execution 3 · Specificity 2 · Restraint 2 · Variety 3. Any axis below 3 means a revision pass is needed.

**Count:** 3 critical · 8 major · 7 minor. **Verdict:** *reads as AI-generated. The structure is fine; the visual layer and the proof are what need work.*

---

## What already works (keep it)

- **Honest copy.** No invented metrics or testimonials. The hero line *"I build web apps and AI tools with a QA engineer's eye for edge cases"* is specific and believable.
- **Mobile.** No horizontal scroll at 375 px, and no button or link label wraps onto two lines. Tap targets are 44 px or larger.
- **Accessibility.** Skip link, instant focus outlines, reduced-motion support, a static fallback for the starfield, and `prefers-reduced-transparency` handling.
- **Structure.** Contact is reachable from the top in one tap, the email address is visible, and there's a form fallback.
- **No gradient text, no purple, no emoji icons, no fake browser chrome.** You avoided most of the classic tells.

---

## Critical findings

### C1. The work is described, never shown
- **Where:** [profile-catalogue.tsx#L128-L162](file:///Users/yordanov/Projects/portfolio-project/components/profile-catalogue/profile-catalogue.tsx#L128-L162), [profile-catalogue.tsx#L46-L58](file:///Users/yordanov/Projects/portfolio-project/components/profile-catalogue/profile-catalogue.tsx#L46-L58)
- **What:** Each of the 8 projects gets a Lucide icon and a sentence. The featured Ghosty AI card shows a generic `Web app → API → Data / AI` diagram that could stand for almost any software product. Meanwhile `public/projects/` already holds real screenshots (`ghosty-ai.png`, `waveless.jpg`, `finerel.png`, `pineforge.png` …) that the homepage never uses.
- **Why it's a tell:** An icon-plus-sentence list is the template answer. Hiring teams decide in seconds, and a real screenshot does more than any copy.
- **Fix:** Replace the Ghosty diagram with a real cropped screenshot (or a short muted loop) in a `<figure>`. Give the top 2–3 projects a small real thumbnail.

### C2. The visual layer is the "atmospheric AI-tool" default
- **Where:** [galaxy-backdrop.tsx](file:///Users/yordanov/Projects/portfolio-project/components/profile-catalogue/galaxy-backdrop.tsx), [catalogue.module.css#L139-L205](file:///Users/yordanov/Projects/portfolio-project/components/profile-catalogue/catalogue.module.css#L139-L205), [catalogue.module.css#L391-L420](file:///Users/yordanov/Projects/portfolio-project/components/profile-catalogue/catalogue.module.css#L391-L420)
- **What:** Five effects stack on top of each other:
  - a React Bits *Galaxy* WebGL starfield;
  - a radial glow `::before`;
  - frosted glass (`backdrop-filter: blur(22px)`) on every card;
  - silver gradient buttons with a light orbiting the border forever (`orbit 7s linear infinite`), the well-known "border beam" effect;
  - a cyan `--color-glow` on hover and focus.
- **Why it's a tell:** The frontend-design skill names *"near-black background with a single bright accent"* as one of the three looks AI-generated design clusters around. Hallmark gate 45 (decoration without purpose) also applies: the stars have nothing to do with your content. The same Galaxy component appears on many portfolios.
- **Fix:** Pick **one** atmospheric device and cut the rest. Either keep the starfield and make cards solid, or drop the starfield for a quiet tinted surface and let screenshots carry the colour. Stop the orbiting light (run it once on hover, or not at all).

### C3. No signature: the layout is borrowed and the skin is generic
- **What:** The structure (centred profile card → featured card → rows → centred footer) is Adrien's almost one-to-one. The pieces that could make it yours were replaced: his warm light paper and confident orange became neutral dark grey and silver. Nothing on the page is something only you would make.
- **Fix:** Choose one signature that comes from your own world, QA plus AI engineering (see "Signature ideas" below).

---

## Major findings

### M1. Hierarchy is flat: every section is the same card
- **Where:** `.card` is used on all 8 sections ([profile-catalogue.tsx](file:///Users/yordanov/Projects/portfolio-project/components/profile-catalogue/profile-catalogue.tsx)). Every `h2` is 22 px Space Grotesk 600 ([catalogue.module.css#L48-L51](file:///Users/yordanov/Projects/portfolio-project/components/profile-catalogue/catalogue.module.css#L48-L51)).
- **Why:** Hallmark gate 9 flags identical section rhythm. Services, About and Contact look exactly as important as the featured project. Adrien's page works because the featured card is visibly bigger and different from the rows beneath it.
- **Fix:** Make the featured project the clear peak (larger title, real media, more padding). Let lower-priority content like the stack and services sit on the page without a card, separated only by rules.

### M2. An eyebrow label on every section
- **Where:** `/ featured project`, `/ assistant`, `/ selected work`, `/ services`, `/ about`, `/ blog`, `/ contact`: 7 mono labels.
- **Why:** Hallmark's *"Eyebrow on every section"* tell. Eyebrows should be off by default, with at most 1–2 per page and only when they carry information. Here each label repeats the heading right under it ("/ blog" above "Latest articles").
- **Fix:** Keep at most one (for example "/ featured project", which does say something). Remove the rest; the headings already do the job.

### M3. Links don't look like links
- **Where:** `--color-accent: #d6dfe6` ([tokens.css#L15](file:///Users/yordanov/Projects/portfolio-project/tokens.css#L15)) drives `.textLink`, `.caseLink` and `.label`. Body ink is `oklch(97% 0 0)`.
- **What:** In the live screenshots, "Read the case study" is almost the same colour as body text. Once the orange was removed, the page lost its only chromatic signal, so links, labels and the role line all blend together. The cyan only shows on hover.
- **Fix:** Bring back **one** real accent hue, used only on actions (orange from the reference, or your own), and keep it under about 5 % of the viewport. Or underline text links.

### M4. Too many projects at equal weight, and "Read the case study" repeated
- **Where:** `CATALOGUE_WORK_ORDER` shows 8 rows. "Read the case study" appears 6+ times on the page, and only AI Spec Blueprint has "Project details" ([profile-catalogue.tsx#L144-L157](file:///Users/yordanov/Projects/portfolio-project/components/profile-catalogue/profile-catalogue.tsx#L144-L157)).
- **Why:** A reader can't tell which projects matter. The repeated link text also weakens scanning and screen-reader link lists.
- **Fix:** Show 3 strong projects with media and an outcome line. Fold the rest into "More projects". Make case-study links specific ("Waveless case study"), and either drop the one-off `<details>` or use it consistently.

### M5. Three ways to open the assistant
- **What:** The "Try the assistant" button, the floating "Ask AI" orb, and the "Curious how I built these?" tooltip. On mobile, the orb covers content: in the live 375 px screenshot it sits on top of the "AI" node in the Ghosty diagram, and later on top of project arrows and blog text.
- **Fix:** Keep the card's button as the main entry point. Show the orb only after the visitor scrolls past the assistant card, or reserve bottom padding on mobile so it never covers content.

### M6. Animated buttons and mixed motion rules
- **Where:** [catalogue.module.css#L189-L205](file:///Users/yordanov/Projects/portfolio-project/components/profile-catalogue/catalogue.module.css#L189-L205)
- **What:** Up to 3 primary buttons can animate at the same time, forever. Press combines `scale(.97)` and `brightness(.85)`, and hover adds an icon translate plus a glow (Hallmark gate 13: more than one hover effect). Transitions use the browser's `ease` instead of your own `--ease-out` token.
- **Fix:** One hover signal per element. Use the named easing tokens. No infinite ambient animation on controls.

### M7. Competing token sources (source-of-truth problem)
- **Where:** `:root` defines a warm, hue-55 palette ([tokens.css#L5-L22](file:///Users/yordanov/Projects/portfolio-project/tokens.css#L5-L22)). `[data-profile]` overrides it with zero-chroma greys ([tokens.css#L91-L123](file:///Users/yordanov/Projects/portfolio-project/tokens.css#L91-L123)). Then `.page` overrides it again with `--color-paper: #080808`, `--page-max: 45rem` (tokens say 30/35 rem) and `--radius-card: 26px` ([catalogue.module.css#L6-L13](file:///Users/yordanov/Projects/portfolio-project/components/profile-catalogue/catalogue.module.css#L6-L13)). The module also has about 16 inline hex values (`#252525`, `#999`, `#383838` …), which Hallmark gate 48 flags.
- **Why:** Three layers fight over the same names, and since `.page` and `[data-profile]` sit on the same element with equal specificity, CSS load order decides the result. Future visual changes become guesswork.
- **Fix:** Make `[data-profile]` in `tokens.css` the single source of truth. Move the `.page` overrides and inline hex values into named tokens there.

### M8. Docs and stamps describe a different site
- **Where:** [docs/profile/README.md](file:///Users/yordanov/Projects/portfolio-project/docs/profile/README.md) and the Hallmark stamp in [catalogue.module.css#L1-L5](file:///Users/yordanov/Projects/portfolio-project/components/profile-catalogue/catalogue.module.css#L1-L5).
- **What:** Both say Inter Tight and an orange `#f66e00` action colour, and the README says the blog section comes "directly after the featured project". What ships is Space Grotesk + Manrope + IBM Plex Mono, silver and cyan, with the blog section near the bottom. The screenshots in `docs/profile` also show the old orange version. Hallmark calls this *"stamp lies"*.
- **Fix:** Update the README, the stamp and the screenshots once you've settled the direction, so later sessions (yours or an agent's) don't build on outdated decisions.

---

## Minor findings

| # | Finding | Where | Suggestion |
|---|---|---|---|
| m1 | The hero is centred on every element (avatar, name, role, line, icons), which Hallmark gate 6 flags | header card | Acceptable as studied DNA, but consider a left-aligned name and line to break the symmetry |
| m2 | The jump nav mixes anchors with a page link (Blog), and isn't sticky, so it only helps at the top | [profile-catalogue.tsx#L91-L97](file:///Users/yordanov/Projects/portfolio-project/components/profile-catalogue/profile-catalogue.tsx#L91-L97) | Either make it sticky and anchor-only, or reduce it to 3 items |
| m3 | Space Grotesk is a very common AI-default display face, and at 22 px it adds little character | [tokens.css#L101](file:///Users/yordanov/Projects/portfolio-project/tokens.css#L101) | Use the display face larger and more sparingly, or pick a face with more voice |
| m4 | The "Curious how I built these?" tooltip is barely readable during its fade-in | chat invitation | Fade in faster or start at a higher opacity |
| m5 | `themeColor: #11100f` doesn't match the page's `#080808` | [layout.tsx#L15-L17](file:///Users/yordanov/Projects/portfolio-project/app/layout.tsx#L15-L17) | Derive it from the paper token |
| m6 | About repeats itself: the intro says "I'm learning X", then the stack lists "Currently learning X" | [lib/profile.ts](file:///Users/yordanov/Projects/portfolio-project/lib/profile.ts) | Say it once |
| m7 | Every link gets `translateY(1px)` on press, including inline text links | [catalogue.module.css#L237](file:///Users/yordanov/Projects/portfolio-project/components/profile-catalogue/catalogue.module.css#L237) | Limit press motion to buttons and rows |

### Performance and maintainability
- **About 3,450 lines of global CSS from earlier designs** (`app/globals.css` 1,322 lines plus `app/new-ui.css` 2,126) load on every page. Most of `components/sections/*`, `audit-demo`, `audit-log`, `proof-panel`, `scroll-progress` and `hover-border-gradient` aren't imported by the live homepage.
- **GPU cost:** a WebGL starfield, a grayscale filter on top of it, and 8–9 stacked `backdrop-filter: blur(22px)` cards are heavy on mid-range phones. Removing old files would be a separate, approved clean-up.

---

## Your site vs. the reference

| | Adrien Ninet | Your site | Takeaway |
|---|---|---|---|
| Paper | Light `#f5f5f5`, white cards | Near-black with starfield and glass | Dark is fine, but the starfield and glass are what make it look generic |
| Accent | One confident orange, used only on actions | Silver (≈ text colour) plus cyan glow | Bring back one real accent for actions |
| Type | Inter Tight only, tight and calm | 3 families | Fine, but give the display face a purpose |
| Hierarchy | Featured card clearly outranks the rows | All 8 cards equal | Make the featured project the peak |
| Media | Real work imagery | Icons and a generic diagram | **Biggest gap:** show the products |
| Motion | Almost none | Starfield, orbiting buttons, cursor trace, orb | Cut until only the motion that means something is left |

The reference works because it's **quiet and confident**. You copied its layout but added noise where it holds back.

---

## Signature ideas (pick one, tied to you)

1. **"What I tested" line per project.** Under each featured project, one mono line from your QA side, e.g. *"Tested: interrupted streams · offline audio · keyboard-only."* Nobody else's portfolio has this, it backs up your hero claim, and it's all real content.
2. **A real artefact instead of the diagram.** A cropped Ghosty canvas screenshot with your actual cursor label (the "Yordan" cursor is already a nice idea, so make it real).
3. **Assistant as proof.** Show one real question and its sourced answer inside the assistant card, instead of just a button.

---

## Prioritised next steps

1. **Show the work:** real screenshots for Ghosty plus 2–3 thumbnails (C1).
2. **Cut the skin back to one effect:** starfield *or* glass, and no infinite button animation (C2, M6).
3. **Bring back one accent for actions** so links read as links (M3).
4. **Rebuild the hierarchy:** featured project as the peak, 3 projects plus "more", fewer cards and eyebrows (M1, M2, M4).
5. **Settle the assistant entry points** and fix the orb covering content on mobile (M5).
6. **Housekeeping:** consolidate tokens, update docs, stamp and screenshots, and plan removal of legacy CSS and components (M7, M8, perf).

> [!NOTE]
> Verification: findings come from reading the source and from live captures at 1440 px and 375 px on a local dev server (webpack mode). The Next.js "N" badge in the captures only appears in dev. Live captures of the reference site weren't taken; the comparison uses your saved study (`docs/profile/study.json`).
