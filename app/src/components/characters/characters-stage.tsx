"use client"

import Image from "next/image"
import { useState } from "react"
import { CircleCheck, FileText, ImagePlus, Loader2, Sparkles, Trash2, UserRound } from "lucide-react"
import { useStored } from "@/lib/stored"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { selectableVariants } from "@/components/studio/selectable"
import { ProposalFrame } from "@/components/studio/proposal-frame"
import type { CastData, CastEdits, CastMember, Draft, Facts } from "./types"

const NO_EDITS: CastEdits = {}
const card = "rounded-xl border border-border bg-card shadow-card"
type View = "bible" | "edit" | "sheet"
const NEEDS_LIVE = "Rendering new art needs the live version with ComfyUI. The demo can't make new images."

export function CharactersStage({ data }: { data: CastData }) {
  const [edits, setEdits] = useStored<CastEdits>(`ps-cast:${data.episodeId}`, NO_EDITS)
  const [selected, setSelected] = useState(data.cast[0]?.id ?? "")
  const [view, setView] = useState<View>("bible")
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  const [finding, setFinding] = useState(false)
  const [adding, setAdding] = useState(false)
  const [notice, setNotice] = useState("")

  const removed = new Set(edits.removed ?? [])
  const cast = data.cast.filter((c) => !removed.has(c.id)).map((c) => withSheet({ ...c, facts: { ...c.facts, ...edits.facts?.[c.id] } }, edits.sheets?.[c.id]))
  const drafts = edits.drafts ?? []
  const open = data.suggestions.filter((s) => !edits.suggestions?.[s.id])
  const member = cast.find((c) => c.id === selected)
  const draft = drafts.find((d) => d.id === selected)

  const select = (id: string, v: View = "bible") => {
    setSelected(id)
    setView(v)
    setConfirmDelete(null)
    setNotice("")
  }
  const remove = (id: string) => {
    const isDraft = drafts.some((d) => d.id === id)
    // A deleted script suggestion goes back to the list of suggestions.
    setEdits((e) =>
      isDraft
        ? { ...e, drafts: e.drafts?.filter((d) => d.id !== id), suggestions: Object.fromEntries(Object.entries(e.suggestions ?? {}).filter(([k]) => k !== id)) }
        : { ...e, removed: [...(e.removed ?? []), id] }
    )
    setConfirmDelete(null)
    const next = cast.find((c) => c.id !== id)?.id ?? ""
    setSelected(next)
    setView("bible")
  }
  const addDrafts = (list: Draft[], message: string) => {
    setEdits((e) => ({
      ...e,
      drafts: [...(e.drafts ?? []), ...list],
      suggestions: { ...e.suggestions, ...Object.fromEntries(list.filter((d) => d.from === "script").map((d) => [d.id, "added" as const])) },
    }))
    if (list[0]) select(list[0].id)
    setNotice(message)
  }

  return (
    <main className="flex h-[calc(100vh-60px)] gap-6 overflow-hidden p-6 pl-[76px]">
      <section aria-labelledby="cast-title" className="flex w-[300px] shrink-0 flex-col gap-2.5 overflow-y-auto pb-2">
        <div className="flex items-center justify-between">
          <h1 id="cast-title" className="text-base font-semibold">Cast</h1>
          <div className="flex gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon-sm" className="rounded-sm border" onClick={() => setFinding(true)} aria-label="Find characters in the script">
                  <Sparkles />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Find characters in the script</TooltipContent>
            </Tooltip>
            <Button variant="outline" size="sm" onClick={() => setAdding(true)}>Add character</Button>
          </div>
        </div>
        <p className="text-[11px] text-muted-foreground">Add characters manually or find them in the approved script. Dashed cards are suggestions.</p>
        <h2 className="pt-1.5 type-label text-muted-foreground">Characters</h2>

        <ul className="flex flex-col gap-2.5">
          {cast.map((c) => (
            <li key={c.id} className="flex flex-col gap-2">
              <CastCard
                name={c.name}
                sub={c.facts.role}
                status="Approved"
                avatar={c.avatar}
                selected={selected === c.id}
                onSelect={() => select(c.id)}
                onDelete={() => setConfirmDelete(c.id)}
              />
              {confirmDelete === c.id && <DeleteConfirm name={c.name} panels={c.panels.length} onCancel={() => setConfirmDelete(null)} onDelete={() => remove(c.id)} />}
            </li>
          ))}
          {drafts.map((d) => (
            <li key={d.id} className="flex flex-col gap-2">
              <CastCard
                name={d.name}
                sub={d.role || (d.from === "script" ? `${d.panels.length} ${d.panels.length === 1 ? "panel" : "panels"} · added from script` : "Added by you")}
                status="Draft"
                selected={selected === d.id}
                onSelect={() => select(d.id)}
                onDelete={() => setConfirmDelete(d.id)}
              />
              {confirmDelete === d.id && <DeleteConfirm name={d.name} panels={d.panels.length} onCancel={() => setConfirmDelete(null)} onDelete={() => remove(d.id)} />}
            </li>
          ))}
          {open.map((s) => (
            <li key={s.id} className="flex items-center gap-2.5 rounded-sm border border-dashed border-border bg-card p-2">
              <span className="size-[30px] shrink-0 rounded-xs bg-muted" aria-hidden />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-[13px]">{s.name}</span>
                <span className="text-[11px] text-muted-foreground">
                  {s.panels.length} {s.panels.length === 1 ? "panel" : "panels"} · from script
                </span>
              </span>
              <Button variant="outline" size="xs" onClick={() => addDrafts([fromSuggestion(s)], `${s.name} was added to the cast from the approved script.`)}>Add</Button>
              <Button variant="outline" size="xs" onClick={() => setEdits((e) => ({ ...e, suggestions: { ...e.suggestions, [s.id]: "declined" } }))}>Not needed</Button>
            </li>
          ))}
        </ul>

        {(removed.size > 0 || Object.values(edits.suggestions ?? {}).includes("declined")) && (
          <p className="text-[11px] text-muted-foreground">
            {removed.size > 0 && `${removed.size} removed. `}
            <Button variant="link" size="xs" className="h-auto p-0" onClick={() => setEdits((e) => ({ ...e, removed: [], suggestions: Object.fromEntries(Object.entries(e.suggestions ?? {}).filter(([, v]) => v !== "declined")) }))}>
              Undo removals
            </Button>
          </p>
        )}
        <p className="rounded-sm border border-dashed border-border p-2.5 text-[11px] text-muted-foreground">
          New characters get an AI turnaround and expressions as a proposal; you approve them into the bible.
        </p>
      </section>

      <div className="flex min-w-0 flex-1 gap-6">
        {member ? (
          view === "edit" ? (
            <FactsForm
              key={member.id}
              member={member}
              onCancel={() => setView("bible")}
              onDelete={() => setConfirmDelete(member.id)}
              onSave={(facts) => {
                setEdits((e) => ({ ...e, facts: { ...e.facts, [member.id]: facts } }))
                setView("bible")
                setNotice(`${member.name}'s facts saved in this browser.`)
              }}
            />
          ) : view === "sheet" ? (
            <SheetHistory member={member} onBack={() => setView("bible")} />
          ) : (
            <Bible
              member={member}
              notice={notice}
              choice={edits.sheets?.[member.id]}
              onChoose={(choice) => {
                setEdits((e) => ({ ...e, sheets: { ...e.sheets, [member.id]: choice } }))
                setNotice("")
              }}
              onReset={() => {
                setEdits((e) => ({ ...e, sheets: Object.fromEntries(Object.entries(e.sheets ?? {}).filter(([k]) => k !== member.id)) }))
                setNotice("")
              }}
              onEdit={() => setView("edit")}
              onSheet={() => setView("sheet")}
            />
          )
        ) : draft ? (
          <DraftView
            key={draft.id}
            draft={draft}
            notice={notice}
            onSave={(patch) => {
              setEdits((e) => ({ ...e, drafts: e.drafts?.map((d) => (d.id === draft.id ? { ...d, ...patch } : d)) }))
              setNotice(`${patch.name ?? draft.name} saved in this browser.`)
            }}
            onDelete={() => setConfirmDelete(draft.id)}
          />
        ) : (
          <section className={cn(card, "flex flex-1 items-center justify-center text-xs text-muted-foreground")}>Choose a character.</section>
        )}
      </div>

      <FindDialog
        open={finding}
        onOpenChange={setFinding}
        suggestions={open}
        inCast={cast.map((c) => c.name)}
        onAdd={(ids) => {
          const list = open.filter((s) => ids.includes(s.id)).map(fromSuggestion)
          if (list.length) addDrafts(list, `${list.map((d) => d.name).join(", ")} ${list.length === 1 ? "was" : "were"} added to the cast from the approved script.`)
        }}
      />
      <AddDialog
        open={adding}
        onOpenChange={setAdding}
        onCreate={(d) => addDrafts([d], `${d.name} was added to the cast as a draft.`)}
      />
    </main>
  )
}

