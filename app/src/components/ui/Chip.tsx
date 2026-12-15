import type { ReactNode } from "react";
import s from "./ui.module.css";

type Tone = "neutral" | "success" | "warning" | "danger";

const toneClass: Record<Tone, string | undefined> = {
  neutral: undefined,
  success: s.chipSuccess,
  warning: s.chipWarning,
  danger: s.chipDanger,
};

/** Status chip. Tone is always paired with text, never colour alone. */
export function Chip({ tone = "neutral", dot = false, children }: { tone?: Tone; dot?: boolean; children: ReactNode }) {
  return (
    <span className={[s.chip, toneClass[tone]].filter(Boolean).join(" ")}>
      {dot && <span className={s.chipDot} aria-hidden="true" />}
      {children}
    </span>
  );
}

/** Marks AI content. "AI" = proposal waiting for review; "AI-assisted" = accepted. */
export function AiChip({ children = "AI" }: { children?: ReactNode }) {
  return <span className={[s.chip, s.aiChip].join(" ")}>{children}</span>;
}
