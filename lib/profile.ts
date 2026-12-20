import { LEARNING_STACK } from "@/lib/constants";

export const IDENTITY = {
  name: "Yordan Yordanov",
  role: "Full-Stack & AI Engineer",
  hero: "Full-stack & AI engineer building web apps, AI assistants and developer tools.",
  contactPrompt:
    "Have an AI feature, web app or automation project in mind? Let's talk about what you're building.",
} as const;

export const ABOUT = {
  intro:
    "I'm based in Plovdiv, Bulgaria. My background in manual and automation QA shapes how I build software. I look for failure cases, validate inputs and test what happens when something goes wrong.",
  appliedAi:
    "I built the assistant on this site with TypeScript, Next.js and the Vercel AI SDK. It answers questions from published portfolio content and links readers to its sources.",
  learning: `I'm learning ${LEARNING_STACK.join(", ")} to build backend services and AI applications.`,
  process:
    "I start with clear product context, put important rules in shared code, and check how the experience behaves before it ships.",
} as const;

export const SERVICES = [
  {
    title: "AI assistants",
    description:
      "Ground features in your content with source links, clear limits and safeguards visitors can understand.",
  },
  {
    title: "Full-stack products",
    description: "Ship interfaces with authentication, databases and APIs that stay maintainable as features grow.",
  },
  {
    title: "Developer workflows",
    description: "Automate validation and review steps so teams catch drift before it reaches production.",
  },
  {
    title: "Website improvements",
    description: "Find and fix the friction that makes a website harder to use.",
  },
] as const;