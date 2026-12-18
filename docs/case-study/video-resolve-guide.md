# Assembling the walkthrough in DaVinci Resolve

Written 2026-12-18 for the director, who edits in DaVinci Resolve 21 (free). Everything below is already on the PC. Paths are relative to the repo's `video/` folder. I haven't opened the templates in Resolve, so where a step depends on a template's insides, check it against that template's own tutorial.

## What you have

| What | Where | Notes |
|---|---|---|
| Mira, 9 clips | `out/mira/mira-01-wave.mov` … `mira-09-wave.mov` | Transparent ProRes 4444, 1120×1600, 30 fps, each with its line of voice. Laid end to end they are the whole 63.6 s read. |
| Captions for the intro | `intro-captions.srt` | 18 cues, timed from 0:00 = start of Mira's first clip |
| Voice, full read | `music/voice/mira-intro-serene.mp3` | Only needed if you don't use the clips' own audio |
| Music | `music/CrazyTunes_Tutorial-Video_main-01.wav` | 2:28; licence not checked yet (see the end) |
| Demo shots, clean | `out/clean/01.mp4` … `08.mp4` (17 files) | 1080p, 30 fps. Keep their burned-in speed tag, real-time timer and GPU readout. |
| Shot list | `out/clean/shots.md` | Order, chapter, where each shot runs, and the cut 2 caption for each |
| Templates | `templates/1-ink-slideshow` … `templates/8-speed-lines` | Licensed to the project "Panel Studio" |
| Pictures for the intro | `../app/public/episodes/margin-notes/` (`panels/`, `looks/`, `refs/`), `../story/characters/test-mira/refs/proposals/turnaround_v3.png` | Panels, style samples, Mira's sheet |

## The plan in one picture

```
0:00  INTRO      Ink Slideshow background · Mira on the left · captions · music low
1:04  CHAPTERS   6 × (chapter title → clean shots), lower thirds for where it runs, a few callouts
~5:10 CLOSE      "Now the studio decides with a pilot in hand, not a synopsis." → end card
```

About 5½ minutes. Build the pieces that come from template projects first (steps 2–3), render them to files, then assemble everything in one main project (steps 4–8). Templates that come as projects (picks 1, 2, 4) can't be nested across Resolve projects, so rendering them out is the simplest way.

## 1. Set up once

