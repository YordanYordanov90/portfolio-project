# YordanovLab assistant | UI

A visitor can ask about Dancho’s work without leaving the page. The animated orb is the signature visual. Keep the conversation quiet and easy to read.

This specification covers only the widget. See [architecture.md](architecture.md) for integration, data and streaming. All dimensions below are implementation defaults.

## Launcher

Use [React Bits Orb](https://reactbits.dev/backgrounds/orb) for the silhouette and [Plasma](https://reactbits.dev/backgrounds/plasma) for color blending. Recreate the effect with CSS. Both demos are visual references only.

- Place a 52 × 52 px button 24 px from the bottom and right edges. On mobile use 16 px plus safe-area insets. Keep clear of the host’s existing controls.
- Build Living Orb with a dark radial center, rotating silver conic rim and low-opacity ice-blue halo. Derive the rim shades from the configured accent. Use a solid fallback for forced colors.
- Give it the accessible name “Ask YordanovLab AI”. At 640 px and above, show “Ask AI” in a speech bubble with 17 px corners, 20 px to the left and 24 px above the orb centerline. Expand to the accessible name on hover or keyboard focus. Below 640 px the face stays visible without a text overlay. Hide the prompt while open. Never open automatically or play audio.
- The launcher’s eyes follow a fine pointer and smile on hover, focus or press. The face floats and blinks, and the orb springs back after a press. Both sizes show three dots while waiting and pulse while streaming. Keep the 24 px header gaze centered. Disable movement for reduced motion and forced colors.
- Keep the launcher fixed while scrolling. Include the narrow gap between the bubble and orb in the hit area. Loading the page and opening the panel make no AI requests.

### Homepage invitations

After 2 visible seconds, show “Ask me about my projects”. From 20 visible seconds onward, show “Curious how I built these?” when Selected work is in view. Below 640 px use “Ask about my projects” and “How I built these”. Each button appears once for five seconds. Hidden tabs pause the clock.

Keep focus on the page. Suppress prompts during form entry. Orb hover or keyboard focus dismisses the current prompt, as does leaving Selected work for the contextual prompt. Keep a focused invitation until blur or activation. Opening chat ends invitations until the widget remounts. Selecting an invitation fills an empty composer for editing without sending.

Replace the prompt with a raised invitation bubble and beam beside the orb with a minimum 44 px target. Fade in from 8 px away over 250 ms and fade out over 180 ms. Skip movement and the beam for reduced motion and forced colors.

## Motion

Use [Motion for React](https://motion.dev/docs/react) for the transition. Study [Morphing Popover](https://motion-primitives.com/docs/morphing-popover) for the expansion. Use a thin [Border Beam](https://magicui.design/docs/components/border-beam) around the open panel and visible invitations. Pause it in hidden tabs and disable it for reduced motion and forced colors. Skip Ripple.

| Event | Visual response |
| --- | --- |
| First appearance | Rotate the eclipse rim once every 12 seconds. |
| Hover or focus | Increase scale to 1.04 over 150 ms and expand the desktop label over 250 ms. |
| Open | Expand from the bottom-right anchor over 320 ms with minimal bounce. Fade in the content after the shell starts expanding. |
| Waiting for first token | Rotate both rims once every 2.4 seconds and display “Thinking…” until text arrives. |
| Streaming | Keep the text stable. Rotate every 6 seconds and pulse the glow every 1.65 seconds. |
| Minimize | Reverse toward the launcher over 200 ms. Restore focus to the button. |

Use CSS transforms and opacity. Motion for React may coordinate the shell transition. Avoid stretching text during the morph. Keep the composer still while streaming. Stop decorative motion when the tab is hidden. With reduced motion enabled, skip movement and use an optional short fade. Avoid WebGL and bouncing.

## Open panel

Follow the interaction in [Assistant UI Floating Modal](https://www.assistant-ui.com/examples/modal). Keep one chat runtime. Use existing [shadcn/ui](https://ui.shadcn.com/) controls and select individual AI Elements as needed.

| Part | Component reference |
| --- | --- |
| Scrollable thread | [Conversation](https://elements.ai-sdk.dev/components/conversation) |
| Answer rendering | [Message](https://elements.ai-sdk.dev/components/message) |
| Composer | [Prompt Input](https://elements.ai-sdk.dev/components/prompt-input) |
| Starter questions | [Suggestion](https://elements.ai-sdk.dev/components/suggestion) |
| Verified links | [Sources](https://elements.ai-sdk.dev/components/sources) |
| Optional waiting text | [Shimmer](https://elements.ai-sdk.dev/components/shimmer) |

Desktop uses a non-modal 380 × 540 px panel anchored at the launcher position. Clamp to the available viewport with a 16 px gutter. Use a 20 px corner radius, subtle border, restrained shadow and opaque reading surface. The page remains interactive.

Below 640 px, open a full-screen modal using dynamic viewport height. Respect safe areas and keep the composer above the software keyboard. Lock background scrolling only while the mobile dialog is open.

1. **Header** shows a 24 px orb, “YordanovLab AI”, New chat and Minimize. Label icon buttons for screen readers.
2. **Empty state** reads “Ask me about Dancho’s projects, skills or writing.” Show three stacked suggestions. Selecting one sends it once.
3. **Conversation** uses left-aligned assistant text and compact right-aligned user bubbles. Render links, lists and code clearly. Show verified source titles as links below the answer.
4. **Composer** contains a multiline input, Send or Stop, and a short notice that messages go to OpenAI. Ask visitors to avoid sensitive information.

Use 14–16 px body text, at least 16 px for mobile input, 44 px touch targets and visible focus rings. Keep the widget dark regardless of device preference. Preserve forced-colors support. Scope all styles to the widget.

## Suggested questions

See [Article Assistant](https://www.assistant-ui.com/examples/article-assistant) for how starter questions relate to the current article.

| Page | Examples |
| --- | --- |
| Home | What has Dancho built? · Which projects use AI? · How does this assistant work? |
| Blog index | What topics does Dancho cover? · Where should I start? · Which posts discuss AI? |
| Published article | Summarize this article · Explain the main idea · What should I try first? |

Only offer prompts supported by published content. On navigation, update the page label and empty-state suggestions. Preserve existing messages. On an article, show its title so “this article” is unambiguous.

## Interaction and recovery

- Enter sends, Shift+Enter adds a line. Ignore Enter during IME composition. Disable empty submissions and duplicate sends.
- Selecting a starter sends that question once and returns focus to the composer. Preserve any unsent draft and keep the composer read-only while streaming.
- Minimize preserves the draft and thread. Stop cancels generation and marks partial text as interrupted. New chat cancels any stream and clears the local thread and draft.
- Scroll with incoming text only if the reader is already near the bottom. Otherwise show “Jump to latest”.
- Escape minimizes. Move focus inside on open. Trap focus only in mobile modal mode. Announce status and completed answers once, never token by token.
- On connection failure keep the question and show Retry. For a usage limit, display the server’s retry guidance. When information is missing, say so plainly and offer a verified link if available.

## Acceptance checks

Test at 320 px, 390 px and desktop widths with keyboard, touch, reduced motion and forced colors. Verify that long URLs wrap, code scrolls inside its block, the keyboard leaves Send reachable and repeated opening never duplicates the panel. Confirm the closed widget causes no page layout shift or changes to host controls.
