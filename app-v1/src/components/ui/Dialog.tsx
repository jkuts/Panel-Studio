"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { IconButton } from "./Button";
import { IconClose } from "./icons";
import s from "./ui.module.css";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  /** Wide layout for side-by-side art. */
  wide?: boolean;
};

/** Native modal <dialog>: focus is trapped and Escape closes it. */
export function Dialog({ open, onClose, title, children, footer, wide = false }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={wide ? `${s.dialog} ${s.dialogWide}` : s.dialog}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className={s.dialogHeader}>
        <h2 id={titleId} className={s.dialogTitle}>
          {title}
        </h2>
        <IconButton label="Close" size="sm" onClick={onClose}>
          <IconClose />
        </IconButton>
      </div>
      <div className={s.dialogBody}>{children}</div>
      {footer && <div className={s.dialogFooter}>{footer}</div>}
    </dialog>
  );
}
