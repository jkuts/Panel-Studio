# Walkthrough video: shot script (option C)

**Goal:** show what really happens between the app and ComfyUI when a pilot is made. 1920 × 1080, hosted as an unlisted YouTube video. **Current version: cut 3** (below): Mira introduces the app in her own voice, then the chapters, about **5:20**. Cut 1 was 2:50 with captions only; cut 2 added the chapter story.

**Option C** (decided by the user, 2026-12-17): film the pipeline that really made *Margin Notes*.
- Panels and fixes: **GPT Image through ComfyUI's API nodes** (cloud, costs Comfy credits). This is what the app's "Made from" panel names.
- Style options: the **local manhwa model** (`ManhwaStyleSDXLIllustrious_v2`) on the RTX 2070. This is what made Look A and Look B in Compare.

Every caption must match what the app says. The storyboard sketches in the demo are synthetic stand-ins that were not used for the renders, so the video never claims a sketch drove a panel.

## Cut 3: Mira's guided intro, then the chapters (current, 2026-12-18; edited in DaVinci Resolve)

Feedback on cut 2: the intro didn't feel professional. The director asked for a hold-your-hand, story-led intro with a guide character speaking. **Mira**, the lead of the pilot, introduces the app in her own (AI) voice, then hands over to the chapters. Her intro replaces cut 2's question card, cold open and "Here's how it was made" card. The edit moves to Resolve with eight Envato templates, ink style rather than pop-art (`docs/decisions.md`, 2026-12-18). How to put it together: `video-resolve-guide.md`. Lines and choices behind them: `video-intro-script.md`.

### Part 1: Mira's intro (0:00–1:04)

Mira stands on the left third (she points to the right). Behind her, the Cinematic Ink Slideshow reveals one picture per beat on the right. Captions run at the bottom (`video/intro-captions.srt`). Music sits low under her voice.

| # | Time | Mira says (director's lines) | Mira's clip and pose | On screen |
|---|---|---|---|---|
| 1 | 0:00–0:02 | "Hi! Let me show you something." | `mira-01-wave`: waves | Speed lines once as she appears; title **Panel Studio** |
| 2 | 0:03–0:06 | "Say there's a web novel you'd love to see as a webtoon." | `mira-02-book`: holds the blue book | A page of the story's source text |
| 3 | 0:07–0:15 | "Before anyone commits artists to a whole series, you want a pilot chapter: one episode that shows whether the story works on the page." | `mira-03-book` | The Margin Notes strip scrolling, then panel 3 |
| 4 | 0:16–0:23 | "Drawing that pilot by hand takes weeks. Panel Studio helps you build it in a fraction of the time, with AI." | `mira-04-point`: points at the screen | The app's episode overview |
| 5 | 0:24–0:32 | "You stay the author. You approve the script, the characters and every panel. The AI proposes, you decide." | `mira-05-present`: open hands | An AI proposal with "Use this version" |
| 6 | 0:32–0:40 | "It runs on ComfyUI, so a lot of the drawing happens on your own PC and you spend less on cloud AI and credits." | `mira-06-point` | The ComfyUI graph running locally, GPU readout |
| 7 | 0:40–0:45 | "And you can train a small model on your own art style, so the pilot looks like yours." | `mira-07-present` | A style sample (Look A / Look B) |
| 8 | 0:46–0:58 | "It's a proof of concept: a quick way to test a webtoon before it becomes a full series. Creators can pitch with it, studios can try a look, and publishers can decide which stories to greenlight." | `mira-08-present` | Three cards: Creator · Studio · **Publisher** (highlighted on "publishers") |
| 9 | 0:58–1:04 | "Let me show you how it works, following me, Mira, from text to page." | `mira-09-wave` | Mira's character sheet (version 3), then cut to Chapter 1 |

