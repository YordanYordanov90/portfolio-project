import type { Invitation } from "../../shared/contracts";
import styles from "../widget.module.css";
import { BorderBeam } from "./BorderBeam";

type Props = {
  copy: Invitation;
  visible: boolean;
  onFocusChange: (focused: boolean) => void;
  onSelect: (draft: string) => void;
};

export function ChatInvitation({ copy, visible, onFocusChange, onSelect }: Props) {
  return (
    <button
      type="button"
      className={`${styles.launcherLabel} ${styles.invitation}`}
      hidden={!visible}
      disabled={!visible}
      onFocus={() => onFocusChange(true)}
      onBlur={() => onFocusChange(false)}
      onClick={() => onSelect(copy.draft)}
    >
      <BorderBeam />
      {copy.compactLabel ? (
        <>
          <span className={styles.fullLabel}>{copy.label}</span>
          <span className={styles.compactLabel}>{copy.compactLabel}</span>
        </>
      ) : copy.label}
    </button>
  );
}
