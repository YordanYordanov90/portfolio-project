# Step 2 progress

Recorded 17 December 2026.

## Delivered

- `features/portfolio-chat/shared/contracts.ts` — `PageContext`, `ChatWidgetProps`, turns, sources, `SendMessageFn`
- `features/portfolio-chat/client/ChatWidget.tsx` — launcher, lazy `ChatPanel`, conversation owner stays mounted after first open
- `features/portfolio-chat/client/ChatPanel.tsx` — thread, composer, Send/Stop, simulated notice
- `features/portfolio-chat/client/useConversation.ts` — injectable send, abort, attempt id guard
- `features/portfolio-chat/client/devMockTransport.ts` — Lantern Notes demo; `/slow`, `/offline`, `/interrupt`, `/limit`
- `features/portfolio-chat/client/DevChatRoot.tsx` — home context + mock (dev chunk only)
- `components/portfolio-chat-host.tsx` — dynamic import of `DevChatRoot` when `NODE_ENV === "development"`

## Mock commands (development composer)

| Input | Behavior |
| --- | --- |
| `What is Lantern Notes?` (default) | Pause, two answer fragments, `https://example.org/lantern-notes` source |
| `/slow …` | Longer initial pause |
| `/offline …` | Error: simulated offline |
| `/limit …` | Error: simulated usage limit |
| `/interrupt …` | Emits partial text and waits up to 60 seconds for Stop |

## Review follow-up

- The development guard now wraps the dynamic import itself. The production static assets were checked for Lantern Notes, simulated errors and the launcher label.
- Unmount cancels the active request and invalidates late callbacks. Minimizing keeps the conversation alive.
- Vitest now loads the setup and both test files from `features/portfolio-chat/tests/`.

## Checks

| Check | Result |
| --- | --- |
| `npm run test:chat` | 10 tests pass (host environments, streaming, page context, simulated notice, errors, minimize, Stop, reset and unmount) |
| `npm run build` | Pass |
| Network on send | No `fetch` in automated Lantern Notes test; mock transport only |

Manual: run `npm run dev`, open launcher on `/`, send “What is Lantern Notes?” and confirm streaming answer + source with no `/api/chat` request in Network.