"use client";

import Image from "next/image";
import Link from "next/link";
import { PROFILE_IMAGE, PROJECTS, TECH_STACK } from "@/lib/constants";

export function About() {
  return (
    <section id="about" className="about-section section-anchor">
      <div className="about-profile">
        <div className="about-portrait">
          <div className="relative aspect-square overflow-hidden rounded-2xl border border-border">
            <Image
              src={PROFILE_IMAGE}
              alt="Yordan Yordanov"
              fill
              className="object-cover"
              sizes="(max-width: 768px) 280px, 280px"
            />
          </div>
        </div>

        <div className="about-copy">
          <h2>Hi, I&apos;m Yordan</h2>
          <p>
            I build full-stack web apps and AI products. My background in
            manual and automation QA taught me to look for how things fail and
            to build defensively.
          </p>
          <p className="about-location">Plovdiv, Bulgaria · {PROJECTS.length} projects</p>
          <div className="flex flex-wrap justify-center gap-4 md:justify-start">
            <Link href="#contact" className="btn-secondary focus-ring">
              Get in touch
            </Link>
          </div>
        </div>
      </div>

      <div id="process" className="about-detail section-anchor">
        <div>
          <h3>How I work</h3>
          <p>
            I start with clear product context, put important rules in shared
            code, and check how the experience behaves before it ships.
          </p>
        </div>
        <div id="stack" className="about-detail__stack section-anchor">
          <h3>The tools I use</h3>
          <ul>
            {TECH_STACK.map((tool) => <li key={tool}>{tool}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}
