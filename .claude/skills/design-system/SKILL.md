---
name: design-system
description: Panel Studio's design system: tokens, components, layout and interaction patterns, including how AI suggestions vs creator work are shown. Use whenever building or changing any UI in app/, or designing a new screen, component, or interaction.
---

# Panel Studio design system (Classic theme)

Source of truth: the "Mockups (hi-fi . classic)" page and the Handover in `Documents/Panel Studio X.pen` (Pencil). Where a mockup and the handover disagree, follow the handover and say so. The app in `app/` is built from them (rebuild R0–R12, see `docs/case-study/app-rebuild.md`).

## Character of the UI
A calm, professional creative tool. Light workspace, white cards, one blue accent. **The art is the hero:** chrome stays neutral so panel colours read true. Dense but steady: panels and tools don't jump around.

## Stack
Next.js (App Router) + TypeScript + Tailwind 4 + shadcn/ui (Radix) + Lucide icons + `motion/react`. Use the house components before anything new:
- `src/components/ui/*`: shadcn components restyled to Classic (button, input, textarea, checkbox, radio-group, tabs, dialog, tooltip, badge, card, progress, skeleton, slider, separator, breadcrumb, label).
- `src/components/studio/*`: Panel Studio parts: `ProposalFrame` (AI provenance outline), `selectableVariants` (cards and rows), `StatCard`, `PanelNumber`, `StageRailItem`.
- `/components` shows them all.

## Tokens
CSS variables in `app/src/app/globals.css` (`:root`), mapped to Tailwind colours (`bg-card`, `text-muted-foreground`, `border-primary`, `bg-ai-soft`…). Use the classes, never raw hex. Exception: the reader page (`components/reader`) keeps its own paper-and-ink colours, because it is the episode as readers see it, not app chrome.

| Token | Value | Use |
|---|---|---|
| `--canvas` | #F0F2F5 | Workspace behind cards |
| `--card` / `--background` | #FFFFFF | Cards, panels, top bar |
| `--foreground` | #242A31 | Text |
| `--muted-foreground` | #5A6572 | Secondary text (5.3:1 on canvas) |
| `--border` / `--border-strong` | #DCE0E5 / #BFC8D2 | Outlines, outline buttons |
| `--primary` | #0D75D9 | The one accent: primary buttons, selected, focus ring, AI tools |
| `--ai-soft` / `--ai-foreground` | #E0EFFF / #0964BD | Selected fill; blue text on that fill |
| `--success` `--warning` `--destructive` | #2D7040 / #8A6200 / #B33636 | With their `-soft` fills |
| Shadows | `shadow-card`, `shadow-raised` | Cards; popovers and the stage rail |

Type: **Pretendard** (npm `pretendard`, dynamic subset, one family for English and Korean). Six steps only: page title 24/600 (`text-2xl font-semibold tracking-[-0.45px]`), section title 16/600 (`text-base font-semibold`), card title 14/500 (`text-sm font-medium`), body 13/400, meta 12/400, label 11/600 caps; line height 1.5 (page titles 1.25) (`type-label`, for eyebrows, step counts and note kinds). No mono in the UI; numbers that line up use `tabular-nums`. Lettering fonts on the art layer are separate. Decided 2026-12-17; options A/B on the "Type options (A vs B)" page of the .pen.

## Layout
- **Top bar (60 px):** logo, document tabs (Home + the open episode), account. Hidden on `/share/*`.
- **Stage rail:** floating vertical bar on the left: Overview, Story, Characters, Places and props, Panels, Lettering, Test, Decide, More. Active item: light blue with a blue ring (shared-layout motion).
- **Workspace:** content starts at 84 px from the left (clears the rail). Art-heavy stages use list | canvas | side panel columns.
- Desktop-first at 1280×800.

## Provenance (the most important pattern)
Every piece of content is creator-made or AI-made, and the UI always shows which.

| State | Treatment |
|---|---|
| AI proposal, not accepted | `ProposalFrame state="proposal"`: dashed outline, plus an "AI proposal" chip |
| The creator's current pick | `state="selected"`: blue border and ring |
| Accepted | `state="accepted"`: outline on hover only; the side panel says how it was made |
| Replayed demo result | Labelled as pre-generated; waiting states are real-looking but honest |

Rules: AI never overwrites accepted work in place (new versions, "Use X", reset). Every AI step can be undone. Show what the AI used (references, sketch, mask). Example or synthetic data is always labelled ("example numbers for layout only", "synthetic stand-in"). Exports carry "AI prototype · not final art".

## Selected and interactive states
- Selected card or row: `selectableVariants({ selected })`: light blue fill + blue border. Never the black outlines some mockups still show.
- Focus: a visible 2 px blue ring (`focus-visible:ring-2 ring-ring`) on everything focusable; for a card with a full-card link, use `focus-within` on the card.
- Disabled features that need the live version stay visible, disabled, with a tooltip that says why.

## Interaction rules
- Long AI jobs never block the UI: per-item progress, keep working elsewhere.
- Variants as a row of 2–4 thumbnails; the creator picks.
- Keys: J / K next and previous panel, T toggles the text layer, arrows nudge lettering (Shift for bigger steps).
- Edits are saved in the browser (`useStored` in `lib/stored.ts`, keys `ps-*:{episodeId}`), with a way back to the original.
- Empty states say what to do next ("No text in this panel. Add a bubble, caption or SFX if it needs one.").

## Accessibility
WCAG 2.2 AA: text ≥ 4.5:1 on its surface (checked 2026-12-15 for every token pair above), targets ≥ 24 px, never colour alone (AI = dashed outline + chip text). Every control has a name; charts get a text alternative (`role="img"` + summary).

## UX writing
Short, plain, creator-first: "Render", "Use this version", "Try again". No hype about AI.
