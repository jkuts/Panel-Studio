"use client"

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Clapperboard, Cpu, Map as MapIcon, UserRound, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { useStored } from "@/lib/stored"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { NO_AI, TOUR_STEPS, type TourStep } from "./tour-steps"

type TourState = { at: "welcome" | "step" | "end" | "closed"; step: number }
// No saved state = a first visit, so the tour opens by itself once.
const FIRST_VISIT: TourState = { at: "welcome", step: 0 }

export function useTour() {
  return useStored<TourState>("ps-tour", FIRST_VISIT)
}

const noop = () => () => {}
/** False during the server render and hydration, so a returning visitor never sees the welcome flash. */
function useMounted() {
  return useSyncExternalStore(noop, () => true, () => false)
}

export function Tour() {
  const pathname = usePathname()
  const mounted = useMounted()
  const [state, setState] = useTour()
  // The reader page is what test readers see: never show them the tour.
  if (!mounted || pathname.startsWith("/share/") || pathname === "/components") return null

  const close = () => setState({ at: "closed", step: 0 })
  const go = (step: number) => setState({ at: "step", step })
  const step = Math.min(Math.max(state.step, 0), TOUR_STEPS.length - 1)

  return (
    <>
      <Welcome open={state.at === "welcome"} onStart={go} onClose={close} />
      {state.at === "step" && (
        <StepView
          index={step}
          onBack={() => go(step - 1)}
          onNext={() => (step === TOUR_STEPS.length - 1 ? setState({ at: "end", step }) : go(step + 1))}
          onClose={close}
        />
      )}
      <End open={state.at === "end"} onRestart={() => go(0)} onClose={close} />
    </>
  )
}

