export const SOCIAL_LINKS = {
  github: "https://github.com/YordanYordanov90",
  x: "https://x.com/yordanov_y_",
  linkedin: "https://www.linkedin.com/in/yordan-yordanov-ai/",
} as const;

export const CONTACT_EMAIL = "y.yordanov.work@gmail.com";

/** Drop your CV at public/cv.pdf and your photo at public/me.jpg */
export const RESUME_PATH = "/cv.pdf";
export const PROFILE_IMAGE = "/me.jpg";

export const TECH_STACK = [
  "Next.js",
  "React",
  "TypeScript",
  "Tailwind CSS",
  "Neon Postgres",
  "Drizzle ORM",
  "Clerk Auth",
  "Vercel AI SDK",
  "Zod",
  "shadcn/ui",
  "Upstash / QStash",
] as const;

export const PROJECTS = [
  {
    title: "Ghosty AI",
    featured: true,
    status: "Live product",
    summary:
      "A real-time canvas where teams map system designs and refine them with streaming AI.",
    focus: "Collaborative system design",
    image: "/projects/ghosty-ai.png",
    imageAlt: "Ghosty AI",
    link: "https://ghosty-ai.vercel.app/",
    article: undefined,
  },
  {
    title: "Architectural Guardrails",
    featured: true,
    status: "Architecture framework",
    summary:
      "A set of architecture patterns and automated checks for keeping AI-assisted projects consistent across sessions.",
    focus: "Shared rules, protected paths, and drift checks",
    image: "/projects/architectural-guardrails.svg",
    imageAlt: "Architectural Guardrails diagram linking shared rules, a protected path, feature structure, and checks",
    link: "https://ag-lac.vercel.app/",
    article: undefined,
  },
  {
    title: "GoBot Packs",
    featured: true,
    status: "Free agent toolkit",
    summary:
      "Nine ready-to-use prompts give Grok Bot a focused job, clear limits, and a handoff a person can review.",
    focus: "Focused, reviewable agent tasks",
    image: "/projects/gobot-packs.svg",
    imageAlt: "GoBot Packs preview showing a scoped task, clear boundaries, and a review handoff",
    link: "https://go-bot-two.vercel.app/",
    article: undefined,
  },
  {
    title: "Website Audit Tool",
    featured: false,
    status: "Free client tool",
    summary:
      "A free website health check with practical next steps and a printable report.",
    focus: "Performance, SEO, accessibility, content, and conversion",
    image: "/projects/website-audit-tool.png",
    imageAlt: "Website Audit Tool homepage with URL input and five audit areas",
    link: "https://website-audit-tool-livid.vercel.app/en",
    article: undefined,
  },
  {
    title: "AI Spec Blueprint",
    featured: false,
    status: "Live product",
    summary:
      "A web and CLI workflow for agreeing on a product's scope, architecture, and rules before an AI agent writes code.",
    focus: "Spec-first guardrails for agent-built software",
    image: "/projects/ai-spec-blueprint.png",
    imageAlt: "AI Spec Blueprint project blueprint dashboard",
    story: {
      challenge:
        "AI coding agents move quickly, but ambiguous product decisions create drift, rework, and fragile features.",
      role:
        "Product engineer: I shaped the workflow, validation rules, CLI path, and interface that keeps decisions visible.",
      outcome:
        "Human-approved decisions become schema-validated context and deterministic Markdown that an agent can implement against.",
    },
    link: "https://ai-spec-blueprint.vercel.app/",
    article: "/blog/ai-spec-blueprint-system-definition-layer",
  },
  {
    title: "PineForge",
    featured: false,
    status: "Live product",
    summary:
      "An AI Pine Script generator for TradingView with strategy tools and account controls.",
    focus: "AI Pine Script generation",
    image: "/projects/pineforge.png",
    imageAlt: "PineForge",
    link: "https://pine-forge.vercel.app/",
    article: undefined,
  },
  {
    title: "Finerel",
    featured: false,
    status: "Live product",
    summary:
      "Turns overnight financial news into a relationship map and confidence-scored daily briefing.",
    focus: "Financial relationships mapped into a daily briefing",
    image: "/projects/finerel.png",
    imageAlt: "Finerel",
    link: "https://finerel.com/",
    article: undefined,
  },
  {
    title: "LeverCast AI",
    featured: false,
    status: "Live product",
    summary:
      "An AI-assisted workflow for drafting and scheduling social posts across platforms.",
    focus: "Content drafting and scheduling",
    image: "/projects/levercast-ai.png",
    imageAlt: "LeverCast AI",
    link: "https://levercast-ai.vercel.app/",
    article: undefined,
  },
  {
    title: "AI Portfolio Assistant",
    featured: false,
    status: "Local production build",
    summary: "A portfolio chat with source links and page-aware answers. Public access is gated.",
    focus: "Conversational UI and accessibility",
    image: "/articles/assistant/desktop.png",
    imageAlt: "Portfolio homepage with the assistant open",
    link: "https://github.com/YordanYordanov90/portfolio-project",
    article: "/blog/ai-portfolio-assistant",
  },
] as const;
