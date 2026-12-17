export function citationUrl(href: string): string | null {
  try {
    return new URL(href).href;
  } catch {
    return null;
  }
}