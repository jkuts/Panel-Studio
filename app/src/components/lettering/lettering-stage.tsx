"use client"

import Image from "next/image"
import { useEffect, useMemo, useRef, useState } from "react"
import QRCode from "qrcode"
import { ChevronLeft, ChevronRight, Plus, Trash2, X } from "lucide-react"
import type { LetterItem, LetterKind } from "@/lib/episode"
import { LETTER_KIND, HAND } from "@/lib/lettering"
import { useStored } from "@/lib/stored"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { TextLayer } from "./text-layer"

export type LetterPanel = {
  id: string
  number: number
  size: { width: number; height: number }
  gapBefore: boolean
  currentVersionId: string
  images: Record<string, string>
  items: LetterItem[]
  /** Item id → who says or writes it, when the script says. */
  speakers: Record<string, string | null>
}

/** Panel id → its whole list of items, when the creator changed it. The pilot files are never touched. */
type LetterEdits = Record<string, LetterItem[]>
type Note = { id: string; panelId: string; text: string }

const NO_EDITS: LetterEdits = {}
const NO_PANEL_EDITS: { current?: Record<string, string> } = {}
const NO_NOTES: Note[] = []
const SWITCHABLE: LetterKind[] = ["say", "think", "whisper", "caption", "sfx"]
const NEW_ITEM: Record<"say" | "caption" | "sfx", Omit<LetterItem, "id">> = {
  say: { k: "say", t: "New line", x: 30, y: 8, w: 40 },
  caption: { k: "caption", t: "New caption", x: 4, y: 4, w: 50 },
  sfx: { k: "sfx", t: "TAP", x: 40, y: 40, s: 40 },
}
/** Lettering sizes are px at an 800-px strip; --u scales them to the panel's real width. */
const SIZE_CONTAINER = { containerType: "inline-size", "--u": "calc(100cqw / 800)" } as React.CSSProperties