/** Applies a used sheet proposal: it becomes the current turnaround, with its expressions. */
function withSheet(c: CastMember, choice: "used" | "kept" | undefined): CastMember {
  const p = c.proposal
  if (!p || choice !== "used") return c
  return {
    ...c,
    avatar: p.expressions.find((e) => e.name === "Neutral")?.image ?? c.avatar,
    turnaround: { src: p.sheet.image, width: 900, height: 600 },
    expressions: p.expressions,
    expressionsNote: p.expressionsNote,
    sheet: [
      ...c.sheet.map((v) => (v.status === "current" ? { ...v, status: "superseded" as const, note: `Replaced by ${p.sheet.label.toLowerCase()} in this browser.` } : v)),
      { ...p.sheet, status: "current" as const, note: "Approved in this browser. Current reference." },
    ],
  }
}

const fromSuggestion = (s: CastData["suggestions"][number]): Draft => ({ id: s.id, name: s.name, role: "", brief: s.why, from: "script", panels: s.panels })

function CastCard({
  name,
  sub,
  status,
  avatar,
  selected,
  onSelect,
  onDelete,
}: {
  name: string
  sub: string
  status: "Approved" | "Draft"
  avatar?: string
  selected: boolean
  onSelect: () => void
  onDelete: () => void
}) {
  return (
    <div className={cn(selectableVariants({ selected }), "group relative flex items-center gap-3 p-2.5")}>
      <span className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xs border border-border bg-card">
        {avatar ? <Image src={avatar} alt="" width={56} height={56} className="size-full object-cover" /> : <UserRound className="size-5 text-muted-foreground/60" />}
      </span>
      <button type="button" onClick={onSelect} aria-current={selected || undefined} className="flex min-w-0 flex-1 flex-col gap-0.5 text-left outline-none after:absolute after:inset-0 after:rounded-sm focus-visible:after:ring-2 focus-visible:after:ring-ring">
        <span className="text-[13px]">{name}</span>
        <span className="text-[11px] text-muted-foreground">{sub}</span>
      </button>
      <span className="rounded-full bg-card px-2 py-0.5 text-[11px]">{status}</span>
      <Button variant="ghost" size="icon-xs" className="relative z-10 opacity-0 group-focus-within:opacity-100 group-hover:opacity-100" onClick={onDelete} aria-label={`Delete ${name}`}>
        <Trash2 />
      </Button>
    </div>
  )
}

