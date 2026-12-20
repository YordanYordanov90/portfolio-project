import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { AssistantMarkdown } from "@/features/portfolio-chat/client/components/AssistantMarkdown";
import type { ChatSource } from "@/features/portfolio-chat/shared/contracts";

const sources: ChatSource[] = [
  {
    id: "lantern",
    title: "Lantern Notes",
    url: "https://example.org/lantern-notes",
  },
];

afterEach(cleanup);

describe("AssistantMarkdown", () => {
  it("renders lists and only allows links from validated sources", () => {
    render(
      <AssistantMarkdown
        sources={sources}
        content={
          "Intro.\n\n- Alpha\n- Beta\n\n" +
          "[good](https://example.org/lantern-notes) and " +
          "[bad](https://evil.example)"
        }
      />,
    );

    expect(screen.getByText("Alpha")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "good" })).toHaveAttribute(
      "href",
      "https://example.org/lantern-notes",
    );
    expect(screen.queryByRole("link", { name: "bad" })).not.toBeInTheDocument();
  });
});
