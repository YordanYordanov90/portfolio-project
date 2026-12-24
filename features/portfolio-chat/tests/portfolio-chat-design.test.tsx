import { readFileSync } from "node:fs";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";

import { tokens } from "@/docs/chat-component/design-system/tokens.json";
import { ChatWidget } from "../client/ChatWidget";
import { Orb } from "../client/components/Orb";
import { createDevMockSend } from "../client/devMockTransport";

const baseProps = {
  endpoint: "/api/chat",
  page: { kind: "home" as const },
  sendMessage: createDevMockSend(),
  simulated: true,
};

afterEach(cleanup);

it("keeps all 13 widget values scoped to the dark widget", () => {
  const css = readFileSync("features/portfolio-chat/client/widget.module.css", "utf8");
  const block = css.match(/\.widget\s*\{([^}]+)\}/)?.[1];
  expect(block).toContain("color-scheme: dark");
  expect(block).toContain("--chat-focus-ring: var(--ink)");
  expect(css).not.toContain(":root");
  expect(tokens).toHaveLength(13);
  for (const { name, value } of tokens) {
    expect(block?.toLowerCase()).toContain(`${name}: ${value.toLowerCase()};`);
  }
});

it("matches the portfolio accent and uses the shared glow for the orb", () => {
  const palette = readFileSync("tokens.css", "utf8").toLowerCase();
  const widget = readFileSync("features/portfolio-chat/client/widget.module.css", "utf8");
  const signal = tokens.find(({ name }) => name === "--signal")?.value;
  expect(palette).toContain(`--color-accent: ${String(signal).toLowerCase()};`);
  expect(palette).toContain("--color-glow: #78c7ff;");
  expect(widget).toContain("--chat-glow: var(--color-glow, #78c7ff)");
});

it.each([
  ["#3366FF", "#fff"],
  ["#123", "#fff"],
  ["#747474", "#fff"],
  ["#757575", "#000"],
  ["#fff", "#000"],
])("chooses a readable action label on %s", (accent, foreground) => {
  render(<ChatWidget {...baseProps} accent={accent} />);
  const { style } = screen.getByTestId("portfolio-chat-widget");
  expect(style.getPropertyValue("--signal")).toBe(accent);
  expect(style.getPropertyValue("--chat-on-signal")).toBe(foreground);
});

it("keeps the Paper defaults for transparent accents", () => {
  render(<ChatWidget {...baseProps} accent="transparent" />);
  expect(screen.getByTestId("portfolio-chat-widget").style.length).toBe(0);
});

it.each([24, 52] as const)("renders a decorative %i px orb", (size) => {
  const { container } = render(<Orb size={size} />);
  expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
  expect(container.firstElementChild?.className).toContain(`size${size}`);
});

it("names the closed launcher independently of its decorative orb", () => {
  render(<ChatWidget {...baseProps} />);
  const launcher = screen.getByRole("button", { name: "Ask YordanovLab AI" });
  expect(launcher).toHaveAttribute("aria-expanded", "false");
  expect(launcher.firstElementChild).toHaveAttribute("aria-hidden", "true");
});

it.each([24, 52] as const)("shows thinking dots only while the %i px orb is waiting", (size) => {
  const { container, rerender } = render(<Orb size={size} />);
  expect(container.querySelector("[data-orb-eyes]")?.children).toHaveLength(2);
  rerender(<Orb size={size} status="pending" />);
  expect(container.querySelector("[data-orb-eyes]")).toBeNull();
  expect(container.querySelector("[data-orb-dots]")?.children).toHaveLength(3);
  rerender(<Orb size={size} status="streaming" />);
  expect(container.querySelector("[data-orb-dots]")).toBeNull();
  expect(container.querySelector("[data-orb-eyes]")?.children).toHaveLength(2);
});