export function LetteringStage({ episodeId, panels, phoneOrigin }: { episodeId: string; panels: LetterPanel[]; phoneOrigin: string | null }) {
  const [edits, setEdits] = useStored<LetterEdits>(`ps-letters:${episodeId}`, NO_EDITS)
  // Art follows the version chosen in Panels, if the creator switched one.
  const [panelEdits] = useStored(`ps-panels:${episodeId}`, NO_PANEL_EDITS)
  const [index, setIndex] = useState(() => Math.max(0, panels.findIndex((p) => p.items.length)))
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [textOn, setTextOn] = useState(true)
  const [reading, setReading] = useState(false)

  const itemsOf = (p: LetterPanel) => edits[p.id] ?? p.items
  const imageOf = (p: LetterPanel) => p.images[panelEdits.current?.[p.id] ?? p.currentVersionId]
  const panel = panels[index]
  const items = itemsOf(panel)
  const setItems = (fn: (items: LetterItem[]) => LetterItem[]) => setEdits((e) => ({ ...e, [panel.id]: fn(e[panel.id] ?? panel.items) }))
  const update = (id: string, patch: Partial<LetterItem>) => setItems((list) => list.map((it) => (it.id === id ? { ...it, ...patch } : it)))
  const move = (id: string, dx: number, dy: number) =>
    setItems((list) => list.map((it) => (it.id !== id ? it : it.r != null ? { ...it, r: it.r + dx, y: (it.y ?? 0) + dy } : { ...it, x: (it.x ?? 0) + dx, y: (it.y ?? 0) + dy })))
  const go = (i: number) => {
    setIndex(Math.min(panels.length - 1, Math.max(0, i)))
    setSelectedId(null)
  }

  // T toggles the text layer; arrows nudge the selected item (Shift for bigger steps).
  useEffect(() => {
    if (reading) return
    const onKey = (e: KeyboardEvent) => {
      const t = e.target instanceof Element ? e.target : null
      if (e.metaKey || e.ctrlKey || e.altKey || t?.closest("input, textarea, [contenteditable], [role=dialog]")) return
      if (e.key === "t") setTextOn((v) => !v)
      const step = e.shiftKey ? 2 : 0.5
      const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key]
      if (d && selectedId) {
        e.preventDefault()
        move(selectedId, d[0], d[1])
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  })

  if (reading)
    return (
      <Reader
        episodeId={episodeId}
        phoneOrigin={phoneOrigin}
        panels={panels}
        itemsOf={itemsOf}
        imageOf={imageOf}
        onBack={(i) => {
          setReading(false)
          if (i != null) go(i)
        }}
      />
    )

  const fit = Math.min(1, 600 / panel.size.height, 580 / panel.size.width)
  return (
    <main className="flex h-[calc(100vh-60px)] flex-col overflow-hidden">
      <div className="flex h-11 shrink-0 items-center gap-4 border-b border-border bg-background px-4">
        <label className="flex items-center gap-2 text-[13px]">
          <Checkbox checked={textOn} onCheckedChange={(v) => setTextOn(!!v)} /> Text layer (T)
        </label>
        <span className="flex-1 text-[13px] text-muted-foreground">Drag to place · arrows nudge · Shift for bigger steps</span>
        {(["say", "caption", "sfx"] as const).map((k) => (
          <Button
            key={k}
            variant="outline"
            onClick={() => {
              const id = `${panel.id}-new-${Date.now()}`
              setItems((list) => [...list, { id, ...NEW_ITEM[k] }])
              setSelectedId(id)
              setTextOn(true)
            }}
          >
            Add {k === "say" ? "bubble" : k === "sfx" ? "SFX" : "caption"}
          </Button>
        ))}
        <Button onClick={() => setReading(true)}>Read as a reader</Button>
      </div>
      <div className="flex min-h-0 flex-1 pl-[70px]">
        <section aria-labelledby="items-title" className="flex w-[280px] shrink-0 flex-col gap-2.5 overflow-y-auto border-r border-border bg-card px-3 py-4">
          <h2 id="items-title" className="text-xs text-muted-foreground">
            Panel {panel.number} · {items.length} {items.length === 1 ? "item" : "items"}
          </h2>
          {items.length === 0 && <p className="text-[13px] text-muted-foreground">No text in this panel. Add a bubble, caption or SFX if it needs one.</p>}
          <ul className="flex flex-col gap-2">
            {items.map((it) => (
              <li key={it.id}>
                <ItemCard
                  it={it}
                  speaker={panel.speakers[it.id] ?? null}
                  selected={it.id === selectedId}
                  onSelect={() => setSelectedId(it.id)}
                  onChange={(patch) => update(it.id, patch)}
                  onDelete={() => {
                    setItems((list) => list.filter((x) => x.id !== it.id))
                    setSelectedId(null)
                  }}
                />
              </li>
            ))}
          </ul>
          {edits[panel.id] && (
            <Button
              variant="link"
              size="xs"
              className="h-auto self-start p-0"
              onClick={() => {
                setEdits((e) => Object.fromEntries(Object.entries(e).filter(([k]) => k !== panel.id)))
                setSelectedId(null)
              }}
            >
              Back to the script&apos;s version
            </Button>
          )}
          <nav aria-label="Panels" className="mt-auto flex justify-between pt-4 text-[13px]">
            <Button variant="ghost" size="sm" disabled={index === 0} onClick={() => go(index - 1)}>
              <ChevronLeft /> {index > 0 ? `Panel ${panel.number - 1}` : <span className="sr-only">No previous panel</span>}
            </Button>
            <Button variant="ghost" size="sm" disabled={index === panels.length - 1} onClick={() => go(index + 1)}>
              {index < panels.length - 1 ? `Panel ${panel.number + 1}` : <span className="sr-only">No next panel</span>} <ChevronRight />
            </Button>
          </nav>
        </section>

        <section aria-label={`Panel ${panel.number} with its text layer`} className="flex min-w-0 flex-1 items-center justify-center overflow-auto bg-muted/40 p-5" onPointerDown={() => setSelectedId(null)}>
          <div data-tour="text-layer" className="relative shrink-0 border border-border bg-card" style={{ width: panel.size.width * fit, height: panel.size.height * fit, ...SIZE_CONTAINER }}>
            <Image src={imageOf(panel)} alt={`Panel ${panel.number}`} fill sizes="580px" className="object-cover" />
            {textOn && <TextLayer items={items} size={panel.size} editable selectedId={selectedId} onSelect={setSelectedId} onMove={move} />}
          </div>
        </section>

        <aside aria-label="Phone preview" className="flex w-[300px] shrink-0 flex-col items-center gap-3 border-l border-border bg-card p-4">
          <h2 className="text-[13px] text-muted-foreground">Phone preview · scaled from 360 px</h2>
          <div data-tour="phone-preview" className="flex h-[420px] w-[200px] flex-col items-center gap-4 overflow-hidden rounded-[28px] border-2 border-border p-3">
            {panels.slice(Math.max(0, index - 1), index + 2).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => go(panels.indexOf(p))}
                aria-label={`Go to panel ${p.number}`}
                className={cn("relative w-full shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-ring", p.id === panel.id && "outline outline-primary")}
                style={{ aspectRatio: `${p.size.width} / ${p.size.height}`, ...SIZE_CONTAINER }}
              >
                <Image src={imageOf(p)} alt="" fill sizes="180px" className="object-cover" />
                {textOn && <TextLayer items={itemsOf(p)} size={p.size} editable={false} selectedId={null} onSelect={() => {}} onMove={() => {}} />}
              </button>
            ))}
          </div>
          <p className="text-center text-xs text-muted-foreground">Judge pacing here: does the line read at phone size?</p>
        </aside>
      </div>
    </main>
  )
}

