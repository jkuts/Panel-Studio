"use client"

import Link from "next/link"
import { Suspense } from "react"
import { usePathname } from "next/navigation"
import { motion } from "motion/react"
import { House, PanelsLeftBottom, PanelsTopLeft, Plus, UserRound } from "lucide-react"
import { cn } from "@/lib/utils"
import type { PilotSummary } from "@/lib/pilot"
import { usePilotName } from "@/lib/pilot-name"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

// Top bar measured on the Classic mockups: 60 px, studio mark left, document tabs centred.
export function TopBar({ pilots }: { pilots: PilotSummary[] }) {
  return (
    <Suspense fallback={<Bar pathname="" pilots={pilots} />}>
      <LiveBar pilots={pilots} />
    </Suspense>
  )
}

function LiveBar({ pilots }: { pilots: PilotSummary[] }) {
  const pathname = usePathname()
  // The reader page is the episode as readers see it: no app chrome.
  if (pathname.startsWith("/share/")) return null
  return <Bar pathname={pathname} pilots={pilots} />
}

function Bar({ pathname, pilots }: { pathname: string; pilots: PilotSummary[] }) {
  const episode = pilots.find((p) => p.id === pathname.split("/")[2])
  const onEpisode = pathname.startsWith("/episodes/") && episode

  return (
    <header className="relative flex h-[60px] shrink-0 items-center justify-center border-b border-border bg-background px-6">
      <Link href="/" className="absolute left-6 flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span className="flex size-[30px] items-center justify-center rounded-md bg-primary text-primary-foreground">
          <PanelsTopLeft className="size-[17px]" />
        </span>
        <span className="text-base tracking-[-0.4px]">Panel Studio</span>
      </Link>

      <nav aria-label="Open documents" className="flex h-[38px] items-center gap-0.5 rounded-md border border-border bg-muted px-[5px]">
        <DocTab href="/" active={!onEpisode} icon={<House className="size-3.5" />} label="Home" />
        {episode && (
          <DocTab
            href={`/episodes/${episode.id}`}
            active={!!onEpisode}
            icon={<PanelsLeftBottom className="size-3.5" />}
            label={<EpisodeLabel pilot={episode} />}
            dot
          />
        )}
        <Tooltip>
          <TooltipTrigger asChild>
            <Link href="/" aria-label="Open another pilot" className="flex size-7 items-center justify-center rounded-full text-muted-foreground outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring">
              <Plus className="size-3.5" />
            </Link>
          </TooltipTrigger>
          <TooltipContent side="bottom">Open another pilot</TooltipContent>
        </Tooltip>
      </nav>

      <button type="button" aria-label="Account" className="absolute right-[76px] flex size-7 items-center justify-center rounded-full border border-border bg-muted text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <UserRound className="size-3.5" />
      </button>
    </header>
  )
}

function DocTab({ href, active, icon, label, dot }: { href: string; active: boolean; icon: React.ReactNode; label: React.ReactNode; dot?: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex h-7 items-center gap-1.5 rounded-sm px-[9px] text-xs font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
      )}
    >
      {active && (
        <motion.span layoutId="doc-tab-active" className="absolute inset-0 rounded-sm border border-border bg-background" />
      )}
      <span className="relative flex items-center gap-1.5">
        {icon}
        {label}
        {dot && active && <span aria-hidden className="size-[7px] rounded-full bg-primary" />}
      </span>
    </Link>
  )
}

function EpisodeLabel({ pilot }: { pilot: PilotSummary }) {
  const [name] = usePilotName(pilot.id, pilot.series)
  return <>{name} · Episode {pilot.episodeNumber}</>
}
