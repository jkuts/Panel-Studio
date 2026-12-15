"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { ArrowRight, FileText, Plus } from "lucide-react"
import type { ProjectCard } from "@/lib/pilot"
import { stageHref } from "@/lib/stages"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { NewPilotDialog } from "./new-pilot-dialog"

const FILTERS = [
  { value: "recent", label: "Recent" },
  { value: "in-progress", label: "In progress" },
  { value: "in-test", label: "In test" },
  { value: "decided", label: "Decided" },
] as const
type Filter = (typeof FILTERS)[number]["value"]

export function ProjectBrowser({ cards }: { cards: ProjectCard[] }) {
  const [filter, setFilter] = useState<Filter>("recent")
  const [creating, setCreating] = useState(false)
  const shown = filter === "recent" ? cards : cards.filter((c) => c.filter === filter)

  return (
    <main className="flex flex-1 flex-col">
      <div className="flex h-[76px] items-center justify-between px-[76px] pt-4">
        <div className="flex items-center gap-6">
          <h1 className="text-base font-semibold">Projects</h1>
          <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)}>
            <TabsList aria-label="Filter pilots" className="bg-transparent">
              {FILTERS.map((f) => (
                <TabsTrigger key={f.value} value={f.value}>{f.label}</TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
        <Button onClick={() => setCreating(true)}>
          <Plus /> New pilot
        </Button>
      </div>

      <div className="grid grid-cols-3 items-start gap-6 px-[76px] pt-4 pb-12">
        {shown.map((c) => (
          <article
            key={c.id}
            className="group relative overflow-hidden rounded-lg border border-border bg-card transition-colors focus-within:border-primary hover:border-primary"
          >
            <Image
              src={c.cover.src}
              alt=""
              width={c.cover.width}
              height={c.cover.height}
              sizes="400px"
              className="h-[208px] w-full border-b border-border object-cover"
            />
            <div className="flex flex-col items-center gap-2 px-4 py-[11px]">
              <h2 className="flex w-full items-center gap-[7px] text-[13px] font-semibold">
                <FileText className="size-3.5 shrink-0 text-muted-foreground" />
                {/* The whole card opens the pilot; the action button below sits above this link. */}
                <Link href={`/episodes/${c.id}`} className="outline-none after:absolute after:inset-0">
                  {c.title}
                </Link>
              </h2>
              <p className="w-full text-xs text-muted-foreground">{c.status}</p>
              <p className="w-full text-[11px] text-muted-foreground">{c.meta}</p>
              <Button variant="outline" size="xs" className="relative z-10" asChild>
                <Link href={stageHref(c.id, c.action.slug)}>
                  <ArrowRight /> {c.action.label}
                </Link>
              </Button>
            </div>
          </article>
        ))}

        {filter === "recent" ? (
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="flex h-[324px] flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border text-sm font-medium transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Plus className="size-5 text-muted-foreground" />
            New pilot
          </button>
        ) : (
          shown.length === 0 && (
            <p className="col-span-3 py-16 text-center text-xs text-muted-foreground">
              No pilots {FILTERS.find((f) => f.value === filter)!.label.toLowerCase()}.
            </p>
          )
        )}
      </div>

      <NewPilotDialog open={creating} onOpenChange={setCreating} />
    </main>
  )
}