function ItemCard({
  it,
  speaker,
  selected,
  onSelect,
  onChange,
  onDelete,
}: {
  it: LetterItem
  speaker: string | null
  selected: boolean
  onSelect: () => void
  onChange: (patch: Partial<LetterItem>) => void
  onDelete: () => void
}) {
  const who = speaker ?? (it.hand ? HAND[it.hand] : null)
  const label = `${LETTER_KIND[it.k] ?? it.k}${who ? ` · ${who}` : ""}`
  if (!selected)
    return (
      <button type="button" onClick={onSelect} className="flex w-full flex-col gap-0.5 rounded-sm border border-border bg-card p-2.5 text-left outline-none hover:border-foreground/40 focus-visible:ring-2 focus-visible:ring-ring">
        <span className="text-[11px] text-muted-foreground">{label}</span>
        <span className="line-clamp-2 text-[13px]">{it.t}</span>
      </button>
    )
  return (
    <div className="flex flex-col gap-2 rounded-sm border border-primary bg-ai-soft p-2.5">
      <span className="flex items-center justify-between text-[11px] text-muted-foreground">
        {label}
        <Button variant="ghost" size="icon-xs" onClick={onDelete} aria-label="Delete this item">
          <Trash2 />
        </Button>
      </span>
      <Textarea aria-label={`${label} text`} autoFocus value={it.t} onChange={(e) => onChange({ t: e.target.value })} className="min-h-[60px] bg-card text-[13px]" />
      {SWITCHABLE.includes(it.k) && (
        <div role="radiogroup" aria-label="Kind" className="flex flex-wrap gap-1">
          {SWITCHABLE.map((k) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={it.k === k}
              onClick={() => onChange({ k })}
              className={cn("rounded-xs px-2 py-1 text-xs", it.k === k ? "bg-card shadow-card" : "text-muted-foreground hover:bg-card/60")}
            >
              {k === "sfx" ? "SFX" : LETTER_KIND[k]}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// 06.02 Read as a reader: the whole strip at phone width, with pacing notes.
function Reader({
  episodeId,
  phoneOrigin,
  panels,
  itemsOf,
  imageOf,
  onBack,
}: {
  episodeId: string
  phoneOrigin: string | null
  panels: LetterPanel[]
  itemsOf: (p: LetterPanel) => LetterItem[]
  imageOf: (p: LetterPanel) => string
  onBack: (panelIndex?: number) => void
}) {
  const [notes, setNotes] = useStored<Note[]>(`ps-pacing:${episodeId}`, NO_NOTES)
  const [at, setAt] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [draft, setDraft] = useState<string | null>(null)
  const [onPhone, setOnPhone] = useState(false)
  const phone = useRef<HTMLDivElement>(null)
  const map = useRef<HTMLOListElement>(null)

  // Keep the current panel's thumbnail in view as the reader scrolls.
  useEffect(() => {
    map.current?.querySelector("[aria-current]")?.scrollIntoView({ block: "nearest" })
  }, [at])

  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [])

  // The panel crossing the middle of the phone is where the reader is.
  const onScroll = () => {
    const box = phone.current!.getBoundingClientRect()
    const mid = box.top + box.height / 2
    const els = [...phone.current!.querySelectorAll<HTMLElement>("[data-panel-index]")]
    const hit = els.find((el) => el.getBoundingClientRect().bottom >= mid)
    if (hit) setAt(Number(hit.dataset.panelIndex))
  }
  const jump = (i: number) => phone.current!.querySelector(`[data-panel-index="${i}"]`)?.scrollIntoView({ block: "center", behavior: "smooth" })

  return (
    <main className="flex h-[calc(100vh-60px)] flex-col overflow-hidden">
      <div className="flex h-11 shrink-0 items-center gap-4 border-b border-border bg-background px-4">
        <h1 className="text-[13px]">Read as a reader</h1>
        <span className="flex-1 text-xs text-muted-foreground">360 px phone width · text layer on</span>
        <span className="text-xs text-muted-foreground" aria-live="off">
          Reading time so far {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
        </span>
        <Button variant="outline" aria-expanded={onPhone} aria-controls="phone-panel" onClick={() => setOnPhone((v) => !v)}>
          View on your phone
        </Button>
        <Button variant="outline" onClick={() => onBack()}>Back to Lettering</Button>
      </div>
      <div className="flex min-h-0 flex-1 pl-[70px]">
        <nav aria-label="Episode map" className="flex w-[160px] shrink-0 flex-col gap-2 border-r border-border bg-card p-3">
          <p className="text-xs text-muted-foreground">{panels.length} panels</p>
          <ol ref={map} className="flex min-h-0 w-[54px] flex-col items-center gap-[3px] self-start overflow-y-auto border border-border bg-white py-1.5 [scrollbar-width:none]">
            {panels.map((p, i) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => jump(i)}
                  aria-label={`Jump to panel ${p.number}`}
                  aria-current={i === at || undefined}
                  className={cn("relative block w-[22px] overflow-hidden border outline-none focus-visible:ring-2 focus-visible:ring-ring", i === at ? "border-foreground" : "border-border hover:border-muted-foreground")}
                  style={{ aspectRatio: `${p.size.width} / ${p.size.height}` }}
                >
                  <Image src={imageOf(p)} alt="" fill sizes="22px" className="object-cover" />
                </button>
              </li>
            ))}
          </ol>
          <p className="text-[11px] text-muted-foreground">You are at panel {panels[at].number}</p>
        </nav>
        <div className="flex min-w-0 flex-1 justify-center bg-muted/40 py-6">
          <div ref={phone} onScroll={onScroll} className="w-fit overflow-x-hidden overflow-y-auto rounded-[32px] border-2 border-border bg-white px-2.5 py-4" aria-label="Phone at 360 px">
            <ol className="flex flex-col">
              {panels.map((p, i) => (
                <li
                  key={p.id}
                  data-panel-index={i}
                  className={cn("relative w-[360px]", p.gapBefore ? "mt-20" : "mt-6 first:mt-0")}
                  style={{ aspectRatio: `${p.size.width} / ${p.size.height}`, ...SIZE_CONTAINER }}
                >
                  <Image src={imageOf(p)} alt={`Panel ${p.number}`} fill sizes="360px" className="object-cover" />
                  <TextLayer items={itemsOf(p)} size={p.size} editable={false} selectedId={null} onSelect={() => {}} onMove={() => {}} />
                </li>
              ))}
            </ol>
          </div>
        </div>
        {onPhone ? (
          <PhonePanel origin={phoneOrigin} path={`/share/${episodeId}`} onClose={() => setOnPhone(false)} />
        ) : (
        <aside aria-labelledby="notes-title" className="flex w-[300px] shrink-0 flex-col gap-3 overflow-y-auto border-l border-border bg-card p-4">
          <h2 id="notes-title" className="text-base font-semibold">Pacing notes</h2>
          <p className="text-xs text-muted-foreground">Your notes while reading. Open one to jump to the panel in Lettering.</p>
          <ul className="flex flex-col gap-2">
            {notes.map((n) => {
              const i = panels.findIndex((p) => p.id === n.panelId)
              return (
                <li key={n.id} className="flex flex-col gap-1 rounded-sm border border-border p-2.5">
                  <span className="flex items-center justify-between text-[13px]">
                    Panel {panels[i]?.number}
                    <span className="flex gap-1">
                      <Button variant="outline" size="xs" onClick={() => onBack(i)}>Open</Button>
                      <Button variant="ghost" size="icon-xs" aria-label="Delete note" onClick={() => setNotes((list) => list.filter((x) => x.id !== n.id))}>
                        <X />
                      </Button>
                    </span>
                  </span>
                  <span className="text-xs text-muted-foreground">{n.text}</span>
                </li>
              )
            })}
          </ul>
          {draft === null ? (
            <Button variant="outline" className="self-start" onClick={() => setDraft("")}>
              <Plus /> Add a note at panel {panels[at].number}
            </Button>
          ) : (
            <form
              className="flex flex-col gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                if (!draft.trim()) return
                setNotes((list) => [...list, { id: `n-${Date.now()}`, panelId: panels[at].id, text: draft.trim() }])
                setDraft(null)
              }}
            >
              <Textarea aria-label={`Note on panel ${panels[at].number}`} autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Too dense? Needs a pause? Write it down." />
              <span className="flex gap-2">
                <Button type="submit" size="sm" disabled={!draft.trim()}>Save note</Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => setDraft(null)}>Cancel</Button>
              </span>
            </form>
          )}
          <p className="mt-auto text-[11px] text-muted-foreground">Preview only: your own reading is never counted as reader results.</p>
        </aside>
        )}
      </div>
    </main>
  )
}

// 06.02a View on your phone: a QR code for the reader page, for a phone on the same Wi-Fi.
function PhonePanel({ origin, path, onClose }: { origin: string | null; path: string; onClose: () => void }) {
  const [copied, setCopied] = useState<"" | "done" | "failed">("")
  const url = `${origin ?? (typeof window === "undefined" ? "" : window.location.origin)}${path}`
  // The local server only ever gives an http:// address; https means the public, hosted site.
  const hosted = origin?.startsWith("https://") ?? false
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied("done")
    } catch {
      setCopied("failed")
    }
  }
  const copyNote = copied === "done" ? "Link copied." : copied === "failed" ? "Couldn't copy. Select the link and copy it yourself." : null
  const qr = (
    <>
      <Qr text={url} className="mx-auto size-[180px] text-primary" />
      <div className="flex gap-2">
        <input readOnly value={url} aria-label="Reader page address" onFocus={(e) => e.target.select()} className="h-8 min-w-0 flex-1 rounded-sm border border-input bg-background px-2 text-xs" />
        <Button variant="outline" size="sm" onClick={copy}>Copy</Button>
      </div>
    </>
  )
  return (
    <aside id="phone-panel" aria-labelledby="phone-title" className="flex w-[340px] shrink-0 flex-col gap-3 overflow-y-auto border-l border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <h2 id="phone-title" className="text-base font-semibold">View on your phone</h2>
        <Button variant="ghost" size="icon-xs" aria-label="Close" onClick={onClose}>
          <X />
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">Scan with your phone&apos;s camera. The episode opens in your phone&apos;s web browser at real size, text layer on. No app needed.</p>
      {hosted ? (
        <div className="flex flex-col gap-3">
          {qr}
          <p className="text-xs text-muted-foreground" aria-live="polite">{copyNote ?? "Works on any phone with internet. Your edits are saved in this browser only, so the phone shows the episode without them."}</p>
        </div>
      ) : (
        <Tabs defaultValue="wifi" className="gap-3">
          <TabsList className="w-full">
            <TabsTrigger value="wifi">Same Wi-Fi</TabsTrigger>
            <TabsTrigger value="anywhere">Anywhere</TabsTrigger>
          </TabsList>
          <TabsContent value="wifi" className="flex flex-col gap-3">
            {qr}
            <p className="text-xs text-muted-foreground" aria-live="polite">
              {copyNote ?? "Phone and computer must be on the same network. Shows your latest edits; reload on the phone after a change."}
            </p>
            <p className="text-xs text-muted-foreground">Phone says the site can&apos;t be reached? Allow your browser to access devices on your local network.</p>
            {!origin && <p className="text-xs text-muted-foreground">Couldn&apos;t find this computer&apos;s network address. Open this page by its network address to get a link a phone can use.</p>}
          </TabsContent>
          <TabsContent value="anywhere">
            <p className="text-xs text-muted-foreground">A private preview link that works on mobile data and expires after 24 hours. It comes with the hosted version; in this local copy, use Same Wi-Fi.</p>
          </TabsContent>
        </Tabs>
      )}
      <p className="mt-auto text-[11px] text-muted-foreground">Preview only: your own views are never counted as reader results.</p>
    </aside>
  )
}

/** A QR code drawn as one SVG path in the current text colour. */
function Qr({ text, className }: { text: string; className?: string }) {
  const { size, d } = useMemo(() => {
    const m = QRCode.create(text, { errorCorrectionLevel: "M" }).modules
    let d = ""
    for (let r = 0; r < m.size; r++) for (let c = 0; c < m.size; c++) if (m.get(r, c)) d += `M${c} ${r}h1v1h-1z`
    return { size: m.size, d }
  }, [text])
  return (
    <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`QR code for ${text}`} className={className} shapeRendering="crispEdges">
      <path d={d} fill="currentColor" />
    </svg>
  )
}
