# Walkthrough video: guided intro (draft, 2026-12-18)

Choices (director, 2026-12-18): **AI voice**, **character drawn locally** (Pony on the PC, the photo never leaves it), **no name** for the guide.

The director wants a guided, story-led intro before the app demo, presented by a guide character: a manga version of the director, with a voiceover. This replaces the cold open and the "Here's how it was made" card. The chapters that follow stay as they are.

Length: about 55 s, ~140 words, spoken at a calm pace.

## Script and storyboard

| # | Voiceover (the guide) | On screen | Approx. |
|---|---|---|---|
| 1 | "Hi! Let me show you something I built." | The guide waves on the plain studio background. A title appears: Panel Studio. | 4 s |
| 2 | "Say there's a web novel you'd love to see as a webtoon." | A novel's page, text only. The guide holds the book. | 4 s |
| 3 | "Before anyone commits artists to a whole series, you want a pilot chapter: one episode that shows whether the story works on the page." | The text turns into a short vertical strip (Margin Notes panels). | 8 s |
| 4 | "Drawing that pilot by hand takes weeks. Panel Studio helps you build it in an afternoon, with AI." | The app's overview screen. The guide points at it. | 6 s |
| 5 | "You stay the author. You approve the script, the characters and every panel. The AI proposes, you decide." | Proposal chips and "Use this version" buttons, highlighted. | 7 s |
| 6 | "It runs on ComfyUI, so a lot of the drawing happens on your own PC and you spend less on cloud AI." | The ComfyUI graph with the "your PC" chip; a small cost counter. | 7 s |
| 7 | "And you can train a small model on your own art style, so the pilot looks like yours." | Style samples side by side. | 5 s |
| 8 | "It's a proof of concept: a quick way to test a webtoon before it becomes a full series. Creators can pitch with it, studios can try a look, and publishers can decide which stories to greenlight." | Three cards: Creator, Studio, Publisher, with Publisher highlighted. | 10 s |
| 9 | "Let me show you how it works, following one character, Mira, from text to page." | The guide introduces Mira's sheet. The video cuts to Chapter 1. | 5 s |

## What needs care

- **Lines 6 and 7 must stay true.** In Margin Notes, the panels were drawn by GPT Image in the cloud; only the style tests ran on the PC. Line 6 therefore says "a lot of the drawing", not "most". The own-style model is the `manhwa-style` LoRA (trained on ~10 images); the pilot didn't use it. Line 7 says "you can".
- **The guide is an AI drawing of a real person.** It's made only from a photo the director supplies, and the end card labels it as an AI drawing.

## Production

1. **Guide character:** drawn locally with Pony (photo as a face reference through IPAdapter), so the photo stays on the PC: a turnaround and a set of poses (waving, holding a book, pointing, presenting) in the series style, from the director's photo. Each pose is a separate image, cut out so it sits on top of the scenes.
2. **Voice:** AI text-to-speech. The voice is picked by the director from samples, generated once the script is approved, labelled as AI on the end card.
3. **Motion:** subtle movement only: gentle zooms, pose changes on the beat, captions synced to the voice. No lip-sync by default.
4. **Music:** the CrazyTunes track ducks under the voice and comes back up for the demo.
