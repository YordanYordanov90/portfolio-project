import { SITE_ORIGIN } from "./site-origin";

export function shareImage(slug: string, alt: string) {
  return { url: `${SITE_ORIGIN}/share/${slug}.png`, width: 1200, height: 630, alt };
}
