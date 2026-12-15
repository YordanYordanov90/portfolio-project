import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight, Bot, Boxes, ChartNoAxesCombined, Database, FileText,
  Github, Linkedin, Mail, MousePointer2, Network, PanelsTopLeft,
  PenLine, Server, ShieldCheck, Sparkles, Workflow,
} from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import articles from "@/articles/articles.json";
import { CONTACT_EMAIL, PROFILE_IMAGE, PROJECTS, RESUME_PATH, SOCIAL_LINKS, TECH_STACK } from "@/lib/constants";
import "@fontsource-variable/inter-tight/index.css";
import { GalaxyBackdrop } from "./galaxy-backdrop";
import s from "./catalogue.module.css";

const contacts = [
  { label: "GitHub", href: SOCIAL_LINKS.github, Icon: Github },
  { label: "LinkedIn", href: SOCIAL_LINKS.linkedin, Icon: Linkedin },
  { label: "Résumé (PDF)", href: RESUME_PATH, Icon: FileText },
  { label: "Email Yordan", href: `mailto:${CONTACT_EMAIL}`, Icon: Mail },
];

const projectIcons = [Network, Bot, ShieldCheck, Workflow, Boxes, ChartNoAxesCombined, PenLine];

const services = [
  { title: "AI integrations", description: "Build grounded AI features with clear behavior and useful safeguards." },
  { title: "Full-stack web apps", description: "Develop the interface, data layer, and user accounts together." },
  { title: "Website improvements", description: "Find and fix the friction that makes a website harder to use." },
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

export function ProfileCatalogue() {
  const spotlight = PROJECTS.find(project => project.title === "Ghosty AI");
  const otherProjects = PROJECTS.filter(project => project.title !== "Ghosty AI");
  const recentArticles = [...articles]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3);

  return (
    <main id="main-content" className={s.page} data-profile="" tabIndex={-1}>
      <GalaxyBackdrop />
      <a href="#projects" className={s.skip}>Skip to selected work</a>
      <div className={s.stack}>
        <header className={s.card}>
          <Image className={s.avatar} src={PROFILE_IMAGE} alt="" width={88} height={88} preload />
          <h1>Yordan Yordanov</h1>
          <p>Full-stack developer building AI tools with Next.js and TypeScript.</p>
          <nav aria-label="Profiles and contact">
            {contacts.map(({ href, label, Icon }) => (
              <a key={href} href={href} aria-label={label} title={label}><Icon aria-hidden="true" /></a>
            ))}
          </nav>
        </header>

        <nav className={s.jumps} aria-label="Portfolio sections">
          <a href="#projects">Work</a>
          <a href="#services">Services</a>
          <a href="#about">About</a>
          <Link href="/blog">Blog</Link>
          <a href="#contact">Contact</a>
        </nav>

        <div id="projects" className={s.group}>
          {spotlight && (
            <section className={s.card} aria-labelledby="featured-title">
              <p className={s.label}>/ featured project</p>
              <h2 id="featured-title">{spotlight.title}</h2>
              <p>{spotlight.summary}</p>
              <CanvasPreview />
              <a className={s.action} href={spotlight.link}>Explore Ghosty AI <ArrowUpRight aria-hidden="true" /></a>
            </section>
          )}
        </div>

        <section id="blog" className={s.card} aria-labelledby="blog-title">
          <p className={s.label}>/ blog</p>
          <h2 id="blog-title">Latest articles</h2>
          <div className={s.articleList}>
            {recentArticles.map(article => (
              <Link key={article.id} href={`/blog/${article.id}`} className={s.articleLink}>
                <span>
                  <time dateTime={article.date}>
                    {new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(article.date))}
                  </time>
                  <strong>{article.title}</strong>
                </span>
                <ArrowUpRight aria-hidden="true" />
              </Link>
            ))}
          </div>
          <Link className={s.textLink} href="/blog">View all articles <ArrowUpRight aria-hidden="true" /></Link>
        </section>

        <section className={s.card} aria-labelledby="work-title">
          <h2 id="work-title" className={s.label}>/ selected work</h2>
          <div className={s.projects}>
            {otherProjects.map((project, index) => {
              const Icon = projectIcons[index] ?? Boxes;
              return (
                <article key={project.title} className={s.project}>
                  <a className={s.row} href={project.link}>
                    <Icon aria-hidden="true" />
                    <span><strong>{project.title}</strong>{project.summary}</span>
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                  {project.article && (
                    <Link className={s.caseLink} href={project.article}>Read the case study <ArrowUpRight aria-hidden="true" /></Link>
                  )}
                  {"story" in project && project.story && (
                    <details className={s.story}>
                      <summary>Project details</summary>
                      <dl>
                        <div><dt>Challenge</dt><dd>{project.story.challenge}</dd></div>
                        <div><dt>My role</dt><dd>{project.story.role}</dd></div>
                        <div><dt>Outcome</dt><dd>{project.story.outcome}</dd></div>
                      </dl>
                    </details>
                  )}
                </article>
              );
            })}
          </div>
        </section>
        <section id="services" className={s.card} aria-labelledby="services-title">
          <p className={s.label}>/ services</p>
          <h2 id="services-title">What I can help you build</h2>
          <div className={s.entries}>
            {services.map(service => (
              <div key={service.title}><h3>{service.title}</h3><p>{service.description}</p></div>
            ))}
          </div>
          <a className={s.textLink} href="#contact">Discuss a project <ArrowUpRight aria-hidden="true" /></a>
        </section>

        <section id="about" className={s.card} aria-labelledby="about-title">
          <p className={s.label}>/ about</p>
          <h2 id="about-title">Hi, I’m Yordan</h2>
          <p>I build full-stack web apps and AI products. My background in manual and automation QA taught me to look for how things fail and to build defensively.</p>
          <p>Plovdiv, Bulgaria</p>
          <div className={s.entries}>
            <div id="process">
              <h3>How I work</h3>
              <p>I start with clear product context, put important rules in shared code, and check how the experience behaves before it ships.</p>
            </div>
            <div id="stack">
              <h3>The tools I use</h3>
              <ul className={s.stackTags}>{TECH_STACK.map(tool => <li key={tool}>{tool}</li>)}</ul>
            </div>
          </div>
        </section>

        <section id="contact" className={s.card} aria-labelledby="contact-title">
          <p className={s.label}>/ contact</p>
          <h2 id="contact-title">Let’s talk about the work.</h2>
          <p>Open to conversations about AI integration, web security, or Next.js architecture.</p>
          <a className={s.textLink} href={`mailto:${CONTACT_EMAIL}`}><Mail aria-hidden="true" />{CONTACT_EMAIL}</a>
          <div className={s.contactForm}><ContactForm /></div>
        </section>

        <footer>
          <Link href="/blog">Blog</Link>
          <a href={SOCIAL_LINKS.x}>X</a>
          <a href="#main-content">Back to top</a>
          <span>© {new Date().getFullYear()} Yordan Yordanov</span>
        </footer>
      </div>
    </main>
  );
}
