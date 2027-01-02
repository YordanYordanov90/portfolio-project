import Image from "next/image";
import Link from "next/link";
import { ArticleLink } from "@/components/article-link";
import { ArrowUpRight, FileText, Github, Linkedin, Mail } from "lucide-react";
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
import { SectionNavigation } from "./section-navigation";
import s from "./catalogue.module.css";

const contacts = [
  { label: "GitHub", href: SOCIAL_LINKS.github, Icon: Github },
  { label: "LinkedIn", href: SOCIAL_LINKS.linkedin, Icon: Linkedin },
  { label: "Résumé", description: "Résumé (PDF)", href: RESUME_PATH, Icon: FileText },
  { label: "Email", description: "Email Yordan", href: `mailto:${CONTACT_EMAIL}`, Icon: Mail },
];

const projectsById = Object.fromEntries(PROJECTS.map(project => [project.id, project]));

function ProjectRow({ project, preview = false }: { project: PortfolioProject; preview?: boolean }) {
  return (
    <article className={s.project}>
      {preview && (
        <Image className={s.thumbnail} src={project.image} alt="" width={500} height={300}
          sizes="(min-width: 960px) 500px, (max-width: 580px) 90vw, 180px" />
      )}
      <div>
        <a className={s.row} href={project.link}>
          <span><strong>{project.title}</strong>{project.summary}</span>
          <ArrowUpRight aria-hidden="true" />
        </a>
        {project.article && (
          <ArticleLink className={s.caseLink} href={project.article}>
            {project.title} case study <ArrowUpRight aria-hidden="true" />
          </ArticleLink>
        )}
      </div>
    </article>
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
        <header id="profile-intro" className={s.section}>
          <Image className={s.avatar} src={PROFILE_IMAGE} alt="" width={116} height={116} loading="eager" />
          <h1>{IDENTITY.name}</h1>
          <strong className={s.role}>{IDENTITY.role}</strong>
          <p>{IDENTITY.hero}</p>
          <div className={s.socialSlot}>
            <nav aria-label="Profiles and contact">
              {contacts.map(({ href, label, description = label, Icon }) => (
                <a key={href} href={href} aria-label={description}>
                  <Icon aria-hidden="true" />
                  <span aria-hidden="true">{label}</span>
                </a>
              ))}
            </nav>
          </div>
        </header>

        <SectionNavigation />

        {ghosty && (
          <section id="projects" className={s.section} aria-labelledby="featured-title">
            <h2 id="featured-title">{ghosty.title}</h2>
            <p>{ghosty.summary}</p>
            <figure className={s.preview}>
              <Image src={ghosty.image} alt="Ghosty AI account creation screen" width={2422} height={1430}
                sizes="(max-width: 720px) 94vw, 660px" preload fetchPriority="high" />
              <figcaption>
                <strong>Edge case</strong> What if someone opens a shared URL without an invite?
                Ghosty checks access on the server before it loads the canvas.
              </figcaption>
            </figure>
            <div className={s.featuredActions}>
              <a id="featured-primary-action" className={s.action} href={ghosty.link}>
                Explore Ghosty AI <ArrowUpRight aria-hidden="true" />
              </a>
              {ghosty.article && (
                <ArticleLink className={s.textLink} href={ghosty.article}>
                  Ghosty AI case study <ArrowUpRight aria-hidden="true" />
                </ArticleLink>
              )}
            </div>
          </section>
        )}

        {assistant && (
          <section className={s.section} aria-labelledby="assistant-title">
            <Image className={s.assistantPreview} src={assistant.image} alt={assistant.imageAlt}
              width={1440} height={824} sizes="540px" />
            <h2 id="assistant-title">{assistant.title}</h2>
            <p>{assistant.summary}</p>
            <div className={s.featuredActions}>
              <OpenAssistantButton enabled={chatEnabled} />
              {assistant.article && (
                <ArticleLink className={s.textLink} href={assistant.article}>
                  Assistant case study <ArrowUpRight aria-hidden="true" />
                </ArticleLink>
              )}
              <a className={s.textLink} href={assistant.link}>
                View source on GitHub <Github aria-hidden="true" />
              </a>
            </div>
          </section>
        )}

        <section id="selected-work" className={s.section} aria-labelledby="work-title">
          <h2 id="work-title">Selected work</h2>
          {selectedWork.slice(0, 3).map(project => (
            <ProjectRow key={project.id} project={project} preview />
          ))}
          {selectedWork.length > 3 && (
            <details className={s.more}>
              <summary>More projects ({selectedWork.length - 3})</summary>
              {selectedWork.slice(3).map(project => (
                <ProjectRow key={project.id} project={project} />
              ))}
            </details>
          )}
        </section>

        <section id="services" className={s.section} aria-labelledby="services-title">
          <h2 id="services-title">What I can help you build</h2>
          <div className={s.entries}>
            {SERVICES.map(service => (
              <div key={service.title}><h3>{service.title}</h3><p>{service.description}</p></div>
            ))}
          </div>
          <a className={s.textLink} href="#contact">Discuss a project <ArrowUpRight aria-hidden="true" /></a>
        </section>

        <section id="about" className={s.section} aria-labelledby="about-title">
          <h2 id="about-title">Hi, I’m Yordan</h2>
          <p>{ABOUT.intro}</p>
          <p>{ABOUT.appliedAi}</p>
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

        <section id="blog" className={s.section} aria-labelledby="blog-title">
          <h2 id="blog-title">Latest articles</h2>
          <div className={s.articleList}>
            {recentArticles.map(article => (
              <ArticleLink key={article.id} href={`/blog/${article.id}`} className={s.articleLink}>
                <span>
                  <time dateTime={article.date}>
                    {new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(article.date))}
                  </time>
                  <strong>{article.title}</strong>
                </span>
                <ArrowUpRight aria-hidden="true" />
              </ArticleLink>
            ))}
          </div>
          <Link className={s.textLink} href="/blog">View all articles <ArrowUpRight aria-hidden="true" /></Link>
        </section>

        <section id="contact" className={s.section} aria-labelledby="contact-title">
          <h2 id="contact-title">Let’s talk about the work.</h2>
          <p>{IDENTITY.contactPrompt}</p>
          <a className={s.textLink} href={`mailto:${CONTACT_EMAIL}`}><Mail aria-hidden="true" />{CONTACT_EMAIL}</a>
          <div className={s.contactForm}><ContactForm /></div>
        </section>

        <footer>
          <Link href="/blog">Blog</Link>
          <a href={SOCIAL_LINKS.x} className={s.xLink} aria-label="Yordan Yordanov on X">X</a>
          <a href="#main-content">Back to top</a>
          <span>© {new Date().getFullYear()} Yordan Yordanov</span>
        </footer>
      </div>
    </main>
  );
}