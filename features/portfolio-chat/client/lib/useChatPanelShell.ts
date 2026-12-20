"use client";

import { useEffect, useRef, useState } from "react";

const MOBILE_MODAL_QUERY = "(max-width: 639px)";

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

function queryFocusable(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (element) => !element.hasAttribute("disabled") && element.tabIndex !== -1,
  );
}

export function useMobileChatModal(active: boolean) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [mobileModal, setMobileModal] = useState(
    () => window.matchMedia(MOBILE_MODAL_QUERY).matches,
  );

  useEffect(() => {
    const media = window.matchMedia(MOBILE_MODAL_QUERY);
    const sync = () => setMobileModal(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  const modalActive = active && mobileModal;

  useEffect(() => {
    if (!modalActive) {
      return;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [modalActive]);

  useEffect(() => {
    if (!modalActive) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab") {
        return;
      }
      const panel = panelRef.current;
      if (!panel) {
        return;
      }
      const focusables = queryFocusable(panel);
      if (focusables.length === 0) {
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const current = document.activeElement;

      if (!panel.contains(current)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && current === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && current === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [modalActive]);

  useEffect(() => {
    const viewport = window.visualViewport;
    const panel = panelRef.current;
    if (!modalActive || !viewport || !panel) return;

    // Software keyboards can resize only the visual viewport. Leave pinch zoom alone.
    function clearBounds() {
      panel?.style.removeProperty("--chat-visible-height");
      panel?.style.removeProperty("--chat-visible-top");
    }
    const sync = () => {
      if (viewport.scale !== 1) return clearBounds();
      panel.style.setProperty("--chat-visible-height", viewport.height + "px");
      panel.style.setProperty("--chat-visible-top", viewport.offsetTop + "px");
    };
    sync();
    viewport.addEventListener("resize", sync);
    viewport.addEventListener("scroll", sync);
    return () => {
      viewport.removeEventListener("resize", sync);
      viewport.removeEventListener("scroll", sync);
      clearBounds();
    };
  }, [modalActive]);

  return { mobileModal, panelRef };
}