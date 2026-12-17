import { Orb } from "./Orb";
import styles from "../widget.module.css";

type ChatHeaderProps = {
  onReset: () => void;
  onMinimize: () => void;
};

export function ChatHeader({ onReset, onMinimize }: ChatHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.headerTitle}>
        <Orb size={24} />
        <span>YordanovLab AI</span>
      </div>
      <div className={styles.actions}>
        <button type="button" className={styles.button} onClick={onReset}>
          New chat
        </button>
        <button type="button" className={styles.button} onClick={onMinimize}>
          Minimize
        </button>
      </div>
    </header>
  );
}