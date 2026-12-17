"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronRight, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Bar, Fact, type StageProps } from "./panels-stage";
import { versionOf } from "./types";

const LIVE =
  "Rendering needs the live version with ComfyUI. The demo shows the renders made for the pilot.";
const COMPARE_PANELS = [3, 15, 26];

// Pre-generated in ComfyUI (manhwa checkpoint, restyled from each panel's own line art), 2026-12-16.
const LOOKS = [
  {
    id: "ink",
    name: "Look A · Ink",
    style: "Black-and-white manga · ink lines, screentone",
    note: "Pre-generated for the demo. All three panels on-model.",
  },
  {
    id: "flat",
    name: "Look B · Flat",
    style: "Flat colour · bold blocks, thick outlines",
    note: "Pre-generated for the demo. Panel 26 fixed to match the character sheets: Hana's sweater repainted cream, Mira's hair recoloured black.",
  },
];

// 05.02 Render and pick artwork (all 27 panels are accepted, so this shows the accepted art and what made it)
export function RenderView(props: StageProps) {
  const [comparing, setComparing] = useState(false);
  if (comparing)
    return <Compare {...props} onBack={() => setComparing(false)} />;
  const { data, panel, edits, tabs, list } = props;
  const v = versionOf(panel, edits);
  const render =
    panel.versions.find(
      (x) => x.kind === "render" && x.status !== "rejected",
    ) ?? v;
  const fit = Math.min(1, 460 / panel.size.height, 560 / panel.size.width);

  return (
    <>
      <Bar
        tabs={tabs}
        end={
          <>
            <Button variant="outline" onClick={() => setComparing(true)}>
              Compare episode styles
            </Button>
            <Live>
              <Button
                variant="outline"
                aria-disabled
                className="text-muted-foreground"
              >
                Render selected
              </Button>
            </Live>
          </>
        }
      >
        <span className="text-xs text-muted-foreground">
          Render queue: idle · all {data.panels.length} panels rendered
        </span>
      </Bar>
      <div className="flex min-h-0 flex-1 pl-[70px]">
        {list}
        <section
          aria-labelledby="render-title"
          className="flex min-w-0 flex-1 flex-col gap-4 overflow-y-auto bg-muted/40 p-5"
        >
          <h2
            id="render-title"
            className="flex items-center gap-2.5 text-sm font-medium"
          >
            <span className="truncate">
              Panel {panel.number} · {panel.script.action}
            </span>
            <Badge variant="outline" className="shrink-0">
              Accepted artwork
            </Badge>
          </h2>
          <div className="flex gap-3">
            <figure className="flex w-[120px] shrink-0 flex-col gap-1.5">
              {panel.sketch ? (
                <Image
                  src={panel.sketch.image}
                  alt=""
                  width={panel.sketch.width}
                  height={panel.sketch.height}
                  sizes="120px"
                  className="rounded-xs border border-border"
                />
              ) : (
                <p className="rounded-xs border border-dashed border-border bg-card p-2 text-[11px] text-muted-foreground">
                  {panel.script.shot}. {panel.script.action}
                </p>
              )}
              <figcaption className="text-[11px] text-muted-foreground">
                {panel.sketch
                  ? "Synthetic sketch (not used)"
                  : "Composition source: the script"}
              </figcaption>
            </figure>
            <figure data-tour="render" className="flex flex-col gap-1.5">
              <Image
                src={v.image}
                alt={`Panel ${panel.number}, ${v.label.toLowerCase()}`}
                width={panel.size.width}
                height={panel.size.height}
                sizes="560px"
                style={{
                  width: panel.size.width * fit,
                  height: panel.size.height * fit,
                }}
                className="rounded-xs border border-foreground"
              />
              <figcaption className="text-[11px] text-muted-foreground">
                In episode · {v.label}
              </figcaption>
            </figure>
          </div>
          <div className="flex items-center gap-3">
            <Live>
              <Button variant="ai" aria-disabled className="opacity-60">
                <Sparkles /> Render again
              </Button>
            </Live>
            <p className="text-xs text-muted-foreground">
              The current artwork stays in the episode until you accept a new
              render.
            </p>
          </div>
        </section>
        <aside
          data-tour="made-from"
          aria-label="Made from"
          className="flex w-[260px] shrink-0 flex-col gap-5 overflow-y-auto border-l border-border bg-card p-5"
        >
          <h2 className="text-base font-semibold">Made from</h2>
          <Fact label="Sketch">
            {panel.sketch
              ? "None used (a synthetic stand-in exists)"
              : "None · rendered from the script"}
          </Fact>
          <Fact label="Characters">
            {panel.cast.length
              ? panel.cast.map((c) => `${c} · approved sheet`).join(", ")
              : "No one on screen"}
          </Fact>
          <Fact label="References">
            {render.provenance.referenceIds
              .map((id) => data.refNames[id] ?? id)
              .join(", ") || "None"}
          </Fact>
          <Fact label="Look">Soft manhwa · one look for the episode</Fact>
          <Fact label="Engine">{render.provenance.engine}</Fact>
          {render.provenance.seed !== null && (
            <Fact label="Seed">{render.provenance.seed}</Fact>
          )}
          <Fact label="Script beat">{panel.script.action}</Fact>
        </aside>
      </div>
    </>
  );
}

