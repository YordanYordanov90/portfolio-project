import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it } from "vitest";
import { ContactForm } from "./contact-form";

afterEach(cleanup);

it("focuses the first invalid field on submit and clears each error independently", async () => {
  const user = userEvent.setup();
  render(<ContactForm />);
  const name = screen.getByRole("textbox", { name: "Name" });
  const message = screen.getByRole("textbox", { name: "Message" });
  const submit = screen.getByRole("button", { name: "Send message" });
  await user.type(name, "  ");
  await user.type(screen.getByRole("textbox", { name: "Email" }), "test@example.com");
  await user.type(message, "  ");
  await user.click(submit);

  expect(name).toHaveFocus();
  expect(name).toHaveAccessibleDescription("Please enter your name.");
  expect(message).toHaveAccessibleDescription("Please enter a message.");

  await user.keyboard("A");
  expect(name).toHaveFocus();
  expect(name).not.toHaveAttribute("aria-invalid");
  expect(message).toHaveAttribute("aria-invalid", "true");
  expect(screen.getByText(/Please fix the highlighted fields/)).toBeInTheDocument();

  await user.click(submit);
  expect(message).toHaveFocus();
  await user.keyboard("Hello");
  expect(message).not.toHaveAttribute("aria-invalid");
  expect(message).toHaveAccessibleDescription("Typically reply within 24–48 hours.");
  expect(screen.queryByText(/Please fix the highlighted fields/)).not.toBeInTheDocument();
});
