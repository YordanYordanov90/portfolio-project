import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { ChatWidget } from "../client/ChatWidget";
import { useConversation } from "../client/useConversation";
import { createDevMockSend, LANTERN_NOTES_SOURCE } from "../client/devMockTransport";
import { ChatUsageLimit, type PageContext, type SendMessageFn } from "../shared/contracts";

const home = { kind: "home" } as const;

afterEach(cleanup);

function controlledStream() {
  const finishes: (() => void)[] = [];
  const sendMessage = vi.fn<SendMessageFn>(() =>
    new Promise<void>((resolve) => finishes.push(resolve)),
  );
  return { sendMessage, finishes };
}

it("retries in place with the original page and completed history after later messages", async () => {
  const sendMessage = vi.fn<SendMessageFn>(async ({ message, onTextDelta, isRetry }) => {
    if (message === "Fail" && !isRetry) {
      onTextDelta("Partial");
      throw new Error("transport details");
    }
    onTextDelta("Done");
  });
  const { result, rerender } = renderHook(
    (page: PageContext) => useConversation({ page, sendMessage }),
    { initialProps: home as PageContext },
  );
  await act(async () => result.current.send("First", "composer"));
  await act(async () => result.current.send("Fail", "composer"));
  const failed = result.current.turns[1];
  expect(failed.errorMessage).not.toContain("transport details");
  rerender({ kind: "blog" });
  await act(async () => result.current.send("Later", "composer"));
  expect(sendMessage.mock.calls[2][0].history).toEqual([
    { role: "user", content: "First" },
    { role: "assistant", content: "Done" },
  ]);
  await act(async () => result.current.retry(failed.id));
  const retry = sendMessage.mock.calls[3][0];
  expect(retry).toMatchObject({
    page: home, message: "Fail", history: sendMessage.mock.calls[1][0].history,
  });
  expect(retry.signal).not.toBe(sendMessage.mock.calls[1][0].signal);
  expect(result.current.turns).toHaveLength(3);
  expect(result.current.turns[1]).toMatchObject({
    id: failed.id, status: "complete", answerText: "Done", pageAtSend: home,
  });
});

it.each(["stop", "reset"] as const)("ignores late deltas, sources and completion after %s", async (action) => {
  const { sendMessage, finishes } = controlledStream();
  const { result } = renderHook(() => useConversation({ page: home, sendMessage }));
  act(() => { void result.current.send("Old", "composer"); });
  const old = sendMessage.mock.calls[0][0];
  act(() => old.onTextDelta("Partial"));
  act(() => result.current[action]());
  expect(old.signal.aborted).toBe(true);
  expect(result.current.isStreaming).toBe(false);
  act(() => { void result.current.send("Current", "composer"); });
  await act(async () => {
    old.onTextDelta("late");
    old.onSources([LANTERN_NOTES_SOURCE]);
    finishes[0]();
  });
  act(() => { void result.current.send("Duplicate", "composer"); });
  expect(sendMessage).toHaveBeenCalledTimes(2);
  expect(sendMessage.mock.calls[1][0].history).toEqual([]);
  expect(result.current.isStreaming).toBe(true);
  expect(result.current.turns).toHaveLength(action === "stop" ? 2 : 1);
  if (action === "stop") {
    expect(result.current.turns[0]).toMatchObject({
      status: "interrupted", answerText: "Partial", sources: [],
    });
  }
  await act(async () => finishes[1]());
  expect(result.current.latest?.status).toBe("complete");
});

it("announces transitions without tokens and follows only near the bottom", async () => {
  const { sendMessage, finishes } = controlledStream();
  const user = userEvent.setup();
  render(<ChatWidget page={home} endpoint="/api/chat" sendMessage={sendMessage} simulated />);
  await user.click(screen.getByRole("button", { name: "Ask YordanovLab AI" }));
  await user.click(await screen.findByText("Which AI projects has Yordan shipped?"));
  const status = screen.getByRole("status");
  expect(status).toHaveTextContent("Thinking…");
  const thread = screen.getByTestId("chat-thread");
  Object.defineProperties(thread, { scrollHeight: { value: 900 }, clientHeight: { value: 300 } });
  const attempt = sendMessage.mock.calls[0][0];
  act(() => attempt.onTextDelta("**First**"));
  expect(status).toHaveTextContent("Answer started.");
  fireEvent.scroll(thread, { target: { scrollTop: 100 } });
  act(() => attempt.onTextDelta(" second"));
  expect(thread.scrollTop).toBe(100);
  expect(status).not.toHaveTextContent("First");
  await user.click(screen.getByText("Jump to latest"));
  expect(thread.scrollTop).toBe(900);
  fireEvent.scroll(thread, { target: { scrollTop: 100 } });
  fireEvent.scroll(thread, { target: { scrollTop: 580 } });
  expect(screen.queryByText("Jump to latest")).toBeNull();
  await act(async () => finishes[0]());
  expect(status.textContent).toBe("Answer complete. First second");
  act(() => attempt.onTextDelta("late"));
  expect(status.textContent).toBe("Answer complete. First second");
});

it("recovers from simulated offline only on explicit Retry", async () => {
  const user = userEvent.setup();
  const sendMessage = vi.fn(createDevMockSend());
  render(<ChatWidget page={home} endpoint="/api/chat" sendMessage={sendMessage} simulated />);
  await user.click(screen.getByRole("button", { name: "Ask YordanovLab AI" }));
  await user.type(await screen.findByRole("textbox"), "/offline{Enter}");
  const retry = await screen.findByRole("button", { name: "Retry" });
  expect(sendMessage).toHaveBeenCalledTimes(1);
  await user.click(retry);
  await screen.findByRole("link", { name: "Lantern Notes" }, { timeout: 2500 });
  expect(screen.getAllByRole("article")).toHaveLength(1);
  expect(sendMessage).toHaveBeenCalledTimes(2);
});

it("uses the supplied retry time without automatically sending again", async () => {
  const retryAt = new Date("2030-01-03T14:50:00Z");
  const sendMessage = vi.fn<SendMessageFn>(async () => { throw new ChatUsageLimit(retryAt); });
  const { result } = renderHook(() => useConversation({ page: home, sendMessage }));
  await act(async () => result.current.send("Question", "composer"));
  await waitFor(() => expect(result.current.latest?.errorMessage).toContain(
    retryAt.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "medium" }),
  ));
  expect(result.current.latest?.retryHistory).toBeUndefined();
  expect(sendMessage).toHaveBeenCalledTimes(1);
});

it("keeps an overlong draft editable and blocks both Enter and Send", async () => {
  const sendMessage = vi.fn<SendMessageFn>(async () => {});
  render(<ChatWidget page={home} endpoint="/test" sendMessage={sendMessage} />);
  fireEvent.click(screen.getByRole("button", { name: "Ask YordanovLab AI" }));
  const input = await screen.findByRole("textbox");
  fireEvent.change(input, { target: { value: "x".repeat(1001) } });
  expect(screen.getByRole("alert")).toHaveTextContent("1000");
  expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
  fireEvent.keyDown(input, { key: "Enter" });
  expect(sendMessage).not.toHaveBeenCalled();
  fireEvent.change(input, { target: { value: "x".repeat(1000) } });
  await act(async () => { fireEvent.keyDown(input, { key: "Enter" }); });
  expect(sendMessage).toHaveBeenCalledTimes(1);
});
