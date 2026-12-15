import type { ReactNode } from "react";
import s from "./phone.module.css";

/** A 360-px phone screen: pacing and text size are judged at the size readers actually see. */
export function PhoneFrame({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div className={s.stage}>
      <div className={s.phone} role="region" aria-label={label}>
        <div className={s.notch} aria-hidden="true" />
        <div className={s.screen} id="phone-screen">
          {children}
        </div>
      </div>
      <p className={s.caption}>360 × 740 · how readers see it on a phone</p>
    </div>
  );
}
