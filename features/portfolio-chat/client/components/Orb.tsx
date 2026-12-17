import styles from "./orb.module.css";

export type OrbSize = 24 | 52;

export type OrbProps = {
  size?: OrbSize;
  className?: string;
  /** One-time gradient drift on the launcher orb. */
  drift?: boolean;
};

export function Orb({ size = 52, className, drift = false }: OrbProps) {
  const sizeClass = size === 52 ? styles.size52 : styles.size24;

  return (
    <span
      className={[styles.orb, sizeClass, drift && styles.drift, className]
        .filter(Boolean)
        .join(" ")}
      aria-hidden="true"
    >
      <span className={styles.halo} />
      <span className={styles.surface} data-orb-surface="" />
    </span>
  );
}