import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.resetModules();
});

it("loads the launcher in development", async () => {
  vi.stubEnv("NODE_ENV", "development");
  const { PortfolioChatHost } = await import("@/components/portfolio-chat-host");
  render(<PortfolioChatHost />);
  expect(await screen.findByRole("button", { name: "Ask YordanovLab AI" }))
    .toBeInTheDocument();
});

it("renders no development host in production", async () => {
  vi.stubEnv("NODE_ENV", "production");
  const { PortfolioChatHost } = await import("@/components/portfolio-chat-host");
  const { container } = render(<PortfolioChatHost />);
  expect(container).toBeEmptyDOMElement();
});