function Welcome({ open, onStart, onClose }: { open: boolean; onStart: (step: number) => void; onClose: () => void }) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent showCloseButton={false} onCloseAutoFocus={(e) => e.preventDefault()} className="gap-4 p-7 sm:max-w-[500px]">
        <p className="font-mono text-[11px] tracking-[0.35px] text-muted-foreground uppercase">Guided tour · about 3 minutes</p>
        <DialogTitle className="text-2xl font-semibold tracking-[-0.45px]">See how a story becomes a tested pilot</DialogTitle>
        <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
          You and AI work on the pilot together. AI drafts fast, so you can try ideas quickly; you stay the author and decide what stays. Test the pilot with readers before anyone commits a team to a series. This tour walks through the demo pilot, Margin Notes, in 10 steps.
        </DialogDescription>
        <ul className="flex flex-col gap-2.5 py-1 text-[13px] leading-snug">
          <Point icon={<UserRound />}>AI proposes, you decide. Each step shows what you do, what the AI suggests, and what stays your call.</Point>
          <Point icon={<Cpu />}>Every AI result here was made earlier, on a PC running ComfyUI. Nothing renders live.</Point>
          <Point icon={<MapIcon />}>Leave any time. Tour in the top bar restarts it or jumps to one stage.</Point>
        </ul>
        <nav aria-label="Jump to a stage" className="flex flex-col gap-2">
          <p className="text-xs text-muted-foreground">Or jump straight to a stage:</p>
          <ul className="flex flex-wrap gap-1.5">
            {TOUR_STEPS.map((s, i) => (
              <li key={s.name}>
                <Button variant="outline" size="sm" onClick={() => onStart(i)}>{s.name}</Button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center justify-between gap-3 pt-2">
          <p className="text-xs text-muted-foreground">← → to move · Esc to close</p>
          <div className="flex gap-2">
            <Button variant="outline" size="lg" onClick={onClose}>Explore on my own</Button>
            <Button size="lg" onClick={() => onStart(0)} autoFocus>Start the tour</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function Point({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="flex gap-2.5">
      <span aria-hidden className="mt-0.5 text-primary [&_svg]:size-4">{icon}</span>
      {children}
    </li>
  )
}

function End({ open, onRestart, onClose }: { open: boolean; onRestart: () => void; onClose: () => void }) {
  return (
    // Not modal, so there is no overlay: the dimming comes from the spotlight on the Tour button.
    <Dialog open={open} onOpenChange={(o) => !o && onClose()} modal={false}>
      {open && <TourButtonSpotlight />}
      <DialogContent showCloseButton={false} onCloseAutoFocus={(e) => e.preventDefault()} className="gap-4 p-7 sm:max-w-[560px]">
        <p className="font-mono text-[11px] tracking-[0.35px] text-muted-foreground uppercase">Tour complete</p>
        <DialogTitle className="text-2xl font-semibold tracking-[-0.45px]">That&apos;s the whole flow</DialogTitle>
        <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
          Story → script → characters → places → panels → lettering → reader test → decision → handoff.
        </DialogDescription>
        {/* shortcut: the walkthrough video isn't recorded yet; swap this card for the video once it is. */}
        <div className="flex flex-col items-start gap-1 rounded-xl border border-dashed border-border bg-muted p-4">
          <Clapperboard aria-hidden className="mb-1 size-5 text-muted-foreground" />
          <p className="text-[15px] font-semibold">Video coming soon</p>
          <p className="text-[13px] text-muted-foreground">Watch it run for real: what passes between the app and ComfyUI on a real run, from script to rendered panel.</p>
        </div>
        <p className="text-[13px]">Come back any time: <b className="font-semibold">Tour</b> in the top bar restarts the tour or jumps to one stage.</p>
        <div className="flex items-center justify-between gap-3 pt-2">
          <Button variant="link" className="h-auto p-0 text-[13px] text-ai-foreground" onClick={onRestart}>Restart the tour</Button>
          <Button size="lg" onClick={onClose} autoFocus>Explore on my own</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

/** Dims the page around the Tour button, with a label under it. Re-measured every frame, like the steps. */
function TourButtonSpotlight() {
  const [layout, setLayout] = useState<Layout | null>(null)
  useEffect(() => {
    let frame = 0
    let key = ""
    const tick = () => {
      const anchor = measure("tour-button")
      const next = { targets: anchor ? [anchor] : [], anchor, pop: { x: 0, y: 0 }, view: { w: window.innerWidth, h: window.innerHeight } }
      const k = JSON.stringify(next)
      if (k !== key) {
        key = k
        setLayout(next)
      }
      frame = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(frame)
  }, [])
  const a = layout?.anchor
  if (!layout || !a) return null
  return (
    <>
      <Highlight layout={layout} />
      <p aria-hidden className="pointer-events-none fixed z-40 rounded-md bg-foreground px-2.5 py-1.5 text-xs text-card" style={{ right: layout.view.w - a.x - a.w, top: a.y + a.h + PAD + 10 }}>
        Tour lives here: restart or jump to a stage
      </p>
    </>
  )
}

type Box = { x: number; y: number; w: number; h: number }
const PAD = 6
const GAP = 16
const EDGE = 12
const WIDTH = 304

/** Every element with this data-tour value, joined into one box; null while none is on the page. */
function measure(name: string): Box | null {
  const boxes = [...document.querySelectorAll(`[data-tour="${name}"]`)]
    .map((e) => e.getBoundingClientRect())
    .filter((r) => r.width > 0 && r.height > 0)
  if (!boxes.length) return null
  const x = Math.min(...boxes.map((r) => r.left))
  const y = Math.min(...boxes.map((r) => r.top))
  return { x, y, w: Math.max(...boxes.map((r) => r.right)) - x, h: Math.max(...boxes.map((r) => r.bottom)) - y }
}

/** Where the popover goes: beside the anchor on the step's side, kept on screen. */
export function place(side: TourStep["side"], a: Box, size: { w: number; h: number }, view: { w: number; h: number }) {
  const at =
    side === "right" ? { x: a.x + a.w + PAD + GAP, y: a.y - PAD }
    : side === "left" ? { x: a.x - PAD - GAP - size.w, y: a.y - PAD }
    : { x: a.x - PAD, y: a.y + a.h + PAD + GAP }
  return {
    x: Math.min(Math.max(at.x, EDGE), view.w - size.w - EDGE),
    y: Math.min(Math.max(at.y, EDGE), view.h - size.h - EDGE),
  }
}

type Layout = { targets: Box[]; anchor: Box | null; pop: { x: number; y: number }; view: { w: number; h: number } }

function StepView({ index, onBack, onNext, onClose }: { index: number; onBack: () => void; onNext: () => void; onClose: () => void }) {
  const step = TOUR_STEPS[index]
  const router = useRouter()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const here = pathname + (search ? `?${search}` : "")
  const popRef = useRef<HTMLDivElement>(null)
  const [layout, setLayout] = useState<Layout | null>(null)
  const [waited, setWaited] = useState<number | null>(null)
  const titleId = useId()
  const last = index === TOUR_STEPS.length - 1

  // Open the step's page once per step. Clicking around afterwards doesn't pull the visitor back.
  const opened = useRef<number | null>(null)
  useEffect(() => {
    if (opened.current === index) return
    opened.current = index
    if (here !== step.href) router.push(step.href)
  }, [index, here, step.href, router])

  // Follow the targets every frame: pages load, images arrive and panes scroll.
  useEffect(() => {
    let frame = 0
    let key = ""
    let scrolled = false
    const tick = () => {
      const view = { w: window.innerWidth, h: window.innerHeight }
      const targets = step.targets.map(measure).filter((b): b is Box => !!b)
      const anchor = measure(step.anchor)
      if (anchor && !scrolled) {
        scrolled = true
        document.querySelector(`[data-tour="${step.anchor}"]`)?.scrollIntoView({ block: "nearest" })
      }
      const size = { w: popRef.current?.offsetWidth ?? WIDTH, h: popRef.current?.offsetHeight ?? 240 }
      const pop = anchor ? place(step.side, anchor, size, view) : { x: 0, y: 0 }
      const next = { targets, anchor, pop, view }
      const k = JSON.stringify(next)
      if (k !== key) {
        key = k
        setLayout(next)
      }
      frame = requestAnimationFrame(tick)
    }
    tick()
    // If the targets never show (the visitor went elsewhere), dock the popover instead of hiding it.
    const t = setTimeout(() => setWaited(index), 1500)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(t)
    }
  }, [step, index])

  // Focus moves to the popover on each step, so ← → work straight away.
  useEffect(() => {
    popRef.current?.focus({ preventScroll: true })
  }, [index])

  // Esc closes from anywhere except another dialog; arrows only while focus is in the popover.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target instanceof Element ? e.target : null
      const inside = !!t && !!popRef.current?.contains(t)
      // Arrows also work when nothing in particular has focus, but never inside a field or another widget.
      const free = inside || !t || t === document.body
      if (e.key === "Escape" && (inside || !t?.closest("[role=dialog], [role=alertdialog], [role=menu]"))) onClose()
      else if (free && e.key === "ArrowRight") onNext()
      else if (free && e.key === "ArrowLeft" && index > 0) onBack()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [index, onBack, onNext, onClose])

  const found = !!layout?.anchor
  const docked = !found && waited === index
  const sheet = !!layout && layout.view.w < 1024

  return (
    <>
      {found && layout && <Highlight layout={layout} />}
      <div
        ref={popRef}
        role="dialog"
        aria-modal="false"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          "fixed z-50 flex flex-col gap-3 rounded-xl border border-border bg-card p-4 text-foreground shadow-raised outline-none focus-visible:ring-2 focus-visible:ring-ring",
          sheet || docked ? "right-3 bottom-3 left-3 sm:left-auto sm:w-[340px]" : "w-[304px] transition-[left,top] duration-200 motion-reduce:transition-none",
          !found && !docked && "invisible"
        )}
        style={found && !sheet && layout ? { left: layout.pop.x, top: layout.pop.y } : undefined}
      >
        <div className="flex items-center justify-between">
          <p className="font-mono text-[11px] tracking-[0.35px] text-muted-foreground uppercase">Step {index + 1} of {TOUR_STEPS.length}</p>
          <Button variant="ghost" size="xs" className="-mr-1 text-muted-foreground" onClick={onClose}>
            Skip tour <X />
          </Button>
        </div>
        <h2 id={titleId} className="text-[15px] font-semibold">{step.title}</h2>
        <dl className="flex flex-col gap-2 text-[13px] leading-snug">
          <Role label="You">{step.you}</Role>
          <Role label="AI" ai>{step.ai}</Role>
          <Role label="You decide">{step.decide}</Role>
        </dl>
        {docked && <p className="text-xs text-muted-foreground">This step is on another page. Next or Back takes you there.</p>}
        <div className="flex items-center justify-between pt-1">
          <ol aria-label={`Step ${index + 1} of ${TOUR_STEPS.length}`} className="flex gap-1">
            {TOUR_STEPS.map((s, i) => (
              <li key={i} aria-hidden className={cn("size-1.5 rounded-full", i === index ? "bg-primary" : i < index ? "bg-ai-foreground" : "bg-border")} />
            ))}
          </ol>
          <div className="flex gap-2">
            <Button variant="outline" disabled={index === 0} onClick={onBack}>Back</Button>
            <Button onClick={onNext}>{last ? "Finish" : "Next"}</Button>
          </div>
        </div>
      </div>
    </>
  )
}

function Role({ label, ai, children }: { label: string; ai?: boolean; children: string }) {
  return (
    <div className="flex gap-2">
      <dt
        className={cn(
          "h-fit w-[76px] shrink-0 rounded-xs px-1.5 py-0.5 text-center font-mono text-[10px] tracking-[0.3px] uppercase",
          ai ? "border border-dashed border-ai-foreground bg-ai-soft text-ai-foreground" : "bg-muted text-muted-foreground"
        )}
      >
        {label}
      </dt>
      <dd className={cn(children === NO_AI && "text-muted-foreground")}>{children}</dd>
    </div>
  )
}

/** Dims the page except the step's targets, each with a blue ring. Clicks pass through to the page. */
function Highlight({ layout }: { layout: Layout }) {
  const { w, h } = layout.view
  const holes = layout.targets.map((b) => ({ x: b.x - PAD, y: b.y - PAD, w: b.w + PAD * 2, h: b.h + PAD * 2 }))
  // Small round targets (the rail icon) get a circle; everything else a rounded box.
  const radius = (b: Box) => (b.w < 50 && b.h < 50 ? b.w / 2 : 10)
  const hole = (b: Box, r = radius(b)) =>
    `M${b.x + r} ${b.y}H${b.x + b.w - r}A${r} ${r} 0 0 1 ${b.x + b.w} ${b.y + r}V${b.y + b.h - r}A${r} ${r} 0 0 1 ${b.x + b.w - r} ${b.y + b.h}H${b.x + r}A${r} ${r} 0 0 1 ${b.x} ${b.y + b.h - r}V${b.y + r}A${r} ${r} 0 0 1 ${b.x + r} ${b.y}Z`
  return (
    <svg aria-hidden className="pointer-events-none fixed inset-0 z-40" width={w} height={h}>
      <path d={`M0 0H${w}V${h}H0Z${holes.map(hole).join("")}`} fillRule="evenodd" fill="rgb(36 42 49 / 0.58)" />
      {holes.map((b, i) => (
        <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx={radius(b)} fill="none" stroke="var(--primary)" strokeWidth={2} />
      ))}
    </svg>
  )
}
