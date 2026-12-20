"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import { AnimatedItem, SectionWrapper } from "@/components/section-wrapper";
import { PROJECTS } from "@/lib/constants";

type Project = (typeof PROJECTS)[number];

function ProjectLinks({ project }: { project: Project }) {
  return (
    <div className="project-actions">
      <a
        href={project.link}
        target="_blank"
        rel="noopener noreferrer"
        className="project-case-study focus-ring"
      >
        Visit project <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
      {project.article ? (
        <Link href={project.article} className="project-case-study focus-ring">
          Read the case study <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  );
}

function FeaturedProject({ project, index }: { project: Project; index: number }) {
  return (
    <AnimatedItem
      className={`project-featured project-featured--${index === 0 ? "lead" : "support"}`}
    >
      <a
        href={project.link}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Visit ${project.title}`}
        className="project-media-link focus-ring"
      >
        <Image
          src={project.image}
          alt={project.imageAlt}
          fill
          className="project-image object-cover"
          sizes={index === 0 ? "(max-width: 768px) 100vw, 1080px" : "(max-width: 768px) 100vw, 520px"}
          quality={index === 0 ? 85 : 75}
        />
      </a>

      <div className="project-featured__body">
        <div className="project-meta">
          <span>{project.status}</span>
          <span aria-hidden="true">/</span>
          <span>{project.focus}</span>
        </div>
        <h3 className="project-featured__title">{project.title}</h3>

        {"story" in project && project.story ? (
          <dl className="project-story">
            <div>
              <dt>Challenge</dt>
              <dd>{project.story.challenge}</dd>
            </div>
            <div>
              <dt>My role</dt>
              <dd>{project.story.role}</dd>
            </div>
            <div>
              <dt>Outcome</dt>
              <dd>{project.story.outcome}</dd>
            </div>
          </dl>
        ) : (
          <p className="project-featured__summary">{project.summary}</p>
        )}

        <ProjectLinks project={project} />
      </div>
    </AnimatedItem>
  );
}

export function Projects() {
  const featuredIds = new Set(["ghosty-ai", "architectural-guardrails", "gobot-packs"]);
  const featuredProjects = PROJECTS.filter((project) => featuredIds.has(project.id));
  const supportingProjects = PROJECTS.filter((project) => !featuredIds.has(project.id));

  return (
    <SectionWrapper id="projects" className="projects-section">
      <div className="projects-heading">
        <AnimatedItem>
          <h2>Selected work</h2>
          <p>A few products that show how I think, build, and ship.</p>
        </AnimatedItem>
      </div>

      <div className="projects-showcase">
        {featuredProjects.map((project, index) => (
          <FeaturedProject project={project} index={index} key={project.title} />
        ))}
      </div>

      {supportingProjects.length > 0 ? (
        <div className="project-archive">
          <h3>More projects</h3>
          <ul>
            {supportingProjects.map((project) => (
              <li key={project.title}>
                <div>
                  <h4>{project.title}</h4>
                  <p>{project.summary}</p>
                </div>
                <ProjectLinks project={project} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </SectionWrapper>
  );
}
