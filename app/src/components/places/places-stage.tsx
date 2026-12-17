"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  CircleCheck,
  FileImage,
  ImageUp,
  Loader2,
  MapPin,
  Pencil,
  Sparkles,
} from "lucide-react";
import type { PlaceOption } from "@/lib/pilot";
import { stageHref } from "@/lib/stages";
import { useStored } from "@/lib/stored";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { selectableVariants } from "@/components/studio/selectable";

export type PlaceItem = {
  id: string;
  kind: "place" | "prop";
  name: string;
  description: string;
  imageBy: "creator" | "ai";
  /** An approved reference image, or null when the image is one of `options`. */
  reference: string | null;
  attachedOptionId: string | null;
  panels: number;
  note: string;
  options: PlaceOption[];
};

/** What the creator changed in this browser. The pilot files are never touched. */
type PlaceEdits = {
  details?: Record<string, { name: string; description: string }>;
  attached?: Record<string, string>;
  added?: {
    id: string;
    kind: "place" | "prop";
    name: string;
    description: string;
  }[];
};
type Upload = { name: string; type: string; url: string };
type Mode =
  | { kind: "view" }
  | { kind: "review-upload"; upload: Upload }
  | { kind: "create" }
  | { kind: "generating"; time: string }
  | { kind: "options"; time: string; preview: number }
  | { kind: "details" };

const NO_EDITS: PlaceEdits = {};
const card = "rounded-xl border border-border bg-card shadow-card";
const TIMES = ["Day", "Evening", "Night"];

