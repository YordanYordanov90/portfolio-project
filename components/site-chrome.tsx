"use client";

import { usePathname } from "next/navigation";
import { Header } from "@/components/header";
import { Footer } from "@/components/sections/footer";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isDemo = pathname.startsWith("/demo");
  const isBlog = pathname === "/blog" || pathname.startsWith("/blog/");

  if (pathname === "/" || isDemo || isBlog) {
    return <>{children}</>;
  }

  return (
    <div className="site-shell relative min-h-screen">
      <a className="skip-link focus-ring" href="#main-content">
        Skip to content
      </a>
      <Header />
      <div className="relative z-[1] pt-[var(--header-height)]">{children}</div>
      <Footer />
    </div>
  );
}
