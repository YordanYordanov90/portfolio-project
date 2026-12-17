import { useEffect, useRef, useState } from "react";
import type { ChatWidgetProps, Invitation } from "../../shared/contracts";

const INITIAL_MS = 2_000;
const CONTEXT_MS = 20_000;
const DISPLAY_MS = 5_000;

type Active = {
  kind: "initial" | "contextual";
  until: number;
};

export function useChatInvitation(
  invitations: ChatWidgetProps["invitations"],
  hidden: boolean,
  manual: boolean,
  opened: boolean,
) {
  const [focused, setFocused] = useState(false);
  const [copy, setCopy] = useState<Invitation>();
  const [visible, setVisible] = useState(false);
  const elapsed = useRef(0);
  const pending = useRef<Active["kind"] | undefined>("initial");
  const active = useRef<Active | undefined>(undefined);
  const { initial, contextual, suppressed } = invitations ?? {};

  useEffect(() => {
    const started = performance.now();
    const paused = hidden || !initial || opened;
    const now = () => elapsed.current + (paused ? 0 : performance.now() - started);
    let timer: number | undefined;

    function update() {
      const time = now();
      const blocked = opened || !initial || suppressed || manual;
      const current = active.current;
      const leftSection = current?.kind === "contextual" && !contextual;
      if (current && !focused && (blocked || time >= current.until || leftSection)) {
        active.current = undefined;
      }

      if (!paused && !blocked && !active.current && pending.current) {
        // If form entry delayed both prompts, prefer the relevant one.
        if (contextual && time >= CONTEXT_MS) {
          setCopy(contextual);
          active.current = { kind: "contextual", until: time + DISPLAY_MS };
          pending.current = undefined;
        } else if (pending.current === "initial" && time >= INITIAL_MS) {
          setCopy(initial);
          active.current = { kind: "initial", until: time + DISPLAY_MS };
          pending.current = "contextual";
        }
      }

      setVisible(!!active.current);
      if (paused || blocked || focused) return;
      let next = active.current?.until;
      if (!active.current) {
        if (pending.current === "initial") next = INITIAL_MS;
        if (pending.current === "contextual" && contextual) next = CONTEXT_MS;
      }
      if (next !== undefined) {
        timer = window.setTimeout(update, Math.ceil(next - time));
      }
    }

    update();
    return () => {
      window.clearTimeout(timer);
      elapsed.current = now();
    };
  }, [initial, contextual, suppressed, hidden, focused, manual, opened]);

  return { copy, visible: visible && !opened, setFocused };
}
