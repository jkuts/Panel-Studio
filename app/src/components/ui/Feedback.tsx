import type { ReactNode } from "react";
import { AiChip } from "./Chip";
import s from "./ui.module.css";

/** Placeholder in the content's real aspect ratio. `ai` marks an AI job in progress. */
export function Skeleton({ aspect = "3 / 2", ai = false, label }: { aspect?: string; ai?: boolean; label?: string }) {
  return (
    <div
      className={[s.skeleton, ai && s.skeletonAi].filter(Boolean).join(" ")}
      style={{ aspectRatio: aspect }}
      role={label ? "status" : undefined}
      aria-label={label}
    >
      {ai && (
        <span className={s.skeletonLabel}>
          <AiChip>{label ?? "AI working"}</AiChip>
        </span>
      )}
    </div>
  );
}

export function Progress({ value, label, ai = false }: { value: number; label: string; ai?: boolean }) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className={[s.progress, ai && s.progressAi].filter(Boolean).join(" ")}>
      <div className={s.progressLabel}>
        <span>{label}</span>
        <span>{pct}%</span>
      </div>
      <div className={s.progressTrack} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
        <div className={s.progressFill} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/** Empty states teach the next step. */
export function EmptyState({ icon, title, children, action }: { icon?: ReactNode; title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className={s.empty}>
      {icon && <span className={s.emptyIcon}>{icon}</span>}
      <h3 className={s.emptyTitle}>{title}</h3>
      <p className={s.emptyBody}>{children}</p>
      {action}
    </div>
  );
}
