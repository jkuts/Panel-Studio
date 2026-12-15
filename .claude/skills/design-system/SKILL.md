---
name: design-system
description: Panel Studio's design system: tokens, components, layout and interaction patterns, including how AI suggestions vs creator work are shown. Use whenever building or changing any UI in app/, or designing a new screen, component, or interaction.
---

# Panel Studio design system

## Character of the UI
A **professional creative tool**, not a consumer app. Reference points: Figma, Clip Studio, Procreate.
- **The art is the hero.** Neutral, low-chroma chrome so artwork colors read true.
- Dense but calm. Panels and tools stay put; no layout jumps.
- Dark workspace by default (artists work long sessions); light theme supported.

## The provenance rule (most important pattern)
Every piece of content is either **creator-made** or an **AI proposal**. The UI must always make this visible.

| State | Treatment |
|---|---|
| Creator-made | Normal display, no badge |
| AI proposal (not yet accepted) | `--ai` accent dashed 1.5px outline, small "AI" chip, actions: Accept / Variants / Discard |
| AI-made, accepted | Solid subtle outline on hover only + "AI-assisted" in the layer/inspector panel; provenance sidecar viewable |
| AI working | Skeleton in the panel's real aspect ratio + progress; creator can keep working elsewhere |

Rules:
- AI never overwrites creator content in place. It proposes next to it or as a new layer.
- Every AI action is undoable and every proposal is discardable in one step.
- Show *what the AI used* (sketch, character refs, strength) in the inspector: no black boxes.
- "Faithfulness" controls are phrased from the artist's side ("Follow my sketch: strict ↔ loose"), not model jargon ("ControlNet strength").

## Tokens
Define as CSS custom properties in `app/src/styles/tokens.css`. Components use tokens only, never raw values.

```css
:root {
  /* neutrals (dark workspace) */
  --bg:          #141416;   /* app background */
  --surface-1:   #1c1c1f;   /* panels, sidebars */
  --surface-2:   #26262a;   /* raised: popovers, inputs */
  --border:      #34343a;
  --text:        #ececef;
  --text-muted:  #9a9aa3;
  --canvas:      #0e0e10;   /* behind the webtoon strip */

  /* accents */
  --primary:     #f2f2f5;   /* creator actions: high-contrast neutral */
  --ai:          #9b8cff;   /* AI proposals, AI actions: only used for AI */
  --ai-soft:     rgba(155, 140, 255, 0.14);
  --success:     #4fc48a;
  --warning:     #e8b04a;
  --danger:      #ef6461;

  /* type */
  --font-ui: "Inter", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;
  --text-xs: 11px; --text-sm: 12px; --text-md: 13px; --text-lg: 15px; --text-xl: 18px; --text-2xl: 24px;

  /* space (4px grid) */
  --s-1: 4px; --s-2: 8px; --s-3: 12px; --s-4: 16px; --s-5: 24px; --s-6: 32px; --s-7: 48px;

  /* shape & motion */
  --radius-sm: 4px; --radius-md: 6px; --radius-lg: 10px;
  --ease: cubic-bezier(0.2, 0, 0, 1);
  --dur-fast: 120ms; --dur: 200ms;
}
```
Light theme overrides the neutrals only under `[data-theme="light"]`. `--ai` stays the same hue in both themes.

`--ai` purple is reserved for AI. Never use it for decoration, links, or creator actions.

## Layout
Editor shell, desktop-first (min 1280px; tablet read-only is fine):
```
┌ top bar: project / episode / save state / export ──────────────┐
├ left: panels list ─┬ center: vertical strip canvas ─┬ right: inspector ┤
│ (storyboard order) │ (800px strip, zoomable,        │ (selected panel:  │
│                    │  phone preview toggle)         │  sketch, render,  │
│                    │                                │  lettering, prov.)│
└────────────────────┴────────────────────────────────┴──────────────────┘
```
- Phone preview: strip at 360px wide in a device frame. Pacing is judged here.
- Sidebars 240–320px, collapsible.

## Components (build in this order)
Button (primary / secondary / ghost / ai), IconButton, Input, Textarea, Slider (with artist-language labels), Segmented control, Chip / AI chip, Tooltip, Popover, Dialog, Toast, Panel card (thumbnail + state), Layer row, Inspector section, Skeleton, Progress, Empty state.
Each component: keyboard accessible, visible focus ring (`2px solid var(--primary)` offset 2px), hover/active/disabled states, uses tokens only.

## Interaction rules
- Long AI jobs (30–60 s) never block the UI. Queue them, show per-panel progress, notify on done.
- Show variants as a row of 2–4 thumbnails; the creator picks, the rest are discarded.
- Keyboard shortcuts for core actions (accept `Enter`, discard `Backspace`, next panel `J`, previous `K`); list them in a `?` overlay.
- Empty states teach the workflow ("Add a sketch to this panel. AI will render it in your character's style.").

## Accessibility
WCAG 2.2 AA: text contrast ≥ 4.5:1 against its surface, controls ≥ 24px target, never rely on color alone (the AI state uses outline style + chip text, not just purple).

## UX writing
Short, direct, creator-first. "Render", "Accept", "Try again", not "Generate magic ✨". No hype words about AI.
