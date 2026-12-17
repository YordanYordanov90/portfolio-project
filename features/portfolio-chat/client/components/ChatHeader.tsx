import { Minus, SquarePen } from "lucide-react";
import type { TurnStatus } from "../../shared/contracts";
import { Orb } from "./Orb";
import styles from "../widget.module.css";

type ChatHeaderProps = {
  status?: TurnStatus;
  onReset: () => void;
  onMinimize: () => void;
};

export function ChatHeader({ status, onReset, onMinimize }: ChatHeaderProps) {
  const animation = status === "pending"
    ? styles.waitingOrb
    : status === "streaming" ? styles.pulseOrb : undefined;

  return (
    <header className={styles.header}>
      <div className={styles.headerTitle}>
        <Orb size={24} className={animation} />
        <span>YordanovLab AI</span>
      </div>
      <div className={styles.actions}>
        <button type="button" title="New chat" className={styles.button} onClick={onReset}>
          <SquarePen size={18} aria-hidden="true" />
          <span className={styles.visuallyHidden}>New chat</span>
        </button>
        <button type="button" title="Minimize" className={styles.button} onClick={onMinimize}>
          <Minus size={18} aria-hidden="true" />
          <span className={styles.visuallyHidden}>Minimize</span>
        </button>
      </div>
    </header>
  );
}