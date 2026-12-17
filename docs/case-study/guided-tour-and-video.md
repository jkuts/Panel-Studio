# Guided tour and walkthrough video: plan (2026-12-17)

Status: **Part 1 built (2026-12-17)**, from the design the user approved on the "Guided tour (flow)" page of Panel Studio X.pen. Code: `app/src/components/tour/` (steps in `tour-steps.ts`, anchors are `data-tour` attributes on the real screens). The end card says "Video coming soon" until Part 2 is recorded. Open details are marked ❓.

## Decision (user, 2026-12-17)
- **No live version.** The hosted app stays a demo on the Margin Notes data. No cloud ComfyUI, no live rendering for visitors.
- **Show the real thing on video instead:** a recorded run on the user's PC with ComfyUI and the app side by side, showing what passes between them. No live mode, not even on the PC.
- **A guided tour of the current build**, so a visitor knows exactly what the app does.

Why: live mode needed cloud GPUs (about 15 GB of models plus custom nodes), a budget cap, access control and image-safety checks. That is a lot of cost and risk for a portfolio, when a video can prove the AI parts are real.

## The visitor
Mostly a hiring manager, designer or PD at a webtoon company with 2–5 minutes. They need to understand the product, see that the AI parts really run, and judge the design thinking.

**Journey:** `Portfolio case study → "Try Panel Studio" → Guided tour (≈3 min, skippable) → End of tour: "Watch it run for real" (video) + "Explore on your own"`

---

## Part 1 · Guided tour of the current build

**Format: in-app coach marks over the real Margin Notes pilot.** Each step highlights part of the real screen and gives one or two lines: *what you do · what the AI proposes · what you decide*. Next/Back, "3 of 10", Skip. It starts on a first visit, can be reopened from the top bar, and resumes where you left off.

### Draft steps
| # | Screen | Highlight | Message (draft) |
|---|---|---|---|
| 1 | Projects | Margin Notes card | A pilot is one test episode. This one is a 27-panel café story, made to check whether it works as a webtoon. |
| 2 | Episode overview | Stage bar | Six stages take a story to a greenlight decision. The bar shows where this pilot stands. |
| 3 | Story | Source text and script, side by side | Paste a chapter; the AI proposes a panel breakdown; you edit it. Each panel is linked to the sentences it came from. |
| 4 | Characters | Turnaround and expressions | Approve each character's look once, and every panel uses it. AI sheets stay proposals until you accept them. |
| 5 | Places and props | A place reference | Every location gets a reference, so backgrounds stay consistent. |
| 6 | Panels | Render view and provenance | Each panel is rendered from the script (or your sketch), and you can see what made it. Repaint one area; the rest stays untouched. |
| 7 | Lettering | Text layer and phone preview | Text is never baked into the art. Edit or translate freely, then read it at phone size. |
| 8 | Test | Share link | Send a reader test: how far readers scroll, and "Would you read episode 2?" |
| 9 | Decide | Drop-off chart and "Your call" | Reader results in one view, to greenlight, rework or drop. |
| 10 | Decide | Handoff export | Hand artists the character sheets, panels, script and lettering, with a provenance report. End: watch it run for real. |

❓ Wording is a draft for your edit. Should "Places and props" stay in, to keep the tour to 9 steps?

### Build notes
- A small tour component of our own (a highlight ring plus a popover anchored to an element), with no new dependency. The steps live in one data file.
- Tour state saved in the browser (`useStored`), like other demo edits.
- Accessibility: the popover is a labelled dialog that isn't modal, so the page stays usable. It needs Esc to skip, focus moved to the popover, arrow keys for Next/Back, and reduced motion respected.
- Small screens: below a set width, the tour becomes a bottom sheet instead of anchored popovers.
- It uses the Classic design system tokens. The AI proposal styling matches what the stages already use.

## Part 2 · Walkthrough video of a real run on the PC

**Goal:** show what really happens between the front end and ComfyUI, from story to finished episode. About **2–3 minutes**, with slow renders sped up.

**Format: ComfyUI and the app side by side** (decided by the user, 2026-12-17). The app is not wired to ComfyUI and there is no live mode, not even on the PC. The video shows the real pipeline instead: what goes from the app into ComfyUI, the workflow running on the GPU, and the result coming back into the app with its provenance. This is honest about how the prototype works today, and it shows the AI layer that a hosted demo hides.

### Shot list (draft)
Captions name each handoff ("Script → ComfyUI", "Render → app").
1. **Cold open:** the finished episode scrolling on a phone (5 s).
2. **Story → script:** the source chapter in the app, then the LLM step (Claude proposes the panel breakdown), then the script in the Story stage, linked sentence by sentence.
3. **Characters:** the character bible in the app, then `character_turnaround_manhwa` and `character_expression_manhwa` running in ComfyUI, then the approved sheet back in Characters.
4. **Panels, the core shot:** one panel's script, sketch and bubble zones in the app, then the same inputs loaded into `panel_render_manhwa` in ComfyUI (prompt, ControlNet sketch, IP-Adapter character, models). The queue runs on the RTX 2070, sped up with a real timer. Then the import script, and the new version in Panels with provenance ("AI render from script · ComfyUI · manhwa model").
5. **Repaint:** a mask over one area, then `panel_fix_manhwa` in ComfyUI. The new version comes back with the rest of the panel unchanged.
6. **Lettering:** the text layer over the art (never baked in), then the phone preview.
7. **Test and Decide:** the share link, then the reader results, then the handoff ZIP.
8. **End card:** "Panel Studio: prototype a webtoon before you commit" + the demo link.

### What has to be ready first
- **No app changes for the video.** The import scripts (`import-margin-notes`, `import-results`) already bring ComfyUI output into the app.
- Choose 1–2 panels to re-render on camera (a new version of an existing panel, so the episode stays consistent).
- The T7 drive connected, ComfyUI Desktop running with the workflows loaded, and a rehearsed take.
- A 1920 × 1080 screen layout, with the app and ComfyUI side by side or cut between.
- Recording: OBS or the Windows Snipping Tool at 1080p; edit in Clipchamp (on Windows by default) or similar.
- ❓ Captions only, or a voiceover?

### Where the video goes
- The end of the tour ("See what happens behind it": the video) and the Projects page, plus the portfolio case study.
- Host it as an unlisted YouTube or Vimeo video (nothing to store, good on phones), or as an MP4 in the app if it's under ~20 MB. ❓ Your choice.

---

## Order
| Step | What |
|---|---|
| 1 | Guided tour: component, 10 steps, small-screen layout, accessibility pass |
| 2 | Video prep: pick the panels, load the workflows, lay out the screen, write the captions |
| 3 | Rehearse and record (you); edit and caption |
| 4 | Put the video at the end of the tour and on Projects |
| 5 | Case study |

The tour (step 1) can ship on its own straight away.

## Dropped
- Live mode of any kind: for visitors, in the cloud (RunComfy / RunPod / Comfy API), and on the PC (decided 2026-12-17). The app stays a demo on ready-made results; the video shows the real ComfyUI runs.
- The downloadable starter kit. Without live mode, visitors would have nothing to run it in.
- The reader test recorded in the app (option B) is unaffected and still open; it is separate from this plan.
