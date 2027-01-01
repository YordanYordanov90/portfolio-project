import { shareImage } from "@/lib/share-image";
import type { Metadata, Viewport } from "next";
import "@fontsource-variable/space-grotesk/index.css";
import "@fontsource-variable/manrope/index.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";
import "../tokens.css";
import "./shared-ui.css";
import { PortfolioChatHost } from "@/components/portfolio-chat-host";
import { articleTitles } from "@/lib/portfolio-chat/knowledge";
import { portfolioChatEnabled } from "@/lib/portfolio-chat/enabled";
import { SiteChrome } from "@/components/site-chrome";
import { SOCIAL_LINKS } from "@/lib/constants";
import { SITE_ORIGIN } from "@/lib/site-origin";
import { Analytics } from "@vercel/analytics/next"

export const viewport: Viewport = {
  themeColor: "#080808",
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": `${SITE_ORIGIN}/#person`,
  name: "Yordan Yordanov",
  url: SITE_ORIGIN,
  jobTitle: "Full-Stack & AI Engineer",
  sameAs: Object.values(SOCIAL_LINKS),
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_ORIGIN}/#website`,
  name: "Yordan Yordanov — Full-Stack & AI Engineer",
  url: SITE_ORIGIN,
  publisher: { "@id": `${SITE_ORIGIN}/#person` },
  inLanguage: "en",
};

const homeImage = shareImage("home", websiteJsonLd.name);

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: {
    default: "Yordan Yordanov — Full-Stack & AI Engineer",
    template: "%s",
  },
  description:
    "Explore the AI assistants, web apps and developer tools I build, how I test them and the engineering decisions behind them.",
  icons: {
    icon: "/icon.png",
    apple: "/icon.png",
  },
  openGraph: {
    title: "Yordan Yordanov — Full-Stack & AI Engineer",
    description:
      "Explore the AI assistants, web apps and developer tools I build, how I test them and the engineering decisions behind them.",
    siteName: "Yordan Yordanov",
    type: "website",
    url: "/",
    images: [homeImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Yordan Yordanov — Full-Stack & AI Engineer",
    description:
      "Explore the AI assistants, web apps and developer tools I build, how I test them and the engineering decisions behind them.",
    creator: "@yordanov_y_",
    images: [homeImage],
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
        <Analytics />
      </body>
    </html>
  );
}
