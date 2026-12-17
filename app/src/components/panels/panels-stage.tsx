"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MapPin, X } from "lucide-react";
import { useStored } from "@/lib/stored";
import { stageHref } from "@/lib/stages";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Storyboard } from "./storyboard";
import { RenderView } from "./render-view";
import { Inspector } from "./inspector";
import {
  versionOf,
  type PanelEdits,
  type PanelItem,
  type PanelsData,
} from "./types";

export type View = "storyboard" | "render" | "inspector";
const NO_EDITS: PanelEdits = {};

export type StageProps = {
  data: PanelsData;
  panel: PanelItem;
  edits: PanelEdits;
  setEdits: (fn: (e: PanelEdits) => PanelEdits) => void;
  /** The view tabs, for the view's own toolbar. */
  tabs: React.ReactNode;
  list: React.ReactNode;
  next: () => void;
  select: (id: string) => void;
};

export function PanelsStage({ data }: { data: PanelsData }) {
  const [edits, setEdits] = useStored<PanelEdits>(
    `ps-panels:${data.episodeId}`,
    NO_EDITS,
  );
  const query = useSearchParams();
  // ?view=render opens a view directly (the guided tour links to it).
  const asked = query.get("view");
  const askedView = asked === "render" || asked === "inspector" ? asked : null;
  const [view, setView] = useState<View>(askedView ?? "storyboard");
  const [seenAsk, setSeenAsk] = useState(askedView);
  if (askedView !== seenAsk) {
    setSeenAsk(askedView);
    if (askedView) setView(askedView);
  }
  const placeId = query.get("place");
  const panelId = query.get("panel");
  const router = useRouter();
  const place = placeId
    ? data.panels.flatMap((p) => p.places).find((x) => x.id === placeId)
    : undefined;
  const shown = useMemo(
    () =>
      place
        ? data.panels.filter((p) => p.places.some((x) => x.id === place.id))
        : data.panels,
    [data.panels, place],
  );
  const [selectedId, setSelectedId] = useState(
    shown.find((p) => p.id === panelId)?.id ?? shown[0]?.id ?? data.panels[0].id,
  );
  const panel = data.panels.find((p) => p.id === selectedId) ?? data.panels[0];

  const step = (by: number) => {
    const i = shown.findIndex((p) => p.id === panel.id);
    const next = shown[Math.min(shown.length - 1, Math.max(0, i + by))];
    if (next) setSelectedId(next.id);
  };

  // J / K move between panels, like a reader scrolling.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target instanceof Element ? e.target : null;
      if (
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        t?.closest("input, textarea, [contenteditable], [role=dialog]")
      )
        return;
      if (e.key === "j") step(1);
      if (e.key === "k") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const tabs = (
    <Tabs value={view} onValueChange={(v) => setView(v as View)}>
      <TabsList>
        <TabsTrigger value="storyboard">Storyboard</TabsTrigger>
        <TabsTrigger value="render">Render</TabsTrigger>
        <TabsTrigger value="inspector">Inspector</TabsTrigger>
      </TabsList>
    </Tabs>
  );

  const sub = (p: PanelItem) => {
    const v = versionOf(p, edits);
    if (view === "storyboard")
      return p.sketch ? "Synthetic sketch" : "From the script";
    if (view === "render") return `In episode · ${v.label}`;
    if (v.id !== p.currentVersionId) return `Changed by you · ${v.label}`;
    return v.kind === "fix" ? "Quality fix · in episode" : "Approved";
  };
  const header =
    view === "storyboard"
      ? `${data.panels.length} panels · sketches ${data.panels.filter((p) => p.sketch).length}/${data.panels.length}`
      : view === "render"
        ? `${data.panels.length} panels · ${data.panels.length} rendered`
        : `${data.panels.length} panels · by scene`;

  const item = (p: PanelItem) => (
    <li key={p.id}>
      <button
        type="button"
        id={`panel-item-${p.number}`}
        onClick={() => setSelectedId(p.id)}
        aria-current={p.id === panel.id || undefined}
        className={cn(
          "flex w-full items-center gap-3 rounded-sm border bg-card p-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring",
          p.id === panel.id
            ? view === "inspector" || place
              ? "border-primary bg-ai-soft"
              : "border-foreground"
            : "border-border hover:border-foreground/40",
        )}
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-xs bg-muted text-[11px] text-muted-foreground">
          {p.number}
        </span>
        <span className="flex flex-col">
          <span className="text-[13px]">Panel {p.number}</span>
          <span className="text-[11px] text-muted-foreground">{sub(p)}</span>
        </span>
      </button>
    </li>
  );

  const list = (
    <nav
      aria-label="Panels"
      className={cn(
        "flex shrink-0 flex-col gap-2 overflow-y-auto border-r border-border bg-card px-3 py-4",
        view === "inspector" ? "w-[240px]" : "w-[220px]",
      )}
    >
      <p className="text-xs text-muted-foreground">
        {place ? `${shown.length} matching panels` : header}
      </p>
      {place && (
        <p className="flex items-center gap-2 rounded-sm border border-border bg-muted px-2.5 py-2 text-[13px]">
          <MapPin className="size-3.5" />{" "}
          <span className="flex-1">{place.name}</span>
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Show all panels"
            onClick={() => router.replace(stageHref(data.episodeId, "panels"))}
          >
            <X />
          </Button>
        </p>
      )}
      {view === "inspector" && !place ? (
        data.scenes.map((s) => (
          <section
            key={s.id}
            aria-label={s.title}
            className="flex flex-col gap-2"
          >
            <h3 className="pt-1 text-[11px] text-muted-foreground">
              {s.title}
            </h3>
            <ul className="flex flex-col gap-2">
              {shown.filter((p) => p.sceneId === s.id).map(item)}
            </ul>
          </section>
        ))
      ) : (
        <ul className="flex flex-col gap-2">{shown.map(item)}</ul>
      )}
    </nav>
  );

  const props: StageProps = {
    data,
    panel,
    edits,
    setEdits,
    tabs,
    list,
    next: () => step(1),
    select: setSelectedId,
  };
  return (
    <main className="flex h-[calc(100vh-60px)] flex-col overflow-hidden">
      {view === "storyboard" && <Storyboard {...props} />}
      {view === "render" && <RenderView {...props} />}
      {view === "inspector" && <Inspector {...props} />}
    </main>
  );
}

/** The toolbar row under the top bar: view tabs, then the view's own controls. */
export function Bar({
  tabs,
  children,
  end,
}: {
  tabs: React.ReactNode;
  children?: React.ReactNode;
  end?: React.ReactNode;
}) {
  return (
    <div className="flex h-12 shrink-0 items-center gap-6 border-b border-border bg-background px-4">
      {tabs}
      <div className="flex min-w-0 flex-1 items-center gap-2">{children}</div>
      <div className="flex items-center gap-2">{end}</div>
    </div>
  );
}

/** A label + value block in a side panel. */
export function Fact({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="font-mono text-[10px] tracking-[0.35px] text-muted-foreground uppercase">
        {label}
      </p>
      <div className="text-[13px]">{children}</div>
    </div>
  );
}
