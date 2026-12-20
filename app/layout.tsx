import type { Metadata, Viewport } from "next";
import "@fontsource-variable/space-grotesk/index.css";
import "@fontsource-variable/manrope/index.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";
import "../tokens.css";
import "./new-ui.css";
import { PortfolioChatHost } from "@/components/portfolio-chat-host";
import { articleTitles } from "@/lib/portfolio-chat/knowledge";
import { portfolioChatEnabled } from "@/lib/portfolio-chat/enabled";
import { SiteChrome } from "@/components/site-chrome";
import { SOCIAL_LINKS } from "@/lib/constants";

export const viewport: Viewport = {
  themeColor: "#11100f",
};

const BASE_URL = "https://yordanov.vercel.app";

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": `${BASE_URL}/#person`,
  name: "Yordan Yordanov",
  url: BASE_URL,
  jobTitle: "Full-Stack Developer",
  sameAs: Object.values(SOCIAL_LINKS),
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${BASE_URL}/#website`,
  name: "Yordan Yordanov — Full-Stack Developer",
  url: BASE_URL,
  publisher: { "@id": `${BASE_URL}/#person` },
  inLanguage: "en",
};

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  alternates: {
    canonical: BASE_URL,
  },
  title: "Yordan Yordanov — Full-Stack Developer",
  description:
    "Full-stack developer building secure, AI-powered web apps with Next.js, React, and TypeScript.",
  icons: {
    icon: "/icon.png",
    apple: "/icon.png",
  },
  openGraph: {
    title: "Yordan Yordanov — Full-Stack Developer",
    description:
      "Full-stack developer building secure, AI-powered web apps with Next.js, React, and TypeScript.",
    url: BASE_URL,
    siteName: "Yordan Yordanov",
    type: "website",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Yordan Yordanov — Full-Stack Developer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Yordan Yordanov — Full-Stack Developer",
    description:
      "Full-stack developer building secure, AI-powered web apps with Next.js, React, and TypeScript.",
    creator: "@yordanov_y_",
    images: ["/og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className="antialiased min-h-screen bg-background text-foreground"
      >
        <SiteChrome>{children}</SiteChrome>
        {portfolioChatEnabled() ? <PortfolioChatHost endpoint="/api/chat" articles={articleTitles} /> : null}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
      </body>
    </html>
  );
}
