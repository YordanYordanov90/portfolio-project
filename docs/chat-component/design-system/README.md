# YordanovLab AI portfolio chat

[Editable Paper file](https://app.paper.design/file/01MA1FH0XW9PBCTYAQT6XEK0Y3/Pa1) · [Four-page PDF](design-system.pdf) · [Widget behavior](../ui.md) · [Architecture](../architecture.md)

The artwork in this snapshot captures the portfolio design on 20 December 2026. Paper holds the editable layers. The PDF and PNGs use Paper MCP screenshots at 2×, capped at 1736 × 2000 for mobile. Use the measurements below for implementation. The PDF contains raster images without selectable text.

## Artboards

| Preview | What to inspect |
| --- | --- |
| [Foundations](previews/foundations.png) | Palette, type, spacing, orb, focus ring, send and stop controls |
| [Desktop](previews/desktop.png) | Home suggestions, Ghosty AI answer, source link and launcher |
| [Mobile](previews/mobile.png) | AI Spec Blueprint article context, waiting, stop and retry in dark and light themes |
| [Solar Eclipse](previews/launcher.png) | Idle, expanded, invitation, mobile and open states |

## Tokens

[JSON](tokens.json) and [CSS](tokens.css) contain the same 13 widget tokens, updated for the silver palette. The historical artboards still show the original warm colors. The JSON preserves each token’s name, type and value. The CSS uses Paper’s exported global `:root` selector. Scope these declarations to the widget in its CSS Module before using them in Next.js. The files are documentation and are not loaded by the application.

Use shell and raised for dark surfaces, line for dividers, ink and muted for text, and signal for the primary action. The portfolio widget is dark-only. The light artboard and day token remain in the original Paper snapshot for reference. Solar Eclipse uses a dark center and a rotating silver rim and ice-blue halo. Paper shows a static gradient and an editable speech bubble with a vector tail. The rim and tail colors are local styles.

## Layout and interaction

- Use Avenir Next for the interface and IBM Plex Mono for artboard annotations. Set conversation text at 15/21 px, mobile input at 16 px and supporting text at 13/18 px. The spacing scale is 4, 8, 12, 16, 24 and 32 px.
- Position the 52 px launcher 24 px from the bottom right on desktop. On mobile use 16 px plus safe-area insets. The header uses a 24 px orb.
- Open a 380 × 540 px panel with 20 px corners and 16 px insets. Below 640 px, use a full-screen dialog. The mobile examples show 390 × 844 px. Maintain 44 px touch targets.
- Keep New chat and Minimize in the header. Show three starter questions or the thread above the composer. Place verified links below answers and the OpenAI privacy notice below the input. The examples use Yordan to match the portfolio, where the original widget brief uses Dancho.
- The eclipse alone can look decorative. The raised “Ask AI” prompt makes its purpose explicit while leaving the center clear. It occupies more horizontal space than the mobile AI mark. Discoverability has not been measured.
- On desktop, place the bubble center 24 px above the orb center with a 20 px horizontal gap and 17 px corners. Hover or keyboard focus expands the label over 250 ms. Invitations replace the prompt. Below 640 px, center AI inside the orb. Hide both labels when open.
- Rotate once per 12 seconds at idle, 2.4 seconds while waiting and 6 seconds while streaming. Pulse the glow every 1.65 seconds while streaming. Open over 320 ms and minimize over 200 ms. Skip decorative motion for reduced motion.
- Check that the pointer can cross the gap without collapsing the label. Clicking either end or pressing Enter on the focused launcher should open one dialog and focus the composer without sending. Verify 320 px layouts, zoom and screen reader behavior in the live widget.

## Refreshing the snapshot

Compare both token files with the current Paper palette. Export all four boards in table order as PNGs and a combined PDF. Check page order and update the date and resolution note.
