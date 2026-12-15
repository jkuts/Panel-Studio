# Creator workflow research (desk research)

> Source type: YouTube tutorials by working webtoon creators, analyzed from summaries the user provided (2026-12-01). **Desk research only**: good for hypotheses, not proof. Confirm with 3–5 creator interviews before the case study claims anything.

## Sources
| # | Source | Creator type | Focus |
|---|---|---|---|
| S1 | SAMWICHII, "How to make a Webtoon chapter" ([video](https://www.youtube.com/watch?v=BU7Rzqn8q9M)) | Solo / CANVAS-style | Full chapter pipeline |
| S2 | Same video, bottleneck moments | Solo | Where time goes |
| S3 | "10 tips for solo webtoon artists" ([video](https://www.youtube.com/watch?v=Jp1uM34lqb0)) | Solo | Efficiency and preparation |
| B | Industry background (studio adaptation pipeline) | Studio | Web novel → webtoon |

## Two user types
- **Studio (adapting web novels):** a team per title (writer, storyboard, line, background, color, letterer, localization). Wants consistency across artists, volume, translation.
- **Solo creator:** one person does every stage, 40–60 panels per chapter, weekly. Wants hours back while keeping control. **This is the person actually sitting in the app → primary persona.**

## The solo pipeline (S1)
Setup (300 dpi canvas) → script → storyboard and layout (**speech bubbles placed here**) → sketch poses and expressions → backgrounds (assets / 3D models) → line art → flats → lighting and shadows → SFX and details → review → export.

## Findings

| # | Finding | Evidence | Strength |
|---|---|---|---|
| F1 | **Line art is the biggest time cost** ("hardest and longest part"), multiplied by 40–60 panels | S2 | Strong signal |
| F2 | **Lighting and shadows are tedious;** easy to over-polish every panel | S2 | Medium |
| F3 | **Scripting is hard to self-judge;** needs a "fresh pair of eyes" | S2, S3 (story first) | Medium |
| F4 | **Speech bubbles are placed during the storyboard,** so the art leaves room for text | S1 | Strong (process step) |
| F5 | **Professionals work in layers** (lines / flats / shading / effects) and stay organized with color-coded folders | S1, S3 | Strong |
| F6 | **Character sheets and saved character palettes** are standard prep for consistency | S3 | Strong |
| F7 | **3D models are used for poses and backgrounds** to meet deadlines | S1, S3 | Strong |
| F8 | **Style is personal;** creators are encouraged to define their own | S3 | Strong (values) |
| F9 | Asset browsing is a distraction (hours lost in stores) | S2 | Weak / anecdotal |
| F10 | Small fixes are quick shape nudges (Liquify), not redraws | S3 | Medium |

## What this validates in Panel Studio (already built)
- **Character bible** (turnaround, expressions, saved character files, palette) = F6, done the way creators already work.
- **Mannequin / pose sketches** = F7. Creators already pose 3D models as a base; our finding that a blank-head pose sketch works best matches industry practice. The user's ChatGPT sketches play this role in the demo.
- **Repaint one area, keep the rest** = F10, for fixes bigger than a nudge.
- **Text on its own layer** = F4/F5 direction.

## What this changes (product implications)

| # | Change | From | Priority |
|---|---|---|---|
| P1 | **Separate passes, creator chooses:** *Clean lines* (sketch → line art) · *Light and shade* (creator's own lines and flats → lighting layers) · *Full render* (today's sketch → panel) | F1, F2, F8 | High: the core design idea |
| P2 | **Bubble zones at the storyboard stage:** the creator marks where text goes; the render keeps those areas calm | F4 | High: affects how sketches are made |
| P3 | **Layered export** (line art / color / lighting / text) for Clip Studio or PSD, so Panel Studio fits *into* existing workflows | F5 | Medium (later phase) |
| P4 | **Scene lighting presets:** one lighting setup per scene ("café, night") applied across its panels for consistency | F2 | Medium |
| P5 | **Palette lock:** use the bible's character palette to check renders and flag drift (wrong hair or eye color) | F6 | Medium |
| P6 | **Location library:** design each recurring place once (like a 3D set) and reuse it | F7 | Medium (the pilot's café layout is the first) |
| P7 | **AI script reviewer, not writer:** flags pacing, unclear beats, weak hooks; the creator writes | F3 | Medium |
| P8 | **Creator style (opt-in):** later, train a style on the creator's *own* art so the output looks like theirs, not the base model's. Only with explicit consent | F8 | Future; policy-sensitive |
| P9 | **Continuity check** in review: flag off-model characters (we hit this with the wrong Hana face) | S1 review step | Low / later |

## The prototyping opportunity (positioning, 2026-12-01)
Reasoning, not yet verified: across the industry, people commit big effort **before** knowing whether a story works as a webtoon.

| Moment | Who | Today | Pain |
|---|---|---|---|
| Pitching an original | Writers, creators | Synopsis + character designs + sample episodes | Months of art for a pitch that may be rejected |
| Greenlighting | Platform PDs, editors | Judge whether a story "reads" visually | Hard from text alone |
| Web novel adaptation | Studios, IP holders | Style tests, character designs, pilot chapter | Expensive; a wrong style choice costs 100+ episodes |
| Writers who don't draw | Novelists, scriptwriters | Hire an artist to pitch | Cost and dependency before any validation |
| Contests | New creators | A polished first episode | Huge effort before feedback |

**Why prototyping beats "production tool" as the positioning:**
- It answers "AI replaces artists" directly: the prototype is a test; artists make the final work.
- The quality bar is "does it read?", which suits today's AI (fast, consistent enough, iterative).
- It adds validation with data (reader tests, style comparisons), which is core product-design work.
- The user is the target persona (a storyteller who can't draw).

**Risks:** unverified demand; platforms may be wary of AI-made pitches; prototypes that look too finished might get published as final → clear "AI prototype" provenance labels.

## Hypotheses to test in interviews
*Prototyping (primary):*
- P-H1. Writers and creators would use a fast visual prototype to pitch or enter contests.
- P-H2. PDs and editors would find a visual pilot more useful than a synopsis when greenlighting.
- P-H3. Adaptation studios would use quick style comparisons before committing to an art direction.
- P-H4. A prototype that hands off cleanly (character sheets, storyboard, layers) makes artists more willing to work from it.

*Interview questions to add:* "How do you pitch or evaluate a new webtoon today?" · "What does it cost you before you know if a story works?" · "If you could see a rough visual episode in an afternoon, what would you do with it?" · "What would make you distrust an AI prototype?"

*Production (longer-term):*
1. Line art is the top time cost for most solo creators. (F1)
2. Creators split on automating line art (their style) vs lighting/color (labor), so a per-pass choice beats one button. (F1, F2, F8)
3. Creators would only adopt a tool that exports layers into their existing software. (F5)
4. Placing bubbles before rendering matters enough to build in. (F4)

## Interview recruiting
r/webtoons, r/webcomics, CANVAS creator Discords; for writers and PDs: web novel writing communities (Wattpad, Tapas/Royal Road writers), LinkedIn for platform editors and PDs. The user does the outreach; quotes stay anonymized (see the `product-case-study` skill).
