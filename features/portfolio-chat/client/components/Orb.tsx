import styles from "./orb.module.css";

export type OrbSize = 24 | 52;

export type OrbProps = {
  size?: OrbSize;
  className?: string;
};

export function Orb({ size = 52, className }: OrbProps) {
  const sizeClass = size === 52 ? styles.size52 : styles.size24;

  return (
    <span
      className={[styles.orb, sizeClass, className].filter(Boolean).join(" ")}
      aria-hidden="true"
    >
      <span className={styles.halo} />
      <span className={styles.surface} />
    </span>
  );
}