function DeleteConfirm({ name, panels, onCancel, onDelete }: { name: string; panels: number; onCancel: () => void; onDelete: () => void }) {
  return (
    <div role="alertdialog" aria-labelledby="delete-title" className="flex flex-col gap-2 rounded-sm border border-foreground bg-card p-3">
      <p id="delete-title" className="text-[13px]">Delete {name}?</p>
      <p className="text-[11px] text-muted-foreground">
        {panels ? `Appears in ${panels} ${panels === 1 ? "panel" : "panels"}. ` : ""}
        The facts and sheet are removed; panels keep their art but lose the link. You can undo this.
      </p>
      <div className="flex justify-end gap-2">
        <Button variant="outline" size="xs" onClick={onCancel} autoFocus>Cancel</Button>
        <Button variant="destructive" size="xs" onClick={onDelete}>Delete</Button>
      </div>
    </div>
  )
}

function Swatches({ palette }: { palette: CastMember["palette"] }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {palette.map((p) => (
        <li key={p.part}>
          <Tooltip>
            <TooltipTrigger asChild>
              <span tabIndex={0} className="block size-7 rounded-xs border border-border" style={{ background: p.hex }} aria-label={`${p.part} ${p.hex}`} />
            </TooltipTrigger>
            <TooltipContent>{p.part} · {p.hex}</TooltipContent>
          </Tooltip>
        </li>
      ))}
    </ul>
  )
}