**Mira's animation** (`video/mira-clips.mjs` → `video/out/mira/`, one clip per line):
- Four poses made with GPT Image from her approved version 3 sheet: wave, book, point, present. Each pose has three frames: mouth closed, mouth open, eyes closed. Only the face area differs; the rest of each frame is pixel-identical.
- **Talking:** her mouth opens and closes with the loudness of her voice, frame by frame (30 fps), held at least 2 frames and closed again after 5, so long vowels still read as speech. It is a mouth flap, not true lip-sync.
- **Blinks:** 4 frames (0.13 s) every 2.4–4.2 s.
- **Breathing:** a slow 4 px bob (3.4 s cycle). Her figure is cut at the thigh, and the bob never shows that edge.
- **Pose changes** on each line's cut; poses are scaled to the same height.
- Clips are transparent (ProRes 4444) and carry their line of voice, so laid end to end they replay the 63.6 s read in sync.
- **Voice:** "Serene" (Runway text-to-speech, ElevenLabs v4), chosen by the director from three samples. The end card says the voice is AI-generated and Mira is AI-drawn.

### Part 2: the chapters (1:04–about 5:10)

As in cut 2, from the clean shots in `video/out/clean/` (captions, chips and cards are now done in Resolve; the speed tag, real-time timer and GPU readout stay burned in). Each chapter opens with a Cinematic Titles card; a lower third names where each shot runs; callouts mark the few things the viewer must see. Captions per shot are in `video/out/clean/shots.md`.

| Ch. | Shots | Where they run | Length |
|---|---|---|---|
| 1 · The story | 02 | Panel Studio | 0:17 |
| 2 · The cast | 2a, 2b, 2c, 2d, 2e, 2f | Panel Studio → ComfyUI on the PC → GPT Image → Terminal → Panel Studio | 1:10 |
| 3 · A panel | 04b, 04c | GPT Image → Terminal → Panel Studio | 0:40 |
| 4 · A fix | 05a, 05b, 05c | Panel Studio → GPT Image → Panel Studio | 0:48 |
| 5 · A look | 06a, 06b | ComfyUI on the PC → Panel Studio | 0:31 |
| 6 · Letter, test, decide | 07, 08 | Panel Studio | 0:25 |

Plus six chapter titles of about 2 s.

### Part 3: close (about 5:10–5:20)

Card: *Now the studio decides with a pilot in hand, not a synopsis.* Then the end card: Panel Studio, "Prototype a webtoon before you commit.", panel-studio-demo.vercel.app, and in small text that the demo replays results, that this is an AI prototype and not final art, and that Mira and her voice are AI-made. Optionally a short product sting (SaaS Product Opener) before the end card.

## Cut 2 (superseded by cut 3 for the opening): story structure (approved and built 2026-12-17, 4:28; final captions in `video/build.mjs`)

Feedback on cut 1: it doesn't flow, there's no story, it looks all over the place. Causes: no opening question, no chapters, unexplained jumps between the app, ComfyUI and the terminal, and captions that list features instead of following someone's work.

**The story:** a studio has to decide whether a story works as a webtoon. The video follows one pilot, and one character (Mira), from plain text to a decision, then returns to that question at the end.

**One beat per chapter:** the writer asks in the app → it runs in ComfyUI → it comes back as a proposal → the writer decides. Repeating this beat gives the video a rhythm.

| Ch. | Shots | Caption idea | Length |
|---|---|---|---|
| Open | Card: the question | *Studios commit to 100+ episodes before knowing if a story works as a webtoon.* | 0:04 |
| | Finished episode scrolling | *This is a test pilot instead: Margin Notes, episode 1. 27 panels, made in an afternoon.* | 0:07 |
| | Card | *Here's how it was made, following Mira from text to page.* | 0:03 |
| 1 · The story | Story stage (shot 2) | *It starts as plain text. Claude suggests a panel script, and the writer edits and approves it.* | 0:18 |
| 2 · The cast (new) | App: Mira's facts | *Mira is described once, in words.* | 0:08 |
| | ComfyUI, local: turnaround (sped up, real-time counter, GPU) | *Her turnaround is drawn on the writer's own PC: front, side and back.* | 0:12 |
| | ComfyUI, GPT Image: redraw in the series style | *GPT Image redraws it in the series style.* | 0:10 |
| | ComfyUI, GPT Image: expressions from that sheet | *Then her expressions, from the same sheet.* | 0:10 |
| | Terminal import → app: sheet and expressions as an AI proposal → "Use this" | *They arrive as a proposal. Nothing becomes a reference until the writer approves it.* | 0:15 |
| 3 · A panel | 4a, 4b, 4c | *Panel 3 uses Mira's approved sheet…* (then as now, in plain words) | 0:45 |
| 4 · A fix | 5a, 5b, 5c | as now | 0:40 |
| 5 · A look | 6a, 6b | as now | 0:30 |
| 6 · Letter, test, decide | 7, 8 | as now | 0:25 |
| Close | Card, then the end card | *Now the studio decides with a pilot in hand, not a synopsis.* | 0:08 |

