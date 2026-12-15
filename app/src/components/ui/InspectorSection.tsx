"use client";

import { useId, useState, type ReactNode } from "react";
import { IconChevron } from "./icons";
import s from "./ui.module.css";

export function InspectorSection({ title, defaultOpen = true, children }: { title: string; defaultOpen?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <section className={s.section}>
      <button type="button" className={s.sectionHeader} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <IconChevron className={s.chevron} size={12} />
        {title}
      </button>
      <div id={id} className={s.sectionBody} hidden={!open}>
        {children}
      </div>
    </section>
  );
}
