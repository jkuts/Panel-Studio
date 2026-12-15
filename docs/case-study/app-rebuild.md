# Panel Studio app rebuild: plan

Status: **draft for review** (2026-12-15). Nothing is built yet.

## Why rebuild
The current app (`app/`, about 4,200 lines, milestones M0–M8 in `app-mvp.md`) was built before the redesign. It follows the old tab layout, uses custom components with dark-first tokens, and has no screens for most of the new journey. The redesign is now finished in Pencil (`Documents/Panel Studio X.pen`):
- **Mockups (hi-fi . classic):** 42 screens at 1280×800, the source of truth for layout and colour.
- **Design system:** a shadcn/ui component kit with Lucide icons, plus "Tokens · Classic" and "Classic theme · all components".
- **Handover:** the Classic colour spec, including a ready `[data-theme="classic"]` CSS block.

Restyling the old app would mean replacing most of it anyway, so we start a new app and bring over only the parts that still fit.

## Decisions taken (2026-12-15, user)
| Question | Choice |
|---|---|
| How to start | A new app beside the old one. Port the data model, the Margin Notes import, lettering and the reader test. Save the old app first. |
| Theme | Classic only (light, one blue accent #0D75D9), matching the hi-fi mockups. No theme toggle for now. |
| AI features | Demo data first: every screen runs on ready-made Margin Notes results. Live ComfyUI and LLM come later, one feature at a time. |
| UI library | shadcn/ui + Tailwind + Lucide, the same kit as the Pencil design system. (This confirms the 2026-12-10 decision, which was never built.) |

## What the designs share
- **Top bar:** logo, document tabs (Home + open episode, with an unsaved dot), account.
- **Stage rail:** a floating vertical bar on the left with 8 items: Overview, Story, Characters, Places and props, Panels, Lettering, Test, Decide, plus "More". The active item is light blue with a blue ring.
- **Workspace:** #F0F2F5 background with white panels and cards. Art-heavy stages (Panels) use list | canvas | inspector columns.
- **Provenance:** an AI proposal has a dashed outline and an "AI proposal" chip. AI tools share the same blue as everything else.

## What carries over from the old app
| Old file | Use |
|---|---|
| `src/lib/episode.ts`, `episodes.ts` | Data model base. Extend for the new screens (see R3). |
| `src/lib/edits.ts` | Edits saved in the browser (localStorage). |
| `src/lib/lettering.ts`, `src/fonts/*`, `TextLayer`, `LetterEditor` | Lettering logic and fonts. Rebuild the UI around them. |
| `src/lib/results.ts`, `decision.ts`, `scripts/import-results.mjs` | Reader test results and the greenlight decision. |
| `scripts/import-margin-notes.mjs`, `public/episodes`, `public/demo` | Margin Notes data and images. |
| `ReaderPage`, `ReaderQuestion`, `ShareView`, `PhoneFrame` | Reader test and share page. Logic carries over; restyle it. |

Everything else (UI components, CSS modules, tokens, page layouts) is rebuilt.

## Milestones
One at a time, each shown to you before the next. Frame numbers refer to the "Mockups (hi-fi . classic)" page.

| # | Milestone | Covers | Done when |
|---|---|---|---|
| R0 | **Save and set up.** Put the project under git and commit the current state. Rename `app/` to `app-v1/`. Create a new Next.js app in `app/` with Tailwind, shadcn/ui and Lucide. Use the handover's Classic values as the shadcn variables, plus `--canvas` and `--ai*`. | — | The old app still runs from `app-v1/`. The new app runs and shows one Classic button. |
| R1 | **Components.** Add the shadcn components the screens use, with the handover's rules built in: outline buttons use `--border`, the selected state is light blue with a blue border, AI tools are light blue with blue text. Add the Panel Studio components: AI-proposal outline and chip, panel thumbnail, stat card and stage rail item. | Design system sheets | A `/components` page matches the "Classic theme · all components" sheet when placed side by side. |
| R2 | **App shell.** Top bar with document tabs, the stage rail with active states and tooltips, and a route for each stage. | All frames | You can click through all 8 stages of Margin Notes; each shows its empty layout. |
| R3 | **Data.** Port the model and the import. Add what the new screens need: source sentences linked to panels, places and props, render variants and looks, the review notes, and reader results. Write the AI results as demo data. | — | All 27 panels, the source text, the cast and references load, and the type check passes. |
| R4 | **Projects and Overview** | 01.01–01.03 | Browse pilots, open Margin Notes and see its overview. "New pilot" opens the create flow. |
| R5 | **Story** | 02.01–02.06, 02.02a, 02.05a | Paste or upload source text, review the breakdown, match sentences to panels (split, attach, leave out), read the AI notes and approve the script. |
| R6 | **Characters** | 03.01–03.07b | Find characters in the script, review suggestions, approve Mira's sheet, view the character bible and add a character by hand. |
| R7 | **Places and props** | 04.01, 04A.01–04A.03, 04B.01–04B.04 | Upload a reference, or "create with AI" from demo options, and attach it. |
| R8 | **Panels** | 05.01–05.05, 05.01a, 05.02a | Storyboard, render queue, pick a variant, compare styles, refine an area and inspect the accepted fix. |
| R9 | **Lettering and phone preview** | 06.01–06.02a | Place and edit dialogue on the text layer, preview at phone width and open it on a phone with a QR code. |
| R10 | **Test** | 07.01 + share page | The reader test screen works, and the share page records drop-off and the episode 2 answer, as in v1. |
| R11 | **Decide** | 08.01–08.02 | The results summary, the decision (greenlight, revise, pass) and the handoff export with its provenance report. |
| R12 | **Finish** | All | Check empty, working and error states, keyboard use and contrast. Update `CLAUDE.md`, the design-system skill and `app-mvp.md`. Delete `app-v1/` after you approve. |

**Later, not in this rebuild:** live LLM script breakdown, live ComfyUI rendering and repaint, the A/B reader test, and deployment with a hosted demo mode.

## Open questions (not blocking R0)
1. **Contrast.** Blue text on light blue is 3.9:1, and grey text on the workspace is 4.4:1. Both are under AA for small text. *Recommendation:* use #0964BD for text on light blue, and #5A6572 for grey text on the workspace.
2. **Navigation.** One frame, "Prototype · Story navigation — floating menu test", tries a different menu. *Recommendation:* build the stage rail used on the other 41 screens.
3. **Leftover black outlines.** Some mockups still show black outlines on selected items (the Panel 3 card on 02.04 and 05.02, "Your call" on 08.01). *Recommendation:* build them blue, following the handover's selected-state rule.
4. **"Example pilot".** The second project card (train station) has no data. *Recommendation:* keep it as a demo card that opens at the Characters stage with the script only.
5. **Git and large files.** `story/` is about 640 MB of images. *Recommendation:* track the code and docs in git and leave `story/**` images out (they stay on disk as now).