About 4:15 in total.

**Visual system** (the same everywhere):
- A 1.5 s chapter card (number, title, one line) on the app's canvas colour, plus a small chapter chip that stays in the top right during the chapter.
- A location chip under it: *Panel Studio*, *ComfyUI · your PC*, *ComfyUI · GPT Image (cloud)*, *Terminal*, so every jump is explained.
- 0.3 s crossfades between shots instead of hard cuts. One caption per shot, about the writer's work, not the feature.

## Shots (cut 1)

| # | Shot | Screen | Caption (on screen) | Length |
|---|---|---|---|---|
| 1 | **Cold open.** The finished episode scrolling at phone width (Read as a reader). | App | *Margin Notes, episode 1. A 27-panel pilot made in an afternoon.* | 0:06 |
| 2 | **Story → script.** Story stage: the source text, then the panel script; click a sentence to show its panels. | App | *Claude drafts the panel breakdown from the story. The writer edits and approves every row.* | 0:20 |
| 3 | **Characters.** Mira's sheet, then its version history (v1 local, v2 redraw). | App | *Each character is approved once. The sheet becomes the reference for every panel.* | 0:15 |
| 4a | **Panel render: the inputs.** Panels → Render, panel 3, "Made from": the prompt and the two references (Juniper Park, Mira). | App | *Panel 3: the script beat plus two approved references.* | 0:10 |
| 4b | **Panel render: the run.** `panel_render_gpt_m03` in ComfyUI with the same prompt and the same two images. Queue it; keep the real timer on screen (sped up). | ComfyUI | *Same inputs in ComfyUI. GPT Image renders the panel (cloud, paid per image).* | 0:20 |
| 4c | **Panel render: back in the app.** Terminal: `npm run import:margin-notes`. Then panel 3 with the new **Re-render** next to the accepted version; compare; keep the accepted one or use the new one. | Terminal → App | *Back in the app as a new version. Nothing replaces accepted work until the creator says so.* | 0:15 |
| 5a | **Fix one area: the problem.** Inspector, panel 6: the quality check flags the book's page lines; Fix one area opens with that area marked (touch it up with the brush, then Reset to the flagged area). ComfyUI uses this same flagged mask. | App | *A quality check flags one area. The creator can adjust what gets repainted.* | 0:10 |
| 5b | **Fix one area: the run.** `panel_fix_gpt_m06` in ComfyUI: the panel, the mask and the instruction; run it; show the composite and the pixel check. | ComfyUI | *Only the masked area is redrawn. Everything outside it stays pixel for pixel.* | 0:20 |
| 5c | **Fix one area: back in the app.** The new fix version with Before / After and its score. | App | *The fix comes back as a proposal, with its quality score.* | 0:10 |
| 6a | **Style options: the run.** `look_restyle_manhwa` in ComfyUI on panel 15: line art from the panel, the ink-style prompt, seed 5100. Task Manager's GPU graph in a corner, real timer (sped up). | ComfyUI | *Style options run locally on the creator's PC: an RTX 2070 and an open manhwa model.* | 0:20 |
| 6b | **Style options: in the app.** Compare: current look, Look A · Ink, Look B · Flat. | App | *Same panels, three looks. Readers can help choose.* | 0:10 |
| 7 | **Lettering.** Press T to show and hide the text layer; then the phone preview. | App | *Text lives on its own layer, never in the art. Edit or translate it without touching a panel.* | 0:10 |
| 8 | **Test and decide.** The share link, the reader results, Decide, then the handoff ZIP. | App | *Share it, see where readers stop, decide, then hand it to the artists.* | 0:15 |
| 9 | **End card.** | Title | *Panel Studio: prototype a webtoon before you commit.* · panel-studio-demo.vercel.app | 0:05 |

