export const SOCIAL_LINKS = {
  github: "https://github.com/YordanYordanov90",
  x: "https://x.com/yordanov_y_",
  linkedin: "https://www.linkedin.com/in/yordan-yordanov-ai/",
} as const;

export const CONTACT_EMAIL = "y.yordanov.work@gmail.com";

/** Drop your CV at public/cv.pdf and your photo at public/me.jpg */
export const RESUME_PATH = "/cv.pdf";
export const PROFILE_IMAGE = "/me.jpg";

export const LEARNING_STACK = ["Python", "FastAPI", "Pydantic", "Pydantic AI"] as const;

export const STACK_GROUPS = {
  appliedAi: ["OpenAI integration", "Vercel AI SDK", "Streaming", "Grounding"],
  frontend: ["Next.js", "React", "TypeScript", "Tailwind CSS", "shadcn/ui"],
  backend: ["Neon Postgres", "Drizzle ORM", "Clerk Auth", "Zod", "Upstash / QStash"],
  testing: ["Vitest", "Accessibility testing"],
} as const;

/** Flat shipped-tool list used by chat scope matching and published stack copy. */
export const TECH_STACK = [
  ...STACK_GROUPS.appliedAi,
  ...STACK_GROUPS.frontend,
  ...STACK_GROUPS.backend,
  ...STACK_GROUPS.testing,
] as const;

/** Selected-work section order (excludes featured Ghosty and the assistant card). */
export const CATALOGUE_WORK_ORDER = [
  "vynfrm",
  "waveless",
  "finerel",
  "pineforge",
  "ai-spec-blueprint",
  "architectural-guardrails",
  "gobot-packs",
  "website-audit-tool",
  "levercast-ai",
] as const;

type ProjectStory = {
  challenge: string;
  role: string;
  outcome: string;
};

export type PortfolioProject = {
  id: string;
  title: string;
  status: string;
  summary: string;
  focus: string;
  image: string;
  imageAlt: string;
  link: string;
  article?: string;
  story?: ProjectStory;
};

export const PROJECTS = [
  {
    id: "ghosty-ai",
    title: "Ghosty AI",
    status: "Live product",
    summary:
      "A real-time canvas where teams map system designs and refine them with streaming AI.",
    focus: "Collaborative system design",
    image: "/projects/ghosty-ai.png",
    imageAlt: "Ghosty AI",
    link: "https://ghosty-ai.vercel.app/",
    article: "/blog/ghosty-ai-collaborative-system-design",
  },
  {
    id: "portfolio-assistant",
    title: "AI Portfolio Assistant",
    status: "Live on this site",
    summary:
      "I built the assistant on this site to answer questions about my work. It uses published sources, streams replies and links you to the relevant project or article. I tested how it handles unrelated requests, interrupted replies and keyboard navigation.",
    focus: "Conversational UI and accessibility",
    image: "/articles/assistant/desktop-galaxy.png",
    imageAlt: "Portfolio homepage with the assistant open",
    link: "https://github.com/YordanYordanov90/portfolio-project",
    article: "/blog/ai-portfolio-assistant",
  },
  {
    id: "vynfrm",
    title: "Vynfrm",
    status: "Live product",
    summary: "Paste a URL to compare desktop, tablet and phone layouts side by side.",
    focus: "Responsive layout testing",
    image: "/projects/vynfrm.webp",
    imageAlt: "Vynfrm showing the MŌRA website at three widths",
    link: "https://www.vynfrm.dev/",
    article: "/blog/vynfrm-responsive-previews",
  },
  {
    id: "waveless",
    title: "Waveless",
    status: "Live product",
    summary: "Mix ambient sounds and set a focus timer right in your browser. No account needed.",
    focus: "Web Audio and WebGL",
    image: "/projects/waveless.jpg",
    imageAlt: "Waveless logo above a wave of indigo particles",
    link: "https://www.waveless.dev/",
    article: "/blog/waveless-focus-timer",
  },
  {
    id: "finerel",
    title: "Finerel",
    status: "Live product",
    summary:
      "Turns overnight financial news into a relationship map and confidence-scored daily briefing.",
    focus: "Financial relationships mapped into a daily briefing",
    image: "/projects/finerel.png",
    imageAlt: "Finerel",
    link: "https://finerel.com/",
    article: "/blog/finerel-ai-relationship-intelligence",
  },
  {
    id: "pineforge",
    title: "PineForge",
    status: "Live product",
    summary:
      "An AI Pine Script generator for TradingView with strategy tools and account controls.",
    focus: "AI Pine Script generation",
    image: "/projects/pineforge.png",
    imageAlt: "PineForge",
    link: "https://pine-forge.vercel.app/",
    article: "/blog/pineforge-ai-pine-script-generator",
  },
  {
    id: "ai-spec-blueprint",
    title: "AI Spec Blueprint",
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
    id: "architectural-guardrails",
    title: "Architectural Guardrails",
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
    id: "gobot-packs",
    title: "GoBot Packs",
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
    id: "website-audit-tool",
    title: "Website Audit Tool",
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
    id: "levercast-ai",
    title: "LeverCast AI",
    status: "Live product",
    summary:
      "An AI-assisted workflow for drafting and scheduling social posts across platforms.",
    focus: "Content drafting and scheduling",
    image: "/projects/levercast-ai.png",
    imageAlt: "LeverCast AI",
    link: "https://levercast-ai.vercel.app/",
    article: undefined,
  },
] as const satisfies readonly PortfolioProject[];
