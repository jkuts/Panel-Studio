import { cn } from "@/lib/utils"

// Numbered placeholder for a panel without art (32 px, 10 px number).
export function PanelNumber({ n, className }: { n: number; className?: string }) {
  return (
    <div className={cn("flex size-8 shrink-0 items-center justify-center rounded-[4px] bg-muted text-[10px] text-muted-foreground", className)}>
      {n}
    </div>
  )
}