1. **Fonts** are installed (Pretendard, Inter, Poppins, Montserrat, Lato). Restart Resolve if it was open when they went in.
2. **Install the title, callout and transition packs:** drag each `.drfx` file onto Resolve's window and restart when asked:
   - `templates/3-cinematic-titles/Cinematic Titles Vol. 01/Cinematic Vol. 01.drfx`
   - `templates/6-callouts/Call Outs Vol. 01/Call Outs Vol. 01.drfx`
   - `templates/7-transitions/Quarz Essential Transitions.DRFX`
   - Lower thirds (pick 5) come as loose `.setting` files: copy the 7 files from `templates/5-lower-thirds/Modern Lower Thirds - DaVinci Resolve/Macro/` into `%APPDATA%\Blackmagic Design\DaVinci Resolve\Support\Fusion\Templates\Edit\Titles\`.
   They then appear in the Edit page under Effects > Titles (and Transitions).
3. **Text everywhere in Pretendard** (SemiBold for titles, Regular for small text), to match the app. Cinematic Titles uses paid display fonts that aren't installed; change their Font field in the Inspector.

## 2. The intro background: Cinematic Ink Slideshow (pick 1)

1. Project Manager > right-click > **Restore Project Archive** > `templates/1-ink-slideshow/Cinematic Ink Slideshow/Cinematic Ink Slideshow.dra`.
2. Watch `Help/Project Tutorial.mov` (2:53): it shows where the slots are and how to replace them.
3. It has **11 image slots over 60 s**. Mira speaks 9 lines over 63.6 s, so the two longest lines get two slots each:

| Slot | Mira's line | Line plays | Picture for the slot |
|---|---|---|---|
| 1 | 1 "Hi! Let me show you something." | 0:00–0:02 | `refs/ref-park.jpg` (calm background; the title goes on top in step 5) |
| 2 | 2 "Say there's a web novel…" | 0:03–0:06 | A still of the source text: Grab Still from `out/clean/02.mp4` near its start |
| 3 | 3 "Before anyone commits artists…" | 0:07–0:11 | `out/clean/01.mp4` (the reader scrolling the strip), if the slot takes video; else `panels/m01-v-render.jpg` |
| 4 | 3 "…one episode that shows…" | 0:12–0:15 | `panels/m03-v-take2.jpg` |
| 5 | 4 "Drawing that pilot by hand…" | 0:16–0:23 | A still of the episode overview from `out/clean/2a.mp4` |
| 6 | 5 "You stay the author…" | 0:24–0:32 | A still of the proposal with "Use this version" from `out/clean/2f.mp4` |
| 7 | 6 "It runs on ComfyUI…" | 0:32–0:40 | A still of the graph from `out/clean/06a.mp4` |
| 8 | 7 "…train a small model on your own art style…" | 0:40–0:45 | `looks/ink-15.jpg` (or `looks/flat-15.jpg`) |
| 9 | 8 "It's a proof of concept…" | 0:46–0:51 | Plain background (`refs/ref-cafe.jpg`, darkened); text cards go on top in step 5 |
| 10 | 8 "Creators can pitch…" | 0:52–0:58 | Same background; the three cards, Publisher highlighted |
| 11 | 9 "Let me show you how it works…" | 0:58–1:04 | `../story/characters/test-mira/refs/proposals/turnaround_v3.png` |

4. The slots won't line up exactly with these times (the template's are ~5.5 s each). That's fine at this step: render the whole slideshow (Deliver > ProRes 422 HQ or H.264 at high quality, 1920×1080, 30 fps) as `out/resolve/intro-bg.mov`, and line it up in step 5.
5. If the template has its own music or text, turn them off before rendering.

## 3. Optional: a product sting (pick 2, SaaS Product Opener)

Restore `templates/2-saas-opener/SaaS Product Opener.dra` the same way; its readme (`Read Me !!!.pdf`) explains the slots (3 scenes, final timeline "Final Comp"). Put app screens in the image slots (stills from `02.mp4`, `2f.mp4`, `06b.mp4`) and the text "Panel Studio" / "Prototype a webtoon before you commit." / "panel-studio-demo.vercel.app".

**Recommendation:** use it at the **end**, as the close before the end card (10–15 s of it), not after the intro: after Mira's line 9 a second opener would delay the demo she just promised. Explore SaaS Promo (pick 4) is the lighter alternative for the same spot. Render it as `out/resolve/close.mov`.

## 4. The main project

New project "Panel Studio walkthrough", timeline 1920×1080, 30 fps. Import everything from the table at the top. Tracks:

| Track | What |
|---|---|
| V1 | Intro background (`intro-bg.mov`), then the demo shots and chapter titles |
| V2 | Mira's 9 clips (intro only) |
| V3 | Titles, lower thirds, callouts, speed lines |
| Subtitle 1 | Captions |
| A1 | Voice (the audio of Mira's clips) |
| A2 | Music |

## 5. Intro (0:00–1:04)

1. **Mira:** put `mira-01` … `mira-09` on V2 end to end from 0:00, in order, with no gaps. Their audio lands on A1: that is the voice, already in sync. Don't also add the MP3.
2. **Place her on the left:** Resolve already fits the clips to the frame height (the default "scale entire image to fit"), with her bottom cut on the frame's bottom edge. Select all nine, Inspector > Transform: **Zoom 1.0**, **Position X -560, Y 0**. That puts her on the left third, about 760 px wide. To make her smaller, lower the zoom and move her down so the cut stays on the edge (Zoom 0.9 → Y -54). She points to the right, so the pictures read on the right.
3. **Background:** `intro-bg.mov` on V1 from 0:00. Blade it at each ink transition and slide or stretch the pieces so each new picture arrives as its line starts (the "Line plays" column above). Stretch the last piece to 1:04.
4. **Title** at line 1: a Cinematic Titles preset on V3, "Panel Studio", Pretendard SemiBold, on the right half.
5. **Speed lines** (pick 8, `templates/8-speed-lines/8-speed-lines-alpha.mov`) on V3 at 0:00 for about 1 s: Inspector > Zoom to fit 1920 wide, Opacity **25–30 %**. Once only, as Mira first appears.
6. **Line 8 cards:** three Text+ boxes (Creator · Studio · Publisher) on V3 over slots 9–10; at "publishers can decide" (about 0:55) make Publisher bold, blue (#0D75D9) and slightly bigger. Publishers are the main audience.
7. **Captions:** File > Import > Subtitle > `intro-captions.srt`, drop it on the timeline at 0:00. Style (Inspector, Track Style): Pretendard SemiBold, about 40 px, white on a dark box at 85 %, bottom centre, width under 1500 px so it doesn't cover Mira.

## 6. Chapters (from about 1:04)

Follow `out/clean/shots.md` in order. Shot 01 was the old cold open; drop it here if you used it in the intro.

1. **Chapter title** before each chapter (2–2.5 s): a Cinematic Titles preset, "CHAPTER 1" over "The story", subtitle "From plain text to a panel script." (all six titles are at the top of `shots.md`). Same preset for all six.
2. **Shots** on V1 in order. Short dissolves (about 0.35 s) between shots inside a chapter; a Quarz transition (pick 7) only into and out of each chapter title, the same one every time.
3. **Where it runs:** a lower third (pick 5) for 2–3 s at the start of a shot whenever the place changes: "Panel Studio", "ComfyUI · your PC", "ComfyUI · GPT Image (cloud)", "Terminal". The Where-it-runs column says which. Keep the four colours from cut 2 if the preset allows: blue #0D75D9, green #2D7040, purple #7B3FA0, grey #5A6572.
4. **Captions:** the cut 2 caption for each shot is in `shots.md`. Add them on the subtitle track (right-click the subtitle track > Add Subtitle) at the start of each shot, for the shot's length or about 5 s.
5. **Callouts** (pick 6), a few only, where the viewer must see one thing:
   - `2f`: "Use this version" (nothing becomes Mira's reference until the writer approves it)
   - `04c`: the new version arriving next to the approved one
   - `05b` at its end: "Pixels changed outside the mask: 0 of 1,330,590" (this note was in cut 2; it's a checked number)
   - `06a`: the GPU readout, "RTX 2070 · free, on the writer's PC"
6. The speed tag, real-time timer and GPU readout are burned into the shots, top left. Keep lower thirds and callouts away from that corner.

## 7. Close and end card

1. Card (Cinematic Titles, 4 s): "Now the studio decides with a pilot in hand, not a synopsis."
2. Optional: `close.mov` from step 3.
3. **End card** (5 s), on the app's light background (#F0F2F5): "Panel Studio" / "Prototype a webtoon before you commit." / "panel-studio-demo.vercel.app", and in small grey text:
   - "The demo replays these results. It doesn't run ComfyUI. AI prototype · not final art."
   - "Mira is AI-drawn. Her voice is AI-generated."
   - Music credit, once the licence is checked.

## 8. Sound and export

1. **Music** on A2 from 0:00 to the end: about **-22 dB under the intro** (Mira must be clearly on top), rising to about **-14 dB** from Chapter 1 over 1–2 s with volume keyframes; fade out over the end card. The WAV is 2:28, so place it twice and crossfade the join (cut 2 used a 4 s crossfade).
2. **Deliver:** YouTube preset, 1080p, H.264; Audio > **Normalize Audio Levels** to -16 LUFS (as cut 2) with a true peak of -1.5 dB.
3. **Free or Studio:** if the render has a "DaVinci Resolve" watermark, one template effect needs Studio. Tell me which, and I'll find a swap.

## Before you publish

- [ ] Every line of Mira's has its picture on screen, and she never covers a caption.
- [ ] Captions match the voice (check the four cues that weren't snapped to a pause: after "own PC", "art style", "proof of concept" and "try a look").
- [ ] No template placeholder text or stock photo left.
- [ ] Line 6 ("a lot of the drawing happens on your own PC") is shown against the local runs (2b, 06a), not only the cloud ones.
- [ ] The music licence is checked and credited, or the track is swapped.
- [ ] The end card says Mira and her voice are AI-made.
