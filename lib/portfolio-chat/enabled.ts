import "server-only";

export function portfolioChatEnabled() {
  return process.env.PORTFOLIO_CHAT_ENABLED === "true";
}
