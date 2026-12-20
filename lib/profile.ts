export const ABOUT = {
  bio: "I build full-stack web apps and AI products. My background in manual and automation QA taught me to look for how things fail and to build defensively.",
  location: "Plovdiv, Bulgaria",
  process: "I start with clear product context, put important rules in shared code, and check how the experience behaves before it ships.",
} as const;

export const SERVICES = [
  { title: "AI integrations", description: "Build grounded AI features with clear behavior and useful safeguards." },
  { title: "Full-stack web apps", description: "Develop the interface, data layer, and user accounts together." },
  { title: "Website improvements", description: "Find and fix the friction that makes a website harder to use." },
] as const;
