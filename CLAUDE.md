# Panel Studio (working name)

**Prototype a webtoon before you commit to making it.**

An AI-assisted **webtoon prototyping tool**: turn a story into a viewable, testable pilot episode in an afternoon, then hand it to artists to make the real thing. Built as a portfolio project for product design / design engineer roles at webtoon companies (Naver WEBTOON, Tappytoon, etc.).

## Roles
- **The user is the product designer and director.** They decide what gets built and why. They do not draw, which makes them the target user too (a storyteller who can't draw but wants to pitch a webtoon).
- **Claude builds**: code, ComfyUI workflows, docs. Propose options with a recommendation; don't make product decisions silently. Log decisions in `docs/decisions.md`.

## The problem
People commit months of art, or a studio team for 100+ episodes, **before knowing if a story works as a webtoon**:
- Writers and creators pitching originals need sample episodes before anyone says yes.
- Platform PDs and editors greenlight from synopses that are hard to judge.
- Studios adapting web novels pay for expensive style tests and pilot chapters.
- Writers who don't draw have to hire an artist just to pitch.
- Contest entrants put huge effort into a first episode before any feedback.

## Users
- **Primary: stakeholders inside a webtoon publisher** (Naver WEBTOON, Tappytoon, Kakao…): PDs and editors picking originals and contest entries, IP/adaptation teams choosing web novels and art direction, studio leads staffing a title. They use a proof-of-concept episode plus reader-test results to decide before committing a team to 100+ episodes. (Changed 2026-12-09; see `docs/decisions.md`.)
- **Secondary: the storyteller pitching to them.** Writers, web novelists and solo creators who can't draw, turning an idea into a pitchable pilot.
- **Later: the artist who makes the real thing.** They receive the prototype as a handoff (character sheets, storyboard, reference panels).

## Core principles
1. **A prototype is a test, not the final work.** Outputs are labeled as AI prototypes; the published webtoon is made by artists. Provenance is shown everywhere (what was AI-made vs creator-made).
2. **The creator stays the author.** Story, composition and characters are human decisions. AI output is a *proposal* until accepted. Sketch → render: the creator's sketch or pose drives the composition; AI never invents it.
3. **Speed over polish.** Good enough to judge "does this read?" in hours, not weeks. Our weak spots (exact hands, perfect consistency) matter less; speed, consistency and iteration matter more.
4. **Validate before committing.** Prototypes are meant to be shown and tested: a share link, reader feedback, style comparisons.
5. **Text is never baked into images.** Lettering lives on its own editable layer (edit dialogue freely, translate without touching art).

## The prototyping flow (the product)
1. **Story → script:** paste a synopsis or web novel chapter; an LLM proposes a panel breakdown; the creator edits. AI can review the script (pacing, unclear beats, weak hooks) but the creator writes.
2. **Characters:** define each character; generate a turnaround and expressions; approve them into a reusable character bible.
3. **Storyboard:** a sketch, pose or mannequin per panel, plus **bubble zones** marking where text goes.
4. **Render:** sketch → draft → pick → finish. **Style options:** render the same panels in 2–3 looks and compare.
5. **Fix:** repaint one area; the rest stays untouched.
6. **Letter and assemble:** text layer, vertical strip, phone preview.
7. **Test:** a shareable preview; reader signals (where they stop scrolling, reactions); A/B covers or styles.
8. **Hand off:** export character sheets, storyboard, layered panels (lines / color / text) and the script, so artists and studios can produce the real webtoon.

## Research basis
- `docs/research/creator-workflow-research.md`: creator videos (bottlenecks: line art, lighting, scripting), solo vs studio pipelines, and the prototyping opportunity.
- Hypotheses to test with 3–5 interviews (creators, writers, PDs/editors), including: *"Would a fast visual prototype help you pitch or greenlight?"*
- Longer-term vision (not the MVP): production help for artists, with separate passes (clean lines · light and shade · full render), layered export into Clip Studio / Photoshop, and opt-in creator style.

## Build phases
1. Research & framing → `docs/research/` (desk research done; interviews to do)
2. Foundations: design system, skills, model setup (done)
3. ComfyUI workflows, tested → `comfy/workflows/` (done: bible, sketch → render, draft/finish, repaint)
4. **Pilot assets:** story, characters, sketches and panels for the demo episode (done: *Margin Notes*, café slice-of-life, the only pilot; *Dungeon Delivery Service* dropped 2026-12-09)
5. App MVP: story → script, characters, storyboard, render, assemble, preview (done: rebuilt as R0–R12 on demo data, 2026-12-15)
6. Test and hand off: share link, reader signals, style comparison, export (done: share page, reader test, Decide, handoff ZIP; to do: style comparison, a first real reader test)
7. Demo mode (pre-generated assets for a hosted version), deploy, case study (done: demo mode and deploy at https://panel-studio-demo.vercel.app, 2026-12-16; guided tour, 2026-12-17; to do: walkthrough video of a real run on the PC, case study; no live version for visitors, see `docs/case-study/guided-tour-and-video.md`)

## Skills (use them)
- `webtoon-art`: anything that touches ComfyUI, characters, panels, art consistency
- `design-system`: anything that touches UI, tokens, components
- `product-case-study`: writing up features, hypotheses, policies, research

## Layout
- `app/`: the rebuilt web app (Next.js + TypeScript + Tailwind + shadcn/ui, Classic theme), built in milestones R0–R12 (`docs/case-study/app-rebuild.md`); every stage runs on Margin Notes demo data, edits are saved in the browser
- `comfy/workflows/`: ComfyUI workflows (`*.json` UI format, `*_api.json` API format)
- `story/`: demo stories, character bibles, scripts (`story/margin-notes/` is the only pilot; `story/dungeon-delivery/` is archived, unused)
- `docs/`: research, case studies, decisions
- `.claude/skills/`: project skills

## Environment
- Windows 11, PowerShell. RTX 2070 (8 GB VRAM), 16 GB RAM.
- ComfyUI Desktop at `http://127.0.0.1:8188`, Manager enabled.
- ComfyUI models, input and output live on the Samsung T7 (`T:\ComfyUI_Storage`). The T7 must be connected (plug it in before opening Comfy Desktop). Setup, troubleshooting and rollback: `COMFYUI_STORAGE_SETUP.md`.
- Models (on T7): Prefect Pony (current default), **ManhwaStyleSDXLillusrious_NSFW+_v2** (Illustrious manhwa merge, to bake off for action), LoRA **manhwa-style** (trigger `manhwa_style`, trained on ~10 images). The manhwa checkpoint is NSFW-capable: always add `nsfw, nude` to negatives.
- Node.js 26 and git 2.56 are installed (checked 2026-12-08). Python is not (only the Microsoft Store stub).
