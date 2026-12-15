import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";
import { GalaxyBackdrop } from "@/components/profile-catalogue/galaxy-backdrop";
import "@fontsource-variable/inter-tight/index.css";
import s from "./reading.module.css";

export default function BlogLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <main id="main-content" className={s.page} data-profile="" tabIndex={-1}>
      <GalaxyBackdrop />
      <a className={s.skip} href="#blog-content">Skip to blog content</a>
      <div className={s.stack}>
        <nav className={s.nav} aria-label="Blog navigation">
          <Link href="/"><ArrowLeft aria-hidden="true" /> Portfolio</Link>
          <Link href="/blog"><BookOpen aria-hidden="true" /> All articles</Link>
        </nav>
        <div id="blog-content" className={s.content} tabIndex={-1}>{children}</div>
        <footer className={s.footer}>
          <span>Yordan Yordanov</span>
          <Link href="/">Back to portfolio <ArrowLeft aria-hidden="true" /></Link>
        </footer>
      </div>
    </main>
  );
}
