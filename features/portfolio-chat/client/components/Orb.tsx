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
  const surface = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // Change speed without jumping to a different point in the rotation.
    const speed = state === "pending" ? 5 : state === "streaming" ? 2 : 1;
    surface.current?.getAnimations?.().forEach((spin) => spin.updatePlaybackRate(speed));
  }, [state]);

  return (
    <span className={`${styles.orb} ${sizeClass}`} aria-hidden="true" data-orb-state={state}>
      <span className={styles.halo} />
      <span ref={surface} className={styles.surface} data-orb-surface="" />
    </span>
  );
}
