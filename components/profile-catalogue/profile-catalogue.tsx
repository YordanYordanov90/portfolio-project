import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight, Bot, Boxes, ChartNoAxesCombined, Database, FileText,
  Github, Linkedin, Mail, MousePointer2, Network, PanelsTopLeft,
  PenLine, Server, ShieldCheck, Sparkles, Waves, Workflow,
} from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import articles from "@/articles/articles.json";
import { ABOUT, IDENTITY, SERVICES } from "@/lib/profile";
import {
  CATALOGUE_WORK_ORDER,
  CONTACT_EMAIL,
  LEARNING_STACK,
  PROFILE_IMAGE,
  PROJECTS,
  RESUME_PATH,
  SOCIAL_LINKS,
  STACK_GROUPS,
  type PortfolioProject,
} from "@/lib/constants";
import { GalaxyBackdrop } from "./galaxy-backdrop";
import { OpenAssistantButton } from "./open-assistant-button";
import s from "./catalogue.module.css";

const contacts = [
  { label: "GitHub", href: SOCIAL_LINKS.github, Icon: Github },
  { label: "LinkedIn", href: SOCIAL_LINKS.linkedin, Icon: Linkedin },
  { label: "Résumé", description: "Résumé (PDF)", href: RESUME_PATH, Icon: FileText },
  { label: "Email", description: "Email Yordan", href: `mailto:${CONTACT_EMAIL}`, Icon: Mail },
];

const projectIcons: Record<string, typeof Network> = {
  waveless: Waves,
  finerel: ChartNoAxesCombined,
  pineforge: PenLine,
  "ai-spec-blueprint": Boxes,
  "architectural-guardrails": ShieldCheck,
  "gobot-packs": Workflow,
  "website-audit-tool": PanelsTopLeft,
  "levercast-ai": Sparkles,
};

const projectsById = Object.fromEntries(PROJECTS.map(project => [project.id, project]));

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

type ProfileCatalogueProps = {
  chatEnabled?: boolean;
};

export function ProfileCatalogue({ chatEnabled = false }: ProfileCatalogueProps) {
  const ghosty = projectsById["ghosty-ai"];
  const assistant = projectsById["portfolio-assistant"];
  const selectedWork = CATALOGUE_WORK_ORDER.map(id => projectsById[id]).filter(Boolean) as PortfolioProject[];
  const recentArticles = [...articles]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3);

  return (
    <main id="main-content" className={s.page} data-profile="" tabIndex={-1}>
      <GalaxyBackdrop />
      <a href="#selected-work" className={s.skip}>Skip to selected work</a>
      <div className={s.stack}>
        <header className={s.card}>
          <Image className={s.avatar} src={PROFILE_IMAGE} alt="" width={88} height={88} preload />
          <h1>{IDENTITY.name}</h1>
          <strong className={s.role}>{IDENTITY.role}</strong>
          <p>{IDENTITY.hero}</p>
          <nav aria-label="Profiles and contact">
            {contacts.map(({ href, label, description = label, Icon }) => (
              <a key={href} href={href} aria-label={description} title={description}>
                <Icon aria-hidden="true" />
                <span>{label}</span>
              </a>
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

        {ghosty && (
          <section id="projects" className={s.card} aria-labelledby="featured-title">
            <p className={s.label}>/ featured project</p>
            <h2 id="featured-title">{ghosty.title}</h2>
            <p>{ghosty.summary}</p>
            <CanvasPreview />
            <div className={s.featuredActions}>
              <a id="featured-primary-action" className={s.action} href={ghosty.link}>
                Explore Ghosty AI <ArrowUpRight aria-hidden="true" />
              </a>
              {ghosty.article && (
                <Link className={s.textLink} href={ghosty.article}>
                  Read the case study <ArrowUpRight aria-hidden="true" />
                </Link>
              )}
            </div>
          </section>
        )}

        {assistant && (
          <section className={s.card} aria-labelledby="assistant-title">
            <p className={s.label}>/ assistant</p>
            <h2 id="assistant-title">{assistant.title}</h2>
            <p>{assistant.summary}</p>
            <div className={s.featuredActions}>
              <OpenAssistantButton enabled={chatEnabled} />
              {assistant.article && (
                <Link className={s.textLink} href={assistant.article}>
                  Read the case study <ArrowUpRight aria-hidden="true" />
                </Link>
              )}
              <a className={s.textLink} href={assistant.link}>
                View source on GitHub <Github aria-hidden="true" />
              </a>
            </div>
          </section>
        )}

        <section id="selected-work" className={s.card} aria-labelledby="work-title">
          <h2 id="work-title" className={s.label}>/ selected work</h2>
          <div className={s.projects}>
            {selectedWork.map(project => {
              const Icon = projectIcons[project.id] ?? Bot;
              return (
                <article key={project.id} className={s.project}>
                  <a className={s.row} href={project.link}>
                    <Icon aria-hidden="true" />
                    <span><strong>{project.title}</strong>{project.summary}</span>
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                  {project.article && (
                    <Link className={s.caseLink} href={project.article}>Read the case study <ArrowUpRight aria-hidden="true" /></Link>
                  )}
                  {project.story && (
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
            {SERVICES.map(service => (
              <div key={service.title}><h3>{service.title}</h3><p>{service.description}</p></div>
            ))}
          </div>
          <a className={s.textLink} href="#contact">Discuss a project <ArrowUpRight aria-hidden="true" /></a>
        </section>

        <section id="about" className={s.card} aria-labelledby="about-title">
          <p className={s.label}>/ about</p>
          <h2 id="about-title">Hi, I’m Yordan</h2>
          <p>{ABOUT.intro}</p>
          <p>{ABOUT.appliedAi}</p>
          <p>{ABOUT.learning}</p>
          <div className={s.entries}>
            <div id="process">
              <h3>How I work</h3>
              <p>{ABOUT.process}</p>
            </div>
            <div id="stack">
              <h3>The tools I use</h3>
              {Object.entries(STACK_GROUPS).map(([key, tools]) => (
                <div key={key}>
                  <h4 className={s.stackGroupLabel}>
                    {key === "appliedAi" ? "Applied AI" : key.charAt(0).toUpperCase() + key.slice(1)}
                  </h4>
                  <ul className={s.stackTags}>{tools.map(tool => <li key={tool}>{tool}</li>)}</ul>
                </div>
              ))}
              <div>
                <h4 className={s.stackGroupLabel}>Currently learning</h4>
                <ul className={s.stackTags} aria-label="Currently learning">
                  {LEARNING_STACK.map(tool => <li key={tool}>{tool}</li>)}
                </ul>
              </div>
            </div>
          </div>
        </section>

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

        <section id="contact" className={s.card} aria-labelledby="contact-title">
          <p className={s.label}>/ contact</p>
          <h2 id="contact-title">Let’s talk about the work.</h2>
          <p>{IDENTITY.contactPrompt}</p>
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