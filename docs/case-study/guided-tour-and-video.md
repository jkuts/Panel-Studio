# Guided tour and walkthrough video: plan (2026-12-17)

Status: **plan agreed in outline by the user**; open details are marked ❓. Nothing is built yet.

## Decision (user, 2026-12-17)
- **No live version.** The hosted app stays a demo on the Margin Notes data. No cloud ComfyUI, no live rendering for visitors.
- **Show the real thing on video instead:** a test run on the user's PC (app + local ComfyUI), recorded as a walkthrough.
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

**Goal:** prove the pipeline really works: story → script → characters → sketch → ComfyUI render → repaint → lettering → phone preview. About **2–3 minutes**, sped up where rendering is slow, with on-screen captions instead of a voiceover (❓ or a voiceover, your call).

### Shot list (draft)
1. A cold open of the finished episode scrolling on a phone (5 s)
2. Story: paste the chapter, then the panel breakdown appears (Claude), then one edit
3. Characters: an approved turnaround and expressions
4. Panels: a sketch goes into ComfyUI, with the ComfyUI queue visible for a moment, then the render comes back. Shown sped up, with a real timer in the corner.
5. Repaint: select an area, then a new version, with the rest unchanged
6. Lettering: add a bubble, then the phone preview
7. Test and Decide: the share link, then results
8. End card: "Panel Studio: prototype a webtoon before you commit" + the demo link

### What has to be ready first
- On the PC, the app's stages have to call local ComfyUI (and Claude for the script). **Today every stage runs on ready-made data**, so the video needs a local-only "live on this PC" path for at least: sketch → render, repaint, and story → script. ❓ This is the biggest piece of work; see the options below.
- The T7 drive connected, ComfyUI Desktop running, and a rehearsed take.
- Recording: OBS or the Windows Snipping Tool at 1080p; edit in Clipchamp (on Windows by default) or similar.

❓ **How "real" does the run need to be?**
- (a) **Wire the app to local ComfyUI** for the three actions above, used only on your PC and switched off on the hosted site. The most convincing: the video shows the real product working. Medium work.
- (b) **Film ComfyUI and the app side by side:** run the workflows in ComfyUI, then bring the results into the app with the import script. Little work, but it shows two tools, not one product.
- Recommendation: **(a)**, done one action at a time. Sketch → render goes first, because it's the core promise.

### Where the video goes
- The end of the tour ("Watch it run for real") and the Projects page, plus the portfolio case study.
- Host it as an unlisted YouTube or Vimeo video (nothing to store, good on phones), or as an MP4 in the app if it's under ~20 MB. ❓ Your choice.

---

## Order
| Step | What |
|---|---|
| 1 | Guided tour: component, 10 steps, small-screen layout, accessibility pass |
| 2 | Local live path on the PC, sketch → render first (if option a) |
| 3 | Add repaint, then story → script, to the local path |
| 4 | Rehearse and record the walkthrough; edit and caption |
| 5 | Put the video at the end of the tour and on Projects |
| 6 | Case study |

The tour (step 1) can ship on its own straight away.

## Dropped
- Live mode for visitors, cloud ComfyUI (RunComfy / RunPod / Comfy API), access codes and a budget cap.
- The downloadable starter kit. Without live mode, visitors would have nothing to run it in. It can come back if live mode ever does.
- The reader test recorded in the app (option B) is unaffected and still open; it is separate from this plan.
