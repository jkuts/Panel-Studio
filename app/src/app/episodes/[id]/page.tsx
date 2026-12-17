import Image from "next/image"
import Link from "next/link"
import { Suspense } from "react"
import { notFound } from "next/navigation"
import { ArrowUpRight, Check, ChevronRight } from "lucide-react"
import { DecisionLine } from "@/components/decide/decide-stage"
import { PilotName } from "@/components/projects/pilot-name"
import { doneStages, getPilot, nextStep, panelImage, stageSummaries } from "@/lib/pilot"
import { STAGES, stageHref } from "@/lib/stages"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

// 01.03 Projects · Open episode overview
export default function EpisodePage({ params }: PageProps<"/episodes/[id]">) {
  return (
    <Suspense>
      <Overview params={params} />
    </Suspense>
  )
}

const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })

async function Overview({ params }: { params: Promise<{ id: string }> }) {
  const pilot = getPilot((await params).id)
  if (!pilot) notFound()
  const { episode, studio } = pilot
  const id = episode.id
  const done = doneStages(pilot)
  const summary = stageSummaries(pilot)
  const next = nextStep(pilot)
  const stages = STAGES.filter((s) => s.slug)

  return (
    <main className="flex flex-1 gap-8 py-8 pr-8 pl-[84px]">
      <section aria-label="Strip" className="flex w-[220px] shrink-0 flex-col gap-2">
        <h2 className="text-xs font-medium text-muted-foreground">Strip</h2>
        {/* The whole episode in reading order, scrollable; capped to the window like the mockup's column. */}
        <div className="flex max-h-[calc(100vh-200px)] flex-col gap-3 overflow-y-auto border border-border bg-white p-3">
          {episode.panels.map((p) => (
            <Image
              key={p.id}
              src={panelImage(p)}
              alt={`Panel ${p.number}: ${p.script.action}`}
              width={p.size.width}
              height={p.size.height}
              sizes="196px"
              className={cn("w-full outline outline-1 -outline-offset-[0.5px] outline-[#76716e]", p.gapBefore && "mt-6")}
            />
          ))}
        </div>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button asChild variant="outline" size="lg" className="w-fit">
              <a href={`/share/${id}`} target="_blank" rel="noreferrer">
                Read as a reader <ArrowUpRight />
              </a>
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">Opens the episode as test readers see it, in a new tab</TooltipContent>
        </Tooltip>
      </section>

      <div className="flex min-w-0 flex-1 flex-col gap-5">
        <header className="flex flex-col gap-1.5">
          <h1 className="text-[28px] tracking-[-0.45px]">
            <PilotName id={episode.id} series={episode.series} /> · Episode {episode.episodeNumber}
          </h1>
          <p className="text-sm text-muted-foreground">
            {studio.story.tagline} {studio.story.genre} · {episode.panels.length} panels · {episode.scenes.length} scenes
          </p>
        </header>

        <section
          aria-labelledby="next-step"
          className="flex items-center justify-between gap-4 rounded-xl border border-ai-foreground bg-card p-5 shadow-card"
        >
          <div className="flex flex-col gap-1">
            <p className="font-mono text-[11px] tracking-[0.35px] text-muted-foreground uppercase">Next step</p>
            <h2 id="next-step" className="text-[17px]">{next.title}</h2>
            <p className="text-[13px] text-muted-foreground">{next.body}</p>
          </div>
          <Button size="lg" asChild>
            <Link href={stageHref(id, next.slug)}>{next.slug === "test" ? "Go to Test" : next.action}</Link>
          </Button>
        </section>

        <ol data-tour="stages" aria-label="Stages" className="rounded-xl border border-border bg-card shadow-card">
          {stages.map((s, i) => {
            const isDone = done.includes(s.slug)
            return (
              <li key={s.slug} className="flex h-[52px] items-center gap-4 border-b border-border px-5 last:border-b-0">
                <span
                  className={cn(
                    "flex size-[22px] shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                    // Rev 1.3: stages still to do get the AI-blue ring and number; done stages are a plain filled dot.
                    isDone ? "bg-primary text-primary-foreground" : "border border-ai bg-card text-ai"
                  )}
                >
                  {isDone ? <Check className="size-3" strokeWidth={3} aria-label="Done" /> : i + 1}
                </span>
                <span className="w-[140px] shrink-0 text-sm font-medium">{s.label}</span>
                <span className="flex-1 text-[13px] text-muted-foreground">{s.slug === "decide" ? <DecisionLine episodeId={id} /> : summary[s.slug]}</span>
                <Link
                  href={stageHref(id, s.slug)}
                  // Rev 1.4: a bare chevron; the 24 px box keeps the click target usable around the 14 px icon.
                  className="-mr-[5px] flex size-6 items-center justify-center rounded-sm outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label={`Open ${s.label}`}
                >
                  <ChevronRight className="size-3.5" />
                </Link>
              </li>
            )
          })}
        </ol>
      </div>

      <aside className="flex w-[260px] shrink-0 flex-col gap-3">
        <h2 className="text-xs font-medium text-muted-foreground">Recent activity</h2>
        <ul className="flex flex-col gap-3">
          {studio.activity.map((a) => (
            <li key={a.at + a.text} className="flex flex-col gap-0.5 rounded-sm border border-border bg-card p-3">
              <span className="text-xs">{a.text}</span>
              <time dateTime={a.at} className="text-[11px] text-muted-foreground">{day.format(new Date(a.at))}</time>
            </li>
          ))}
        </ul>
      </aside>
    </main>
  )
}
