"use client"

import Link from "next/link"
import { useId, useState } from "react"
import { ArrowRight } from "lucide-react"
import { strToU8, zipSync, type Zippable } from "fflate"
import type { LetterItem } from "@/lib/episode"
import type { Summary } from "@/lib/results"
import { stageHref } from "@/lib/stages"
import { useStored } from "@/lib/stored"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { StatCard } from "@/components/studio/stat-card"
import { selectableVariants } from "@/components/studio/selectable"
import { MARK, VERDICTS, manifest, pad, type Decision, type HandoffData, type Part, type Verdict } from "./handoff"

type Made = { panels: number; fixed: number; letters: number; scenes: number }
const card = "rounded-xl border border-border bg-card p-[14px] shadow-card"
const NO_LETTERS: Record<string, LetterItem[]> = {}
const NO_PANEL_EDITS: { current?: Record<string, string> } = {}
const clock = (s: number | null) => (s == null ? "–" : `${Math.floor(s / 60)}:${pad(Math.round(s % 60))}`)
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })
const time = (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" }) + " UTC"
const decisionKey = (id: string) => `ps-decision:${id}`

// 08.01 Decide · Review results and choose next steps
export function DecideStage(props: {
  episodeId: string
  title: string
  testStarted: string
  syncedAt: string
  exampleLabel: string | null
  summary: Summary
  made: Made
  handoff: HandoffData
}) {
  const { episodeId, title, testStarted, syncedAt, exampleLabel, summary: s, made, handoff } = props
  const [exportOpen, setExportOpen] = useState(false)
  const first = s.panels[0]
  const last = s.panels[s.panels.length - 1]
  const dropTo = s.drop && s.panels.find((p) => p.number === s.drop!.after + 1)
  const dropFrom = s.drop && s.panels.find((p) => p.number === s.drop!.after)
  const dropLine =
    s.drop && dropFrom && dropTo
      ? `The biggest drop was from panel ${dropFrom.number} to ${dropTo.number}, where readership fell from ${dropFrom.reached} to ${dropTo.reached}.`
      : "No panel lost readers."

  return (
    <main className="flex gap-6 px-[84px] py-6">
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <header className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-[-0.45px]">Should {title} become a series?</h1>
          <p className="text-xs text-muted-foreground">
            Reader test since {day(testStarted)} · synced {time(syncedAt)}
            {exampleLabel && " · example numbers for layout only"}
          </p>
          {exampleLabel && <p className="sr-only">{exampleLabel}</p>}
        </header>

        <div className="flex gap-3">
          <StatCard label="Readers" value={s.readers} note={`${s.phones} on a phone`} />
          <StatCard label="Finished" value={`${s.readers ? Math.round((s.finished / s.readers) * 100) : 0}%`} note={`${s.finished} of ${s.readers}`} />
          <StatCard
            label="Would read episode 2"
            value={`${s.answers.yes} of ${s.answered}`}
            note={`${s.readers - s.answered} of ${s.readers} readers didn't answer`}
          />
          <StatCard label="Median time" value={clock(s.medianSeconds)} note="panels on screen" />
        </div>

        <section data-tour="drop-off" aria-labelledby="reach-h" className={card}>
          <div className="flex items-center justify-between">
            <h2 id="reach-h" className="text-[13px]">Readers who reached each panel</h2>
            {dropTo && (
              // shortcut: assumes panel ids are pNN, pass real ids in Summary if that changes
              <Link href={`${stageHref(episodeId, "panels")}?panel=p${pad(dropTo.number)}`} className="flex items-center gap-1 text-[13px] font-medium hover:text-primary">
                Inspect panel {dropTo.number} <ArrowRight className="size-3.5" />
              </Link>
            )}
          </div>
          <div role="img" aria-label={`Bar chart of readers per panel, from ${first.reached} at panel 1 to ${last.reached} at panel ${last.number}. ${dropLine}`} className="mt-3 flex h-[100px] items-end gap-[3px]">
            {s.panels.map((p) => (
              <div
                key={p.number}
                title={`Panel ${p.number} · ${p.reached} readers`}
                className={cn("flex-1 rounded-t-[2px]", p.number === dropTo?.number ? "bg-primary" : "bg-[#D3D9E0]")}
                style={{ height: `${Math.max(2, p.share * 100)}%` }}
              />
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[11px] text-muted-foreground" aria-hidden>
            <span>Panel 1 · {first.reached} readers</span>
            <span>
              Panel {last.number} · {last.reached} readers
            </span>
          </div>
          <p className="mt-1 text-[13px]">{dropLine}</p>
        </section>

        <div className="flex items-start gap-3">
          <section aria-labelledby="answers-h" className={cn(card, "flex-1")}>
            <h2 id="answers-h" className="text-[13px]">Would you read episode 2?</h2>
            <dl className="mt-2 flex flex-col gap-2">
              {VERDICT_ANSWERS.map(([key, label]) => (
                <div key={key} className="flex items-center gap-3 text-xs">
                  <dt className="w-[44px]">{label}</dt>
                  <dd className="flex flex-1 items-center gap-2">
                    <span className="h-2 rounded-full bg-[#B3B3B3]" style={{ width: `${s.answered ? (s.answers[key] / s.answered) * 60 : 0}%` }} />
                    <span className="text-muted-foreground">{s.answers[key]}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </section>
          <section aria-labelledby="said-h" className={cn(card, "flex-1")}>
            <h2 id="said-h" className="text-[13px]">What readers said</h2>
            {s.comments.length ? (
              <ul className="mt-2 flex flex-col gap-1.5">
                {s.comments.map((c, i) => (
                  <li key={i} className="rounded-sm bg-muted px-2.5 py-1.5 text-xs">
                    <span className="text-muted-foreground">{c.answer ? `${c.answer[0].toUpperCase()}${c.answer.slice(1)}` : "No answer"} · </span>
                    {c.comment}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs text-muted-foreground">No comments yet.</p>
            )}
          </section>
        </div>
      </div>

      <aside className="flex w-[340px] shrink-0 flex-col gap-4">
        <YourCall episodeId={episodeId} onExample={!!exampleLabel} />
        <section data-tour="handoff" aria-labelledby="made-h" className={card}>
          <h2 id="made-h" className="text-[13px]">How the pilot was made</h2>
          <ul className="mt-2 flex flex-col gap-1.5 text-xs text-muted-foreground">
            <li>{made.panels} panels, AI-rendered from approved sheets</li>
            <li>{made.fixed} fixed after quality review</li>
            <li>{made.letters} lettering items on their own layer</li>
            <li>{made.scenes} scenes in the creator-approved script</li>
          </ul>
        </section>
        <Button data-tour="handoff" variant="outline" className="self-start" onClick={() => setExportOpen(true)}>
          Export summary for the meeting
        </Button>
      </aside>

      <ExportDialog open={exportOpen} onOpenChange={setExportOpen} episodeId={episodeId} handoff={handoff} summary={s} dropLine={dropLine} />
    </main>
  )
}

const VERDICT_ANSWERS = [
  ["yes", "Yes"],
  ["maybe", "Maybe"],
  ["no", "No"],
] as const

function YourCall({ episodeId, onExample }: { episodeId: string; onExample: boolean }) {
  const [saved, setSaved] = useStored<Decision | null>(decisionKey(episodeId), null)
  // Unsaved edits; until the first one, show the saved call (it loads after the first render).
  const [draft, setDraft] = useState<{ verdict: Verdict | ""; note: string } | null>(null)
  const verdict = draft?.verdict ?? saved?.verdict ?? ""
  const note = draft?.note ?? saved?.note ?? ""
  const noteId = useId()
  const changed = verdict !== (saved?.verdict ?? "") || note !== (saved?.note ?? "")

  return (
    <section data-tour="your-call" aria-labelledby="call-h" className="flex flex-col gap-3 rounded-xl border border-foreground bg-card p-4">
      <h2 id="call-h" className="text-base font-semibold">Your call</h2>
      <RadioGroup value={verdict} onValueChange={(v) => setDraft({ verdict: v as Verdict, note })} aria-labelledby="call-h" className="gap-2">
        {VERDICTS.map((v) => (
          <Label key={v.value} className={cn(selectableVariants({ selected: verdict === v.value }), "flex cursor-pointer items-start gap-3 px-4 py-3 font-normal")}>
            <RadioGroupItem value={v.value} className="mt-0.5" />
            <span className="flex flex-col gap-0.5">
              <span className="text-sm">{v.label}</span>
              <span className="text-xs text-muted-foreground">{v.hint}</span>
            </span>
          </Label>
        ))}
      </RadioGroup>
      <Label htmlFor={noteId} className="sr-only">
        Why (optional)
      </Label>
      <Textarea id={noteId} value={note} onChange={(e) => setDraft({ verdict, note: e.target.value })} placeholder="Why (optional)" maxLength={1000} className="min-h-16 text-[13px]" />
      <div className="flex items-center gap-3">
        <Button
          size="lg"
          disabled={!verdict || !changed}
          onClick={() => {
            if (!verdict) return
            setSaved({ verdict, note: note.trim(), decidedAt: new Date().toISOString(), onExampleData: onExample })
            setDraft(null)
          }}
        >
          Save decision
        </Button>
        <p role="status" className="text-xs text-muted-foreground">
          {saved && !changed && `Saved ${day(saved.decidedAt)}, in this browser${saved.onExampleData ? ", on example numbers" : ""}.`}
        </p>
      </div>
    </section>
  )
}

/** The overview's Decide line: the call saved in this browser. */
export function DecisionLine({ episodeId }: { episodeId: string }) {
  const [saved] = useStored<Decision | null>(decisionKey(episodeId), null)
  return <>{saved ? VERDICTS.find((v) => v.value === saved.verdict)?.label : "No decision"}</>
}

const PARTS: { id: Part | "storyboard" | "layers" | "provenance"; label: string; note: (d: HandoffData) => string; locked?: "on" | "off" }[] = [
  { id: "sheets", label: "Character sheets", note: (d) => `${d.sheets.map((c) => c.name).join(", ")} · turnarounds and ${d.sheets.reduce((n, c) => n + c.expressions.length, 0)} expressions` },
  { id: "storyboard", label: "Storyboard", note: () => "Not in this pack: the pilot has no sketches with bubble zones yet", locked: "off" },
  { id: "panels", label: "Panel images", note: (d) => `${d.panels.length} JPGs, the versions you chose`, },
  { id: "layers", label: "Layered panels", note: () => "Not in this pack: panels are single images, with no separate line or colour layers", locked: "off" },
  { id: "script", label: "Script", note: () => "The approved script, panel by panel, as Markdown" },
  { id: "lettering", label: "Lettering", note: () => "Editable text layer and bubble positions, as JSON" },
  { id: "provenance", label: "Provenance report", note: () => "What made each file, panel by panel", locked: "on" },
]

function ExportDialog({
  open,
  onOpenChange,
  episodeId,
  handoff,
  summary: s,
  dropLine,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  episodeId: string
  handoff: HandoffData
  summary: Summary
  dropLine: string
}) {
  const [tab, setTab] = useState("summary")
  const [parts, setParts] = useState<Part[]>(["sheets", "panels", "script", "lettering"])
  const [status, setStatus] = useState("")
  const [busy, setBusy] = useState(false)
  const [letters] = useStored(`ps-letters:${episodeId}`, NO_LETTERS)
  const [panelEdits] = useStored(`ps-panels:${episodeId}`, NO_PANEL_EDITS)
  const [decision] = useStored<Decision | null>(decisionKey(episodeId), null)
  const slug = handoff.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")

  const meetingSummary = () =>
    [
      `# ${handoff.title}: reader test summary`,
      "",
      `${MARK}.${handoff.exampleLabel ? ` ${handoff.exampleLabel}` : ""}`,
      "",
      `- Readers: ${s.readers} (${s.phones} on a phone)`,
      `- Finished: ${s.finished} of ${s.readers}`,
      `- Would read episode 2: ${s.answers.yes} yes, ${s.answers.maybe} maybe, ${s.answers.no} no (${s.readers - s.answered} didn't answer)`,
      `- Median time: ${clock(s.medianSeconds)}`,
      `- ${dropLine}`,
      "",
      "## What readers said",
      ...(s.comments.length ? s.comments.map((c) => `- (${c.answer ?? "no answer"}) ${c.comment}`) : ["- No comments yet."]),
      "",
      "## Decision",
      decision
        ? `${VERDICTS.find((v) => v.value === decision.verdict)?.label}, ${day(decision.decidedAt)}${decision.onExampleData ? " (on example numbers)" : ""}.${decision.note ? ` ${decision.note}` : ""}`
        : "No decision saved yet.",
    ].join("\n")

  const exportPack = async () => {
    setBusy(true)
    const { text, images } = manifest(handoff, parts, panelEdits.current, letters)
    try {
      const files: Zippable = {}
      for (const [path, body] of Object.entries(text)) files[path] = strToU8(body)
      for (const [i, img] of images.entries()) {
        setStatus(`Preparing image ${i + 1} of ${images.length}…`)
        files[img.path] = [await stamped(img.url), { level: 0 }]
      }
      download(new Blob([zipSync(files) as BlobPart], { type: "application/zip" }), `${slug}-handoff.zip`)
      setStatus(`Exported ${Object.keys(files).length} files.`)
    } catch (e) {
      setStatus(`Couldn't export the pack: ${(e as Error).message}. Nothing was downloaded.`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[620px] gap-3 sm:max-w-[620px]">
        <Tabs value={tab} onValueChange={setTab} className="gap-3">
          <div className="flex items-center justify-between pr-8">
            <DialogTitle className="text-base font-semibold">Export</DialogTitle>
            <TabsList>
              <TabsTrigger value="summary">Meeting summary</TabsTrigger>
              <TabsTrigger value="handoff">Handoff pack</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="summary" className="flex flex-col gap-3">
            <DialogDescription>The results and your call on one page, to share before the meeting.</DialogDescription>
            <pre className="max-h-[320px] overflow-auto rounded-md border border-border bg-muted p-3 text-xs whitespace-pre-wrap">{meetingSummary()}</pre>
            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button onClick={() => download(new Blob([meetingSummary()], { type: "text/markdown" }), `${slug}-summary.md`)}>Download summary</Button>
            </DialogFooter>
          </TabsContent>
          <TabsContent value="handoff" className="flex flex-col gap-3">
            <DialogDescription>Everything artists need to make the real webtoon. Nothing here is final art.</DialogDescription>
            <ul className="flex flex-col gap-2">
              {PARTS.map((p) => {
                const on = p.locked ? p.locked === "on" : parts.includes(p.id as Part)
                return (
                  <li key={p.id}>
                    <Label className={cn("flex items-center gap-3 rounded-md border border-border px-4 py-2.5 font-normal", p.locked === "off" && "text-muted-foreground")}>
                      <Checkbox
                        checked={on}
                        disabled={!!p.locked}
                        onCheckedChange={(c) => setParts((xs) => (c ? [...xs, p.id as Part] : xs.filter((x) => x !== p.id)))}
                      />
                      <span className="flex flex-1 flex-col gap-0.5">
                        <span className="text-sm">{p.label}</span>
                        <span className="text-xs text-muted-foreground">{p.note(handoff)}</span>
                      </span>
                      {p.locked === "on" && <span className="text-xs text-muted-foreground">Always included</span>}
                    </Label>
                  </li>
                )
              })}
            </ul>
            <p className="text-xs text-muted-foreground">ZIP · JPG, Markdown and JSON. Every file is marked “{MARK}”.</p>
            <DialogFooter className="items-center">
              <p role="status" className="mr-auto text-xs text-muted-foreground">{status}</p>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button onClick={exportPack} disabled={busy}>
                {busy ? "Exporting…" : "Export pack"}
              </Button>
            </DialogFooter>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** The image with the prototype mark along its bottom edge, as JPEG bytes. */
async function stamped(url: string): Promise<Uint8Array> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${url} (${res.status})`)
  const bmp = await createImageBitmap(await res.blob())
  const canvas = Object.assign(document.createElement("canvas"), { width: bmp.width, height: bmp.height })
  const ctx = canvas.getContext("2d")!
  ctx.drawImage(bmp, 0, 0)
  const band = Math.max(18, Math.round(bmp.width / 40))
  ctx.fillStyle = "rgba(0,0,0,0.6)"
  ctx.fillRect(0, bmp.height - band, bmp.width, band)
  ctx.fillStyle = "#fff"
  ctx.font = `${Math.round(band * 0.6)}px system-ui, sans-serif`
  ctx.textBaseline = "middle"
  ctx.fillText(MARK, band / 2, bmp.height - band / 2)
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.9))
  if (!blob) throw new Error(`couldn't encode ${url}`)
  return new Uint8Array(await blob.arrayBuffer())
}
