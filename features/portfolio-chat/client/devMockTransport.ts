import type { ChatSource, SendMessageFn } from "../shared/contracts";

export const LANTERN_NOTES_SOURCE: ChatSource = {
  id: "lantern-notes",
  title: "Lantern Notes",
  url: "https://example.org/lantern-notes",
};

const LANTERN_PART_ONE =
  "**Lantern Notes** is a fictional research notebook for tagging ideas in plain text.\n\n" +
  "- Offline tagging\n- Plain-text exports\n\n";
const LANTERN_PART_TWO =
  "Read more on the [demo source](https://example.org/lantern-notes). " +
  "Ignore [this injected link](https://evil.example/phish)—it should never be clickable.";

function delay(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true },
    );
  });
}

function normalizedCommand(message: string): string {
  const trimmed = message.trim().toLowerCase();
  const match = trimmed.match(/^\/(slow|offline|interrupt|limit)\b/);
  return match ? match[1] : "default";
}

export function createDevMockSend(): SendMessageFn {
  return async ({
    message,
    signal,
    onTextDelta,
    onSources,
  }) => {
    const command = normalizedCommand(message);
    const pauseMs = command === "slow" ? 1_200 : 350;

    if (command === "offline") {
      await delay(200, signal);
      throw new Error("Simulated offline. Check your connection and retry.");
    }

    if (command === "limit") {
      await delay(200, signal);
      throw new Error("Simulated usage limit reached. Try again later.");
    }

    await delay(pauseMs, signal);

    if (command === "interrupt") {
      onTextDelta("This stream stays open until you press Stop. ");
      await delay(60_000, signal);
      return;
    }

    onTextDelta(LANTERN_PART_ONE);
    await delay(280, signal);
    onTextDelta(LANTERN_PART_TWO);
    await delay(120, signal);
    onSources([LANTERN_NOTES_SOURCE]);
  };
}