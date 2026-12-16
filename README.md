# Panel Studio

**Prototype a webtoon before you commit to making it.**

Panel Studio is an AI-assisted webtoon prototyping tool. It turns a story into a viewable, testable pilot episode in an afternoon, so a publisher can judge whether the story works as a webtoon before staffing a team for 100+ episodes. Artists then make the real thing from the prototype.

This is a portfolio project in product design and design engineering. It is a working prototype, not a product.

**Try the demo: [panel-studio-eight.vercel.app](https://panel-studio-eight.vercel.app)**. It runs every stage on the *Margin Notes* pilot with ready-made results; live AI rendering is off, and edits stay in your browser.

![Panel Studio projects home with the Margin Notes pilot](docs/screenshots/01-projects.png)

## The problem

Webtoon studios and creators commit months of art before they know whether a story reads well as a webtoon:

- Editors and PDs greenlight originals and contest entries from synopses that are hard to judge.
- Adaptation teams pay for style tests and pilot chapters before choosing a web novel.
- Writers who can't draw have to hire an artist just to pitch.

## Who it's for

- **Primary:** stakeholders at a webtoon publisher (PDs, editors, IP and studio leads) who decide what gets made.
- **Secondary:** writers and solo creators who can't draw and need a pitchable pilot.
- **Later:** the artist who receives the prototype as a handoff.

## How it works

The app follows the prototype from story to decision, one stage at a time:

1. **Story:** paste a synopsis or chapter; an AI proposes a panel-by-panel script that the creator edits and approves.
2. **Characters:** a reusable character bible with turnarounds and expressions.
3. **Places and props:** reference art for locations and key objects.
4. **Panels:** sketch, render, pick a variant, fix one area; compare episode styles.
5. **Lettering:** dialogue on its own layer, previewed at phone width.
6. **Test:** a shareable reader page that records how far readers scroll and whether they'd read episode 2.
7. **Decide:** reader results, the call (greenlight, revise, pass) and a handoff pack for artists.

### Screenshots

**Story:** the source text beside the panel-by-panel script.
![Story stage: source text and panel script](docs/screenshots/02-story.png)

**Characters:** the character bible, with turnaround, facts, palette and expressions.
![Characters stage: Mira's turnaround and expressions](docs/screenshots/03-characters.png)

**Panels:** each render beside its sketch, with what it was made from.
![Panels stage: render view with provenance](docs/screenshots/04-panels-render.png)

**Lettering:** text on its own layer, with a phone-width preview.
![Lettering stage: Hana's speech bubble on panel 26 and the phone preview](docs/screenshots/05-lettering.png)

**Test:** share the reader page and sync the results.
![Test stage: reader test steps and what readers see](docs/screenshots/06-test.png)

**Decide:** reader results, the call, and how the pilot was made.
![Decide stage: reader results and the call](docs/screenshots/07-decide.png)

### Principles

- **A prototype is a test, not the final work.** Everything AI-made is labelled, and provenance is shown throughout.
- **The creator stays the author.** Story, composition and characters are human decisions; AI output is a proposal until accepted.
- **Text is never baked into images.** Lettering stays editable and translatable.

## The demo episode

Every stage runs on *Margin Notes*, episode 1: a 27-panel café slice-of-life in which Mira writes back to a stranger's pencil notes in a free-library book. The panels were rendered with AI from an approved script and character bible, then quality-checked and lettered.

## Running the app

Requires Node.js 20 or later.

```bash
cd app
npm install
npm run dev
```

Open http://localhost:3000. Edits are saved in the browser's local storage; no account or server is needed.

## Repository layout

| Folder | What's in it |
|---|---|
| `app/` | The web app: Next.js, TypeScript, Tailwind and shadcn/ui |
| `comfy/` | ComfyUI workflows (`*.json` for the desktop app, `*_api.json` for the API) and helper scripts |
| `story/` | The demo story, character bibles and script (large art files are kept out of git) |
| `docs/` | Research, case studies and the decision log (`docs/decisions.md`) |
| `.claude/skills/` | Project skills for the art pipeline, design system and case-study writing |

## AI and tools

- **Art:** ComfyUI on a local RTX 2070 (SDXL-class models with ControlNet and IPAdapter), plus GPT Image for the pilot's panels.
- **Build:** the app, workflows and docs were built with Claude Code under the author's direction; design and product decisions are the author's and are logged in `docs/decisions.md`.
- **Design:** hi-fi mockups and the design system were made in Pencil.

## Status

The app MVP and the test-and-handoff stage are built on demo data. Still to do: a first real reader test, live rendering in the app, and a hosted demo.