export function PlacesStage({
  episodeId,
  items: base,
}: {
  episodeId: string;
  items: PlaceItem[];
}) {
  const [edits, setEdits] = useStored<PlaceEdits>(
    `ps-places:${episodeId}`,
    NO_EDITS,
  );
  // shortcut: uploads live only for this visit (object URLs); store them when the app has a backend
  const [uploads, setUploads] = useState<Record<string, Upload>>({});
  const [selected, setSelected] = useState(base[0]?.id ?? "");
  const [mode, setMode] = useState<Mode>({ kind: "view" });
  const [notice, setNotice] = useState("");
  const [uploading, setUploading] = useState(false);
  const [adding, setAdding] = useState(false);
  const [finding, setFinding] = useState(false);

  const added: PlaceItem[] = (edits.added ?? []).map((a) => ({
    ...a,
    imageBy: "creator",
    reference: null,
    attachedOptionId: null,
    panels: 0,
    note: "Added by you in this browser.",
    options: [],
  }));
  const items = [...base, ...added].map((p) => ({
    ...p,
    ...edits.details?.[p.id],
    attachedOptionId: edits.attached?.[p.id] ?? p.attachedOptionId,
  }));
  const item = items.find((p) => p.id === selected);

  const select = (id: string) => {
    setSelected(id);
    setMode({ kind: "view" });
    setNotice("");
  };
  const attachOption = (p: PlaceItem, option: PlaceOption, n: number) => {
    setEdits((e) => ({ ...e, attached: { ...e.attached, [p.id]: option.id } }));
    setUploads((u) =>
      Object.fromEntries(Object.entries(u).filter(([k]) => k !== p.id)),
    );
    setMode({ kind: "view" });
    setNotice(`Option ${n} attached to ${p.name}.`);
  };

  return (
    <main className="flex h-[calc(100vh-60px)] gap-6 overflow-hidden p-6 pl-[76px]">
      <section
        aria-labelledby="places-title"
        className="flex w-[300px] shrink-0 flex-col gap-2.5 overflow-y-auto pb-2"
      >
        <div className="flex items-center justify-between">
          <h1 id="places-title" className="text-base font-semibold">
            Places and props
          </h1>
          <div className="flex gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon-sm"
                  className="rounded-sm border"
                  onClick={() => setFinding(true)}
                  aria-label="Find places and props in the script"
                >
                  <Sparkles />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                Find places and props in the script
              </TooltipContent>
            </Tooltip>
            <Button variant="outline" size="sm" onClick={() => setAdding(true)}>
              Add places/props
            </Button>
          </div>
        </div>
        <h2 className="pt-1 text-xs text-muted-foreground">In library</h2>
        <ul className="flex flex-col gap-2.5">
          {items.map((p) => {
            const thumb = uploads[p.id]?.url ?? imageOf(p);
            return (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => select(p.id)}
                  aria-current={selected === p.id || undefined}
                  className={cn(
                    selectableVariants({ selected: selected === p.id }),
                    "flex w-full items-center gap-3 p-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  )}
                >
                  <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xs border border-border bg-card">
                    {thumb ? (
                      // Uploads are blob: URLs, which next/image can't optimise.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={thumb}
                        alt=""
                        className="size-full object-cover"
                      />
                    ) : p.kind === "prop" ? (
                      <BookOpen className="size-4 text-muted-foreground/60" />
                    ) : (
                      <MapPin className="size-4 text-muted-foreground/60" />
                    )}
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-[13px]">{p.name}</span>
                    <span className="text-[11px] text-muted-foreground">
                      {p.kind === "place" ? "Place" : "Prop"} ·{" "}
                      {p.panels ? `${p.panels} ${p.panels === 1 ? "panel" : "panels"}` : "Not in this episode"}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {item ? (
        <section
          aria-labelledby="place-name"
          className={cn(
            card,
            "flex min-w-0 flex-1 flex-col gap-4 overflow-y-auto p-5",
          )}
        >
          <header className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h2 id="place-name" className="text-2xl font-semibold tracking-[-0.45px]">
                {item.name}
              </h2>
              <p className="text-xs text-muted-foreground">
                {item.kind === "place" ? "Place" : "Prop"} · In library ·{" "}
                {item.panels
                  ? `used in ${item.panels} ${item.panels === 1 ? "panel" : "panels"}`
                  : "not used in this episode"}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="lg"
                onClick={() => setUploading(true)}
              >
                Upload a reference
              </Button>
              {item.options.length ? (
                <Button
                  variant="ai"
                  size="lg"
                  onClick={() => {
                    setMode({ kind: "create" });
                    setNotice("");
                  }}
                >
                  <Sparkles /> Create with AI
                </Button>
              ) : (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ai"
                      size="lg"
                      aria-disabled
                      className="opacity-60"
                    >
                      <Sparkles /> Create with AI
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-[260px]">
                    The demo has pre-made options for the bookshop only. Other
                    places need the live version with ComfyUI.
                  </TooltipContent>
                </Tooltip>
              )}
              <Button
                variant="outline"
                size="lg"
                onClick={() => {
                  setMode({ kind: "details" });
                  setNotice("");
                }}
              >
                Edit details
              </Button>
            </div>
          </header>

          {mode.kind === "view" && (
            <Reference
              item={item}
              upload={uploads[item.id]}
              notice={notice}
              episodeId={episodeId}
              onReplace={() => setUploading(true)}
            />
          )}
          {mode.kind === "review-upload" && (
            <ReviewUpload
              item={item}
              upload={mode.upload}
              onAnother={() => setUploading(true)}
              onAttach={() => {
                setUploads((u) => ({ ...u, [item.id]: mode.upload }));
                setMode({ kind: "view" });
                setNotice(
                  `Reference attached to ${item.name}. It stays until you leave this page.`,
                );
              }}
            />
          )}
          {mode.kind === "create" && (
            <CreateForm
              item={item}
              onCancel={() => setMode({ kind: "view" })}
              onCreate={(time) => setMode({ kind: "generating", time })}
            />
          )}
          {mode.kind === "generating" && (
            <Generating
              options={optionsFor(item, mode.time)}
              onDone={() =>
                setMode({ kind: "options", time: mode.time, preview: 0 })
              }
            />
          )}
          {mode.kind === "options" && (
            <Options
              item={item}
              time={mode.time}
              preview={mode.preview}
              onPreview={(preview) => setMode({ ...mode, preview })}
              onTime={(time) => setMode({ kind: "generating", time })}
              onUse={(o, n) => attachOption(item, o, n)}
              onSettings={() => setMode({ kind: "create" })}
            />
          )}
          {mode.kind === "details" && (
            <DetailsForm
              key={item.id}
              item={item}
              onCancel={() => setMode({ kind: "view" })}
              onSave={(d) => {
                setEdits((e) => ({
                  ...e,
                  details: { ...e.details, [item.id]: d },
                }));
                setMode({ kind: "view" });
                setNotice("Details saved in this browser.");
              }}
            />
          )}
        </section>
      ) : (
        <section
          className={cn(
            card,
            "flex flex-1 items-center justify-center text-xs text-muted-foreground",
          )}
        >
          Choose a place or prop.
        </section>
      )}

      {item && (
        <UploadImageDialog
          open={uploading}
          onOpenChange={setUploading}
          name={item.name}
          onPick={(upload) => {
            setUploading(false);
            setMode({ kind: "review-upload", upload });
            setNotice("");
          }}
        />
      )}
      <AddDialog
        open={adding}
        onOpenChange={setAdding}
        onAdd={(a) => {
          setEdits((e) => ({ ...e, added: [...(e.added ?? []), a] }));
          select(a.id);
          setNotice(
            `${a.name} was added to the library. Give it a reference image next.`,
          );
        }}
      />
      <FindDialog
        open={finding}
        onOpenChange={setFinding}
        names={base.filter((p) => p.panels).map((p) => p.name)}
      />
    </main>
  );
}

const optionsFor = (p: PlaceItem, time: string) =>
  p.options.filter((o) => o.time === time).slice(0, 4);
const imageOf = (p: PlaceItem) =>
  p.reference ??
  p.options.find((o) => o.id === p.attachedOptionId)?.image ??
  null;

function Notice({
  children,
  icon = <CircleCheck className="size-4" />,
}: {
  children: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <p
      role="status"
      className="flex items-center gap-2.5 rounded-sm border border-border bg-muted px-3 py-2.5 text-[13px]"
    >
      {icon} {children}
    </p>
  );
}

// 04.01, 04A.03, 04B.04: the attached reference.
function Reference({
  item,
  upload,
  notice,
  episodeId,
  onReplace,
}: {
  item: PlaceItem;
  upload?: Upload;
  notice: string;
  episodeId: string;
  onReplace: () => void;
}) {
  const optionIndex = item.options.findIndex(
    (o) => o.id === item.attachedOptionId,
  );
  const option = item.options[optionIndex];
  const src = upload?.url ?? imageOf(item);
  const title = upload
    ? upload.name
    : option
      ? `Option ${(optionIndex % 4) + 1}`
      : "Reference image";
  const made = upload
    ? `Uploaded image · ${upload.type}`
    : option
      ? `Created with AI · ${option.view} · ${option.time}`
      : item.imageBy === "ai"
        ? "Created with AI · approved render"
        : "Added by you";
  return (
    <>
      {notice && <Notice>{notice}</Notice>}
      {src ? (
        <div className="flex gap-5">
          {/* eslint-disable-next-line @next/next/no-img-element -- uploads are blob: URLs */}
          <img
            src={src}
            alt={`${item.name} reference`}
            data-tour="place-reference"
            className="aspect-[3/2] w-[512px] shrink-0 rounded-xs border border-border object-cover"
          />
          <div className="flex flex-col gap-1.5">
            <p className="text-sm">{title}</p>
            <p className="text-xs text-muted-foreground">{made}</p>
            <p className="pt-2 text-xs text-muted-foreground">
              {item.panels
                ? "Used when you render panels set here."
                : "Available when you render panels set here."}
            </p>
            {item.note && (
              <p className="text-xs text-muted-foreground">{item.note}</p>
            )}
            <p className="pt-2 text-xs text-muted-foreground">
              {item.description}
            </p>
          </div>
        </div>
      ) : (
        <div className="flex h-[300px] flex-col items-center justify-center gap-1.5 rounded-xl border border-border text-center">
          <FileImage className="size-5 text-muted-foreground/60" />
          <p className="text-sm">No reference yet</p>
          <p className="text-xs text-muted-foreground">
            Upload an image or create options with AI.
          </p>
        </div>
      )}
      <footer className="mt-auto flex justify-end gap-2 pt-4">
        {src && (
          <Button variant="outline" size="lg" onClick={onReplace}>
            Replace reference
          </Button>
        )}
        {item.panels > 0 && (
          <Button size="lg" asChild>
            <Link href={`${stageHref(episodeId, "panels")}?place=${item.id}`}>
              View matching panels ({item.panels})
            </Link>
          </Button>
        )}
      </footer>
    </>
  );
}

// 04A.02 Upload · Review image
function ReviewUpload({
  item,
  upload,
  onAnother,
  onAttach,
}: {
  item: PlaceItem;
  upload: Upload;
  onAnother: () => void;
  onAttach: () => void;
}) {
  return (
    <>
      <Notice icon={<FileImage className="size-4" />}>
        Review the image before attaching it to {item.name}.
      </Notice>
      <div className="flex gap-5">
        {/* eslint-disable-next-line @next/next/no-img-element -- blob: URL */}
        <img
          src={upload.url}
          alt="The image you chose"
          className="aspect-[3/2] w-[512px] shrink-0 rounded-xs border border-border object-cover"
        />
        <div className="flex flex-col gap-1.5">
          <p className="text-sm">{upload.name}</p>
          <p className="text-xs text-muted-foreground">
            Uploaded image · {upload.type}
          </p>
          <p className="pt-2 text-xs text-muted-foreground">
            The full image will be used as the reference for this {item.kind}.
          </p>
        </div>
      </div>
      <footer className="mt-auto flex justify-end gap-2 pt-4">
        <Button variant="outline" size="lg" onClick={onAnother}>
          Choose another image
        </Button>
        <Button size="lg" onClick={onAttach}>
          Attach reference
        </Button>
      </footer>
    </>
  );
}

// 04B.01 Create with AI · Set up
function CreateForm({
  item,
  onCancel,
  onCreate,
}: {
  item: PlaceItem;
  onCancel: () => void;
  onCreate: (time: string) => void;
}) {
  const [description, setDescription] = useState(item.description);
  const [time, setTime] = useState("Day");
  const [noPeople, setNoPeople] = useState(true);
  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        onCreate(time);
      }}
    >
      <div className="flex gap-6">
        <div className="flex flex-1 flex-col gap-1.5">
          <Label
            htmlFor="place-description"
            className="text-[13px] text-foreground"
          >
            Place description
          </Label>
          <Textarea
            id="place-description"
            className="min-h-[110px] bg-muted"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <p className="text-[11px] text-muted-foreground">
            Filled in from the script and your notes. Edit it freely.
          </p>
        </div>
        <div className="flex w-[300px] flex-col gap-1.5">
          <p className="text-[13px]">Layout sketch (optional)</p>
          <Tooltip>
            <TooltipTrigger asChild>
              <div
                tabIndex={0}
                aria-disabled
                className="flex h-[110px] items-center justify-center gap-2 rounded-sm border border-dashed border-border text-[11px] text-muted-foreground"
              >
                <Pencil className="size-3.5" /> Drop a rough sketch or photo
              </div>
            </TooltipTrigger>
            <TooltipContent className="max-w-[240px]">
              Layout sketches need the live version with ComfyUI.
            </TooltipContent>
          </Tooltip>
          <p className="text-[11px] text-muted-foreground">
            Use a sketch to position walls, windows and furniture.
          </p>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-6">
        <div className="flex flex-col gap-2">
          <p className="text-xs text-muted-foreground">View</p>
          <Tabs value="Wide">
            <TabsList className="bg-transparent p-0">
              <TabsTrigger value="Wide">Wide</TabsTrigger>
              <TabsTrigger value="Interior detail" disabled>
                Interior detail
              </TabsTrigger>
              <TabsTrigger value="Outside" disabled>
                Outside
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-xs text-muted-foreground">Time of day</p>
          <Tabs value={time} onValueChange={setTime}>
            <TabsList className="bg-transparent p-0">
              {TIMES.map((t) => (
                <TabsTrigger key={t} value={t}>
                  {t}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-xs text-muted-foreground">People</p>
          <label className="flex items-center gap-2 text-[13px]">
            <Checkbox
              checked={noPeople}
              onCheckedChange={(v) => setNoPeople(!!v)}
            />{" "}
            No people in the shot
          </label>
        </div>
      </div>
      <p className="text-[11px] text-muted-foreground">
        The demo has wide shots only. Interior detail and outside views need the
        live version.
      </p>
      <div className="flex items-center justify-between border-t border-border pt-4">
        <p className="text-xs text-muted-foreground">
          Uses the episode look and renders locally with ComfyUI.
        </p>
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" variant="ai">
            <Sparkles /> Create 4 options
          </Button>
        </div>
      </div>
    </form>
  );
}

// 04B.02 Generate options: replays the pre-made renders one by one.
function Generating({
  options,
  onDone,
}: {
  options: PlaceOption[];
  onDone: () => void;
}) {
  const [ready, setReady] = useState(0);
  const done = useRef(onDone);
  useEffect(() => {
    // shortcut: replays pre-made renders; the live version polls ComfyUI
    const t = setInterval(() => setReady((r) => r + 1), 700);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (ready > options.length) done.current();
  }, [ready, options.length]);
  const shown = Math.min(ready, options.length);
  return (
    <>
      <div className="flex flex-col gap-3 rounded-xl border border-border p-4">
        <p className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-2.5">
            <Loader2 className="size-4 animate-spin" /> Creating background
            options
          </span>
          <span role="status" className="text-xs text-muted-foreground">
            {shown} of {options.length} ready
          </span>
        </p>
        <Progress value={(shown / options.length) * 100} />
        <p className="text-xs text-muted-foreground">
          Demo replay of options rendered earlier with ComfyUI.
        </p>
      </div>
      <ul className="grid grid-cols-4 gap-3">
        {options.map((o, i) => (
          <li key={o.id} className="flex flex-col gap-1.5">
            {i < shown ? (
              <Image
                src={o.image}
                alt={`Option ${i + 1}`}
                width={900}
                height={600}
                sizes="200px"
                className="aspect-[3/2] rounded-xs border border-border object-cover"
              />
            ) : (
              <span className="flex aspect-[3/2] items-center justify-center rounded-xs border border-dashed border-border">
                <Loader2 className="size-4 animate-spin text-muted-foreground" />
              </span>
            )}
            <span className="text-[11px] text-muted-foreground">
              Option {i + 1} · {i < shown ? "Ready" : "Rendering"}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

// 04B.03 Create with AI · Review options
function Options({
  item,
  time,
  preview,
  onPreview,
  onTime,
  onUse,
  onSettings,
}: {
  item: PlaceItem;
  time: string;
  preview: number;
  onPreview: (n: number) => void;
  onTime: (t: string) => void;
  onUse: (o: PlaceOption, n: number) => void;
  onSettings: () => void;
}) {
  const options = optionsFor(item, time);
  const current = options[preview];
  const nextTime = TIMES[(TIMES.indexOf(time) + 1) % TIMES.length];
  return (
    <>
      <div className="flex justify-center rounded-xl border border-border p-4">
        <Image
          src={current.image}
          alt={`Option ${preview + 1}, previewing`}
          width={900}
          height={600}
          sizes="512px"
          className="aspect-[3/2] w-[512px] rounded-xs border border-border object-cover"
        />
      </div>
      <div className="flex items-center justify-between">
        <p className="text-sm">Previewing option {preview + 1}</p>
        <Button size="lg" onClick={() => onUse(current, preview + 1)}>
          {current.id === item.attachedOptionId
            ? `Keep option ${preview + 1}`
            : `Use option ${preview + 1} as reference`}
        </Button>
      </div>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">Background options</h3>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" onClick={() => onTime(nextTime)}>
              Try {nextTime.toLowerCase()} instead
            </Button>
          </TooltipTrigger>
          <TooltipContent className="max-w-[240px]">
            The demo has 4 options per time of day. New renders need the live
            version.
          </TooltipContent>
        </Tooltip>
      </div>
      <RadioGroup
        value={String(preview)}
        onValueChange={(v) => onPreview(Number(v))}
        className="grid grid-cols-4 gap-3"
        aria-label="Background options"
      >
        {options.map((o, i) => (
          <label key={o.id} className="flex cursor-pointer flex-col gap-1.5">
            <span
              className={cn(
                selectableVariants({ selected: preview === i }),
                "relative flex justify-center p-1.5",
              )}
            >
              <RadioGroupItem
                value={String(i)}
                className="sr-only"
                aria-label={`Option ${i + 1}`}
              />
              <Image
                src={o.image}
                alt=""
                width={900}
                height={600}
                sizes="140px"
                className="aspect-[3/2] w-[140px] rounded-xs object-cover"
              />
            </span>
            <span className="flex justify-between text-[11px] text-muted-foreground">
              Option {i + 1}
              {o.id === item.attachedOptionId && (
                <span className="text-foreground">In use</span>
              )}
            </span>
          </label>
        ))}
      </RadioGroup>
      <div className="mt-auto flex items-center justify-between pt-2 text-xs text-muted-foreground">
        {current.view} · {time} · No people
        <Button variant="ghost" size="sm" onClick={onSettings}>
          Edit generation settings
        </Button>
      </div>
    </>
  );
}

function DetailsForm({
  item,
  onCancel,
  onSave,
}: {
  item: PlaceItem;
  onCancel: () => void;
  onSave: (d: { name: string; description: string }) => void;
}) {
  const [form, setForm] = useState({
    name: item.name,
    description: item.description,
  });
  return (
    <form
      className="flex max-w-[640px] flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        onSave({
          name: form.name.trim(),
          description: form.description.trim(),
        });
      }}
    >
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="detail-name">Name</Label>
        <Input
          id="detail-name"
          required
          className="h-9"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="detail-description">Description</Label>
        <Textarea
          id="detail-description"
          className="min-h-[100px]"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
        <p className="text-[11px] text-muted-foreground">
          Goes into every render set here. Write it like a note to an artist.
        </p>
      </div>
      <div className="flex gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={!form.name.trim()}>
          Save details
        </Button>
      </div>
    </form>
  );
}

// 04A.01 Upload · Choose a reference image
function UploadImageDialog({
  open,
  onOpenChange,
  name,
  onPick,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  name: string;
  onPick: (u: Upload) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [over, setOver] = useState(false);
  const take = (file?: File) => {
    if (!file) return;
    const type = {
      "image/jpeg": "JPG",
      "image/png": "PNG",
      "image/webp": "WEBP",
    }[file.type];
    if (!type) return setError(`${file.name} isn't a JPG, PNG or WEBP image.`);
    setError("");
    onPick({ name: file.name, type, url: URL.createObjectURL(file) });
  };
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o);
        setError("");
      }}
    >
      <DialogContent className="sm:max-w-[512px]">
        <DialogHeader>
          <DialogTitle>Upload a reference</DialogTitle>
          <DialogDescription>{name}</DialogDescription>
        </DialogHeader>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            take(e.dataTransfer.files[0]);
          }}
          className={cn(
            "flex flex-col items-center gap-1.5 rounded-sm border border-dashed p-6 text-center",
            over ? "border-primary bg-ai-soft" : "border-border",
          )}
        >
          <ImageUp className="size-5 text-muted-foreground/60" />
          <p className="text-sm">Drag an image here</p>
          <p className="text-xs text-muted-foreground">JPG, PNG or WEBP</p>
          <input
            ref={input}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            tabIndex={-1}
            onChange={(e) => {
              take(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <div className="flex gap-2 pt-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={() => input.current?.click()}>Browse files</Button>
          </div>
        </div>
        {error && (
          <p role="alert" className="text-xs text-destructive">
            {error}
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}

function AddDialog({
  open,
  onOpenChange,
  onAdd,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onAdd: (a: {
    id: string;
    kind: "place" | "prop";
    name: string;
    description: string;
  }) => void;
}) {
  const empty = {
    kind: "place" as "place" | "prop",
    name: "",
    description: "",
  };
  const [form, setForm] = useState(empty);
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o);
        if (!o) setForm(empty);
      }}
    >
      <DialogContent className="sm:max-w-[512px]">
        <DialogHeader>
          <DialogTitle>Add a place or prop</DialogTitle>
          <DialogDescription>
            Add it to the library, then give it a reference image.
          </DialogDescription>
        </DialogHeader>
        <form
          id="add-place"
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            onAdd({
              id: `added-${Date.now()}`,
              kind: form.kind,
              name: form.name.trim(),
              description: form.description.trim(),
            });
            onOpenChange(false);
            setForm(empty);
          }}
        >
          <Tabs
            value={form.kind}
            onValueChange={(v) =>
              setForm({ ...form, kind: v as "place" | "prop" })
            }
          >
            <TabsList>
              <TabsTrigger value="place">Place</TabsTrigger>
              <TabsTrigger value="prop">Prop</TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="add-name" className="text-xs text-foreground">
              Name (required)
            </Label>
            <Input
              id="add-name"
              required
              autoFocus
              className="h-9"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="add-description"
              className="text-xs text-foreground"
            >
              Description (optional)
            </Label>
            <Textarea
              id="add-description"
              className="min-h-[76px] bg-muted"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </div>
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="add-place" disabled={!form.name.trim()}>
            Add to library
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Find in script: everything the script names is already in the library, so the demo says so.
function FindDialog({
  open,
  onOpenChange,
  names,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  names: string[];
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[512px]">
        <FindBody names={names} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

// Mounts each time the dialog opens, so the replay starts fresh.
function FindBody({
  names,
  onClose,
}: {
  names: string[];
  onClose: () => void;
}) {
  const [step, setStep] = useState<"finding" | "done">("finding");
  useEffect(() => {
    // shortcut: replays a fixed result; the live version reads the script with the model
    const t = setTimeout(() => setStep("done"), 1200);
    return () => clearTimeout(t);
  }, []);
  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {step === "finding"
            ? "Finding places and props"
            : "Nothing new found"}
        </DialogTitle>
        <DialogDescription>
          Checking the approved script and comparing it with the library.
        </DialogDescription>
      </DialogHeader>
      {step === "finding" ? (
        <p
          role="status"
          className="flex items-center justify-center gap-2.5 py-8 text-[13px]"
        >
          <Loader2 className="size-4 animate-spin" /> Reading the approved
          script…
        </p>
      ) : (
        <p role="status" className="text-[13px]">
          Every place and prop in the script is already in the library:{" "}
          {names.join(", ")}.
        </p>
      )}
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          {step === "finding" ? "Cancel" : "Close"}
        </Button>
      </DialogFooter>
    </>
  );
}
