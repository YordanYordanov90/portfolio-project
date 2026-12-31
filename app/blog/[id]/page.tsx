import { shareImage } from "@/lib/share-image";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import articles from "@/articles/articles.json";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { formatArticleDate } from "../format";
import s from "../reading.module.css";
import { SITE_ORIGIN } from "@/lib/site-origin";

interface ArticleContent {
  section: string;
  heading: string;
  link?: string;
  body: string;
  figures?: { src: string; preview?: string; width: number; height: number; alt: string; caption: string }[];
  links?: { href: string; label: string }[];
}

interface Article {
  id: string;
  title: string;
  date: string;
  category: string;
  author: string;
  tags: string[];
  description: string;
  content: ArticleContent[];
}

interface PageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return articles.map((a) => ({ id: a.id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const article = articles.find((a) => a.id === id);

  if (!article) {
    return {
      title: "Article Not Found — Yordan Yordanov",
      robots: { index: false, follow: true },
    };
  }

  const title = `${article.title} — Yordan Yordanov`;
  const description = article.description;

  return {
    title,
    description,
    alternates: {
      canonical: `/blog/${article.id}`,
    },
    openGraph: {
      title,
      description,
      url: `${SITE_ORIGIN}/blog/${article.id}`,
      siteName: "Yordan Yordanov",
      type: "article",
      publishedTime: article.date,
      authors: [article.author],
      tags: article.tags,
      images: [shareImage(article.id, title)],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [shareImage(article.id, title)],
    },
  };
}

export default async function ArticlePage({ params }: PageProps) {
  const { id } = await params;
  const article: Article | undefined = articles.find(a => a.id === id);
  if (!article) notFound();

  const related = articles
    .filter(post => post.id !== article.id)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 2);

  const blogPostingJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.description,
    datePublished: article.date,
    author: { "@id": `${SITE_ORIGIN}/#person` },
    publisher: { "@id": `${SITE_ORIGIN}/#person` },
    mainEntityOfPage: `${SITE_ORIGIN}/blog/${article.id}`,
    url: `${SITE_ORIGIN}/blog/${article.id}`,
    image: shareImage(article.id, article.title).url,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostingJsonLd) }}
      />
      <article className={s.article}>
        <header className={s.section}>
          <p className={s.label}>/ {article.category}</p>
          <h1 className={s.title}>{article.title}</h1>
          <p className={s.meta}>
            <time dateTime={article.date}>{formatArticleDate(article.date)}</time>
            <span aria-hidden="true">·</span> {article.author}
          </p>
          <ul className={s.tags} aria-label="Article tags">
            {article.tags.map(tag => <li key={tag}>{tag}</li>)}
          </ul>
        </header>

        <div className={s.section}>
          <details className={s.contents}>
            <summary>On this page</summary>
            <nav aria-label="Article sections">
              <ol>
                {article.content.map(section => (
                  <li key={section.section}><a href={`#${section.section}`}>{section.heading}</a></li>
                ))}
              </ol>
            </nav>
          </details>
          <div className={s.prose}>
            {article.content.map(section => (
              <section key={section.section} id={section.section}>
                <h2>
                  {section.link ? (
                    <a href={section.link} target="_blank" rel="noopener noreferrer">
                      {section.heading} <ArrowUpRight aria-hidden="true" />
                    </a>
                  ) : section.heading}
                </h2>
                <p>{section.body}</p>
                {section.figures && (
                  <div className={s.figures}>
                    {section.figures.map(({ src, preview, width, height, alt, caption }) => (
                      <figure key={src}>
                        <a
                          href={src}
                          aria-label={`View full size: ${alt}`}
                          style={{ "--image-ratio": width / height } as CSSProperties}
                        >
                          <Image src={preview ?? src} width={width} height={height} alt={alt} unoptimized />
                        </a>
                        <figcaption>{caption}</figcaption>
                      </figure>
                    ))}
                  </div>
                )}
                {section.links && (
                  <div className={s.resources}>
                    {section.links.map(({ href, label }) => href.startsWith("/downloads/") ? (
                      <a key={href} href={href} download>{label}</a>
                    ) : (
                      <Link key={href} href={href}>{label} <ArrowUpRight aria-hidden="true" size={16} /></Link>
                    ))}
                  </div>
                )}
              </section>
            ))}
          </div>
          <Link className={s.backLink} href="/blog"><ArrowLeft aria-hidden="true" /> Back to all articles</Link>
        </div>
      </article>

      <section className={s.section} aria-labelledby="related-title">
        <p className={s.label}>/ keep reading</p>
        <h2 id="related-title" className={s.postTitle}>More articles</h2>
        <div className={s.related}>
          {related.map(post => (
            <Link key={post.id} href={`/blog/${post.id}`}>
              {post.title} <ArrowUpRight aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
