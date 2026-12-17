import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ChatWidget } from "../client/ChatWidget";

const initial = { label: "Projects", draft: "Which projects?" };
const contextual = { label: "Details", draft: "How were they built?" };
const sendMessage = vi.fn(async () => {});
const props = { endpoint: "/api/chat", page: { kind: "home" as const }, sendMessage };
const widget = (work = false, suppressed = false) => (
  <ChatWidget {...props} invitations={{
    initial, contextual: work ? contextual : undefined, suppressed,
  }} />
);
const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const prompt = (name = initial.label) => screen.queryByRole("button", { name });
const orb = () => screen.getByRole("button", { name: "Ask YordanovLab AI" });

beforeEach(() => {
  vi.useFakeTimers();
  sendMessage.mockClear();
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it("shows each invitation once and keeps the original threshold on scroll", () => {
  const view = render(widget());
  advance(1999);
  expect(prompt()).toBeNull();
  advance(1);
  expect(prompt()).toBeVisible();
  advance(5000);
  expect(prompt()).toBeNull();
  advance(3000);
  view.rerender(widget(true));
  advance(9999);
  expect(prompt("Details")).toBeNull();
  advance(1);
  expect(prompt("Details")).toBeVisible();
  view.rerender(widget());
  expect(prompt("Details")).toBeNull();
  view.rerender(widget(true));
  advance(45000);
  expect(screen.getAllByRole("button")).toHaveLength(1);
  expect(sendMessage).not.toHaveBeenCalled();
});

it("waits for a late return after leaving before the threshold", () => {
  const view = render(widget(true));
  advance(10000);
  view.rerender(widget());
  advance(35000);
  expect(prompt("Details")).toBeNull();
  view.rerender(widget(true));
  expect(prompt("Details")).toBeVisible();
  advance(5000);
  expect(prompt("Details")).toBeNull();
});

it("pauses both delay and display in hidden tabs and cleans up", () => {
  const hidden = vi.spyOn(document, "hidden", "get");
  const change = (value: boolean) => {
    hidden.mockReturnValue(value);
    fireEvent(document, new Event("visibilitychange"));
  };
  const view = render(widget(true));
  advance(1000);
  change(true);
  advance(30000);
  change(false);
  expect(prompt()).toBeNull();
  advance(1000);
  change(true);
  advance(30000);
  change(false);
  expect(prompt()).toBeVisible();
  advance(5000);
  expect(prompt()).toBeNull();
  view.unmount();
  expect(vi.getTimerCount()).toBe(0);
});

it("suppresses form prompts and dismisses displaced prompts permanently", () => {
  const view = render(widget(true, true));
  advance(3000);
  expect(prompt()).toBeNull();
  view.rerender(widget(true));
  expect(prompt()).toBeVisible();
  fireEvent.mouseEnter(orb());
  fireEvent.mouseLeave(orb());
  expect(prompt()).toBeNull();
  advance(17000);
  expect(prompt("Details")).toBeVisible();
  act(() => orb().focus());
  expect(prompt("Details")).toBeNull();
});

it.each(["click", "keyboard", "orb", "manual"])("opens via %s without sending", async (mode) => {
  const user = userEvent.setup();
  render(mode === "manual" ? <ChatWidget {...props} /> : widget(true));
  let draft = "";
  if (mode === "keyboard") {
    advance(20000);
    act(() => prompt("Details")!.focus());
    advance(6000);
    expect(prompt("Details")).toHaveFocus();
    vi.useRealTimers();
    await user.keyboard("{Enter}");
    draft = contextual.draft;
  } else if (mode === "click") {
    advance(2000);
    vi.useRealTimers();
    await user.click(prompt()!);
    draft = initial.draft;
  } else {
    vi.useRealTimers();
    await user.click(orb());
  }
  const input = await screen.findByLabelText("Ask a question");
  expect(input).toHaveValue(draft);
  fireEvent.change(input, { target: { value: "Edited" } });
  expect(sendMessage).not.toHaveBeenCalled();
  if (draft) {
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(sendMessage).toHaveBeenCalledWith(expect.objectContaining({ message: "Edited" }));
  }
  vi.useFakeTimers();
  fireEvent.click(screen.getByText("Minimize"));
  advance(2000);
  expect(prompt()).toBeNull();
  advance(18000);
  expect(prompt()).toBeNull();
  expect(prompt("Details")).toBeNull();
});
