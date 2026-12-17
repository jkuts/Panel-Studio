# Walkthrough video: shot script (option C)

**Goal:** show what really happens between the app and ComfyUI when a pilot is made. About **2:50**, captions only (no voiceover), 1920 × 1080, hosted as an unlisted YouTube video.

**Option C** (decided by the user, 2026-12-17): film the pipeline that really made *Margin Notes*.
- Panels and fixes: **GPT Image through ComfyUI's API nodes** (cloud, costs Comfy credits). This is what the app's "Made from" panel names.
- Style options: the **local manhwa model** (`ManhwaStyleSDXLIllustrious_v2`) on the RTX 2070. This is what made Look A and Look B in Compare.

Every caption must match what the app says. The storyboard sketches in the demo are synthetic stand-ins that were not used for the renders, so the video never claims a sketch drove a panel.

## Shots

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
