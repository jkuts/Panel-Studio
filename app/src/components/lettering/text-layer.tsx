"use client";

import {
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import type { LetterItem } from "@/lib/episode";
import {
  bubblePaths,
  bubbleShape,
  isBubble,
  LETTER_KIND,
  quadMatrix,
  quadSize,
} from "@/lib/lettering";
import s from "./lettering.module.css";

type Size = { width: number; height: number };

type Props = {
  items: LetterItem[];
  /** Natural size of the art, for handwriting mapped onto a page. */
  size: Size;
  /** Items can be picked and dragged (the panel is selected). */
  editable: boolean;
  selectedId: string | null;
  onSelect: (itemId: string) => void;
  /** Called once when a drag ends, with the move in % of the panel. */
  onMove: (itemId: string, dx: number, dy: number) => void;
};

/** The text layer: lettering drawn over the art, never baked into it (docs/lettering.md). */
export function TextLayer({
  items,
  size,
  editable,
  selectedId,
  onSelect,
  onMove,
}: Props) {
  const layerRef = useRef<HTMLDivElement>(null);

  function startDrag(e: ReactPointerEvent<HTMLElement>, it: LetterItem) {
    if (!editable || e.button !== 0) return;
    e.stopPropagation();
    onSelect(it.id);
    const el = e.currentTarget;
    const rect = layerRef.current!.getBoundingClientRect();
    const x0 = e.clientX;
    const y0 = e.clientY;
    let dx = 0;
    let dy = 0;
    el.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => {
      dx = ((ev.clientX - x0) / rect.width) * 100;
      dy = ((ev.clientY - y0) / rect.height) * 100;
      el.style.translate = `${ev.clientX - x0}px ${ev.clientY - y0}px`;
    };
    const up = () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.style.translate = "";
      // Ignore tiny moves so a click only selects.
      if (Math.hypot(dx, dy) > 0.4) onMove(it.id, dx, dy);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  }

  return (
    <div
      ref={layerRef}
      className={[s.layer, editable && s.editable].filter(Boolean).join(" ")}
      data-text-layer
    >
      {items.map((it) => {
        const common = {
          selected: it.id === selectedId,
          editable,
          onPointerDown: (e: ReactPointerEvent<HTMLElement>) =>
            startDrag(e, it),
          label: `${LETTER_KIND[it.k] ?? it.k}: ${it.t}`,
        };
        if (isBubble(it.k)) return <Bubble key={it.id} it={it} {...common} />;
        if (it.k === "ink")
          return <Ink key={it.id} it={it} size={size} {...common} />;
        return <Plain key={it.id} it={it} {...common} />;
      })}
    </div>
  );
}

type ItemProps = {
  it: LetterItem;
  selected: boolean;
  editable: boolean;
  label: string;
  onPointerDown: (e: ReactPointerEvent<HTMLElement>) => void;
};

const u = (n: number) => `calc(var(--u) * ${n})`;

function position(it: LetterItem): CSSProperties {
  const st: CSSProperties = { top: `${it.y ?? 0}%` };
  if (it.r != null) st.right = `${100 - it.r}%`;
  else st.left = `${it.x ?? 0}%`;
  return st;
}

function itemClass(
  base: string,
  { selected, editable }: { selected: boolean; editable: boolean },
) {
  return [base, s.item, editable && s.grab, selected && s.selected]
    .filter(Boolean)
    .join(" ");
}

/** Speech, thought, whisper and shout: the text sets the bubble's size; outline and tail drawn around it. */
function Bubble({ it, selected, editable, label, onPointerDown }: ItemProps) {
  const ref = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const shape = bubbleShape(it);

  useLayoutEffect(() => {
    const el = ref.current!;
    const svg = svgRef.current!;
    const layer = el.parentElement!;
    const draw = () => {
      const W = el.offsetWidth;
      const H = el.offsetHeight;
      const PW = layer.clientWidth;
      const PH = layer.clientHeight;
      if (!W || !PW || !PH) return;
      const { body, tail, tailFill } = bubblePaths(
        it,
        shape,
        W,
        H,
        el.offsetLeft,
        el.offsetTop,
        PW,
        PH,
      );
      svg.setAttribute("width", String(W));
      svg.setAttribute("height", String(H));
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      svg.innerHTML = `${tail ? `<path class="${s.o}" d="${tail}"/>` : ""}<path class="${s.o}" d="${body}"/>${tailFill ? `<path class="${s.f}" d="${tailFill}"/>` : ""}`;
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    ro.observe(layer);
    return () => ro.disconnect();
  }, [it, shape]);

  const text: CSSProperties = {};
  if (it.s) text.fontSize = u(it.s);
  if (it.pad) text.padding = `${u(it.pad[0])} ${u(it.pad[1])}`;

  return (
    <div
      ref={ref}
      className={itemClass(
        [s.bub, s[it.k], s[shape]].filter(Boolean).join(" "),
        { selected, editable },
      )}
      style={{ ...position(it), maxWidth: `${it.w ?? 40}%` }}
      onPointerDown={onPointerDown}
      aria-label={label}
      role={editable ? "button" : undefined}
    >
      <svg ref={svgRef} aria-hidden="true" />
      <div className={s.bt} style={text}>
        {it.t}
      </div>
    </div>
  );
}

/** Captions, sound effects, signs and note cards. */
function Plain({ it, selected, editable, label, onPointerDown }: ItemProps) {
  const cls = it.k === "note-m card" ? `${s.noteM} ${s.card}` : (s[it.k] ?? "");
  const st: CSSProperties = { ...position(it) };
  if (it.w) st.width = `${it.w}%`;
  // Same rule as the preview: full size at a 480-px strip, scaled down below it, never under 6 px.
  if (it.s)
    st.fontSize = `clamp(6px, calc(var(--u) * ${((it.s * 800) / 480).toFixed(2)}), ${it.s}px)`;
  return (
    <div
      className={itemClass(cls, { selected, editable })}
      style={st}
      onPointerDown={onPointerDown}
      aria-label={label}
      role={editable ? "button" : undefined}
    >
      {it.t}
    </div>
  );
}

/**
 * Handwriting written on a page: the text fills a four-corner area of the page,
 * mapped with a perspective transform and multiplied into the paper.
 */
function Ink({
  it,
  size,
  selected,
  editable,
  label,
  onPointerDown,
}: ItemProps & { size: Size }) {
  const ref = useRef<HTMLDivElement>(null);
  const hand = it.hand ?? "h";

  useLayoutEffect(() => {
    const el = ref.current!;
    const layer = el.parentElement!;
    const fit = () => {
      const PW = layer.clientWidth;
      const PH = layer.clientHeight;
      if (!PW || !PH || !it.q) return;
      const p = it.q.map(
        ([x, y]) =>
          [(x / size.width) * PW, (y / size.height) * PH] as [number, number],
      );
      const { w, h } = quadSize(p);
      el.style.transform = "none";
      el.style.width = `${w}px`;
      el.style.height = "auto";
      el.style.paddingTop = "0";
      let lo = 4;
      let hi = h;
      for (let i = 0; i < 14; i++) {
        const mid = (lo + hi) / 2;
        el.style.fontSize = `${mid}px`;
        if (el.scrollHeight <= h && el.scrollWidth <= w + 1) lo = mid;
        else hi = mid;
      }
      el.style.fontSize = `${lo}px`;
      el.style.height = `${h}px`;
      el.style.paddingTop = `${Math.max(0, (h - el.scrollHeight) / 2)}px`;
      el.style.transform = quadMatrix(p, w, h);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(layer);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [it, size.width, size.height]);

  return (
    <div
      ref={ref}
      className={itemClass(
        [s.ink, s[`hand_${hand}`]].filter(Boolean).join(" "),
        { selected, editable },
      )}
      style={{ textAlign: it.center ? "center" : undefined }}
      onPointerDown={onPointerDown}
      aria-label={label}
      role={editable ? "button" : undefined}
    >
      {it.t}
    </div>
  );
}
