# Walkthrough video: guided intro (draft, 2026-12-18)

Choices (director, 2026-12-18): the guide is **Mira**, the lead of the Margin Notes pilot (changed from a manga version of the director); **AI voice**.

The director wants a guided, story-led intro before the app demo, presented by a guide character with a voiceover. Mira is on screen and speaks the lines. This replaces the cold open and the "Here's how it was made" card. The chapters that follow stay as they are.

Length: about 55 s, ~140 words, spoken at a calm pace.

## Script and storyboard

| # | Voiceover (Mira; lines by the director, 2026-12-18) | On screen | Approx. |
|---|---|---|---|
| 1 | "Hi! Let me show you something." | Mira waves on the plain studio background. A title appears: Panel Studio. | 4 s |
| 2 | "Say there's a web novel you'd love to see as a webtoon." | A page of text. Mira holds the blue book. | 5 s |
| 3 | "Before anyone commits artists to a whole series, you want a pilot chapter: one episode that shows whether the story works on the page." | The text turns into a short vertical strip (Margin Notes panels). | 8 s |
| 4 | "Drawing that pilot by hand takes weeks. Panel Studio helps you build it in a fraction of the time, with AI." | The app's overview screen. Mira points at it. | 6 s |
| 5 | "You stay the author. You approve the script, the characters and every panel. The AI proposes, you decide." | Proposal chips and "Use this version" buttons, highlighted. | 7 s |
| 6 | "It runs on ComfyUI, so a lot of the drawing happens on your own PC and you spend less on cloud AI and credits." | The ComfyUI graph with the "your PC" chip. | 7 s |
| 7 | "And you can train a small model on your own art style, so the pilot looks like yours." | Style samples side by side. | 5 s |
| 8 | "It's a proof of concept: a quick way to test a webtoon before it becomes a full series. Creators can pitch with it, studios can try a look, and publishers can decide which stories to greenlight." | Three cards: Creator, Studio, Publisher, with Publisher highlighted. | 10 s |
| 9 | "Let me show you how it works, following me, Mira, from text to page." | Mira's character sheet. The video cuts to Chapter 1. | 4 s |

## What needs care

- **Lines 6 and 7 must stay true.** In Margin Notes, the panels were drawn by GPT Image in the cloud; only the style tests ran on the PC. The director's line 6 says "a lot of the drawing happens" on the PC. The own-style model is the `manhwa-style` LoRA (trained on ~10 images); the pilot didn't use it. Line 7 says "you can".
- **Mira must stay on-model:** v3 sheet (chin-length bob, dark green hoodie, slim black trousers). New poses come from that sheet.
- The end card says Mira's voice is AI-generated.

## Production

Edited in DaVinci Resolve with the Envato templates in docs/decisions.md (2026-12-18). The intro sits on pick 1, Cinematic Ink Slideshow.

1. **Guide poses:** Mira waving, holding the blue book, pointing, presenting, made from her approved version 3 sheet. Each pose is a separate image, cut out so it sits on top of the scenes.
2. **Voice:** AI text-to-speech, voice **Serene** (picked by the director from three samples, 2026-12-18). Full read: 63.6 s, kept out of git in `video/music/voice/`; line timings in `video/intro-timing.json`.
3. **Motion:** subtle movement only: gentle zooms, pose changes on the beat, captions synced to the voice. Mira's clips (`video/mira-clips.mjs` → `video/out/mira/`): one transparent ProRes 4444 clip per line, 1120×1600, 30 fps, with that line's voice. Her mouth opens and closes with the voice's loudness (not true lip-sync), she blinks every 2.4–4.2 s and bobs 4 px. Poses: wave (lines 1, 9), book (2, 3), point (4, 6), present (5, 7, 8). The clips butt together, so laid end to end they replay the read in sync. She stands on the left of the frame, because she points to the right.
4. **Captions:** `video/intro-captions.srt` (built by `video/intro-captions.mjs`), 18 cues of at most two 42-character rows, timed to the voice; breaks inside a line snap to real pauses where there is one. Import in Resolve with File > Import > Subtitle and style them there.
5. **Music:** the CrazyTunes track ducks under the voice and comes back up for the demo.
