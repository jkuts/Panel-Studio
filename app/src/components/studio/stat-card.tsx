import { cn } from "@/lib/utils"

// Results figure, as on Decide (08.01): 12 px label, 26 px value, 11 px note.
export function StatCard({ label, value, note, className }: { label: string; value: React.ReactNode; note?: string; className?: string }) {
  return (
    <div className={cn("flex flex-1 flex-col gap-0.5 rounded-md border border-border bg-card p-[14px]", className)}>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-2xl font-semibold tracking-[-0.45px] tabular-nums">{value}</div>
      {note && <div className="text-[11px] text-muted-foreground">{note}</div>}
    </div>
  )
}
