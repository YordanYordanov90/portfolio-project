import { shareImage } from "@/lib/share-image";
import { ArticleLink } from "@/components/article-link";
import { ArrowUpRight } from "lucide-react";
import articles from "@/articles/articles.json";
import type { Metadata } from "next";
import { formatArticleDate } from "./format";
import s from "./reading.module.css";

const blogImage = shareImage("blog", "AI & Full-Stack Engineering Blog — Yordan Yordanov");

export const metadata: Metadata = {
  title: "AI & Full-Stack Engineering Blog — Yordan Yordanov",
  description:
    "Articles on building AI assistants, integrating language models, testing software and developing full-stack applications.",
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "AI & Full-Stack Engineering Blog — Yordan Yordanov",
    description:
      "Articles on building AI assistants, integrating language models, testing software and developing full-stack applications.",
    url: "/blog",
    type: "website",
    images: [blogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI & Full-Stack Engineering Blog — Yordan Yordanov",
    description:
      "Articles on building AI assistants, integrating language models, testing software and developing full-stack applications.",
    images: [blogImage],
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
      <header className={s.section}>
        <p className={s.label}>/ writing</p>
        <h1 className={s.title}>Blog</h1>
        <p className={s.intro}>Thoughts, technical deep dives, and ongoing research into modern software and security.</p>
      </header>
      <section className={s.postList} aria-label="Articles">
        {posts.map(post => (
          <article className={s.section} key={post.id}>
            <p className={s.meta}><time dateTime={post.date}>{formatArticleDate(post.date)}</time> <span aria-hidden="true">·</span> {post.category}</p>
            <h2 className={s.postTitle}>
              <ArticleLink href={`/blog/${post.id}`}>{post.title} <ArrowUpRight aria-hidden="true" /></ArticleLink>
            </h2>
            <p className={s.intro}>{getExcerpt("description" in post && post.description ? post.description : post.content[0].body)}</p>
          </article>
        ))}
      </section>
    </>
  );
}
