import Link from "next/link";
import s from "./reading.module.css";

export default function BlogNotFound() {
  return (
    <section className={s.section}>
      <p className={s.label}>/ blog</p>
      <h1 className={s.title}>Article not found</h1>
      <p className={s.intro}>This article may have moved. Browse the latest writing instead.</p>
      <Link className={s.backLink} href="/blog">All articles</Link>
    </section>
  );
}
