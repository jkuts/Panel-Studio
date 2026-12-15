"use client";

import { cloneElement, isValidElement, useId, type ReactElement } from "react";
import s from "./ui.module.css";

type Props = {
  text: string;
  /** Optional keyboard shortcut shown after the text, e.g. "J". */
  shortcut?: string;
  /** "end" right-aligns the tip, for triggers at the right edge. */
  align?: "center" | "end";
  /** "bottom" shows the tip below, for triggers at the top of a scrolling area. */
  side?: "top" | "bottom";
  children: ReactElement<{ "aria-describedby"?: string }>;
};

/** Shows on hover and keyboard focus; linked to its trigger with aria-describedby. */
export function Tooltip({ text, shortcut, align = "center", side = "top", children }: Props) {
  const id = useId();
  const trigger = isValidElement(children) ? cloneElement(children, { "aria-describedby": id }) : children;
  return (
    <span className={s.tooltipWrap}>
      {trigger}
      <span role="tooltip" id={id} className={[s.tooltip, align === "end" && s.tooltipEnd, side === "bottom" && s.tooltipBottom].filter(Boolean).join(" ")}>
        {text}
        {shortcut && <kbd className={s.kbd}>{shortcut}</kbd>}
      </span>
    </span>
  );
}
