"use client";

import Image from "next/image";
import { useEffect, useImperativeHandle, useRef, useState } from "react";
import { Eraser, Pencil } from "lucide-react";
import { useStored } from "@/lib/stored";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Bar, Fact, type StageProps } from "./panels-stage";
import type { PanelItem } from "./types";

type Tool = "pencil" | "eraser";
const NO_DRAWINGS: Record<string, string> = {};
const FRAME_H = 460;

// 05.01 Storyboard the episode, 05.01a filtered to a place
export function Storyboard({ data, panel, tabs, list, next }: StageProps) {
  const [tool, setTool] = useState<Tool>("pencil");
  // shortcut: drawings are PNG data URLs in localStorage (about 5 MB total); move to files when the app has a backend
  const [drawings, setDrawings] = useStored<Record<string, string>>(
    `ps-sketch:${data.episodeId}`,
    NO_DRAWINGS,
  );
  const pad = useRef<PadHandle>(null);
  const lines = panel.script.text ? panel.script.text.split(" · ") : [];
  const mine = !!drawings[panel.id];

  return (
    <>
      <Bar
        tabs={tabs}
        end={
          <>
            <Button variant="outline" onClick={() => pad.current?.undo()}>
              Undo
            </Button>
            <Button variant="outline" onClick={next}>
              Next panel <kbd className="text-[11px] tabular-nums">J</kbd>
            </Button>
          </>
        }
      >
        <ToolButton
          active={tool === "pencil"}
          onClick={() => setTool("pencil")}
          icon={<Pencil />}
        >
          Sketch
        </ToolButton>
        <Disabled label="Pose" why="Posing needs the live version." />
        <Disabled label="Mannequin" why="Mannequins need the live version." />
        <Disabled
          label="Bubble zone"
          why="Bubble zones are placed in Lettering."
        />
        <ToolButton
          active={tool === "eraser"}
          onClick={() => setTool("eraser")}
          icon={<Eraser />}
        >
          Eraser
        </ToolButton>
      </Bar>
      <div className="flex min-h-0 flex-1 pl-[70px]">
        {list}
        <section
          aria-label={`Panel ${panel.number} storyboard`}
          className="flex min-w-0 flex-1 flex-col items-center gap-4 overflow-y-auto bg-muted/40 p-5"
        >
          <div className="flex w-[560px] flex-col gap-1.5 rounded-sm border border-border bg-card px-3 py-2.5">
            <p className="type-label text-muted-foreground">
              Panel {panel.number} · from the script
            </p>
            <p className="text-[13px]">{panel.script.action}</p>
            <p className="text-[11px] text-muted-foreground">
              {lines.length
                ? lines.map((l) => `“${l.replace(/^[^:]*:\s*/, "")}”`).join(" ")
                : "No dialogue"}{" "}
              · In it: {panel.script.inIt}
            </p>
          </div>
          <SketchPad
            key={panel.id}
            ref={pad}
            panel={panel}
            tool={tool}
            saved={drawings[panel.id]}
            onSave={(url) =>
              setDrawings((d) =>
                url
                  ? { ...d, [panel.id]: url }
                  : Object.fromEntries(
                      Object.entries(d).filter(([k]) => k !== panel.id),
                    ),
              )
            }
          />
          <p className="text-[11px] text-muted-foreground">
            {mine ? "Your drawing is saved in this browser. " : ""}Draw with the
            mouse or a pen. Rough is fine.
          </p>
        </section>
        <aside
          aria-label="Panel details"
          className="flex w-[260px] shrink-0 flex-col gap-5 overflow-y-auto border-l border-border bg-card p-5"
        >
          <h2 className="text-base font-semibold">Panel {panel.number}</h2>
          <Fact label="Composition">
            {panel.sketch ? (
              <span className="flex flex-col gap-1">
                Synthetic stand-in sketch{" "}
                <Badge variant="outline">Not used for the render</Badge>
                <span className="text-[11px] text-muted-foreground">
                  {panel.sketch.note}
                </span>
              </span>
            ) : mine ? (
              "Your sketch (this browser)"
            ) : (
              <span className="text-muted-foreground">
                No sketch. The render was made from the script.
              </span>
            )}
          </Fact>
          <Fact label="Shot">{panel.script.shot}</Fact>
          <Fact label="In this panel">
            <span className="flex flex-col gap-2">
              {panel.cast.length > 0 && (
                <span className="flex flex-wrap gap-1.5">
                  {panel.cast.map((c) => (
                    <Badge key={c} variant="secondary">
                      {c}
                    </Badge>
                  ))}
                </span>
              )}
              {panel.places.map((x) => (
                <span key={x.id} className="flex items-center gap-2">
                  {x.image && (
                    <Image
                      src={x.image}
                      alt=""
                      width={48}
                      height={32}
                      className="h-8 w-12 rounded-xs object-cover"
                    />
                  )}
                  <span className="flex flex-col text-xs">
                    {x.name}
                    <span className="text-[11px] text-muted-foreground">
                      {x.kind === "place" ? "Place" : "Prop"}
                    </span>
                  </span>
                </span>
              ))}
            </span>
          </Fact>
          <Fact label="Text in the script">
            {lines.length
              ? `${lines.length} ${lines.length === 1 ? "line" : "lines"}, placed in Lettering`
              : "No text in this panel"}
          </Fact>
          <p className="mt-auto text-[11px] text-muted-foreground">
            Rough is fine. Shapes and poses are enough; the AI follows your
            composition and never invents one.
          </p>
        </aside>
      </div>
    </>
  );
}

