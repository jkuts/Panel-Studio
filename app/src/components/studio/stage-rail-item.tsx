"use client"

import Link from "next/link"
import { motion } from "motion/react"
import { cn } from "@/lib/utils"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

export type StageState = "idle" | "visited" | "active"

// One item of the floating stage rail (30 px circle, 16 px icon), measured on the Classic mockups.
// The active fill is a shared-layout element, so it slides to the new stage on navigation.
export function StageRailItem({
  icon,
  label,
  state = "idle",
  href,
  className,
}: { icon: React.ReactNode; label: string; state?: StageState; href?: string; className?: string }) {
  const active = state === "active"
  const itemClass = cn(
    "relative flex size-[30px] items-center justify-center rounded-full border transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
    state === "visited" ? "border-border bg-background" : "border-transparent",
    active ? "text-primary" : "text-muted-foreground hover:bg-accent",
    className
  )
  const content = (
    <>
      {active && (
        <motion.span layoutId="stage-rail-active" className="absolute -inset-px rounded-full border border-primary bg-ai-soft" />
      )}
      <span className="relative [&_svg]:size-4">{icon}</span>
    </>
  )

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        {href ? (
          <Link href={href} aria-label={label} aria-current={active ? "page" : undefined} data-tour={active ? "rail" : undefined} className={itemClass}>
            {content}
          </Link>
        ) : (
          <button type="button" aria-label={label} aria-current={active ? "page" : undefined} className={itemClass}>
            {content}
          </button>
        )}
      </TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  )
}
