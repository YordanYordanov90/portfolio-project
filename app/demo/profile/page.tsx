import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight, Bot, FileText, Github, Linkedin, Mail,
  MousePointer2, Network, PanelsTopLeft, Server, Database, Sparkles,
} from "lucide-react";
import { CONTACT_EMAIL, PROFILE_IMAGE, PROJECTS, RESUME_PATH, SOCIAL_LINKS } from "@/lib/constants";
import "@fontsource-variable/inter-tight/index.css";
import s from "./profile.module.css";

export const metadata = {
  title: "Yordan Yordanov · Selected work",
  robots: { index: false },
};

const contacts = [
  { label: "GitHub", href: SOCIAL_LINKS.github, Icon: Github },
  { label: "LinkedIn", href: SOCIAL_LINKS.linkedin, Icon: Linkedin },
  { label: "Résumé (PDF)", href: RESUME_PATH, Icon: FileText },
  { label: "Email Yordan", href: `mailto:${CONTACT_EMAIL}`, Icon: Mail },
];

const tools = [
  { title: "Architectural Guardrails", Icon: Network, description: "Check AI-generated code against your architecture rules." },
  { title: "GoBot Packs", Icon: Bot, description: "Give Grok Bot a specific task and limits to follow." },
];

function CanvasPreview() {
  return (
    <div className={s.canvas} aria-hidden="true">
      <svg viewBox="0 0 400 150" preserveAspectRatio="none">
        <path d="M66 75H200 M200 75C278 75 228 36 334 36 M200 75C278 75 228 114 334 114" />
      </svg>
      <span><PanelsTopLeft />Web app</span>
      <span><Server />API</span>
      <span><Database />Data</span>
      <span><Sparkles />AI</span>
      <i><MousePointer2 />Yordan</i>
    </div>
  );
}

export default function Profile() {
  const spotlight = PROJECTS.find(project => project.title === "Ghosty AI");
  return (
    <main className={s.page} data-profile="">
      <div className={s.stack}>
        <header className={s.card}>
          <Image className={s.avatar} src={PROFILE_IMAGE} alt="" width={88} height={88} preload />
          <h1>Yordan Yordanov</h1>
          <p>Full-stack developer building AI tools with Next.js and TypeScript.</p>
          <nav aria-label="Profiles and contact">
            {contacts.map(({ href, label, Icon }) => (
              <a key={href} href={href} aria-label={label} title={label}><Icon /></a>
            ))}
          </nav>
        </header>

        {spotlight && (
          <section className={s.card}>
            <p className={s.label}>/ featured project</p>
            <h2>{spotlight.title}</h2>
            <p>Sketch a system with your team on a shared canvas. Ask AI to refine the diagram as you work.</p>
            <CanvasPreview />
            <a className={s.action} href={spotlight.link}>Explore Ghosty AI <ArrowUpRight /></a>
          </section>
        )}

        <section className={s.card}>
          <h2 className={s.label}>/ developer tools</h2>
          {tools.map(({ title, Icon, description }) => {
            const project = PROJECTS.find(item => item.title === title);
            return project && (
              <a className={s.row} key={title} href={project.link}>
                <Icon />
                <span><strong>{title}</strong>{description}</span>
                <ArrowUpRight />
              </a>
            );
          })}
        </section>

        <footer>
          <Link href="/blog">Writing</Link>
          <a href={`mailto:${CONTACT_EMAIL}`}>Get in touch <Mail /></a>
        </footer>
      </div>
    </main>
  );
}
