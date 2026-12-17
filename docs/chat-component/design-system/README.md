# YordanovLab AI portfolio chat

[Editable Paper file](https://app.paper.design/file/01MA1FH0XW9PBCTYAQT6XEK0Y3/Pa1) · [Three-page PDF](design-system.pdf) · [Widget behavior](../ui.md) · [Architecture](../architecture.md)

This snapshot captures the portfolio design on 17 December 2026. Paper holds the editable layers. The PDF and PNGs use 55% scale Paper screenshots, so use the measurements below for implementation. The PDF contains raster images without selectable text.

## Artboards

| Preview | What to inspect |
| --- | --- |
| [Foundations](previews/foundations.png) | Palette, type, spacing, orb, focus ring, send and stop controls |
| [Desktop](previews/desktop.png) | Home suggestions, Ghosty AI answer, source link and launcher |
| [Mobile](previews/mobile.png) | AI Spec Blueprint article context, waiting, stop and retry in dark and light themes |

## Tokens

[JSON](tokens.json) and [CSS](tokens.css) contain the same 13 Paper tokens. The JSON preserves each token’s name, type and value. The CSS uses Paper’s exported global `:root` selector. Scope these declarations to the widget in its CSS Module before using them in Next.js. The files are documentation and are not loaded by the application.

Use shell and raised for dark surfaces, line for dividers, ink and muted for text, and signal for the primary action. The portfolio widget is dark-only. The light artboard and day token remain in the original Paper snapshot for reference. The orb blends warm highlights with a dark center, keeping the reading area quiet.

## Layout and interaction

- Use Avenir Next for the interface and IBM Plex Mono for artboard annotations. Set conversation text at 15/21 px, mobile input at 16 px and supporting text at 13/18 px. The spacing scale is 4, 8, 12, 16, 24 and 32 px.
- Position the 52 px launcher 24 px from the bottom right on desktop. On mobile use 16 px plus safe-area insets. The header uses a 24 px orb.
- Open a 380 × 540 px panel with 20 px corners and 16 px insets. Below 640 px, use a full-screen dialog. The mobile examples show 390 × 844 px. Maintain 44 px touch targets.
- Keep New chat and Minimize in the header. Show three starter questions or the thread above the composer. Place verified links below answers and the OpenAI privacy notice below the input. The examples use Yordan to match the portfolio, where the original widget brief uses Dancho.
- Drift once for 4 seconds. Open over 320 ms and minimize over 200 ms. Use a short fade or no animation for reduced motion.

## Refreshing the snapshot

Export both token formats from the same Paper revision and compare names and values. Export artboards a1, a2L and a4P in table order as PNGs and a combined PDF. Preserve these filenames, check all three pages and update the date and resolution note.
