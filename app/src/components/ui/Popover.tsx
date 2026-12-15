"use client";

import { useId, type ReactNode } from "react";
import s from "./ui.module.css";

type Props = {
  /** Renders the trigger; spread the props onto a button. */
  trigger: (props: { popoverTarget: string; "aria-haspopup": "menu" }) => ReactNode;
  children: ReactNode;
};

/**
 * Uses the native popover API: light dismiss, Escape to close and top-layer
 * stacking come from the browser.
 */
export function Popover({ trigger, children }: Props) {
  const id = useId().replace(/:/g, "");
  const anchor = `--pop-${id}`;
  return (
    <>
      <span style={{ anchorName: anchor, display: "inline-flex" } as React.CSSProperties}>
        {trigger({ popoverTarget: id, "aria-haspopup": "menu" })}
      </span>
      <div
        id={id}
        popover="auto"
        className={s.popover}
        style={
          {
            positionAnchor: anchor,
            top: "anchor(bottom)",
            left: "anchor(left)",
            marginTop: "var(--s-1)",
          } as React.CSSProperties
        }
      >
        {children}
      </div>
    </>
  );
}

export function MenuItem({ icon, children, onSelect }: { icon?: ReactNode; children: ReactNode; onSelect?: () => void }) {
  return (
    <button
      type="button"
      className={s.menuItem}
      onClick={(e) => {
        onSelect?.();
        (e.currentTarget.closest("[popover]") as HTMLElement | null)?.hidePopover();
      }}
    >
      {icon}
      {children}
    </button>
  );
}