// 03.07 Characters · View approved character bible
function Bible({
  member,
  notice,
  choice,
  onChoose,
  onReset,
  onEdit,
  onSheet,
}: {
  member: CastMember
  notice: string
  choice: "used" | "kept" | undefined
  onChoose: (choice: "used" | "kept") => void
  onReset: () => void
  onEdit: () => void
  onSheet: () => void
}) {
  const f = member.facts
  const rows: [string, string | null][] = [["Role", f.role], ["Age", f.age], ["Voice", f.voice], ["Hair", f.hair], ["Outfit", f.outfit]]
  return (
    <section aria-labelledby="char-name" className={cn(card, "flex min-w-0 flex-1 flex-col gap-5 overflow-y-auto p-5")}>
      <header className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="char-name" className="text-2xl font-semibold tracking-[-0.45px]">{member.name}</h2>
          <p className="text-[13px] text-muted-foreground">{member.summary}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="lg" onClick={onEdit}>Edit facts</Button>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="lg" aria-disabled className="text-muted-foreground">New expression</Button>
            </TooltipTrigger>
            <TooltipContent className="max-w-[260px]">{NEEDS_LIVE}</TooltipContent>
          </Tooltip>
        </div>
      </header>
      {notice && <p role="status" className="-mt-2 text-xs text-muted-foreground">{notice}</p>}
      {member.proposal && !choice && <SheetProposal name={member.name} proposal={member.proposal} onChoose={onChoose} />}
      {member.proposal && choice && (
        <p className="-mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
          {choice === "used" ? `Using ${member.proposal.sheet.label.toLowerCase()}, the AI proposal you approved. Panels already drawn keep their art. Saved in this browser.` : `You kept the current sheet. The ${member.proposal.sheet.label.toLowerCase()} proposal is set aside.`}
          <Button variant="link" size="xs" className="h-auto p-0" onClick={onReset}>{choice === "used" ? "Undo" : "Review it again"}</Button>
        </p>
      )}

      <div data-tour="character-sheet" className="flex gap-4">
        <figure className="flex w-[420px] shrink-0 flex-col gap-1.5">
          <Image
            src={member.turnaround.src}
            alt={`${member.name} turnaround: front, side and back`}
            width={member.turnaround.width}
            height={member.turnaround.height}
            sizes="420px"
            className="rounded-xs border border-border"
          />
          <figcaption className="flex items-center justify-between text-[11px] text-muted-foreground">
            Turnaround · {member.sheet.find((v) => v.status === "current")?.label}
            <Button variant="link" size="xs" className="h-auto p-0" onClick={onSheet}>Sheet history</Button>
          </figcaption>
        </figure>
        <div className="flex flex-col gap-4">
          <dl className="grid grid-cols-[78px_1fr] gap-x-2 gap-y-2 text-xs">
            {rows.filter(([, v]) => v).map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-muted-foreground">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-col gap-2">
            <h3 className="text-xs text-muted-foreground">Palette</h3>
            <Swatches palette={member.palette} />
          </div>
        </div>
      </div>

      <div data-tour="character-sheet" className="flex flex-col gap-2.5">
        <h3 className="text-[13px]">Expressions</h3>
        <ul className="flex flex-wrap gap-2.5">
          {member.expressions.map((e) => (
            <li key={e.name} className="flex w-[90px] flex-col items-center gap-1">
              <Image src={e.image} alt={`${member.name}, ${e.name.toLowerCase()}`} width={90} height={90} className="size-[90px] rounded-xs border border-border object-cover" />
              <span className="text-[11px] text-muted-foreground">{e.name}</span>
            </li>
          ))}
        </ul>
        <p className="text-[11px] text-muted-foreground">{member.expressionsNote}</p>
      </div>

      <div className="flex flex-col gap-2.5">
        <h3 className="text-[13px]">Appears in {member.panels.length} {member.panels.length === 1 ? "panel" : "panels"}</h3>
        <ul className="flex flex-wrap gap-1.5">
          {member.panels.map((n) => (
            <li key={n} className="flex size-12 items-center justify-center rounded-xs border border-border bg-muted text-xs text-muted-foreground">{n}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}

// A new sheet and expressions from ComfyUI. Proposal until the creator uses it.
function SheetProposal({ name, proposal, onChoose }: { name: string; proposal: NonNullable<CastMember["proposal"]>; onChoose: (choice: "used" | "kept") => void }) {
  return (
    <section aria-labelledby="proposal-title" data-tour="sheet-proposal" className="flex flex-col gap-3 rounded-sm border border-dashed border-border-strong p-4">
      <header className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h3 id="proposal-title" className="flex items-center gap-2 text-[15px] font-semibold">
            New sheet for {name} <Badge variant="ai">AI proposal</Badge>
          </h3>
          <p className="max-w-[560px] text-[11px] text-muted-foreground">{proposal.sheet.made}. {`It isn't ${name}'s reference until you use it.`}</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button variant="outline" size="lg" onClick={() => onChoose("kept")}>Keep current</Button>
          <Button size="lg" onClick={() => onChoose("used")}>Use this sheet</Button>
        </div>
      </header>
      <div className="flex gap-4">
        <ProposalFrame className="w-[420px] shrink-0 bg-white">
          <Image src={proposal.sheet.image} alt={`${name} turnaround, ${proposal.sheet.label.toLowerCase()}: front, side and back`} width={900} height={600} sizes="420px" />
        </ProposalFrame>
        <ul className="grid grid-cols-4 content-start gap-2">
          {proposal.expressions.map((e) => (
            <li key={e.name} className="flex flex-col items-center gap-1">
              <ProposalFrame className="size-[72px] bg-white">
                <Image src={e.image} alt={`${name}, ${e.name.toLowerCase()}, proposed`} width={72} height={72} className="size-full object-cover" />
              </ProposalFrame>
              <span className="text-[11px] text-muted-foreground">{e.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

const FIELDS: { key: keyof Facts; label: string; wide?: boolean }[] = [
  { key: "role", label: "Role" },
  { key: "age", label: "Age" },
  { key: "hair", label: "Hair" },
  { key: "outfit", label: "Outfit" },
  { key: "voice", label: "Voice", wide: true },
]

// 03.01 Characters · Review the cast (facts form)
function FactsForm({ member, onCancel, onDelete, onSave }: { member: CastMember; onCancel: () => void; onDelete: () => void; onSave: (f: Partial<Facts>) => void }) {
  const [draft, setDraft] = useState(member.facts)
  return (
    <form
      aria-labelledby="facts-title"
      className={cn(card, "flex min-w-0 flex-1 flex-col gap-3 overflow-y-auto p-5")}
      onSubmit={(e) => {
        e.preventDefault()
        onSave(draft)
      }}
    >
      <header className="flex items-start justify-between">
        <h2 id="facts-title" className="text-2xl font-semibold tracking-[-0.45px]">{member.name}</h2>
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="lg" onClick={onCancel}>Cancel</Button>
          <Button type="submit" size="lg">Save facts</Button>
        </div>
      </header>
      <p className="text-xs text-muted-foreground">Facts go into every render of {member.name}. Write them like notes to an artist.</p>
      <div className="grid grid-cols-2 gap-x-3 gap-y-3">
        {FIELDS.map((f) => (
          <div key={f.key} className={cn("flex flex-col gap-1.5", f.wide && "col-span-2")}>
            <Label htmlFor={`fact-${f.key}`}>{f.label}</Label>
            <Input id={`fact-${f.key}`} value={draft[f.key] ?? ""} onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })} className="h-9" />
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-2">
        <Label>Palette</Label>
        <Swatches palette={member.palette} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label>Lines in the script</Label>
        <ul className="flex flex-col gap-1 px-2.5 pt-1 text-xs text-muted-foreground">
          {member.lines.map((l, i) => (
            <li key={i}>“{l.text}” · panel {l.panel}</li>
          ))}
        </ul>
      </div>
      <div className="mt-auto pt-4">
        <Button type="button" variant="outline" size="lg" onClick={onDelete}>Delete character</Button>
      </div>
    </form>
  )
}

// 03.06, adapted: the approved sheet's history. The demo shows real past versions, not new variants.
function SheetHistory({ member, onBack }: { member: CastMember; onBack: () => void }) {
  const current = member.sheet.find((v) => v.status === "current")!
  return (
    <>
      <section aria-labelledby="sheet-title" className={cn(card, "flex min-w-0 flex-1 flex-col gap-3 overflow-y-auto p-5")}>
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h2 id="sheet-title" className="text-2xl font-semibold tracking-[-0.45px]">{member.name}</h2>
            <Badge variant="ai">Turnaround · {member.sheet.length} versions</Badge>
          </div>
          <Button variant="outline" size="lg" onClick={onBack}>Back to the bible</Button>
        </header>
        <p className="text-xs text-muted-foreground">The current version keeps {member.name} on-model in every panel. Older versions stay for reference.</p>
        <ul className="grid grid-cols-2 gap-3">
          {member.sheet.map((v) => (
            <li key={v.id} className={cn("flex flex-col gap-2 rounded-sm border p-2.5", v.status === "current" ? "border-primary bg-ai-soft" : "border-dashed border-border")}>
              <p className="flex items-center justify-between text-[13px]">
                {v.label}
                <Badge variant={v.status === "current" ? "info" : "secondary"}>{v.status === "current" ? "Current" : "Replaced"}</Badge>
              </p>
              <Image src={v.image} alt={`${member.name} turnaround, ${v.label.toLowerCase()}`} width={900} height={600} sizes="400px" className="rounded-xs border border-border bg-white object-contain" />
              <p className="text-[11px] text-muted-foreground">{v.note}</p>
            </li>
          ))}
        </ul>
      </section>
      <aside aria-labelledby="made-from" className={cn(card, "flex w-[240px] shrink-0 flex-col gap-3 p-4")}>
        <h2 id="made-from" className="text-sm">Made from</h2>
        <p className="text-[11px] text-muted-foreground">What the current version was made with.</p>
        {[
          ["Facts", "Role, hair, outfit, voice"],
          ["Palette", `${member.palette.length} colours`],
          ["Made with", current.made],
          ["Approved", new Date(current.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })],
        ].map(([k, v]) => (
          <div key={k} className="flex flex-col gap-0.5">
            <p className="type-label text-muted-foreground">{k}</p>
            <p className="text-xs">{v}</p>
          </div>
        ))}
      </aside>
    </>
  )
}

// 03.05 / 03.07b: a new character without art yet.
function DraftView({ draft, notice, onSave, onDelete }: { draft: Draft; notice: string; onSave: (d: Partial<Draft>) => void; onDelete: () => void }) {
  const [form, setForm] = useState({ name: draft.name, role: draft.role, brief: draft.brief })
  const dirty = form.name !== draft.name || form.role !== draft.role || form.brief !== draft.brief
  return (
    <section aria-labelledby="draft-name" className={cn(card, "flex min-w-0 flex-1 flex-col gap-4 overflow-y-auto p-5")}>
      <header className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="draft-name" className="flex items-center gap-2.5 text-2xl font-semibold tracking-[-0.45px]">
            {draft.name} <Badge variant="secondary">Draft</Badge>
          </h2>
          <p className="text-[13px] text-muted-foreground">
            {draft.panels.length ? `Appears in ${draft.panels.length} ${draft.panels.length === 1 ? "panel" : "panels"}` : draft.role || "Added by you"}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="lg" disabled={!dirty || !form.name.trim()} onClick={() => onSave(form)}>Save facts</Button>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button size="lg" aria-disabled className="opacity-60">Generate AI proposal</Button>
            </TooltipTrigger>
            <TooltipContent className="max-w-[260px]">{NEEDS_LIVE}</TooltipContent>
          </Tooltip>
        </div>
      </header>
      {notice && (
        <p role="status" className="flex items-center gap-2.5 rounded-sm border border-border bg-muted px-3 py-2.5 text-[13px]">
          <CircleCheck className="size-4" /> {notice}
        </p>
      )}
      <div className="flex gap-5">
        <div className="flex h-[230px] w-[420px] shrink-0 flex-col items-center justify-center gap-1.5 rounded-xl border border-border text-center">
          <ImagePlus className="size-5 text-muted-foreground/60" />
          <p className="text-sm">No character sheet yet</p>
          <p className="text-xs text-muted-foreground">Generate turnaround views and expressions for review.</p>
        </div>
        <div className="flex flex-1 flex-col gap-3">
          {(["name", "role"] as const).map((k) => (
            <div key={k} className="flex flex-col gap-1.5">
              <Label htmlFor={`draft-${k}`}>{k === "name" ? "Name" : "Role in the story"}</Label>
              <Input id={`draft-${k}`} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className="h-9" />
            </div>
          ))}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="draft-brief">Character brief</Label>
            <Textarea id="draft-brief" value={form.brief} onChange={(e) => setForm({ ...form, brief: e.target.value })} />
          </div>
        </div>
      </div>
      <div className="mt-auto pt-4">
        <Button variant="outline" size="lg" onClick={onDelete}>Delete character</Button>
      </div>
    </section>
  )
}

// 03.02 → 03.03 → 03.04: find characters in the approved script (a pre-made demo result).
function FindDialog({
  open,
  onOpenChange,
  suggestions,
  inCast,
  onAdd,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  suggestions: CastData["suggestions"]
  inCast: string[]
  onAdd: (ids: string[]) => void
}) {
  const [step, setStep] = useState<"start" | "finding" | "review">("start")
  const [picked, setPicked] = useState<string[]>([])
  const close = (o: boolean) => {
    onOpenChange(o)
    if (!o) setStep("start")
  }
  const find = () => {
    setStep("finding")
    setPicked(suggestions.map((s) => s.id))
    // shortcut: replays the pre-made suggestions; the live version reads the script with the model
    setTimeout(() => setStep((s) => (s === "finding" ? "review" : s)), 1300)
  }
  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="sm:max-w-[512px]">
        {step === "start" && (
          <>
            <DialogHeader>
              <DialogTitle>Create from script</DialogTitle>
              <DialogDescription>Find characters in the approved script for this episode.</DialogDescription>
            </DialogHeader>
            <div className="flex items-center gap-3 rounded-sm border border-border p-3.5">
              <FileText className="size-5" />
              <div>
                <p className="text-[13px]">Margin Notes · Episode 1</p>
                <p className="text-xs text-muted-foreground">Approved script</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">You&apos;ll review the suggestions before anyone is added.</p>
            <DialogFooter>
              <Button variant="outline" onClick={() => close(false)}>Cancel</Button>
              <Button variant="ai" onClick={find}><Sparkles /> Find characters</Button>
            </DialogFooter>
          </>
        )}
        {step === "finding" && (
          <>
            <DialogHeader>
              <DialogTitle>Finding characters</DialogTitle>
              <DialogDescription>Checking the script for characters and comparing them with the cast.</DialogDescription>
            </DialogHeader>
            <p role="status" className="flex items-center justify-center gap-2.5 py-10 text-[13px]">
              <Loader2 className="size-4 animate-spin" /> Reading the approved script…
            </p>
            <DialogFooter>
              <Button variant="outline" onClick={() => setStep("start")}>Cancel</Button>
            </DialogFooter>
          </>
        )}
        {step === "review" && (
          <>
            <DialogHeader>
              <DialogTitle>Review character suggestions</DialogTitle>
              <DialogDescription>Choose which characters to add to the cast.</DialogDescription>
            </DialogHeader>
            {suggestions.length ? (
              <ul className="flex flex-col gap-2">
                {suggestions.map((s) => (
                  <li key={s.id}>
                    <label className="flex cursor-pointer items-start gap-3 rounded-sm border border-dashed border-border p-3">
                      <Checkbox
                        className="mt-0.5"
                        checked={picked.includes(s.id)}
                        onCheckedChange={(v) => setPicked((p) => (v ? [...p, s.id] : p.filter((x) => x !== s.id)))}
                      />
                      <span className="flex flex-1 flex-col gap-0.5">
                        <span className="text-[13px]">{s.name}</span>
                        <span className="text-xs text-muted-foreground">Appears in {s.panels.length} {s.panels.length === 1 ? "panel" : "panels"}. {s.why}</span>
                      </span>
                      <span className="text-[11px] text-muted-foreground">From script</span>
                    </label>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[13px]">No new characters found.</p>
            )}
            <p className="text-xs text-muted-foreground">{inCast.join(" and ")} {inCast.length === 1 ? "is" : "are"} already in the cast.</p>
            <DialogFooter>
              <Button variant="outline" onClick={() => close(false)}>Cancel</Button>
              <Button disabled={!picked.length} onClick={() => { onAdd(picked); close(false) }}>Add selected</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

// 03.07a Characters · Add a character manually
function AddDialog({ open, onOpenChange, onCreate }: { open: boolean; onOpenChange: (o: boolean) => void; onCreate: (d: Draft) => void }) {
  const [form, setForm] = useState({ name: "", role: "", brief: "" })
  return (
    <Dialog open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) setForm({ name: "", role: "", brief: "" }) }}>
      <DialogContent className="sm:max-w-[512px]">
        <DialogHeader>
          <DialogTitle>Add character</DialogTitle>
          <DialogDescription>Create a draft in the cast and build their character sheet.</DialogDescription>
        </DialogHeader>
        <form
          id="add-character"
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            onCreate({ id: `draft-${Date.now()}`, name: form.name.trim(), role: form.role.trim(), brief: form.brief.trim(), from: "creator", panels: [] })
            onOpenChange(false)
            setForm({ name: "", role: "", brief: "" })
          }}
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="new-name" className="text-xs text-foreground">Character name (required)</Label>
            <Input id="new-name" required className="h-9" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoFocus />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="new-role" className="text-xs text-foreground">Role in the story (optional)</Label>
            <Input id="new-role" className="h-9" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="new-brief" className="text-xs text-foreground">Character brief (optional)</Label>
            <Textarea id="new-brief" className="min-h-[76px] bg-muted" value={form.brief} onChange={(e) => setForm({ ...form, brief: e.target.value })} />
            <p className="text-[11px] text-muted-foreground">Add appearance, outfit, or personality details for the AI proposal.</p>
          </div>
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="submit" form="add-character" disabled={!form.name.trim()}>Create character</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
