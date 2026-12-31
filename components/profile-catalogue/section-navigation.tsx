"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import s from "./catalogue.module.css";

const sections = [
  { id: "projects", label: "Work" },
  { id: "services", label: "Services" },
  { id: "blog", label: "Blog" },
  { id: "contact", label: "Contact" },
];

export function SectionNavigation() {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const intro = document.getElementById("profile-intro");
    if (!intro) return;
    const targets = sections.map(({ id }) => document.getElementById(id));
    let frame = 0;

    const update = () => {
      frame = 0;
      if (intro.getBoundingClientRect().bottom > 0) {
        setActive(null);
        return;
      }

      // The final section can be too short to reach the reading line.
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const readingLine = Math.max(100, window.innerHeight * 0.3);
      const current = targets.findLast(target =>
        target && (atEnd || target.getBoundingClientRect().top <= readingLine)
      );
      setActive(current?.id ?? sections[0].id);
    };

    function scheduleUpdate() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    const observer = new ResizeObserver(scheduleUpdate);
    observer.observe(document.body);
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    update();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, []);

  return (
    <nav className={s.jumps} aria-label="Portfolio sections" data-floating={active ? true : undefined}>
      {sections.map(({ id, label }) => (
        <Link key={id} href={id === "blog" ? "/blog" : `#${id}`}
          prefetch={id === "blog" ? null : false}
          aria-current={active === id ? "location" : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
