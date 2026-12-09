"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { AnimatedItem } from "@/components/section-wrapper";

const services = [
  {
    title: "AI integrations",
    description:
      "Build grounded AI features with clear behavior and useful safeguards.",
  },
  {
    title: "Full-stack web apps",
    description:
      "Develop the full product around the interface, data, and user accounts.",
  },
  {
    title: "Website improvements",
    description: "Find and fix the friction that makes a website harder to use.",
  },
];

export function Services() {
  return (
    <section id="services" className="services-section section-anchor">
      <AnimatedItem>
        <div className="services-heading">
          <div>
            <h2>What I can help you build</h2>
          </div>
          <p>
            Work that needs thoughtful product decisions, reliable engineering,
            and attention to the details people notice.
          </p>
        </div>
      </AnimatedItem>

      <div className="services-list">
        {services.map(({ title, description }) => (
          <AnimatedItem key={title} className="services-item">
            <h3>{title}</h3>
            <p>{description}</p>
          </AnimatedItem>
        ))}
      </div>

      <Link href="#contact" className="services-link focus-ring">
        Tell me what you are building <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </section>
  );
}
