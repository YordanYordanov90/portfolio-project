import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ChatWidget } from "@/features/portfolio-chat/client/ChatWidget";
import { createDevMockSend } from "@/features/portfolio-chat/client/devMockTransport";

const baseProps = {
  endpoint: "/api/chat",
  page: { kind: "home" as const },
  sendMessage: createDevMockSend(),
  simulated: true,
};

function mockViewport(width: number) {
  vi.spyOn(window, "matchMedia").mockImplementation((query: string) => {
    const reduced = query.includes("prefers-reduced-motion");
    const max = query.match(/max-width:\s*(\d+)px/)?.[1];
    const min = query.match(/min-width:\s*(\d+)px/)?.[1];
    let matches = false;
    if (reduced) {
      matches = false;
    } else if (max) {
      matches = width <= Number(max);
    } else if (min) {
      matches = width >= Number(min);
    }
    return {
      matches,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
    };
  });
}

describe("ChatPanel responsive shell", () => {
  beforeEach(() => {
    mockViewport(1280);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    if (vi.isMockFunction(window.matchMedia)) {
      vi.mocked(window.matchMedia).mockRestore();
    }
    document.body.style.overflow = "";
  });

  it("uses a floating panel without modal semantics on desktop", async () => {
    const user = userEvent.setup();
    render(<ChatWidget {...baseProps} />);
    await user.click(screen.getByRole("button", { name: "Ask YordanovLab AI" }));

    const panel = await screen.findByTestId("chat-panel");
    await waitFor(() => expect(panel).not.toHaveAttribute("data-mobile-modal"));
    expect(panel).not.toHaveAttribute("aria-modal");
    expect(document.body.style.overflow).toBe("");
  });

  it("locks scroll and marks modal mode below 640 px", async () => {
    mockViewport(390);
    const user = userEvent.setup();
    render(<ChatWidget {...baseProps} />);
    await user.click(screen.getByRole("button", { name: "Ask YordanovLab AI" }));

    const panel = await screen.findByTestId("chat-panel");
    await waitFor(() => expect(panel).toHaveAttribute("data-mobile-modal", "true"));
    expect(panel).toHaveAttribute("aria-modal", "true");
    expect(document.body.style.overflow).toBe("hidden");

    await user.click(screen.getByRole("button", { name: "Minimize" }));
    await waitFor(() => expect(screen.queryByTestId("chat-panel")).toBeNull());
    expect(document.body.style.overflow).toBe("");
  });

  it("tracks the visible keyboard area without overriding pinch zoom", async () => {
    mockViewport(390);
    const viewport = Object.assign(new EventTarget(), { height: 844, offsetTop: 0, scale: 1 });
    vi.stubGlobal("visualViewport", viewport);
    const user = userEvent.setup();
    render(<ChatWidget {...baseProps} />);
    await user.click(screen.getByRole("button", { name: "Ask YordanovLab AI" }));
    const panel = await screen.findByTestId("chat-panel");
    viewport.height = 365;
    viewport.dispatchEvent(new Event("resize"));
    viewport.offsetTop = 42;
    viewport.dispatchEvent(new Event("scroll"));
    expect(panel.style.getPropertyValue("--chat-visible-height")).toBe("365px");
    expect(panel.style.getPropertyValue("--chat-visible-top")).toBe("42px");
    viewport.scale = 2;
    viewport.dispatchEvent(new Event("resize"));
    expect(panel.style.getPropertyValue("--chat-visible-height")).toBe("");
    expect(panel.style.getPropertyValue("--chat-visible-top")).toBe("");
    await user.keyboard("{Escape}");
    viewport.scale = 1;
    viewport.dispatchEvent(new Event("resize"));
    expect(panel.style.getPropertyValue("--chat-visible-height")).toBe("");
  });

  it("traps Tab focus inside the mobile panel", async () => {
    mockViewport(360);
    const user = userEvent.setup();
    const sendMessage = vi.fn(async ({ onTextDelta }: { onTextDelta: (delta: string) => void }) => {
      onTextDelta("Plain answer without links.");
    });
    render(<ChatWidget {...baseProps} sendMessage={sendMessage} />);
    await user.click(screen.getByRole("button", { name: "Ask YordanovLab AI" }));
    await screen.findByTestId("chat-panel");

    const textarea = screen.getByRole("textbox");
    await user.type(textarea, "Hi");
    await user.click(screen.getByRole("button", { name: "Send" }));
    await screen.findByText("Plain answer without links.");
    const minimize = screen.getByRole("button", { name: "Minimize" });
    await user.click(textarea);
    await user.tab({ shift: true });
    expect(screen.getByRole("region", { name: "Conversation" })).toHaveFocus();
    await user.tab({ shift: true });
    expect(minimize).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole("button", { name: "New chat" })).toHaveFocus();
    await user.tab({ shift: true });
    expect(textarea).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "New chat" })).toHaveFocus();
  });

  it.each(["success", "failure"])("keeps keyboard focus inside the modal after Send on %s", async outcome => {
    mockViewport(390);
    const user = userEvent.setup();
    const pending = Promise.withResolvers<void>();
    render(<ChatWidget {...baseProps} sendMessage={() => pending.promise} />);
    await user.click(screen.getByRole("button", { name: "Ask YordanovLab AI" }));
    const field = await screen.findByRole("textbox");
    await user.type(field, "Hello");
    await user.tab();
    expect(screen.getByRole("button", { name: "Send" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(field).toHaveFocus();
    await waitFor(() => expect(screen.getByRole("button", { name: "Stop" })).toBeVisible());
    if (outcome === "success") {
      await user.tab();
      expect(screen.getByRole("button", { name: "Stop" })).toHaveFocus();
      pending.resolve();
    } else {
      pending.reject(new Error("offline"));
    }
    await screen.findByRole("button", { name: "Send" });
    expect(field).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "New chat" })).toHaveFocus();
  });

  it("shows the header orb beside the title", async () => {
    const user = userEvent.setup();
    render(<ChatWidget {...baseProps} />);
    await user.click(screen.getByRole("button", { name: "Ask YordanovLab AI" }));
    await screen.findByTestId("chat-panel");
    expect(screen.getAllByText("YordanovLab AI").length).toBeGreaterThanOrEqual(1);
    expect(document.querySelectorAll("[data-orb-surface]").length).toBe(2);
  });
});