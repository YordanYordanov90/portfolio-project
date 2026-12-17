import type { ChatSource } from "../../shared/contracts";
import { citationUrl } from "./citationUrl";

export function validateSources(sources: ChatSource[]): ChatSource[] {
  const seen = new Set<string>();
  return sources
    .filter((source) => {
      if (!source.id.trim() || !source.title.trim()) {
        return false;
      }
      if (!citationUrl(source.url)) {
        return false;
      }
      if (seen.has(source.id)) {
        return false;
      }
      seen.add(source.id);
      return true;
    })
    .map((source) => ({
      ...source,
      url: citationUrl(source.url)!,
    }));
}