export function ToolButton({
  active,
  onClick,
  icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Button
      variant={active ? "secondary" : "ghost"}
      aria-pressed={active}
      onClick={onClick}
      className={cn(active && "ring-1 ring-foreground/20")}
    >
      {icon} {children}
    </Button>
  );
}

function Disabled({ label, why }: { label: string; why: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="ghost" aria-disabled className="text-muted-foreground">
          {label}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{why}</TooltipContent>
    </Tooltip>
  );
}

type PadHandle = { undo: () => void };

function SketchPad({
  ref,
  panel,
  tool,
  saved,
  onSave,
}: {
  ref: React.Ref<PadHandle>;
  panel: PanelItem;
  tool: Tool;
  saved?: string;
  onSave: (url: string | null) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const history = useRef<ImageData[]>([]);
  const drawing = useRef(false);
  const size = panel.sketch ?? panel.size;
  const width = Math.min(560, Math.round((FRAME_H * size.width) / size.height));
  const height = Math.round((width * size.height) / size.width);

  // Load the saved drawing once per panel (the pad is keyed by panel id).
  const first = useRef(saved);
  useEffect(() => {
    const c = canvas.current!;
    const dpr = window.devicePixelRatio || 1;
    c.width = width * dpr;
    c.height = height * dpr;
    const ctx = c.getContext("2d")!;
    ctx.scale(dpr, dpr);
    if (first.current) {
      const img = new window.Image();
      img.onload = () => ctx.drawImage(img, 0, 0, width, height);
      img.src = first.current;
    }
  }, [width, height]);

  const ctx = () => canvas.current!.getContext("2d")!;
  const point = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top] as const;
  };
  const isEmpty = () =>
    !ctx()
      .getImageData(0, 0, canvas.current!.width, canvas.current!.height)
      .data.some((v, i) => i % 4 === 3 && v > 0);
  const save = () =>
    onSave(isEmpty() ? null : canvas.current!.toDataURL("image/png"));

  useImperativeHandle(ref, () => ({
    undo: () => {
      const prev = history.current.pop();
      if (!prev) return;
      ctx().putImageData(prev, 0, 0);
      save();
    },
  }));

  return (
    <div
      className="relative shrink-0 overflow-hidden rounded-xs border border-border bg-[#f7f4ec]"
      style={{ width, height }}
    >
      {panel.sketch && (
        <Image
          src={panel.sketch.image}
          alt={`Synthetic stand-in sketch for panel ${panel.number}`}
          fill
          sizes="560px"
          className="object-contain"
        />
      )}
      {panel.sketch && (
        <Badge variant="outline" className="absolute top-2 left-2 bg-card">
          Synthetic stand-in
        </Badge>
      )}
      <canvas
        ref={canvas}
        aria-label={`Sketch pad for panel ${panel.number}. Draw with a pointer.`}
        className={cn(
          "absolute inset-0 size-full touch-none",
          tool === "pencil" ? "cursor-crosshair" : "cursor-cell",
        )}
        onPointerDown={(e) => {
          const c = ctx();
          history.current = [
            ...history.current.slice(-19),
            c.getImageData(0, 0, canvas.current!.width, canvas.current!.height),
          ];
          drawing.current = true;
          canvas.current!.setPointerCapture(e.pointerId);
          c.globalCompositeOperation =
            tool === "eraser" ? "destination-out" : "source-over";
          c.strokeStyle = "#2b2b2b";
          c.lineWidth = tool === "eraser" ? 18 : 2;
          c.lineCap = c.lineJoin = "round";
          c.beginPath();
          c.moveTo(...point(e));
          c.lineTo(...point(e)); // a tap leaves a dot
          c.stroke();
        }}
        onPointerMove={(e) => {
          if (!drawing.current) return;
          ctx().lineTo(...point(e));
          ctx().stroke();
        }}
        onPointerUp={() => {
          if (!drawing.current) return;
          drawing.current = false;
          save();
        }}
      />
    </div>
  );
}
