"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";

interface ArticleLinkProps {
  href: string;
  className?: string;
  children: ReactNode;
}

export function ArticleLink({ href, className, children }: ArticleLinkProps) {
  const [active, setActive] = useState(false);
  const prefetch = () => setActive(true);

  return (
    <Link
      href={href}
      className={className}
      prefetch={active ? null : false}
      onMouseEnter={prefetch}
      onFocus={prefetch}
      onTouchStart={prefetch}
    >
      {children}
    </Link>
  );
}
