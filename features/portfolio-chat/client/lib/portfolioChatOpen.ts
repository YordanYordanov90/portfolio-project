export const PORTFOLIO_CHAT_OPEN_EVENT = "portfolio-chat:open";

export type PortfolioChatOpenDetail = {
  opener?: HTMLButtonElement;
  draft?: string;
};

export function openPortfolioChat(detail?: PortfolioChatOpenDetail) {
  window.dispatchEvent(new CustomEvent(PORTFOLIO_CHAT_OPEN_EVENT, { detail }));
}