function Live({ children }: { children: React.ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent className="max-w-[260px]">{LIVE}</TooltipContent>
    </Tooltip>
  );
}

// 05.03 Compare episode styles: the chosen look next to two pre-generated alternatives.
function Compare({
  data,
  edits,
  tabs,
  onBack,
}: StageProps & { onBack: () => void }) {
  const panels = data.panels.filter((p) => COMPARE_PANELS.includes(p.number));
  return (
    <>
      <Bar
        tabs={tabs}
        end={
          <Button variant="outline" onClick={onBack}>
            Back to Render
          </Button>
        }
      >
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-[13px]"
        >
          <button
            type="button"
            onClick={onBack}
            className="text-muted-foreground hover:text-foreground"
          >
            Render
          </button>
          <ChevronRight className="size-3.5 text-muted-foreground" />
          <span aria-current="page">Compare episode styles</span>
        </nav>
        <span className="text-[11px] text-muted-foreground">
          Same panels: {COMPARE_PANELS.join(", ")}
        </span>
      </Bar>
      <div className="grid min-h-0 flex-1 grid-cols-3 gap-4 overflow-y-auto bg-muted/40 py-5 pr-5 pl-[70px]">
        <section
          aria-labelledby="look-current"
          className="flex flex-col gap-3 rounded-xl border border-foreground bg-card p-4"
        >
          <h2
            id="look-current"
            className="flex items-center justify-between text-sm font-medium"
          >
            Current look <Badge variant="outline">Chosen</Badge>
          </h2>
          <p className="text-[11px] text-muted-foreground">
            Soft manhwa · clean lines, soft cel shading
          </p>
          <ul className="flex flex-col gap-3">
            {panels.map((p) => {
              const v = versionOf(p, edits);
              return (
                <li key={p.id} className="relative">
                  <Badge
                    variant="outline"
                    className="absolute top-1.5 left-1.5 bg-card"
                  >
                    Panel {p.number}
                  </Badge>
                  <Image
                    src={v.image}
                    alt={`Panel ${p.number} in the current look`}
                    width={p.size.width}
                    height={p.size.height}
                    sizes="360px"
                    className="max-h-[200px] w-auto rounded-xs border border-border object-contain"
                  />
                </li>
              );
            })}
          </ul>
        </section>
        {LOOKS.map((look) => (
          <section
            key={look.id}
            aria-labelledby={`look-${look.id}`}
            className="flex flex-col gap-3 rounded-xl border border-dashed border-border bg-card p-4"
          >
            <h2
              id={`look-${look.id}`}
              className="flex items-center justify-between text-sm font-medium"
            >
              {look.name}
              <Badge variant="outline" className="border-dashed">
                AI proposal
              </Badge>
            </h2>
            <p className="text-[11px] text-muted-foreground">{look.style}</p>
            <ul className="flex flex-col gap-3">
              {COMPARE_PANELS.map((n) => (
                <li key={n} className="relative">
                  <Badge
                    variant="outline"
                    className="absolute top-1.5 left-1.5 bg-card"
                  >
                    Panel {n}
                  </Badge>
                  <Image
                    src={`/episodes/margin-notes/looks/${look.id}-${String(n).padStart(2, "0")}.jpg`}
                    alt={`Panel ${n} in ${look.name}`}
                    width={800}
                    height={n === 3 ? 800 : 520}
                    sizes="360px"
                    className="max-h-[200px] w-auto rounded-xs border border-dashed border-border object-contain"
                  />
                </li>
              ))}
            </ul>
            <p className="mt-auto text-[11px] text-muted-foreground">{look.note}</p>
          </section>
        ))}
      </div>
      <div className="flex h-14 shrink-0 items-center justify-between border-t border-border bg-background pr-5 pl-[70px]">
        <p className="text-xs text-muted-foreground">
          Render 2–3 looks of the same panels, then choose one or let readers
          decide.
        </p>
        <Live>
          <Button
            variant="outline"
            aria-disabled
            className="text-muted-foreground"
          >
            Test looks with readers
          </Button>
        </Live>
      </div>
    </>
  );
}
