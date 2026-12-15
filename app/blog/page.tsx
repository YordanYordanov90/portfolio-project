import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import articles from "@/articles/articles.json";
import type { Metadata } from "next";
import { formatArticleDate } from "./format";
import s from "./reading.module.css";

export const metadata: Metadata = {
  title: "Blog — Yordan Yordanov",
  description: "Writing about AI, Security, and Full-Stack Development.",
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "Blog — Yordan Yordanov",
    description: "Writing about AI, Security, and Full-Stack Development.",
    url: "/blog",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog — Yordan Yordanov",
    description: "Writing about AI, Security, and Full-Stack Development.",
    images: ["/og.png"],
  },
};

function getExcerpt(body: string) {
  const normalized = body.replace(/\s+/g, " ").trim();
  return normalized.length > 220 ? `${normalized.slice(0, 217).trimEnd()}…` : normalized;
}

export default function BlogPage() {
  const posts = [...articles].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <>
      <header className={s.card}>
        <p className={s.label}>/ writing</p>
        <h1 className={s.title}>Blog</h1>
        <p className={s.intro}>Thoughts, technical deep dives, and ongoing research into modern software and security.</p>
      </header>
      <section className={s.postList} aria-label="Articles">
        {posts.map(post => (
          <article className={s.card} key={post.id}>
            <p className={s.meta}><time dateTime={post.date}>{formatArticleDate(post.date)}</time> <span aria-hidden="true">·</span> {post.category}</p>
            <h2 className={s.postTitle}>
              <Link href={`/blog/${post.id}`}>{post.title} <ArrowUpRight aria-hidden="true" /></Link>
            </h2>
            <p className={s.intro}>{getExcerpt(post.content[0].body)}</p>
          </article>
        ))}
      </section>
    </>
  );
}
