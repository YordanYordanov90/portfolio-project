import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ChatWidget } from "@/features/portfolio-chat/client/ChatWidget";
import { HOME_INTRO } from "@/features/portfolio-chat/client/lib/chatStarters";
import { createDevMockSend } from "@/features/portfolio-chat/client/devMockTransport";
const baseProps = {
  endpoint: "/api/chat",
  page: { kind: "home" as const },
  sendMessage: createDevMockSend(),
  simulated: true,
};

async function openPanel(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "Ask YordanovLab AI" }));
  await screen.findByTestId("chat-panel");
}

describe("Chat empty states and page context", () => {
  afterEach(() => {
    cleanup();
  });

  it("sends a starter once from the empty thread", async () => {
    const user = userEvent.setup();
    const sendMessage = vi.fn(createDevMockSend());
    render(<ChatWidget {...baseProps} sendMessage={sendMessage} />);
    await openPanel(user);

    expect(screen.getByText(HOME_INTRO)).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Which AI projects has Yordan shipped?" }),
    );
    await waitFor(() => expect(sendMessage).toHaveBeenCalledTimes(1));
    expect(sendMessage.mock.calls[0][0].message).toBe("Which AI projects has Yordan shipped?");
    expect(screen.queryByTestId("chat-suggestions")).not.toBeInTheDocument();
  });
});
