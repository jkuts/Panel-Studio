"use client"

import Image from "next/image"
import Link from "next/link"
import { useRef, useState } from "react"
import { Ellipsis, FileText, Pencil, Plus, Trash2 } from "lucide-react"
import type { ProjectCard } from "@/lib/pilot"
import { useDeletedPilots, usePilotName } from "@/lib/pilot-name"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
  const [deleted, setDeleted] = useDeletedPilots()
  const kept = cards.filter((c) => !deleted.includes(c.id))
  const shown = filter === "recent" ? kept : kept.filter((c) => c.filter === filter)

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
      <p className="px-[76px] text-xs text-muted-foreground">
        Demo: every stage runs on ready-made results for the pilot <i>Margin Notes</i>. Live AI rendering is off, and your edits are saved in this browser only. All art is an AI prototype, not final art.
      </p>

      {/* Cards stay at the design size (280 × 262); the grid wraps instead of stretching them. */}
      <div className="flex flex-wrap items-start gap-6 px-[76px] pt-4 pb-12">
        {shown.map((c) => (
          <ProjectCardItem key={c.id} card={c} onDelete={() => setDeleted((d) => [...d, c.id])} />
        ))}

        {filter === "recent" ? (
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="flex h-[262px] w-[280px] flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border text-sm font-medium transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Plus className="size-5 text-muted-foreground" />
            New pilot
          </button>
        ) : (
          shown.length === 0 && (
            <p className="w-full py-16 text-center text-xs text-muted-foreground">
              No pilots {FILTERS.find((f) => f.value === filter)!.label.toLowerCase()}.
            </p>
          )
        )}
      </div>

      {deleted.length > 0 && (
        <p className="px-[76px] pb-12 text-xs text-muted-foreground">
          {deleted.length === 1 ? "1 demo pilot" : `${deleted.length} demo pilots`} deleted in this browser.{" "}
          <Button variant="link" size="xs" className="h-auto p-0" onClick={() => setDeleted([])}>
            Restore
          </Button>
        </p>
      )}

      <NewPilotDialog open={creating} onOpenChange={setCreating} />
    </main>
  )
}

function ProjectCardItem({ card: c, onDelete }: { card: ProjectCard; onDelete: () => void }) {
  const [name, setName] = usePilotName(c.id, c.series)
  const [dialog, setDialog] = useState<"rename" | "delete" | null>(null)
  const [draft, setDraft] = useState<string | null>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  // The menu item that opened the dialog is gone by the time it closes, so hand focus back to "•••".
  const refocus = (e: Event) => {
    e.preventDefault()
    trigger.current?.focus()
  }
  const title = `${name} · Ep. ${c.episodeNumber}`

  function remove() {
    // Drop everything this browser saved for the pilot, so a restore starts from the demo data.
    for (const key of Object.keys(localStorage)) if (key.startsWith("ps-") && key.endsWith(`:${c.id}`)) localStorage.removeItem(key)
    setDialog(null)
    onDelete()
  }

  return (
    <article data-tour="project-card" className="group relative h-[262px] w-[280px] overflow-hidden rounded-lg border border-border bg-card transition-colors focus-within:border-primary hover:border-primary">
      <Image
        src={c.cover.src}
        alt=""
        width={c.cover.width}
        height={c.cover.height}
        sizes="280px"
        className="h-[180px] w-full border-b border-border object-cover"
      />
      <div className="flex flex-col items-center gap-2 py-[11px] pr-14 pl-4">
        <h2 className="flex w-full items-center gap-[7px] text-[13px] font-semibold">
          <FileText className="size-3.5 shrink-0 text-muted-foreground" />
          {/* The whole card opens the pilot; the options button sits above this link. */}
          <Link href={`/episodes/${c.id}`} className="truncate outline-none after:absolute after:inset-0">
            {title}
          </Link>
        </h2>
        <p className="w-full text-xs text-muted-foreground">{c.status}</p>
        <p className="w-full text-[11px] text-muted-foreground">{c.meta}</p>
      </div>

      {/* Not modal: a modal menu that opens a dialog leaves the page unclickable after the dialog closes. */}
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button ref={trigger} variant="ghost" size="icon-sm" aria-label={`Options for ${title}`} className="absolute top-[191px] right-4 z-10 bg-muted">
            <Ellipsis />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => { setDraft(null); setDialog("rename") }}>
            <Pencil /> Rename
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onSelect={() => setDialog("delete")}>
            <Trash2 /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={dialog === "rename"} onOpenChange={(o) => !o && setDialog(null)}>
        <DialogContent onCloseAutoFocus={refocus}>
          <DialogHeader>
            <DialogTitle>Rename pilot</DialogTitle>
            <DialogDescription>The new name shows on Projects, in the top bar and on the overview.</DialogDescription>
          </DialogHeader>
          <form
            id={`rename-${c.id}`}
            className="flex flex-col gap-1.5"
            onSubmit={(e) => {
              e.preventDefault()
              const next = (draft ?? name).trim()
              if (!next) return
              setName(next === c.series ? "" : next)
              setDialog(null)
            }}
          >
            <Label htmlFor={`name-${c.id}`}>Working title</Label>
            <Input id={`name-${c.id}`} required value={draft ?? name} onChange={(e) => setDraft(e.target.value)} autoFocus />
          </form>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog(null)}>Cancel</Button>
            <Button type="submit" form={`rename-${c.id}`}>Rename</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={dialog === "delete"} onOpenChange={(o) => !o && setDialog(null)}>
        <DialogContent onCloseAutoFocus={refocus}>
          <DialogHeader>
            <DialogTitle>Delete {title}?</DialogTitle>
            <DialogDescription>
              It disappears from Projects, and every change you made to it in this browser is lost. This is a demo
              pilot, so you can restore its original version from Projects.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog(null)}>Cancel</Button>
            <Button variant="destructive" onClick={remove}>Delete pilot</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </article>
  )
}
