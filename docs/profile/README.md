<!-- Hallmark · studied: yes · DNA-source: url · P5 H4 E4 S5 R5 V4 -->
# Profile catalogue

Run `npm run dev` and open the [homepage](http://localhost:3000). The catalogue uses a fixed dark palette. The [profile preview](http://localhost:3000/demo/profile) remains available for comparison.

| Full-page captures | Dark |
| --- | --- |
| Homepage desktop, 1440px | [Desktop](home-desktop-dark.png) |
| Homepage mobile, 375px | [Mobile](home-mobile-dark.png) |
| Profile preview desktop | [Desktop](desktop-dark.png) |
| Profile preview mobile | [Mobile](mobile-dark.png) |

## What carries over

[Adrien Ninet’s portfolio](https://adrien-ninet.com/?ref=yt) keeps the column narrow even on desktop. A centered introduction answers who made the work. The next card gives one action priority. The shorter rows below make the remaining work easy to scan. The portrait and links share one surface, so there is no separate navigation bar competing with the introduction.

The [source study](study.json) records the HTML and stylesheet observations from December 15, 2026. The archetype names are approximate. CSS establishes dimensions, while the perceived pacing of the original remains unverified. All captures here show Yordan’s experiment.

Full-page homepage captures use reduced motion and show the static fallback.

## Galaxy background

[Galaxy](https://reactbits.dev/c/backgrounds/galaxy) runs behind the homepage cards. The animation runs automatically. Reduced-motion preferences and browsers without WebGL use the static star field.

[Dark viewport](galaxy-dark.png)

The adapted React Bits source and its [license](../../components/profile-catalogue/galaxy/LICENSE.md) are in `components/profile-catalogue/galaxy`. The animation uses a 30fps limit and a 1× render scale.

## Blog

The blog index and article pages share the dark palette, rounded cards, Inter Tight typography and Galaxy background. Article pages include a collapsible section index and links to related posts.

[Blog index](blog-index.png) · [Article desktop](blog-article.png) · [Article mobile](blog-article-mobile.png)

## Foundations

The scoped `[data-profile]` block in [tokens.css](../../tokens.css) owns the palette and dimensions. [Catalogue styles](../../components/profile-catalogue/catalogue.module.css) consume those values. Shared spacing, timing and monospace tokens come from the root. The homepage uses these scoped tokens. Blog pages use the same catalogue tokens. The homepage catalogue lives in [components/profile-catalogue](../../components/profile-catalogue/).

| Role | Source | Portfolio rule |
| --- | --- | --- |
| Paper and cards | #f5f5f5 and #ffffff | Lightness 15% for paper and 21% for cards |
| Text | #111111, #6b6b6b, #9a9a9a | Ink for names, one stronger muted tone for descriptions and labels |
| Action | #f66e00 and #f54e00 | Orange with dark text for the primary link, repeated in the diagram |
| Type | Inter Tight and system mono | Bundled Inter Tight, 28px name, 22px title, 17px body, 15px detail, 13px mono label |
| Column | 480px then 560px | 20px gutters, 16px gaps, switch at 720px |
| Surfaces | 28px then 32px corners | 20px then 28px inner padding, 20px inset corners, 14px action corners |

## Component rules

- **Profile** uses a circular photo, one name and a short description. Keep the four contact targets equally wide and give each an accessible name.
- **Featured work** pairs the primary link with an original diagram of the product idea. The diagram is illustrative. The description conveys the purpose without it.
- **Project rows** use the existing project URLs, one sentence per tool and a directional arrow. Separate adjacent links with a rule. The full row is clickable.
- **Footer** keeps writing and direct contact within reach after the last project.
- **Interaction** uses a 120ms press response, instantaneous keyboard outlines and pointer-only hover feedback. Reduced motion removes movement.

The homepage links to the blog in the main navigation and shows the three most recent articles directly after the featured project. The article list updates from the existing article data. The homepage also includes the full project list, services, approach, stack and contact form. The form shares its submission and validation logic with the blog footer. Chromium checks covered the dark layout at 320, 375, 414, 768 and 1440px, including section navigation and the link to writing. The project data and portrait belong to the existing portfolio. No reference-site media is bundled.