Total about 2:50. Renders are sped up but the timer stays visible, with a small "sped up ×N" tag.

## Panels used
- **Panel 3** for the render (shot 4): Mira at the book crate, with two references. It's also in Compare, so the shots connect.
- **Panel 6** for the fix (shot 5): the app already has its quality report, masks (`quality-control/masks/m06_issue_001_hard.png` and `_soft.png`) and Fix 1, so the on-camera run repeats a real fix.
- **Panel 15** for the look (shot 6): the local restyle used seed 5100, so a re-run with the same settings should reproduce the ink look already in Compare.

## Prep before recording
For Claude, one step at a time:
1. ✅ **`panel_render_gpt_m03`** (2026-12-17): panel 3's own graph, read from the PNG it made (same model, prompt, seed 42 and references); only node titles and the output name (`margin-notes/panels/m03_take2`) changed.
2. ✅ **`panel_fix_gpt_m06`** (2026-12-17): panel 6's own fix graph, read from the fixed PNG: panel + hard mask → GPT Image 2 edit (seed 6001, high) → pasted back through the soft mask. Outputs `margin-notes/qc/m06_take2` and `_raw`. The node is marked deprecated in ComfyUI but still offered; about 42–170 credits per run.
3. ✅ **`look_restyle_manhwa`** (2026-12-17): the ink look's own graph, read from `comfy/out/mockup-looks/m15-ink.png`: panel 15's accepted render → AnimeLineArtPreprocessor → ControlNet Union line art 0.75 (end 0.85) → manhwa model, seed 5100, 28 steps, cfg 6, denoise 1. Only the model's new name, one duplicate image loader removed, and the output (`margin-notes/looks/m15-ink_take2`) changed. Runs locally, no sign-in. Its auto layout is one long row: arrange it into readable groups before recording.
4. ✅ **Import script** (2026-12-17): copy the new take to `story/margin-notes/panels/originals/m03_take2.png` and run `npm run import:margin-notes`. It comes in as **Re-render** with the new status **AI proposal** (dashed thumbnail, "Use re-render"); the accepted render stays in the episode. A plain re-run changes only the import timestamp. The fix take goes in as attempt 2 in `quality-control/reports/m06.json`, which the import already reads.
5. **Dry runs.** ✅ Local ink look (2026-12-17): 81 s on the RTX 2070 including the model load from the T7; the result matches the ink look in Compare (mean difference 1.7 of 255, normal GPU noise), so shot 6 shows the run that made it. Workflow laid out in five groups with a line-art preview. ✅ GPT Image render (panel 3): 18 s, seed 42, on-model new take (framed a little closer; GPT Image does not repeat exactly), seed now locked at 42. ✅ GPT Image fix (panel 6): moved to the current GPT Image node (same model, prompt, seed, masks). At high quality the edit runs past the 60 s limit of ComfyUI's cloud service and is cut off (failed runs were not charged), so the fix runs at **medium**: 36 s, the smeared left page comes back as clean lines, 0 pixels changed outside the mask.

For you:
- Check your Comfy credit balance. Shots 4 and 5 use about 2–4 GPT Image runs, counting a retake.
- Recording: OBS (or the Snipping Tool's screen recorder) at 1080p; app and ComfyUI full screen, cutting between them. Edit and caption in Clipchamp.
- Close Chrome and other heavy apps before shot 6, and keep the T7 connected.

## Rules for the captions
- Name what made each result, as the app does: "GPT Image (cloud)", "local manhwa model", "no AI".
- Never say "live" or "real time" for sped-up footage.
- Keep to the end card's promise: the demo link replays these results, it doesn't run ComfyUI.
