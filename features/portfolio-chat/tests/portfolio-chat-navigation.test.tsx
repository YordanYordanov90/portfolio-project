import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createUIMessageStreamResponse, type UIMessageChunk } from "ai";
import { afterEach, expect, it, vi } from "vitest";
import { PortfolioChatHost } from "@/components/portfolio-chat-host";

let pathname = "/";
vi.mock("next/navigation", () => ({ usePathname: () => pathname }));

const articles = [{ id: "first", title: "First article" }, { id: "second", title: "Second article" }];
const host = () => <PortfolioChatHost endpoint="/api/chat" articles={articles} />;

afterEach(() => {
  cleanup();
  pathname = "/";
  vi.unstubAllGlobals();
});

it("changes empty starters without fetching and excludes unknown routes", async () => {
  const fetchChat = vi.fn();
  vi.stubGlobal("fetch", fetchChat);
  const { rerender } = render(host());
  await userEvent.click(await screen.findByRole("button", { name: "Ask YordanovLab AI" }));
  await waitFor(() => expect(screen.getByText("How did Yordan build this assistant?")).toBeVisible());
  pathname = "/blog";
  rerender(host());
  expect(screen.getByText("Where should I start?")).toBeVisible();
  pathname = "/blog/first";
  rerender(host());
  expect(screen.getByText("Summarize this article")).toBeVisible();
  expect(screen.getByTestId("chat-page-context")).toHaveTextContent("First article");
  for (const path of ["/blog/unknown", "/blog/first/extra", "/other"]) {
    pathname = path;
    rerender(host());
    expect(screen.queryByTestId("portfolio-chat-widget")).toBeNull();
  }
  expect(fetchChat).not.toHaveBeenCalled();
});

it("keeps a partial answer across navigation and sends the new page with completed history", async () => {
  pathname = "/blog/first";
  const user = userEvent.setup();
  let writer: ReadableStreamDefaultController<UIMessageChunk>;
  const fetchChat = vi.fn<typeof fetch>(async () => createUIMessageStreamResponse({
    stream: new ReadableStream<UIMessageChunk>({
      start(controller) {
        writer = controller;
        controller.enqueue({ type: "text-start", id: "reply" });
        controller.enqueue({ type: "text-delta", id: "reply", delta: "Partial" });
      },
    }),
  }));
  vi.stubGlobal("fetch", fetchChat);
  const { rerender } = render(host());
  await user.click(await screen.findByRole("button", { name: "Ask YordanovLab AI" }));
  await user.click(await screen.findByText("Summarize this article"));
  await waitFor(() => expect(screen.getByTestId("assistant-answer")).toHaveTextContent("Partial"));
  pathname = "/blog/second";
  rerender(host());
  expect(screen.getByTestId("chat-page-context")).toHaveTextContent("Second article");
  expect(screen.getByTestId("assistant-answer")).toHaveTextContent("Partial");
  expect(fetchChat).toHaveBeenCalledTimes(1);
  expect(fetchChat.mock.calls[0][1]?.signal?.aborted).toBe(false);
  await act(async () => {
    writer.enqueue({ type: "text-delta", id: "reply", delta: " completed" });
    writer.enqueue({ type: "text-end", id: "reply" });
    writer.enqueue({ type: "finish" });
    writer.close();
  });
  await user.type(screen.getByLabelText("Ask a question"), "Next question{Enter}");
  await waitFor(() => expect(fetchChat).toHaveBeenCalledTimes(2));
  const [first, second] = fetchChat.mock.calls.map(([, init]) => JSON.parse(String(init?.body)));
  expect(first.page).toEqual({ kind: "article", slug: "first", title: "First article" });
  expect(second.page).toEqual({ kind: "article", slug: "second", title: "Second article" });
  expect(second.history).toEqual([
    { role: "user", content: "Summarize this article" },
    { role: "assistant", content: "Partial completed" },
  ]);
});
