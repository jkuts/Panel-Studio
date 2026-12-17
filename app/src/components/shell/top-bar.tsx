"use client"

import Link from "next/link"
import { Suspense } from "react"
import { usePathname } from "next/navigation"
import { motion } from "motion/react"
import { House, Map as MapIcon, Plus, UserRound } from "lucide-react"
import { cn } from "@/lib/utils"
import type { PilotSummary } from "@/lib/pilot"
import { usePilotName } from "@/lib/pilot-name"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useTour } from "@/components/tour/tour"
import { TOUR_STEPS } from "@/components/tour/tour-steps"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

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
      {/* Studio mark (Rev 1.6): hover and pressed darken the tile, focus adds the ring. */}
      <Link href="/" className="group absolute left-6 flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span className="flex size-[30px] items-center justify-center rounded-[8px] bg-primary text-primary-foreground transition-colors group-hover:bg-primary-hover group-active:bg-primary-pressed">
          <StudioGlyph className="h-[16.4px] w-[18px]" />
        </span>
        <span className="text-base tracking-[-0.4px]">Panel Studio</span>
      </Link>

      <nav aria-label="Open documents" className="flex h-[38px] items-center gap-0.5 rounded-full border border-border bg-muted px-[5px]">
        <DocTab href="/" active={!onEpisode} icon={<House className="size-3.5" />} label="Home" />
        {episode && (
          <DocTab
            href={`/episodes/${episode.id}`}
            active={!!onEpisode}
            icon={<StudioGlyph className="h-[12.8px] w-3.5" />}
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

      <TourButton />

      <Tooltip>
        <TooltipTrigger asChild>
          <button type="button" aria-label="Account" aria-disabled className="absolute right-[76px] flex size-7 items-center justify-center rounded-full border border-border bg-muted text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <UserRound className="size-3.5" />
          </button>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="max-w-[240px]">No accounts in the demo. Your edits are saved in this browser.</TooltipContent>
      </Tooltip>
    </header>
  )
}

function DocTab({ href, active, icon, label, dot }: { href: string; active: boolean; icon: React.ReactNode; label: React.ReactNode; dot?: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex h-7 items-center gap-1.5 rounded-full px-[9px] text-xs font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
      )}
    >
      {active && (
        <motion.span layoutId="doc-tab-active" className="absolute inset-0 rounded-full border border-border bg-background" />
      )}
      <span className="relative flex items-center gap-1.5">
        {icon}
        {label}
        {dot && active && <span aria-hidden className="size-[7px] rounded-full bg-primary" />}
      </span>
    </Link>
  )
}

// The Panel Studio logo glyph, copied from the Studio mark component in the .pen (Rev 1.6, 1.7).
function StudioGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="352 350 400 365" fill="currentColor" aria-hidden className={cn("shrink-0", className)}>
      <path d="M397 350h310a45 45 0 0 1 45 45v275a45 45 0 0 1-45 45h-310a45 45 0 0 1-45-45v-275a45 45 0 0 1 45-45z m2 33a15 15 0 0 0-15 15v270a15 15 0 0 0 15 15h306a15 15 0 0 0 15-15v-270a15 15 0 0 0-15-15z m-15 120l336-38 0 34-336 38z m162 2l34-3-35 181-34 0z" />
    </svg>
  )
}

function EpisodeLabel({ pilot }: { pilot: PilotSummary }) {
  const [name] = usePilotName(pilot.id, pilot.series)
  return <>{name} · Episode {pilot.episodeNumber}</>
}

function TourButton() {
  const [, setTour] = useTour()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          data-tour="tour-button"
          className="absolute right-[124px] flex h-7 items-center gap-1.5 rounded-full border border-border bg-card px-2.5 text-xs font-semibold outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
        >
          <MapIcon className="size-3.5 text-muted-foreground" />
          Tour
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem onSelect={() => setTour({ at: "welcome", step: 0 })}>Start from the beginning</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel className="text-[11px] text-muted-foreground">Jump to a stage</DropdownMenuLabel>
        {TOUR_STEPS.map((s, i) => (
          <DropdownMenuItem key={s.name} onSelect={() => setTour({ at: "step", step: i })}>
            <span className="w-4 text-right text-[11px] tabular-nums text-muted-foreground">{i + 1}</span>
            {s.name}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
