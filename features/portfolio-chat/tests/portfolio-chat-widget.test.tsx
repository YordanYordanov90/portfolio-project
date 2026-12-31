import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { OpenAssistantButton } from "@/components/profile-catalogue/open-assistant-button";
import { ChatWidget } from "@/features/portfolio-chat/client/ChatWidget";
import {
  createDevMockSend,
  LANTERN_NOTES_SOURCE,
} from "@/features/portfolio-chat/client/devMockTransport";
import type { SendMessageFn } from "@/features/portfolio-chat/shared/contracts";

const baseProps = {
  endpoint: "/api/chat",
  page: { kind: "home" as const },
  sendMessage: createDevMockSend(),
  simulated: true,
};

async function openPanel(user: ReturnType<typeof userEvent.setup>) {
  await user.click(
    screen.getByRole("button", { name: "Ask YordanovLab AI" }),
  );
  return waitFor(() => {
    expect(screen.getByTestId("chat-panel")).toBeInTheDocument();
  });
}

describe("ChatWidget (simulated transport)", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("prepares messaging only when the panel opens, without sending a request", async () => {
    const user = userEvent.setup();
    const prepareSend = vi.fn();
    const sendMessage = vi.fn();
    render(<ChatWidget {...baseProps} prepareSend={prepareSend} sendMessage={sendMessage} />);
    expect(prepareSend).not.toHaveBeenCalled();
    await openPanel(user);
    expect(prepareSend).toHaveBeenCalledOnce();
    expect(sendMessage).not.toHaveBeenCalled();
  });

  it("opens from the AI prompt and hides it while open", async () => {
    const user = userEvent.setup();
    render(<ChatWidget {...baseProps} />);
    const launcher = screen.getByRole("button", { name: "Ask YordanovLab AI" });
    await user.click(within(launcher).getByText("Ask AI"));
    expect(await screen.findByTestId("chat-panel")).toBeInTheDocument();
    expect(within(launcher).getByText("Ask AI")).not.toBeVisible();
    await user.keyboard("{Escape}");
    expect(within(launcher).getByText("Ask AI")).toBeVisible();
  });

  it("returns focus to the assistant card after keyboard dismissal", async () => {
    const user = userEvent.setup();
    render(<><OpenAssistantButton enabled /><ChatWidget {...baseProps} /></>);
    const opener = screen.getByRole("button", { name: "Try the assistant" });
    await user.click(opener);
    await user.click(await screen.findByLabelText("Ask a question"));
    await user.keyboard("{Escape}");
    expect(opener).toHaveFocus();
  });

  it("streams a Lantern Notes answer and source without calling fetch", async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    render(<ChatWidget {...baseProps} />);
    await openPanel(user);

    await user.type(
      screen.getByLabelText("Ask a question"),
      "What is Lantern Notes?",
    );
    await user.click(screen.getByRole("button", { name: "Send" }));

    expect(screen.getByText("What is Lantern Notes?")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Thinking…");

    const orbs = (state: string) => document.querySelectorAll(`[data-orb-state="${state}"]`);
    expect(orbs("pending")).toHaveLength(2);
    const answer = await screen.findByTestId("assistant-answer");
    await waitFor(() => expect(orbs("streaming")).toHaveLength(2));
    expect(answer).toHaveTextContent("fictional research notebook");
    await waitFor(() => expect(answer).toHaveTextContent("demo source"));
    await waitFor(() => {
      expect(
        screen.getByRole("link", { name: LANTERN_NOTES_SOURCE.title }),
      ).toHaveAttribute("href", LANTERN_NOTES_SOURCE.url);
    });

    await waitFor(() => expect(orbs("idle")).toHaveLength(2));
    expect(fetchSpy).not.toHaveBeenCalled();

  });

  async function submit(user: ReturnType<typeof userEvent.setup>, message: string) {
    await user.type(screen.getByLabelText("Ask a question"), message);
    await user.click(screen.getByRole("button", { name: "Send" }));
  }

  it("sends the current page with each question", async () => {
    const user = userEvent.setup();
    const sendMessage = vi.fn<SendMessageFn>(async () => {});
    const { rerender } = render(<ChatWidget {...baseProps} sendMessage={sendMessage} />);
    await openPanel(user);
    for (const page of [
      { kind: "home" },
      { kind: "blog" },
      { kind: "article", slug: "blueprint", title: "Blueprint" },
    ] as const) {
      rerender(<ChatWidget {...baseProps} page={page} sendMessage={sendMessage} />);
      await submit(user, page.kind);
      expect(sendMessage).toHaveBeenLastCalledWith(
        expect.objectContaining({ page, message: page.kind }),
      );
    }
  });

  it("returns focus on Escape and supports reopening during exit", async () => {
    const user = userEvent.setup();
    render(<ChatWidget {...baseProps} />);
    await openPanel(user);
    const launcher = screen.getByRole("button", { name: "Ask YordanovLab AI" });
    expect(screen.getByRole("textbox")).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(launcher).toHaveFocus();
    expect(screen.getByTestId("chat-panel")).toHaveAttribute("inert");
    await user.click(launcher);
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
    expect(screen.getByRole("dialog")).not.toHaveAttribute("inert");
    expect(screen.getByRole("textbox")).toHaveFocus();
    await user.click(launcher);
    await waitFor(() => expect(screen.queryByTestId("chat-panel")).toBeNull());
  });

  it("preserves the answer and unsent draft across minimize", async () => {
    const user = userEvent.setup();
    render(<ChatWidget {...baseProps} />);
    await openPanel(user);
    await submit(user, "Hello");
    await screen.findByRole("link", { name: "Lantern Notes" });
    await user.type(screen.getByRole("textbox"), "Follow up");
    await user.click(screen.getByRole("button", { name: "Minimize" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    await openPanel(user);
    expect(screen.getByText("Hello")).toBeInTheDocument();
    expect(screen.getByTestId("assistant-answer")).toHaveTextContent("Lantern Notes");
    expect(
      screen.getByRole("link", { name: "demo source" }),
    ).toHaveAttribute("href", LANTERN_NOTES_SOURCE.url);
    expect(screen.getByRole("textbox")).toHaveValue("Follow up");
  });

  it("keeps the partial answer on Stop and clears it and the draft on New chat", async () => {
    const user = userEvent.setup();
    render(<ChatWidget {...baseProps} />);
    await openPanel(user);
    await submit(user, "/interrupt");
    await screen.findByTestId("assistant-answer");
    await user.click(screen.getByRole("button", { name: "Stop" }));
    expect(await screen.findByText("Answer interrupted")).toBeInTheDocument();
    expect(screen.getByTestId("assistant-answer")).toHaveTextContent("press Stop");
    await user.type(screen.getByRole("textbox"), "Draft");
    await user.click(screen.getByRole("button", { name: "New chat" }));
    expect(screen.queryByRole("article", { name: "Conversation turn" })).toBeNull();
    expect(screen.getByTestId("chat-suggestions")).toBeInTheDocument();
    expect(screen.getByRole("textbox")).toHaveValue("");
  });

  it.each([
    ["/offline", /Check your connection and retry/],
    ["/limit", /Usage limit reached. Try again after/],
  ] as const)("shows guidance for %s", async (command, guidance) => {
    const user = userEvent.setup();
    render(<ChatWidget {...baseProps} />);
    await openPanel(user);
    await submit(user, command);
    const thread = within(screen.getByTestId("chat-thread"));
    expect(await thread.findByText(guidance)).toBeVisible();
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent(guidance));
    expect(screen.getByText(command)).toBeInTheDocument();
  });

  it("keeps the request alive on minimize and aborts on unmount", async () => {
    const user = userEvent.setup();
    const sendMessage = vi.fn(createDevMockSend());
    const { unmount } = render(<ChatWidget {...baseProps} sendMessage={sendMessage} />);
    await openPanel(user);
    await submit(user, "/interrupt");
    const { signal } = sendMessage.mock.calls[0][0];
    await user.click(screen.getByRole("button", { name: "Minimize" }));
    expect(signal.aborted).toBe(false);
    unmount();
    expect(signal.aborted).toBe(true);
  });

  it("sends on Enter and inserts a newline on Shift+Enter", async () => {
    const user = userEvent.setup();
    render(<ChatWidget {...baseProps} />);
    await openPanel(user);

    const input = screen.getByLabelText("Ask a question");
    await user.type(input, "Hello{Shift>}{Enter}{/Shift}world");
    expect(input).toHaveValue("Hello\nworld");
    expect(screen.queryByText("Hello")).not.toBeInTheDocument();

    await user.keyboard("{Enter}");
    const turn = await screen.findByRole("article", { name: "Conversation turn" });
    expect(turn).toHaveTextContent("Hello");
    expect(turn).toHaveTextContent("world");
  });

  it("shows the simulated notice in the composer", async () => {
    const user = userEvent.setup();
    render(<ChatWidget {...baseProps} />);
    await openPanel(user);

    expect(
      screen.getByText("Simulated answers. Nothing is sent to OpenAI."),
    ).toBeInTheDocument();
  });
});
it("renders one completed answer from a fragmented SDK stream", async () => {
  const { createStreamSend } = await import("../client/lib/streamTransport");
  const user = userEvent.setup();
  const events = [
    { type: "text-start", id: "1" },
    { type: "text-delta", id: "1", delta: "One " },
    { type: "text-delta", id: "1", delta: "answer." },
    { type: "text-end", id: "1" },
    { type: "finish" },
  ];
  const payload = events.map(event => "data: " + JSON.stringify(event) + "\n\n").join("");
  const bytes = new TextEncoder().encode(payload);
  const reply = new Response(new ReadableStream({
    start(controller) {
      controller.enqueue(bytes.slice(0, 10));
      controller.enqueue(bytes.slice(10));
      controller.close();
    },
  }), { headers: { "Content-Type": "text/event-stream" } });
  const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(reply);
  try {
    render(<ChatWidget {...baseProps} simulated={false} sendMessage={createStreamSend(baseProps.endpoint)} />);
    await openPanel(user);
    await user.type(await screen.findByRole("textbox"), "Question{Enter}");
    await screen.findByText("Answer complete. One answer.");
    expect(screen.getAllByText("One answer.")).toHaveLength(1);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  } finally {
    fetchSpy.mockRestore();
    cleanup();
  }
});

it.each([
  [400, "Check your question and try again."],
  [413, "Shorten your question or start a new chat."],
] as const)("shows safe correction guidance for HTTP %i without replaying the rejected request", async (status, message) => {
  const { createStreamSend } = await import("../client/lib/streamTransport");
  const user = userEvent.setup();
  const fetchSpy = vi.spyOn(globalThis, "fetch")
    .mockResolvedValue(new Response("private response details", { status }));
  try {
    render(<ChatWidget {...baseProps} simulated={false} sendMessage={createStreamSend(baseProps.endpoint)} />);
    await openPanel(user);
    await user.type(await screen.findByRole("textbox"), "Question{Enter}");
    const turn = await screen.findByRole("article", { name: "Conversation turn" });
    expect(await within(turn).findByText(message)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Retry" })).not.toBeInTheDocument();
    expect(document.body).not.toHaveTextContent("private response details");
    expect(screen.getByRole("textbox")).not.toHaveAttribute("readonly");
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  } finally {
    fetchSpy.mockRestore();
    cleanup();
  }
});
