"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { ArrowLeft, Check, FileText, RotateCcw, Sparkles, Trash2, Upload } from "lucide-react"
import type { PanelScript } from "@/lib/episode"
import { useStored } from "@/lib/stored"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { PanelRow, RowAction } from "./panel-row"
import { UploadDialog } from "./upload-dialog"
import { sourceText, type StoryData, type StoryEdits } from "./types"

const NO_EDITS: StoryEdits = {}
const KIND = { pacing: "Pacing", unclear: "Unclear beat", hook: "Weak hook" } as const
type Focus = { panels: string[]; note?: string; sentence?: number } | null
type ReplayStep = "source" | "proposing" | "proposal"

const card = "rounded-xl border border-border bg-card shadow-card"
const scrollToPanel = (number: number | undefined) =>
  number && document.getElementById(`panel-row-${number}`)?.scrollIntoView({ block: "center", behavior: "smooth" })

export function StoryStage({ data }: { data: StoryData }) {
  const [edits, setEdits] = useStored<StoryEdits>(`ps-story:${data.episodeId}`, NO_EDITS)
  const [view, setView] = useState<"script" | "matching">("script")
  const [reviewing, setReviewing] = useState(false)
  const [focus, setFocus] = useState<Focus>(null)
  const [replay, setReplay] = useState<ReplayStep | null>(null)
  const [status, setStatus] = useState("")
  const original = useMemo(() => sourceText(data), [data])

  const numberOf = useMemo(() => new Map(data.panels.map((p) => [p.id, p.number])), [data])
  const panels = data.panels.map((p) => ({ ...p, script: { ...p.script, ...edits.script?.[p.id] } }))
  const edited = new Set(Object.keys(edits.script ?? {}))
  const show = (f: Focus) => {
    setFocus(f)
    scrollToPanel(f ? numberOf.get(f.panels[0]) : undefined)
  }
  const saveScript = (id: string, patch: Partial<PanelScript>) => {
    setEdits((e) => ({ ...e, unapproved: true, script: { ...e.script, [id]: { ...e.script?.[id], ...patch } } }))
    setStatus(`Panel ${numberOf.get(id)} saved in this browser. Approve the script to use the change.`)
  }

  if (replay) {
    return (
      <Replay
        data={data}
        original={original.text}
        step={replay}
        setStep={setReplay}
        onExit={(msg) => {
          setReplay(null)
          setStatus(msg)
        }}
      />
    )
  }

  const left = reviewing ? (
    <ReviewPanel data={data} edits={edits} setEdits={setEdits} focus={focus} onShow={(f) => { setView("script"); show(f) }} onBack={() => setReviewing(false)} />
  ) : view === "matching" ? (
    <MatchingPanel data={data} focus={focus} onShow={show} />
  ) : (
    <SourcePanel
      key={edits.source ?? ""}
      saved={edits.source ?? original.text}
      original={original}
      reviewing={reviewing}
      onReview={() => setReviewing(true)}
      onSave={(source) => {
        setEdits((e) => ({ ...e, source: source === original.text ? undefined : source }))
        setStatus("Source text saved in this browser.")
      }}
      onSelectPanels={(ids) => show(ids.length ? { panels: ids } : null)}
    />
  )

  return (
    <main className="flex h-[calc(100vh-60px)] gap-6 overflow-hidden p-6 pl-[76px]">
      <div className="flex shrink-0 flex-col">
        {left}
      </div>

      <section aria-labelledby="script-title" className="flex min-w-0 flex-1 flex-col gap-3">
        <header className="flex items-center justify-between gap-4">
          <div className="flex flex-col gap-0.5">
            <h1 id="script-title" className="text-2xl font-semibold tracking-[-0.45px]">Panel script</h1>
            <p className="text-xs text-muted-foreground">
              {data.scenes.length} scenes · {data.panels.length} panels
              {edited.size > 0 && ` · ${edited.size} edited after the art`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Tabs value={view} onValueChange={(v) => { setView(v as typeof view); setReviewing(false); setFocus(null) }}>
              <TabsList aria-label="Script view">
                <TabsTrigger value="script">Script</TabsTrigger>
                <TabsTrigger value="matching">Matching</TabsTrigger>
              </TabsList>
            </Tabs>
            <Button variant="outline" size="lg" onClick={() => { setFocus(null); setReplay("source") }}>
              <RotateCcw /> Replay from the start
            </Button>
            {edits.unapproved ? (
              <Button size="lg" onClick={() => { setEdits((e) => ({ ...e, unapproved: false })); setStatus("Script approved.") }}>
                Approve script
              </Button>
            ) : (
              <Badge variant="success">Approved</Badge>
            )}
          </div>
        </header>
        <p role="status" className={cn("text-xs text-muted-foreground", !status && "sr-only")}>
          {status}
          {(edited.size > 0 || edits.source) && (
            <Button variant="link" size="xs" className="ml-1 h-auto p-0" onClick={() => { setEdits(NO_EDITS); setStatus("Your changes were undone.") }}>
              Undo all my changes
            </Button>
          )}
        </p>

        <div className="flex flex-col gap-3 overflow-y-auto pb-6">
          {data.scenes.map((scene) => (
            <section key={scene.id} aria-label={`Scene ${scene.number}`} className="shrink-0 overflow-hidden rounded-xl border border-border bg-card shadow-card">
              <h2 className="flex h-9 items-center bg-muted px-3 text-xs">
                Scene {scene.number} · {scene.title}
              </h2>
              <ol className="divide-y divide-border">
                {scene.panelIds.map((id) => {
                  const p = panels.find((x) => x.id === id)!
                  const from = data.sentences.filter((s) => s.panels.includes(id)).length
                  return (
                    // The last row follows the card's rounded bottom, so a highlighted row's ring isn't clipped at the corners.
                    <li key={id} data-tour={p.number <= 2 ? "story-panels" : undefined} className="last:*:rounded-b-[calc(var(--radius-xl)-1px)]">
                      <PanelRow
                        number={p.number}
                        script={p.script}
                        highlighted={!!focus?.panels.includes(id)}
                        onSelect={view === "matching" ? () => show({ panels: [id] }) : undefined}
                        edited={edited.has(id)}
                        onSave={(patch) => saveScript(id, patch)}
                        tags={
                          view === "matching" ? (
                            <button
                              type="button"
                              onClick={() => show({ panels: [id] })}
                              className="rounded-xs bg-muted px-1.5 py-0.5 text-[11px] outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              From {from} {from === 1 ? "sentence" : "sentences"}
                            </button>
                          ) : (
                            focus?.note && focus.panels.includes(id) && <Badge variant="ai">AI note</Badge>
                          )
                        }
                      />
                    </li>
                  )
                })}
              </ol>
            </section>
          ))}
        </div>
      </section>
    </main>
  )
}

// 02.06 / 02.05a: the creator's source text, editable, with upload and the AI review switch.
function SourcePanel({
  saved,
  original,
  reviewing,
  onReview,
  onSave,
  onSelectPanels,
}: {
  saved: string
  original: ReturnType<typeof sourceText>
  reviewing: boolean
  onReview: () => void
  onSave: (text: string) => void
  onSelectPanels: (ids: string[]) => void
}) {
  const [draft, setDraft] = useState(saved)
  const [uploading, setUploading] = useState(false)
  const matches = draft === original.text

  return (
    <section data-tour="story-source" aria-labelledby="source-title" className={cn(card, "flex w-[340px] flex-col gap-2.5 p-4")}>
      <div className="flex h-7 items-center justify-between">
        <h2 id="source-title" className="text-sm">Source text</h2>
        <div className="flex gap-1.5">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="icon-sm" className="rounded-sm border" onClick={() => setUploading(true)} aria-label="Upload a file">
                <Upload />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Upload a file</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={reviewing ? "default" : "outline"}
                size="icon-sm"
                className="rounded-sm border"
                aria-pressed={reviewing}
                onClick={onReview}
                aria-label="AI script review"
              >
                <Sparkles />
              </Button>
            </TooltipTrigger>
            <TooltipContent>AI script review</TooltipContent>
          </Tooltip>
        </div>
      </div>
      <Label htmlFor="source-text" className="text-xs text-foreground">Type or paste your text</Label>
      <Textarea
        id="source-text"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onSelect={(e) => {
          if (!matches) return
          const { selectionStart: a, selectionEnd: b } = e.currentTarget
          if (a === b) return onSelectPanels([])
          onSelectPanels([...new Set(original.spans.filter((s) => s.end > a && s.start < b).flatMap((s) => s.panels))])
        }}
        className="h-[481px] resize-none rounded-xl p-3 text-[13px] leading-[21px] shadow-card"
      />
      <p className="text-[11px] leading-[15px] text-muted-foreground">
        {matches
          ? "Edit directly in the text area. Select a passage to highlight its panels."
          : "Edited text isn't matched to panels. Save it to keep it with the pilot."}
      </p>
      <div className="flex justify-end gap-2">
        {draft !== saved && <Button variant="ghost" size="sm" onClick={() => setDraft(saved)}>Cancel</Button>}
        <Button variant="outline" size="sm" disabled={draft === saved} onClick={() => onSave(draft)}>Save text</Button>
      </div>
      <UploadDialog open={uploading} onOpenChange={setUploading} onText={setDraft} />
    </section>
  )
}

// 02.05: AI script review. Notes are proposals; the script only changes when the creator edits it.
function ReviewPanel({
  data,
  edits,
  setEdits,
  focus,
  onShow,
  onBack,
}: {
  data: StoryData
  edits: StoryEdits
  setEdits: (fn: (e: StoryEdits) => StoryEdits) => void
  focus: Focus
  onShow: (f: Focus) => void
  onBack: () => void
}) {
  const [running, setRunning] = useState(false)
  const [showDismissed, setShowDismissed] = useState(false)
  const isDismissed = (id: string, base: string) => edits.dismissed?.[id] ?? base === "dismissed"
  const open = data.notes.filter((n) => !isDismissed(n.id, n.status))
  const dismissed = data.notes.filter((n) => isDismissed(n.id, n.status))
  const numbers = (ids: string[]) => ids.map((id) => Number(id.slice(1)))
  const setDismissed = (id: string, v: boolean) => setEdits((e) => ({ ...e, dismissed: { ...e.dismissed, [id]: v } }))

  useEffect(() => {
    if (!running) return
    const t = setTimeout(() => setRunning(false), 1200)
    return () => clearTimeout(t)
  }, [running])

  return (
    <section
      aria-labelledby="review-title"
      className="flex h-full w-[400px] flex-col gap-3 rounded-xl border border-dashed border-border bg-card p-4 shadow-card"
    >
      <div className="flex items-center gap-2">
        <h2 id="review-title" className="text-sm">AI script review</h2>
        <Badge variant="ai">Suggestions</Badge>
        <Button variant="outline" size="sm" className="ml-auto" onClick={onBack}>
          <ArrowLeft /> Source text
        </Button>
      </div>
      <p className="text-[11px] text-muted-foreground">Notes only. Your script changes only when you edit it.</p>
      <div aria-busy={running} className="flex flex-col gap-3 overflow-y-auto [&>*]:shrink-0">
        {running
          ? [0, 1, 2].map((i) => <Skeleton key={i} className="h-28 rounded-xl" />)
          : [...open, ...(showDismissed ? dismissed : [])].map((n) => {
              const selected = focus?.note === n.id
              const off = isDismissed(n.id, n.status)
              const nums = numbers(n.panels)
              return (
                <article
                  key={n.id}
                  className={cn(
                    "flex flex-col gap-1.5 rounded-xl border bg-card p-3 shadow-card",
                    selected ? "border-primary" : "border-dashed border-border",
                    off && "opacity-60"
                  )}
                >
                  <p className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span className="type-label">{KIND[n.kind]}</span>
                    <span>{nums.length > 1 ? `Panels ${nums.join(", ")}` : `Panel ${nums[0]}`}</span>
                  </p>
                  <h3 className="text-xs">{n.title}</h3>
                  <p className="text-[11px] text-muted-foreground">{off && n.dismissedBecause ? `Dismissed: ${n.dismissedBecause}` : n.body}</p>
                  <div className="flex gap-1.5">
                    <Button variant="outline" size="xs" className="rounded-xs border" aria-pressed={selected} onClick={() => onShow(selected ? null : { panels: n.panels, note: n.id })}>
                      {selected ? "Hide" : "Show me"}
                    </Button>
                    <Button variant="outline" size="xs" className="rounded-xs border" onClick={() => setDismissed(n.id, !off)}>
                      {off ? "Restore" : "Dismiss"}
                    </Button>
                  </div>
                </article>
              )
            })}
        {!running && open.length === 0 && !showDismissed && <p className="text-xs text-muted-foreground">No open notes.</p>}
      </div>
      <div className="mt-auto flex items-center justify-between pt-2">
        <button type="button" className="text-[11px] text-muted-foreground hover:text-foreground" onClick={() => setShowDismissed((v) => !v)} disabled={!dismissed.length}>
          {open.length} {open.length === 1 ? "note" : "notes"} · {dismissed.length} dismissed{dismissed.length > 0 && (showDismissed ? " · hide" : " · show")}
        </button>
        {/* shortcut: demo replay; the live version sends the current script to the model again */}
        <Button variant="outline" size="sm" className="border-dashed" onClick={() => setRunning(true)} disabled={running}>
          {running ? "Reviewing…" : "Run again"}
        </Button>
      </div>
    </section>
  )
}

// 02.04: which sentence each panel tells. All sentences of the demo text are matched.
function MatchingPanel({ data, focus, onShow }: { data: StoryData; focus: Focus; onShow: (f: Focus) => void }) {
  const unused = data.sentences.filter((s) => !s.panels.length).length
  const list = useRef<HTMLOListElement>(null)
  // A panel picked on the right lights its sentences here; bring the first one into view.
  useEffect(() => {
    const ol = list.current
    const el = ol?.querySelector('[aria-pressed="true"]')
    if (!ol || !el || focus?.sentence !== undefined) return
    // Scroll the list itself: a second smooth scrollIntoView (the panel list's) would cancel this one in Chrome.
    const box = ol.getBoundingClientRect(), r = el.getBoundingClientRect()
    if (r.top < box.top || r.bottom > box.bottom) ol.scrollTo({ top: ol.scrollTop + r.top - box.top - (box.height - r.height) / 2, behavior: "smooth" })
  }, [focus])
  return (
    <section aria-labelledby="matching-title" className={cn(card, "flex h-full w-[500px] flex-col gap-2.5 p-4")}>
      <div className="flex items-center justify-between">
        <h2 id="matching-title" className="text-sm">Source text</h2>
        <p className="text-[11px] text-muted-foreground">number = the panel that tells it</p>
      </div>
      <ol ref={list} className="flex flex-col gap-1 overflow-y-auto [&>*]:shrink-0">
        {data.sentences.map((s, i) => {
          const on = focus?.sentence === i || (focus?.sentence === undefined && !!focus?.panels.some((p) => s.panels.includes(p)))
          return (
            <li key={i} className="flex items-center gap-2">
              <span className="flex h-[18px] w-[22px] shrink-0 items-center justify-center rounded-xs bg-muted text-[11px]">
                {s.panels.map((p) => Number(p.slice(1))).join("–")}
              </span>
              <button
                type="button"
                aria-pressed={on}
                // Always select: a toggle cleared the highlight on a second click, and on sentences a panel chip had lit up.
                onClick={() => onShow({ panels: s.panels, sentence: i })}
                className={cn("flex-1 rounded-xs px-1.5 py-[5px] text-left text-xs outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring", on && "bg-ai-soft hover:bg-ai-soft")}
              >
                {s.text}
              </button>
            </li>
          )
        })}
      </ol>
      <p className="mt-auto pt-2 text-[11px] text-muted-foreground">
        {unused ? `${unused} sentences not used yet` : `All ${data.sentences.length} sentences are used in a panel.`}
      </p>
    </section>
  )
}

// 02.01 → 02.02 → 02.03: how the script was made, replayed with the pre-made proposal.
function Replay({
  data,
  original,
  step,
  setStep,
  onExit,
}: {
  data: StoryData
  original: string
  step: ReplayStep
  setStep: (s: ReplayStep) => void
  onExit: (msg: string) => void
}) {
  const [text, setText] = useState("")
  const [count, setCount] = useState("about 25–35")
  const [uploading, setUploading] = useState(false)
  const [rows, setRows] = useState<Record<string, { state: "proposal" | "accepted" | "removed"; script: PanelScript }>>({})

  useEffect(() => {
    if (step !== "proposing") return
    const t = setTimeout(() => {
      setRows(Object.fromEntries(data.panels.map((p) => [p.id, { state: "proposal" as const, script: p.script }])))
      setStep("proposal")
    }, 1400)
    return () => clearTimeout(t)
  }, [step, data, setStep])

  const live = Object.values(rows).filter((r) => r.state !== "removed")
  const accepted = live.filter((r) => r.state === "accepted").length
  const finish = () => onExit("Replay finished. Your approved script hasn't changed.")
  const set = (id: string, patch: Partial<(typeof rows)[string]>) => {
    const next = { ...rows, [id]: { ...rows[id], ...patch } }
    setRows(next)
    const left = Object.values(next).filter((r) => r.state === "proposal")
    if (!left.length) finish()
  }

  return (
    <main className="flex h-[calc(100vh-60px)] flex-col gap-3 overflow-hidden p-6 pl-[76px]">
      <div className="flex items-center justify-between rounded-sm border border-border bg-card px-3 py-2">
        <p className="text-xs">
          <strong className="font-semibold">Replay</strong> · how this script was made. Nothing here changes the pilot.
        </p>
        <Button variant="ghost" size="sm" onClick={() => onExit("Replay closed.")}>Exit replay</Button>
      </div>

      <div className="flex min-h-0 flex-1 gap-4">
        {step === "proposal" ? (
          <section aria-labelledby="replay-source" className={cn(card, "flex w-[380px] shrink-0 flex-col gap-3 overflow-y-auto p-4")}>
            <h2 id="replay-source" className="text-sm">Source text</h2>
            {text.split(/\n\s*\n/).map((para, i) => (
              <p key={i} className="text-sm leading-[21px]">{para}</p>
            ))}
          </section>
        ) : (
          <section aria-labelledby="replay-source" className={cn(card, "flex w-[380px] shrink-0 flex-col gap-2.5 p-4")}>
            <div className="flex h-7 items-center justify-between">
              <h2 id="replay-source" className="text-sm">Source text</h2>
              <Button variant="outline" size="icon-sm" className="rounded-sm border" onClick={() => setUploading(true)} aria-label="Upload a file">
                <Upload />
              </Button>
            </div>
            <Label htmlFor="replay-text" className="text-xs text-foreground">Manuscript or synopsis</Label>
            <Textarea
              id="replay-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste your story or upload a file."
              className="min-h-0 flex-1 resize-none rounded-xl p-3 text-[13px] leading-[21px]"
            />
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] text-muted-foreground">Synopsis or web-novel chapter. It stays exactly as you write it.</p>
              {!text && <Button variant="outline" size="sm" className="shrink-0" onClick={() => setText(original)}>Use the Margin Notes text</Button>}
            </div>
            <UploadDialog open={uploading} onOpenChange={setUploading} onText={setText} />
          </section>
        )}

        <section aria-label="Panel script" className={cn(card, "flex min-w-0 flex-1 flex-col gap-3 p-4", !text.trim() && "border-0 bg-transparent shadow-none")}>
          {!text.trim() ? (
            <div className="m-auto flex flex-col items-center gap-1.5 text-center">
              <FileText className="size-6 text-muted-foreground/60" />
              <h2 className="text-base font-semibold">No script yet</h2>
              <p className="text-[13px] text-muted-foreground">Your panel breakdown will appear here.</p>
            </div>
          ) : step === "source" ? (
            <div className="m-auto flex max-w-[440px] flex-col items-center gap-3 text-center">
              <span className="size-14 rounded-full bg-muted" aria-hidden />
              <h2 className="text-base font-semibold">No panels yet</h2>
              <p className="text-[13px] text-muted-foreground">
                Break your text into scenes and panels. The AI proposes a breakdown; nothing is used until you accept it. You can also write panels
                yourself.
              </p>
              <div className="flex items-center gap-2">
                <Label htmlFor="panel-count">Panels in this episode</Label>
                <Input id="panel-count" value={count} onChange={(e) => setCount(e.target.value)} className="w-[140px]" />
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="border-dashed" onClick={() => setStep("proposing")}>
                  <Sparkles /> Propose a breakdown
                </Button>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="outline" aria-disabled className="text-muted-foreground">Write panels myself</Button>
                  </TooltipTrigger>
                  <TooltipContent>Not in the replay: the approved script is where you write panels</TooltipContent>
                </Tooltip>
              </div>
            </div>
          ) : step === "proposing" ? (
            <div aria-busy className="flex flex-col gap-2.5" role="status" aria-label="Proposing a breakdown">
              <p className="text-xs text-muted-foreground">Proposing a breakdown…</p>
              {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-[74px] rounded-sm" />)}
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 rounded-sm border border-dashed border-border p-3">
                <div className="flex flex-1 flex-col gap-[3px]">
                  <p className="text-xs">AI proposal · {data.scenes.length} scenes, {data.panels.length} panels · {accepted} accepted</p>
                  <p className="text-[11px] text-muted-foreground">
                    Nothing is used until you accept it. Accept rows one by one, or all at once.
                    {text !== original && " In this demo the proposal is pre-made from the Margin Notes text."}
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => setStep("source")}>Discard</Button>
                <Button variant="outline" size="sm" onClick={() => setStep("proposing")}>Try again</Button>
                <Button size="sm" onClick={finish}>Accept all</Button>
              </div>
              <div className="flex flex-col gap-2 overflow-y-auto">
                {data.scenes.map((scene) => (
                  <section key={scene.id} aria-label={`Scene ${scene.number}`} className="flex shrink-0 flex-col gap-2">
                    <h3 className="flex items-center gap-2 pt-1 text-xs">
                      Scene {scene.number} · {scene.title}
                      <span className="text-[11px] text-muted-foreground">{scene.panelIds.length} panels</span>
                    </h3>
                    {scene.panelIds.map((id) => {
                      const r = rows[id]
                      const n = data.panels.find((p) => p.id === id)!.number
                      if (r.state === "removed")
                        return (
                          <p key={id} className="flex items-center gap-2 rounded-sm border border-dashed border-border px-3 py-2 text-[11px] text-muted-foreground">
                            Panel {n} removed
                            <Button variant="link" size="xs" className="h-auto p-0" onClick={() => set(id, { state: "proposal" })}>Undo</Button>
                          </p>
                        )
                      return (
                        <PanelRow
                          key={id}
                          number={n}
                          script={r.script}
                          variant={r.state}
                          onSave={(patch) => set(id, { script: { ...r.script, ...patch } })}
                          tags={r.state === "accepted" && <Badge variant="success">Accepted</Badge>}
                          actions={r.state === "proposal" && <RowAction label={`Accept panel ${n}`} icon={<Check />} onClick={() => set(id, { state: "accepted" })} />}
                          trailingActions={r.state === "proposal" && <RowAction label={`Remove panel ${n}`} icon={<Trash2 />} onClick={() => set(id, { state: "removed" })} />}
                        />
                      )
                    })}
                  </section>
                ))}
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  )
}
