import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

export type StageState = "idle" | "visited" | "active"

const stateClass: Record<StageState, string> = {
  idle: "border-transparent text-muted-foreground hover:bg-accent",
  visited: "border-border bg-background text-muted-foreground hover:bg-accent",
  active: "border-primary bg-ai-soft text-primary",
}

// One item of the floating stage rail (30 px circle, 16 px icon), measured on the Classic mockups.
export function StageRailItem({
  icon: Icon,
  label,
  state = "idle",
  className,
  ...props
}: React.ComponentProps<"button"> & { icon: LucideIcon; label: string; state?: StageState }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          aria-current={state === "active" ? "page" : undefined}
          className={cn(
            "flex size-[30px] items-center justify-center rounded-full border transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
            stateClass[state],
            className
          )}
          {...props}
        >
          <Icon className="size-4" />
        </button>
      </TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  )
}
