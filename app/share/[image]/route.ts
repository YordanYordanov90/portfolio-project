import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { createElement } from "react";
import { ImageResponse } from "next/og";
import articles from "@/articles/articles.json";
import { PROFILE_IMAGE } from "@/lib/constants";
import { IDENTITY } from "@/lib/profile";
import { ShareCard } from "../share-card";

const cards = [
  { id: "home", category: "Portfolio", title: IDENTITY.name },
  { id: "blog", category: "Blog", title: "AI & Full-Stack Engineering" },
  ...articles,
];

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return cards.map(({ id }) => ({ image: `${id}.png` }));
}

export async function GET(_request: Request, { params }: RouteContext<"/share/[image]">) {
  const { image } = await params;
  const card = cards.find(({ id }) => image === `${id}.png`);
  if (!card) return new Response(null, { status: 404 });

  const portrait = await readFile(join(process.cwd(), "public", PROFILE_IMAGE), "base64");
  return new ImageResponse(createElement(ShareCard, {
    title: card.title,
    category: card.category,
    portrait: `data:image/jpeg;base64,${portrait}`,
  }), { width: 1200, height: 630 });
}
