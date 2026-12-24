import { useEffect, useRef } from "react";
import type { TurnStatus } from "../../shared/contracts";
import styles from "./orb.module.css";

export type OrbSize = 24 | 52;

export type OrbProps = {
  size?: OrbSize;
  status?: TurnStatus;
};

export function Orb({ size = 52, status }: OrbProps) {
  const sizeClass = size === 24 ? styles.size24 : styles.size52;
  const state = status === "pending" || status === "streaming" ? status : "idle";
  const eyes = useRef<HTMLSpanElement>(null);
  const surface = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // Change speed without jumping to a different point in the rotation.
    const speed = state === "pending" ? 5 : state === "streaming" ? 2 : 1;
    surface.current?.getAnimations?.().forEach((spin) => spin.updatePlaybackRate(speed));
  }, [state]);

  useEffect(() => {
    const face = eyes.current;
    const button = face?.closest("button");
    if (size !== 52 || !face || !button) return;

    const motion = window.matchMedia("(any-pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)");
    let frame = 0;
    let x = 0;
    let y = 0;

    const center = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      face.style.removeProperty("transform");
    };

    const follow = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      x = event.clientX;
      y = event.clientY;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        // Measure the fixed hit area so eye and floating motion cannot feed back into the gaze.
        const bounds = button.getBoundingClientRect();
        const dx = x - bounds.left - bounds.width / 2;
        const dy = y - bounds.top - bounds.height / 2;
        const distance = Math.hypot(dx, dy) + 60;
        face.style.transform = `translate(${4 * dx / distance}px, ${3 * dy / distance}px)`;
      });
    };

    function sync() {
      if (motion.matches && !document.hidden) {
        window.addEventListener("pointermove", follow);
      } else {
        window.removeEventListener("pointermove", follow);
        center();
      }
    }

    sync();
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    document.documentElement.addEventListener("pointerleave", center);
    window.addEventListener("blur", center);
    return () => {
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      document.documentElement.removeEventListener("pointerleave", center);
      window.removeEventListener("blur", center);
      window.removeEventListener("pointermove", follow);
      center();
    };
  }, [size, state]);

  return (
    <span className={`${styles.orb} ${sizeClass}`} aria-hidden="true" data-orb-state={state}>
      <span className={styles.halo} />
      <span ref={surface} className={styles.surface} data-orb-surface="" />
      {state === "pending" ? (
        <span className={styles.dots} data-orb-dots="">
          <span /><span /><span />
        </span>
      ) : (
        <span ref={eyes} className={styles.eyes} data-orb-eyes="">
          <span /><span />
        </span>
      )}
    </span>
  );
}
