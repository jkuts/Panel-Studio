/**
 * Lettering geometry, ported from the published preview (story/margin-notes/preview/index.html)
 * so the editor and the preview draw text identically. Standard: docs/lettering.md.
 * Units: "u" = 1 px at an 800-px-wide strip.
 */
import type { LetterItem, LetterKind } from "./episode";

export const LETTER_KIND: Record<string, string> = {
  caption: "Caption",
  say: "Speech",
  think: "Thought",
  whisper: "Whisper",
  shout: "Shout",
  sfx: "Sound effect",
  sign: "Sign",
  ink: "Handwriting",
  "note-m card": "Note card",
};
export const HAND: Record<string, string> = {
  h: "Hana's hand",
  m: "Mira's hand",
  title: "Book title",
  sign: "Sign",
};

export const BUBBLE_KINDS: LetterKind[] = ["say", "think", "whisper", "shout"];
export const isBubble = (k: LetterKind) => BUBBLE_KINDS.includes(k);

export type BubbleShape = "oval" | "round" | "compact";

export function bubbleShape(it: LetterItem): BubbleShape {
  if (it.shape) return it.shape;
  if (!/\s/.test(it.t.trim())) return "compact";
  return it.t.length > 34 ? "round" : "oval";
}

const f1 = (v: number) => v.toFixed(1);

/**
 * Outline (+ short tail toward the speaker) for a bubble of W×H px.
 * bx/by: the bubble's top-left inside the panel; PW/PH: panel size in px.
 */
export function bubblePaths(
  it: LetterItem,
  shape: BubbleShape,
  W: number,
  H: number,
  bx: number,
  by: number,
  PW: number,
  PH: number,
) {
  const u = PW / 800;
  const cx = W / 2;
  const cy = H / 2;
  let body: string;
  if (it.k === "shout") {
    const n = 16;
    body =
      "M" +
      Array.from({ length: n * 2 }, (_, i) => {
        const a = (i * Math.PI) / n;
        const k = i % 2 ? 0.8 : 1;
        return `${f1(cx + cx * k * Math.cos(a))},${f1(cy + cy * k * Math.sin(a))}`;
      }).join(" L") +
      " Z";
  } else if (shape === "round") {
    const r = Math.min(H / 2, 22 * u);
    body = `M${f1(r)},0 H${f1(W - r)} A${f1(r)},${f1(r)} 0 0 1 ${f1(W)},${f1(r)} V${f1(H - r)} A${f1(r)},${f1(r)} 0 0 1 ${f1(W - r)},${f1(H)} H${f1(r)} A${f1(r)},${f1(r)} 0 0 1 0,${f1(H - r)} V${f1(r)} A${f1(r)},${f1(r)} 0 0 1 ${f1(r)},0 Z`;
  } else {
    body = `M0,${f1(cy)} A${f1(cx)},${f1(cy)} 0 1 1 ${f1(W)},${f1(cy)} A${f1(cx)},${f1(cy)} 0 1 1 0,${f1(cy)} Z`;
  }

  let tail: string | null = null;
  let tailFill: string | null = null;
  if (it.sx != null && it.sy != null) {
    const Sx = (it.sx / 100) * PW - bx;
    const Sy = (it.sy / 100) * PH - by;
    let dx = Sx - cx;
    let dy = Sy - cy;
    const dist = Math.hypot(dx, dy) || 1;
    dx /= dist;
    dy /= dist;
    const t =
      shape === "round"
        ? Math.min(cx / Math.abs(dx || 1e-6), cy / Math.abs(dy || 1e-6))
        : 1 / Math.hypot(dx / cx, dy / cy);
    const Ex = cx + dx * t;
    const Ey = cy + dy * t;
    const room = Math.hypot(Sx - Ex, Sy - Ey);
    const len = Math.max(10 * u, Math.min(30 * u, room - 8 * u));
    const Tx = Ex + dx * len;
    const Ty = Ey + dy * len;
    const px = -dy;
    const py = dx;
    const P = (back: number, side: number) =>
      `${f1(Ex - dx * back + px * side)},${f1(Ey - dy * back + py * side)}`;
    tail = `M${P(5 * u, 9 * u)} L${f1(Tx)},${f1(Ty)} L${P(5 * u, -9 * u)} Z`;
    tailFill = `M${P(7 * u, 7 * u)} L${f1(Tx - dx * 2.5 * u)},${f1(Ty - dy * 2.5 * u)} L${P(7 * u, -7 * u)} Z`;
  }
  return { body, tail, tailFill };
}

/** CSS matrix3d mapping a w×h box onto four corners (TL, TR, BR, BL), in px. */
export function quadMatrix(p: [number, number][], w: number, h: number) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = p;
  const dx1 = x1 - x2;
  const dx2 = x3 - x2;
  const dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2;
  const dy2 = y3 - y2;
  const dy3 = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / den;
  const hh = (dx1 * dy3 - dx3 * dy1) / den;
  const a = x1 - x0 + g * x1;
  const b = x3 - x0 + hh * x3;
  const d = y1 - y0 + g * y1;
  const e = y3 - y0 + hh * y3;
  return `matrix3d(${a / w},${d / w},0,${g / w},${b / h},${e / h},0,${hh / h},0,0,1,0,${x0},${y0},0,1)`;
}

/** Average width and height of a quad. */
export function quadSize(p: [number, number][]) {
  const len = (a: [number, number], b: [number, number]) =>
    Math.hypot(b[0] - a[0], b[1] - a[1]);
  return {
    w: (len(p[0], p[1]) + len(p[3], p[2])) / 2,
    h: (len(p[0], p[3]) + len(p[1], p[2])) / 2,
  };
}

const clamp = (v: number, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, v));
const round1 = (v: number) => Math.round(v * 10) / 10;

/**
 * Moves an item by dx/dy (% of the panel). Handwriting moves all four page corners
 * (in px of the panel's web image, imgW × imgH).
 */
export function movedItem(
  it: LetterItem,
  dx: number,
  dy: number,
  imgW: number,
  imgH: number,
): Partial<LetterItem> {
  if (it.q) {
    return {
      q: it.q.map(([x, y]) => [
        Math.round(clamp(x + (dx / 100) * imgW, 0, imgW)),
        Math.round(clamp(y + (dy / 100) * imgH, 0, imgH)),
      ]),
    };
  }
  const out: Partial<LetterItem> = { y: round1(clamp((it.y ?? 0) + dy)) };
  if (it.r != null) out.r = round1(clamp(it.r + dx));
  else out.x = round1(clamp((it.x ?? 0) + dx));
  return out;
}

/** Types an item can be changed to, in the editor's words. */
export const RETYPE_OPTIONS: { value: LetterKind; label: string }[] = [
  { value: "say", label: "Speech" },
  { value: "think", label: "Thought" },
  { value: "whisper", label: "Whisper" },
  { value: "shout", label: "Shout" },
  { value: "caption", label: "Caption" },
];
export const canRetype = (k: LetterKind) =>
  RETYPE_OPTIONS.some((o) => o.value === k);
