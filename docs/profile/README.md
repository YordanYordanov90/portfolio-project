# Profile catalogue

The [homepage](http://localhost:3000) helps visitors see the work, read the engineering decisions behind it and contact Yordan. Run `npm run dev` for local review.

## Current captures

| Page | Desktop at 1440px | Mobile at 375px |
| --- | --- | --- |
| Homepage | [Desktop](home-desktop-dark.png) | [Mobile](home-mobile-dark.png) |
| Blog | [Index](blog-index.png) | |
| Ghosty AI case study | [Desktop](blog-article.png) | [Mobile](blog-article-mobile.png) |

These Chromium captures use reduced motion, which replaces the floating dots with a static pattern. Other captures and the [original reference study](study.json) document earlier design explorations.

## Visual decisions

The mobile column and four profile links draw on [Adrien Ninet’s portfolio](https://adrien-ninet.com/). The left-aligned introduction pairs a portrait with four icon links above the section navigation. Primary buttons fit their labels and use a thin silver highlight that circles the edge every 11 seconds unless reduced motion is enabled. The Ghosty AI sign-up screenshot pairs with an access-control question drawn from the published case study. Keep the distinction between actual product screens and brand artwork when updating previews.

The shared [profile tokens](../../tokens.css) set a 45rem reading column, a black background, thin section dividers, silver buttons and ice-blue text links. Space Grotesk sets headings, Manrope handles body text and IBM Plex Mono marks the role and technical notes. The [catalogue](../../components/profile-catalogue/profile-catalogue.tsx) takes preview order and media from [project data](../../lib/constants.ts).

From 960px, the homepage expands to a maximum of 70rem. Ghosty AI and the assistant pair text with images on opposite sides. The first three project previews alternate sides. Services and About share a row, followed by split layouts for writing and contact. Below 960px the original single column remains, without the assistant screenshot. Blog pages keep their reading width.

## Interaction checks

- Follow Work, Services, Blog and Contact from the introduction. Scroll past the introduction and check that the same links stay pinned in a compact bar in both scroll directions. Check the ice-blue highlight as you pass Work (including the assistant and selected projects), Services and About, Latest articles and Contact. Blog opens the full index. On screens wider than 1280px and at least 320px tall, the four profile links also appear as standalone icons stacked in the left margin. Check the labels with hover and keyboard focus. Return to the top to restore both horizontal rows. Check keyboard focus on the skip link and project links.
- Open the assistant from its section when enabled. On desktop and mobile, check that the floating launcher stays visible from the top of the page through the footer.
- Expand More projects and check each project and its published case study.
- After services and About, check the three newest articles, the blog index and a case study. Verify the direct email fallback without submitting the form.
