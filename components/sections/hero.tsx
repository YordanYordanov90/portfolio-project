"use client";

import Link from "next/link";

export function Hero() {
  return (
    <>
      <section id="hero" className="hero-grid section-anchor">
        <div className="hero-copy hero-enter">
          <p className="hero-identity">Yordan Yordanov · Full-stack developer</p>
          <h1>
            <span className="hero-title__lead">I ship reliable</span>
            <span>AI products.</span>
          </h1>

          <p className="hero-lede">
            I build useful web products with Next.js and TypeScript, carrying a
            QA mindset from the first decision through the details that make
            them hold up.
          </p>

          <div className="hero-actions">
            <Link href="#projects" className="btn-primary focus-ring">
              Explore selected work
            </Link>
            <Link href="#contact" className="btn-secondary focus-ring">
              Discuss a project
            </Link>
          </div>

          <p className="hero-availability">
            <span>Available</span> for new opportunities
          </p>
        </div>
      </section>
    </>
  );
}
