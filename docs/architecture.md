# Portfolio architecture

The [portfolio](product.md) is a Next.js 16 App Router application using React 19 and TypeScript. Content lives in the repository. Publishing changes requires a new build. The contact form submits directly from the browser to Web3Forms. Contact submissions bypass the application server. The optional portfolio chat uses Upstash Redis for expiring usage counters.

## Routes and rendering

[Root layout](../app/layout.tsx) wraps pages in [SiteChrome](../components/site-chrome.tsx). This client component checks the pathname and bypasses the shared header and footer for the homepage and blog routes.

| Route | Responsibility |
| --- | --- |
| `/` | [Home](../app/page.tsx) renders [ProfileCatalogue](../components/profile-catalogue/profile-catalogue.tsx), which owns the introduction, section navigation, services, project presentation, recent writing, and contact area. |
| `/blog` | The [index](../app/blog/page.tsx) sorts articles by descending date. The [blog layout](../app/blog/layout.tsx) supplies shared reading navigation. |
| `/blog/[id]` | The [article page](../app/blog/%5Bid%5D/page.tsx) generates static parameters and metadata from article records. Unknown IDs call `notFound()`. |
| `/share/[image]` | [Static PNG previews](../app/share/[image]/route.ts) for the homepage, blog and published articles use the profile portrait and article data at build time. [Share metadata](../lib/share-image.ts) supplies the image URL and dimensions. |
| `POST /api/chat` | [Chat route](../app/api/chat/route.ts) checks the server switch, then delegates to the protected handler with the published snapshot, Vercel identity, Upstash admission and OpenAI generation. |

Tailwind CSS 4 and global styles support the site. CSS Modules scope the catalogue and blog styles. Both routes use open sections separated by thin rules. Shared colors and spacing are defined in the `[data-profile]` block of [tokens.css](../tokens.css). [GalaxyBackdrop](../components/profile-catalogue/galaxy-backdrop.tsx) renders floating dots behind both routes with a static fallback for reduced motion. Project previews use Next Image and existing project assets.

## Portfolio chat

Only the exact server setting `PORTFOLIO_CHAT_ENABLED=true` enables the shared launcher and POST handler. Disabled requests return 404 before external work. Rebuild and redeploy after changing the flag because the layout is statically rendered. Use identical build and runtime settings. Production also requires the server keys listed in [.env.example](../.env.example) and trusted Vercel ingress. See [chat safeguards](chat-component/step-10-protected-handler-plan.md).

The [server-only snapshot](../lib/portfolio-chat/knowledge.ts) uses the same [About and Services copy](../lib/profile.ts) as the homepage, published project summaries, technology names and article records. Only article IDs and titles go to the chat host. A single widget persists on client navigation between home, the blog and published articles. Each question captures its page on submission. Refreshing or leaving the supported routes clears the in-memory thread.

## Content ownership

- [Shared constants](../lib/constants.ts) hold project IDs, catalogue ordering, technology groups, learning tools, profile links, email, and asset paths. [Profile copy](../lib/profile.ts) owns the public role, About text, and services. The canonical public origin is [SITE_ORIGIN](../lib/site-origin.ts).
- [Article records](../articles/articles.json) feed the catalogue, blog, article metadata, and [sitemap](../app/sitemap.ts). Keep IDs unique and stable, use sortable ISO dates, and include at least one content section because metadata reads the first body. Section identifiers serve as in-page anchors.
- When changing the public domain, check metadata, [robots](../app/robots.ts), and the sitemap together. The site URL appears in multiple files.

## Contact boundary

```mermaid
flowchart LR
  subgraph Browser
    Form[ContactForm] --> Checks[Client checks]
    Checks -->|Valid and configured| Send[Submit message]
    Send -->|After success| Storage[(localStorage)]
    Storage -->|Last send time| Checks
  end
  Send -->|HTTPS POST| Provider[Web3Forms]
  Provider -->|Response| Form
```

[ContactForm](../components/contact-form.tsx) owns the Zod schema, spam checks, cooldown, and submission feedback. These browser checks can be bypassed. The cooldown depends on local storage and cannot enforce a global limit.

Configure `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` before building to enable submission. Its value is visible to visitors. Keep private credentials out of client code. Without the key, the form offers an email fallback.

## Verification

Run `npm run dev` for local review. Check homepage navigation, a case study, an unknown article ID, reduced motion, and the contact fallback without sending a real message. Use `npm run lint`, `npx tsc --noEmit`, and `npm run build` for code changes. The [package scripts](../package.json) run snapshot validation before the Webpack production build. Use `npm run test:chat` for offline coverage.
