"use client"

import { MotionConfig } from "motion/react"
import { TooltipProvider } from "@/components/ui/tooltip"

// Animations follow the system "reduce motion" setting.
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", bounce: 0, duration: 0.25 }}>
      <TooltipProvider delayDuration={300}>{children}</TooltipProvider>
    </MotionConfig>
  )
}
