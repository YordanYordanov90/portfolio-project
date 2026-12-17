# Step 1 progress

Recorded 17 December 2026.

## Baseline checks (step 14 subset, pre-chat)

| Check | Result |
| --- | --- |
| `npm run lint` | Pass |
| `npx tsc --noEmit` | Pass |
| `npm run build` | Pass (Next.js 16.5.1, webpack) |
| `npm run test:chat` | Pass after Vitest setup (see below) |

No pre-existing failures on lint, TypeScript, or production build.

## Dev server review

Verified at `http://localhost:3000` (17 Dec 2026):

- `/` — profile catalogue loads; no chat launcher in the accessibility tree.
- `/blog` and `/blog/ai-spec-blueprint-system-definition-layer` — load normally.

Capture desktop and mobile homepage screenshots for later comparison and save them under `docs/chat-component/baseline/` (not committed in this step).

## Next.js guides read

- `node_modules/next/dist/docs/app/getting-started/server-and-client-components.md`
- `node_modules/next/dist/docs/app/guides/lazy-loading.md`
- `node_modules/next/dist/docs/app/getting-started/route-handlers.md`

## Packages added (step 1 test runner)

- `vitest`, `@vitejs/plugin-react`, `jsdom`
- `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/dom`
- `@types/node` bumped to ^22 for Vitest peer compatibility

## Files introduced

- `features/portfolio-chat/README.md`
- `components/portfolio-chat-host.tsx` (empty client host)
- `app/page.tsx` — `PortfolioChatHost` only when `NODE_ENV === "development"`
- `vitest.config.ts`, `tests/setup.ts`, `tests/portfolio-chat-smoke.test.tsx`
- `package.json` — `test:chat` script

## Check (step 1)

- Homepage catalogue unchanged in production build; dev adds a null host only.
- `npm run test:chat` — one passing smoke test.
- No public launcher until later steps.