"use client"

import { Suspense } from "react"
import { usePathname } from "next/navigation"
import { Ellipsis } from "lucide-react"
import { STAGES, stageHref } from "@/lib/stages"
import { StageRailItem } from "@/components/studio/stage-rail-item"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

// Floating rail on the left edge, centred on the window as in the mockups (left 16, 38 wide).
type Props = { episodeId: string; doneStages: string[] }

export function StageRail(props: Props) {
  // the URL is only known at request time; until then the rail shows with no active stage
  return (
    <Suspense fallback={<Rail {...props} current={null} />}>
      <LiveRail {...props} />
    </Suspense>
  )
}

function LiveRail(props: Props) {
  return <Rail {...props} current={usePathname().split("/")[3] ?? ""} />
}

function Rail({ episodeId, doneStages, current }: Props & { current: string | null }) {

  return (
    <div className="fixed top-1/2 left-4 z-20 flex w-[38px] -translate-y-1/2 flex-col items-center gap-2">
      <nav aria-label="Stages" className="flex flex-col items-center gap-[3px] rounded-2xl border border-border bg-background p-1">
        {STAGES.map((s) => (
          <StageRailItem
            key={s.slug}
            icon={<s.icon />}
            label={s.label}
            href={stageHref(episodeId, s.slug)}
            state={s.slug === current ? "active" : doneStages.includes(s.slug) ? "visited" : "idle"}
          />
        ))}
      </nav>
      <Tooltip>
        <TooltipTrigger asChild>
          {/* shortcut: the mockups never show what More opens; no menu until that is decided */}
          <button type="button" aria-label="More options" aria-disabled className="flex size-[38px] items-center justify-center rounded-2xl border border-border bg-background text-muted-foreground outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring">
            <Ellipsis className="size-4" />
          </button>
        </TooltipTrigger>
        <TooltipContent side="right" className="max-w-[240px]">More options come with the live version.</TooltipContent>
      </Tooltip>
    </div>
  )
}
