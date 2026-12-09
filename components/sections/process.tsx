"use client";

import { ArrowUpRight } from "lucide-react";

const AG_PLAYBOOK = "https://ag-lac.vercel.app/ag-playbook.pdf";

const guardrails = [
  {
    name: "lib/sot/resources.ts",
    body: "One typed source of truth for plans, permissions, and limits across features.",
  },
  {
    name: "server/procedures.ts",
    body: "A protected path where authentication and access checks stay consistent.",
  },
  {
    name: "schema → service → action → UI",
    body: "A familiar vertical slice that gives each new feature a pattern to follow.",
  },
  {
    name: "npm run guard",
    body: "Automated checks that catch architecture drift before it becomes a pattern.",
  },
];

export function Process() {
  return (
    <section id="process" className="section-anchor py-16 md:py-20">
      <div className="process-intro mb-8">
        <h2 className="max-w-2xl text-4xl font-semibold tracking-tight md:text-5xl">
          Build rules that survive context resets.
        </h2>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
          With Architectural Guardrails, I keep the important decisions in
          shared code, give sensitive operations one protected path, and use
          the same feature structure and checks across agents. The repository
          carries that context forward when a session changes.
        </p>
        <a
          href={AG_PLAYBOOK}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary focus-ring w-fit"
        >
          Read the AG playbook <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>

      <div className="process-grid grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_0.8fr]">
        {guardrails.map((item, i) => (
          <article
            key={item.name}
            className={`process-item ${i % 2 === 0 ? "process-item--tall" : ""}`}
          >
            <span className="process-item__index" aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="process-item__copy">
              <span>{item.name}</span>
              <p>{item.body}</p>
            </span>
          </article>
        ))}
      </div>
    </section>
  );
}
