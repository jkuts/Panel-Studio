"use client";

import Image from "next/image";
import { useEffect, useImperativeHandle, useRef, useState } from "react";
import {
  Brush,
  ChevronRight,
  Eraser,
  Loader2,
  RotateCcw,
  Sparkles,
  Square,
  Trash2,
  Undo2,
} from "lucide-react";
import type { PanelVersion } from "@/lib/episode";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Bar, Fact, type StageProps } from "./panels-stage";
import { ToolButton } from "./storyboard";
import { versionOf, type PanelItem } from "./types";

const STRIP_W = 300;

const statusLabel = (p: PanelItem, v: PanelVersion, shownId: string) =>
  v.id === shownId
    ? "In episode"
    : v.status === "proposal"
      ? "AI proposal"
      : v.status === "rejected"
        ? "Rejected"
        : v.kind === "render" && v === p.versions[0]
          ? "Original"
          : "Replaced";

// 05.05 Inspect a panel; 05.04 fix one area (a replay of the pilot's real quality fixes)
export function Inspector(props: StageProps) {
  const { data, panel, edits, setEdits, tabs, list, select } = props;
  const [fixing, setFixing] = useState(false);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const strip = useRef<HTMLDivElement>(null);
  const shown = versionOf(panel, edits);
  const preview = panel.versions.find((v) => v.id === previewId) ?? shown;
  const changed = Object.keys(edits.current ?? {}).length;

  // A new panel resets the preview and scrolls the strip to it.
  const [lastPanel, setLastPanel] = useState(panel.id);
  if (lastPanel !== panel.id) {
    setLastPanel(panel.id);
    setPreviewId(null);
    setFixing(false);
  }
  useEffect(() => {
    strip.current
      ?.querySelector(`[data-panel="${panel.id}"]`)
      ?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [panel.id, fixing]);

  const use = (v: PanelVersion) => {
    setEdits((e) => {
      const current = { ...e.current };
      if (v.id === panel.currentVersionId) delete current[panel.id];
      else current[panel.id] = v.id;
      return { ...e, current };
    });
    setPreviewId(null);
  };

  if (fixing)
    return <FixArea {...props} onDone={() => setFixing(false)} onUse={use} />;

  return (
    <>
      <Bar
        tabs={tabs}
        end={
          <>
            <Button variant="outline" onClick={() => setFixing(true)}>
              Fix one area
            </Button>
            <Button
              variant="outline"
              disabled={!changed}
              onClick={() => setEdits((e) => ({ ...e, current: {} }))}
            >
              Reset changes{changed ? ` (${changed})` : ""}
            </Button>
          </>
        }
      >
        <span className="text-xs text-muted-foreground">
          Strip · as readers scroll it
        </span>
      </Bar>
      <div className="flex min-h-0 flex-1 pl-[70px]">
        {list}
        <div
          ref={strip}
          className="flex min-w-0 flex-1 justify-center overflow-y-auto bg-muted/40"
        >
          <ol
            aria-label="Episode strip"
            className="flex w-[336px] flex-col items-center bg-card py-6"
          >
            {data.panels.map((p) => {
              const v = p.id === panel.id ? preview : versionOf(p, edits);
              const selected = p.id === panel.id;
              return (
                <li
                  key={p.id}
                  data-panel={p.id}
                  className={cn(
                    "relative",
                    p.gapBefore ? "mt-16" : "mt-6 first:mt-0",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => select(p.id)}
                    aria-label={`Select panel ${p.number}`}
                    aria-pressed={selected}
                    className="block rounded-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Image
                      src={v.image}
                      alt={`Panel ${p.number}`}
                      width={p.size.width}
                      height={p.size.height}
                      sizes={`${STRIP_W}px`}
                      style={{
                        width: STRIP_W,
                        height: (STRIP_W * p.size.height) / p.size.width,
                      }}
                      className={cn(
                        "rounded-xs",
                        selected &&
                          "outline-2 outline-offset-2 outline-primary",
                      )}
                    />
                  </button>
                  <span
                    className={cn(
                      "absolute top-2 left-2 rounded-xs px-1.5 py-0.5 text-[11px]",
                      selected
                        ? "bg-primary text-primary-foreground"
                        : "bg-card",
                    )}
                  >
                    Panel {p.number}
                    {selected &&
                      (preview.id !== shown.id
                        ? ` · Previewing ${preview.label}`
                        : " · Selected")}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
        <aside
          aria-label={`Panel ${panel.number} details`}
          className="flex w-[320px] shrink-0 flex-col gap-5 overflow-y-auto border-l border-border bg-card p-5"
        >
          <h2 className="text-base font-semibold">Panel {panel.number}</h2>
          <Fact label="Beat">{panel.script.action}</Fact>
          <Fact label="Versions">
            <span className="flex flex-col gap-3">
              <span
                role="radiogroup"
                aria-label="Versions"
                className="flex flex-wrap gap-2"
              >
                {panel.versions.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    role="radio"
                    aria-checked={preview.id === v.id}
                    aria-label={`${v.label}, ${statusLabel(panel, v, shown.id).toLowerCase()}`}
                    onClick={() => setPreviewId(v.id)}
                    className="flex w-[84px] flex-col items-center gap-1 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Image
                      src={v.image}
                      alt=""
                      width={panel.size.width}
                      height={panel.size.height}
                      sizes="84px"
                      className={cn(
                        "h-[60px] w-[84px] rounded-xs border object-cover",
                        preview.id === v.id
                          ? "border-2 border-primary"
                          : "border-border",
                        v.status === "proposal" && "border-dashed",
                      )}
                    />
                    <span className="text-[11px] text-muted-foreground">
                      {v.label}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      {statusLabel(panel, v, shown.id)}
                    </span>
                  </button>
                ))}
              </span>
              {preview.verdict && (
                <span className="text-xs text-muted-foreground">
                  {preview.verdict}
                </span>
              )}
              {preview.id !== shown.id &&
                (preview.status === "rejected" ? (
                  <span className="text-xs text-muted-foreground">
                    Rejected versions can&apos;t go back into the episode.
                  </span>
                ) : (
                  <span className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => use(preview)}
                    >
                      Use {preview.label.toLowerCase()}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setPreviewId(null)}
                    >
                      Cancel
                    </Button>
                  </span>
                ))}
            </span>
          </Fact>
          {panel.qc ? (
            <Quality qc={panel.qc} />
          ) : (
            <Fact label="Quality check">
              Not inspected. No issues were flagged in review.
            </Fact>
          )}
          <Fact label="Provenance">
            {preview.origin === "ai" ? "AI" : "Creator"} ·{" "}
            {preview.provenance.engine}
            {preview.provenance.note && (
              <span className="block text-xs text-muted-foreground">
                {preview.provenance.note}
              </span>
            )}
            <span className="block text-xs text-muted-foreground">
              {preview.id === shown.id
                ? "Accepted by you."
                : preview.status === "proposal"
                  ? "AI proposal: not in the episode until you use it."
                : preview.status === "rejected"
                  ? "Rejected by you."
                  : "Replaced by a later version."}
            </span>
          </Fact>
        </aside>
      </div>
    </>
  );
}

function Quality({ qc }: { qc: NonNullable<PanelItem["qc"]> }) {
  return (
    <Fact label="Quality check">
      <span className="flex flex-col gap-1.5">
        {qc.originalScore !== null
          ? `${qc.originalScore} → ${qc.score} after fix`
          : `Score ${qc.score}`}{" "}
        · {qc.issues.length} {qc.issues.length === 1 ? "issue" : "issues"} fixed
        {qc.issues.map((i) => (
          <span key={i.id} className="text-xs text-muted-foreground">
            <Badge variant="outline" className="mr-1">
              {i.severity}
            </Badge>
            {i.description}
          </span>
        ))}
        <details className="text-xs text-muted-foreground">
          <summary className="cursor-pointer">
            Checked and fine ({qc.checkedOk.length})
          </summary>
          <ul className="mt-1 list-disc pl-4">
            {qc.checkedOk.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </details>
      </span>
    </Fact>
  );
}

// 05.04 Fix one area: the mask starts as the issue's box and the creator can brush, box or erase it; Repaint replays the fix attempts made for the pilot.
function FixArea({
  panel,
  edits,
  tabs,
  onDone,
  onUse,
}: StageProps & { onDone: () => void; onUse: (v: PanelVersion) => void }) {
  const qc = panel.qc;
  const issue = qc?.issues[0];
  const original = panel.versions[0];
  const fixes = panel.versions.filter((v) => v.kind === "fix");
  const shown = versionOf(panel, edits);
  const [step, setStep] = useState<"mask" | "repainting" | "done">("mask");
  const [pickedId, setPickedId] = useState(
    fixes.find((f) => f.status === "accepted")?.id ?? fixes[0]?.id ?? "",
  );
  const [side, setSide] = useState<"before" | "after">("after");
  const [prompt, setPrompt] = useState(issue?.fix ?? "");
  const picked = fixes.find((f) => f.id === pickedId)!;
  const image =
    step === "done" && side === "after" ? picked.image : original.image;
  const fit = Math.min(1, 470 / panel.size.height, 520 / panel.size.width);
  const box = issue?.location;
  // shortcut: the demo can only replay recorded fixes; other panels open for marking, the live version repaints them
  const recorded = fixes.length > 0;
  const w = panel.size.width * fit;
  const h = panel.size.height * fit;
  const [tool, setTool] = useState<MaskTool>("brush");
  const [size, setSize] = useState(28);
  const [marked, setMarked] = useState(!!box);
  const pad = useRef<MaskHandle>(null);

  useEffect(() => {
    if (step !== "repainting") return;
    // shortcut: replays the pilot's recorded fix attempts; the live version sends the mask to ComfyUI
    const t = setTimeout(() => setStep("done"), 1500);
    return () => clearTimeout(t);
  }, [step]);

  return (
    <>
      <Bar
        tabs={tabs}
        end={
          <>
            {step === "done" && (
              <Tabs
                value={side}
                onValueChange={(v) => setSide(v as "before" | "after")}
              >
                <TabsList>
                  <TabsTrigger value="before">Before</TabsTrigger>
                  <TabsTrigger value="after">After</TabsTrigger>
                </TabsList>
              </Tabs>
            )}
            <Button variant="outline" onClick={onDone}>
              Done
            </Button>
          </>
        }
      >
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-[13px]"
        >
          <button
            type="button"
            onClick={onDone}
            className="text-muted-foreground hover:text-foreground"
          >
            Inspector
          </button>
          <ChevronRight className="size-3.5 text-muted-foreground" />
          <span className="text-muted-foreground">Panel {panel.number}</span>
          <ChevronRight className="size-3.5 text-muted-foreground" />
          <span aria-current="page">Fix one area</span>
        </nav>
      </Bar>
      <div className="flex min-h-0 flex-1 pl-[70px]">
        <section
          aria-label="Fix one area"
          className="flex min-w-0 flex-1 flex-col items-center gap-3 overflow-y-auto bg-muted/40 p-5"
        >
          {step !== "done" && (
            <div
              role="toolbar"
              aria-label="Mark the area to repaint"
              className="flex items-center gap-1 rounded-sm border border-border bg-card p-1 shadow-card"
            >
              <ToolButton
                active={tool === "brush"}
                onClick={() => setTool("brush")}
                icon={<Brush />}
              >
                Brush
              </ToolButton>
              <ToolButton
                active={tool === "box"}
                onClick={() => setTool("box")}
                icon={<Square />}
              >
                Box
              </ToolButton>
              <ToolButton
                active={tool === "eraser"}
                onClick={() => setTool("eraser")}
                icon={<Eraser />}
              >
                Eraser
              </ToolButton>
              <span aria-hidden className="mx-1 h-5 w-px bg-border" />
              <span className="flex items-center gap-2 px-1 text-xs text-muted-foreground">
                Size
                <Slider
                  aria-label="Brush size"
                  className="w-24"
                  min={6}
                  max={80}
                  value={[size]}
                  onValueChange={([v]) => setSize(v)}
                  disabled={tool === "box"}
                />
              </span>
              <span aria-hidden className="mx-1 h-5 w-px bg-border" />
              <IconTool label="Undo" onClick={() => pad.current?.undo()}>
                <Undo2 />
              </IconTool>
              <IconTool
                label="Clear the mask"
                onClick={() => pad.current?.clear()}
              >
                <Trash2 />
              </IconTool>
              {box && (
                <IconTool
                  label="Reset to the area the quality check flagged"
                  onClick={() => pad.current?.reset()}
                >
                  <RotateCcw />
                </IconTool>
              )}
            </div>
          )}
          <div className="relative" style={{ width: w, height: h }}>
            <Image
              src={image}
              alt={`Panel ${panel.number}, ${step === "done" && side === "after" ? picked.label.toLowerCase() : "original"}`}
              fill
              sizes="520px"
              className="rounded-xs object-cover"
            />
            {step !== "done" && (
              <MaskPad
                ref={pad}
                width={w}
                height={h}
                box={box}
                tool={tool}
                size={size}
                locked={step !== "mask"}
                onChange={setMarked}
              />
            )}
            {step === "repainting" && (
              <span
                role="status"
                className="absolute inset-x-0 bottom-3 mx-auto flex w-fit items-center gap-2 rounded-full bg-card px-3 py-1.5 text-xs shadow-card"
              >
                <Loader2 className="size-3.5 animate-spin" /> Repainting the
                marked area…
              </span>
            )}
          </div>
          <form
            className="flex w-[600px] items-center gap-2 rounded-sm border border-border bg-card p-2"
            onSubmit={(e) => {
              e.preventDefault();
              setStep("repainting");
            }}
          >
            <Textarea
              aria-label="What to change in the marked area"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe what should change in the marked area"
              className="min-h-0 flex-1 resize-none bg-muted text-[13px]"
              rows={2}
            />
            <Button
              type="submit"
              variant="ai"
              disabled={step !== "mask" || !marked || !recorded}
            >
              <Sparkles /> Repaint area
            </Button>
          </form>
          <p className="text-[11px] text-muted-foreground">
            {!recorded
              ? "Mark the area and describe the change. This panel has no recorded fix, so the demo can't repaint it; the live version sends your mask to ComfyUI."
              : marked
                ? "Only the marked area changes; the rest of the panel stays exactly as it is. In the demo, Repaint replays the fix made for the pilot."
                : "Mark an area to repaint with the brush or the box."}
          </p>
        </section>
        <aside
          aria-label="Versions"
          className="flex w-[260px] shrink-0 flex-col gap-3 overflow-y-auto border-l border-border bg-card p-4"
        >
          <h2 className="text-base font-semibold">Versions</h2>
          {step === "done" && (
            <ul
              role="radiogroup"
              aria-label="Fix attempts"
              className="flex flex-col gap-2"
            >
              {fixes.map((f) => (
                <li key={f.id}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={f.id === pickedId}
                    aria-label={`${f.label}, ${f.id === shown.id ? "in episode" : f.status}`}
                    onClick={() => {
                      setPickedId(f.id);
                      setSide("after");
                    }}
                    className={cn(
                      "flex w-full flex-col gap-0.5 rounded-sm border p-2.5 text-left",
                      f.id === pickedId ? "border-foreground" : "border-border",
                    )}
                  >
                    <span className="text-[13px]">
                      {f.label} ·{" "}
                      {f.id === shown.id
                        ? "in episode"
                        : f.status === "rejected"
                          ? "rejected"
                          : "proposal"}
                    </span>
                    {f.verdict && (
                      <span className="text-[11px] text-muted-foreground">
                        {f.verdict}
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
          <p className="rounded-sm border border-border p-2.5 text-[13px]">
            Original{" "}
            <span className="block text-[11px] text-muted-foreground">
              {original.label} · first render
            </span>
          </p>
          {step === "done" && (
            <div className="flex flex-wrap gap-2">
              {picked.status !== "rejected" && picked.id !== shown.id && (
                <Button
                  size="sm"
                  onClick={() => {
                    onUse(picked);
                    onDone();
                  }}
                >
                  Use {picked.label.toLowerCase()}
                </Button>
              )}
              {picked.id === shown.id && (
                <Badge variant="info">{picked.label} is in the episode</Badge>
              )}
              {shown.id !== original.id && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    onUse(original);
                    onDone();
                  }}
                >
                  Use original
                </Button>
              )}
            </div>
          )}
          <div className="mt-auto">
            <Fact label="Quality check">
              {qc
                ? `${qc.originalScore ?? "?"} → ${qc.score} after fix`
                : "Not inspected"}
            </Fact>
          </div>
        </aside>
      </div>
    </>
  );
}

type MaskTool = "brush" | "box" | "eraser";
type MaskHandle = { undo: () => void; clear: () => void; reset: () => void };
type Box = { x: number; y: number; width: number; height: number };
const MASK = "#7c3aed";

function IconTool({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={label}
          onClick={onClick}
        >
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

// The repaint mask: painted opaque and shown at 45%, so overlapping strokes don't stack.
function MaskPad({
  ref,
  width,
  height,
  box,
  tool,
  size,
  locked,
  onChange,
}: {
  ref: React.Ref<MaskHandle>;
  width: number;
  height: number;
  box?: Box | null;
  tool: MaskTool;
  size: number;
  locked: boolean;
  onChange: (marked: boolean) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const history = useRef<ImageData[]>([]);
  const start = useRef<{ x: number; y: number; before: ImageData } | null>(
    null,
  );
  const ctx = () => canvas.current!.getContext("2d")!;
  const snapshot = () =>
    ctx().getImageData(0, 0, canvas.current!.width, canvas.current!.height);
  const report = () =>
    onChange(snapshot().data.some((v, i) => i % 4 === 3 && v > 0));
  const push = () => {
    history.current = [...history.current.slice(-19), snapshot()];
  };
  const fillBox = () => {
    if (!box) return;
    const c = ctx();
    c.globalCompositeOperation = "source-over";
    c.fillStyle = MASK;
    c.fillRect(
      box.x * width,
      box.y * height,
      box.width * width,
      box.height * height,
    );
  };

  useEffect(() => {
    const c = canvas.current!;
    const dpr = window.devicePixelRatio || 1;
    c.width = width * dpr;
    c.height = height * dpr;
    const x = c.getContext("2d")!;
    x.scale(dpr, dpr);
    if (box) {
      // start from the area the quality check flagged
      x.fillStyle = MASK;
      x.fillRect(
        box.x * width,
        box.y * height,
        box.width * width,
        box.height * height,
      );
    }
  }, [width, height, box]);

  useImperativeHandle(ref, () => ({
    undo: () => {
      const prev = history.current.pop();
      if (prev) ctx().putImageData(prev, 0, 0);
      report();
    },
    clear: () => {
      push();
      ctx().clearRect(0, 0, width, height);
      report();
    },
    reset: () => {
      push();
      ctx().clearRect(0, 0, width, height);
      fillBox();
      report();
    },
  }));

  const point = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  return (
    <canvas
      ref={canvas}
      aria-label="Repaint mask. Draw with a pointer to mark the area to change."
      className={cn(
        "absolute inset-0 size-full touch-none opacity-45",
        locked
          ? "pointer-events-none"
          : tool === "eraser"
            ? "cursor-cell"
            : "cursor-crosshair",
      )}
      onPointerDown={(e) => {
        push();
        const p = point(e);
        canvas.current!.setPointerCapture(e.pointerId);
        start.current = { ...p, before: snapshot() };
        if (tool === "box") return;
        const c = ctx();
        c.globalCompositeOperation =
          tool === "eraser" ? "destination-out" : "source-over";
        c.strokeStyle = MASK;
        c.lineWidth = size;
        c.lineCap = c.lineJoin = "round";
        c.beginPath();
        c.moveTo(p.x, p.y);
        c.lineTo(p.x, p.y); // a tap leaves a dot
        c.stroke();
      }}
      onPointerMove={(e) => {
        const s = start.current;
        if (!s) return;
        const p = point(e);
        const c = ctx();
        if (tool === "box") {
          c.putImageData(s.before, 0, 0);
          c.globalCompositeOperation = "source-over";
          c.fillStyle = MASK;
          c.fillRect(
            Math.min(s.x, p.x),
            Math.min(s.y, p.y),
            Math.abs(p.x - s.x),
            Math.abs(p.y - s.y),
          );
        } else {
          c.lineTo(p.x, p.y);
          c.stroke();
        }
      }}
      onPointerUp={() => {
        if (!start.current) return;
        start.current = null;
        report();
      }}
    />
  );
}
