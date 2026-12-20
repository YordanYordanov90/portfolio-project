# Step 10 · Protect the chat handler

Local implementation of [Step 10](implementation-plan.md#10-protect-the-handler-before-connecting-a-paid-provider), 20 December 2026. Build a testable handler first. Keep the public route and paid calls disabled.

## 10A · Local handler and failure tests

- [x] Add `features/portfolio-chat/server/handler.ts`. Start a 30-second deadline at entry. Combine it with request cancellation and stream cancellation. Keep it active through the last streamed event and clean up on every exit. Stop outstanding work and check cancellation before calling the provider.
- [x] Reuse `parseRequest` for the bounded read and strict validation. Return 400 for malformed requests and 413 for excessive bytes. Resolve trusted identity through a host dependency. Check the shared rate limit before preparing evidence.
- [x] Reuse `prepareAnswer`. If the minimum evidence cannot fit, return 413. Missing configuration, invalid measurement and unavailable safeguards should return 503. Invalid measurements are distinct from insufficient budget.
- [x] In `server/usage.ts`, define the shared rate and reservation operations. Calculate a conservative charge in integer currency units using the configured input ceiling and 500 output tokens, rounding up. Disable automatic provider retries. Use synthetic pricing and counters only in tests.
- [x] Require one atomic operation to check and reserve against the global daily allowance. Reject exhaustion with 429 and a Retry-After value derived from the applicable reset. Treat storage errors or ambiguous results as unavailable. Never proceed on an unconfirmed reservation.
- [x] Call a counting fake provider only after admission. Wait for the first usable output before committing the streaming response. Return 503 on early outage. After streaming begins, use the existing AI SDK error event and omit successful completion on failure. Resolve citation IDs through Step 9 before emitting source events.
- [x] The initial policy keeps the full reservation until reset, even after success. This simplifies accounting and may exhaust the allowance early. If refunds are introduced, settle at most once per reservation ID and keep uncertain charges reserved.
- [x] Record only request ID, status, elapsed time and token counts. Verify that neither errors nor logs contain messages, answers, identities, credentials or provider details.

## 10B · Shared service and production decisions

Implemented in [admission.ts](../../features/portfolio-chat/server/admission.ts). Use the server-only Upstash REST URL and writable token plus an independent random `CHAT_IDENTITY_SECRET` (32 bytes encoded as hex) shared across instances. Keep these out of client variables. Use a database with eviction disabled so counters cannot disappear early. Verify the [Vercel forwarding boundary](https://vercel.com/docs/headers/request-headers) on deployment. Only trust a single valid IP supplied through Vercel ingress. Missing configuration or an ambiguous identity must stop generation.

Redis stores an HMAC-keyed rolling window of request IDs and timestamps for 60 seconds and a global integer micro-USD counter until midnight UTC. Each Lua operation uses Redis time. The five-request window precedes preparation. A successful daily reservation consumes 1,050 of 1,000,000 micro-USD through reset, with no refund or provider retry. The owner's separate $1 monthly key limit can interrupt service earlier.

The opt-in test uses random namespaces, a two-second window, six-second UTC-aligned periods and synthetic generation. Run with `CHAT_REDIS_TEST=1 node --env-file=.env node_modules/vitest/vitest.mjs run portfolio-chat-admission`. Production parameters are checked separately without writing production keys.

## Acceptance checks

In `features/portfolio-chat/tests/portfolio-chat-handler.test.ts`, assert zero provider calls for every rejected request. Race two handlers with one reservation left. Exactly one should generate and the other should receive 429. Test a new window, storage failure, cancellation before and after admission, timeout before and after first text, and repeated completion. Verify the Step 8 client shows retry guidance and preserves partial text. Repeat concurrency and reset checks against the chosen service before release.

Run the chat suite, lint, TypeScript and production build. Record local and shared-service results separately in the main plan. Leave Step 10 open until shared controls are verified.
