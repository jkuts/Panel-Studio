# Panel Studio app MVP: prove a webtoon before you commit

> Status: **draft for sign-off** (2026-12-09). Sections 1–5 frame the MVP before any code. Sections 6–9 are filled as it is built and tested.

**What the MVP proves:** a webtoon publisher's team can turn a story they are weighing (an original pitch, a web novel to adapt, a contest entry) into a **proof-of-concept episode** in an afternoon, test it with readers, and decide with evidence whether to commit a creator or studio to 100+ episodes. The output is a labeled AI prototype and a handoff for artists, never the final webtoon.

## 1. Problem
**Who (primary): stakeholders inside a webtoon publisher**, such as Naver WEBTOON, Tappytoon or Kakao:
- **PDs and editors** who pick originals from pitches and contest entries.
- **IP and adaptation teams** who decide which web novels become webtoons, and in what art direction.
- **Studio and production leads** who staff a team once a title is greenlit.

**Secondary:** creators and writers pitching *to* those stakeholders, and later the artists who receive the handoff.

**Pain:** a title is a large, long commitment (a creator or studio team for 100+ episodes), but the decision is made from material that doesn't show whether the story works as a vertical comic:
- A synopsis or web novel chapter can't show pacing, the scroll hook, or whether the characters are appealing on the page.
- Style tests and pilot chapters from a studio are slow and expensive, so few options get tested.
- Reader data only arrives after launch, when the money is already spent.

**Evidence:** desk research only (`docs/research/creator-workflow-research.md`, hypotheses P-H2 and P-H3). How publishers greenlight today, the cost of a pilot chapter, and how often titles miss: TBD, needs research (interviews with 2–3 PDs, editors or adaptation staff).

## 2. Insight
Making *Margin Notes* showed that rendering panels is now fast and cheap. The value isn't in the art. It's in **turning a greenlight from an opinion into a test**: a rough but readable episode, put in front of readers, shows where they lose interest and whether they want episode 2. The work that remains is judging and correcting only what hurts the read (the chair nudge, the blue book), which a non-drawing PD can do with a reviewable tool. So the product is a **decision tool for publishers: story → readable pilot → reader test → greenlight evidence**, with polish stopping at "good enough to judge".

## 3. Hypothesis
We believe a prototyping tool that lets a publisher's PD turn a story into a testable pilot episode and see reader signals per panel will **let them make greenlight and adaptation decisions earlier, more cheaply and with more confidence** than from a synopsis or a commissioned pilot chapter.

We'll know it's true when, in sessions with 2–3 PDs, editors or adaptation staff (plus 3–5 writers for the creator side) using the *Margin Notes* project:
- most say the prototype and its reader results would help them decide on a title more than a synopsis alone (a rating of 4 or more out of 5) (P-H2), and
- they can read the results screen and name the weakest panel or beat without help, and
- they can find and fix a story slip (swap in a better version of a panel) and edit a line of dialogue without help, and
- they name a real decision they'd use it for (an original pitch, an adaptation, a style choice) (P-H3).

## 4. Principles & constraints
- **A prototype is a test, not the final work.** Every screen and the share page say "AI prototype, not final art". The quality bar is "does it read?", not "is it publishable?". This also answers the publisher's main worry: the published webtoon is still made by artists.
- **Validate before committing.** The flow ends in a reader test and a greenlight summary, not in finished art.
- **Humans stay the authors.** AI output is a proposal (dashed AI outline plus "AI" chip) until a person accepts it. Nothing overwrites accepted work in place.
- **Provenance everywhere.** Every panel shows what made it (model, brief, references, fixes) and its quality report, so a publisher knows exactly what was AI-made.
- **Text is never in the art.** Dialogue, captions and signs live on an editable layer (which also makes translation tests possible).
- **One demo episode:** *Margin Notes* episode 1 (27 panels).
- **Constraints:**
  - Live rendering needs ComfyUI on the user's PC (8 GB GPU) and paid credits for GPT Image. A hosted portfolio can't call it.
  - Honest gap: *Margin Notes* panels were rendered from written briefs, not sketches.

**Recommended approach (decision needed): replay first, live later.**
The MVP runs on the real *Margin Notes* outputs: panels, rejected attempts kept as versions, quality reports and lettering. AI steps "replay" these with realistic waiting states, clearly labeled as pre-generated.
- **Why:** it runs anywhere and hosts for free, which a portfolio demo for publisher reviewers needs, and every proposal shown is real output from our own pipeline.
- **Later:** a live ComfyUI connection behind the same interface, for local use.

## 5. Flow
The PD's path, built in this order:

1. **Projects:** a home screen with the *Margin Notes* card (cover, logline, 27 panels, status: draft / in test / decided).
2. **Story and script:** the source (synopsis or chapter) beside the panel breakdown (shot, characters, action, dialogue). Editable. Each row links to its panel.
3. **Characters:** a read-only bible (Mira, Hana: turnarounds, expressions, key props such as the blue book).
4. **Pilot editor:** panel list (left), vertical strip (centre, 800 px), inspector (right) for the selected panel:
   - the script beat
   - the current art and its versions (original, rejected attempts, approved fix) as thumbnails; Accept / Discard
   - the quality report (score, issues, what was fixed)
   - provenance (how it was made)
5. **Lettering:** select a bubble to edit its text, move it, or change its type; "Show text layer" toggle. Follows `docs/lettering.md`.
6. **Phone preview:** a 360 px device frame, the way readers will see it.
7. **Reader test:** a share link to the read-only pilot, labeled as an AI prototype. It records how far each reader scrolls and asks at the end: "Would you read episode 2?" plus one optional comment.
8. **Greenlight summary:** a results screen for the decision meeting:
   - readers, completion rate, and the "read episode 2" share
   - a drop-off chart over the 27 panels, so a weak hook or a confusing beat stands out
   - comments
   - what was AI-made and what was fixed
   - next step: greenlight, revise and retest, or pass

**States:** empty (a panel with no art: "No render yet"), AI working (skeleton in the panel's aspect ratio plus progress), proposal waiting for review (dashed AI outline), error (keep the old art, offer Try again), test with no readers yet ("Share the link to start collecting results").

**Left for later (phase 6 and after):** style comparison (render the same panels in 2–3 art directions, highly relevant to adaptation teams and first in line after the MVP), A/B covers, area repaint in the app, handoff export to the studio (character sheets, storyboard, layered panels), live script breakdown by an LLM, live rendering.

### Build milestones (one at a time, each shown to you before the next)
| # | Milestone | Done when |
|---|---|---|
| M0 | Set up the Next.js project; tokens and core components from the design system | Component page renders in dark and light themes |
| M1 | Data model plus import of *Margin Notes* (script, panels, versions, reports, lettering) into one `episode.json` | All 27 panels and their data load |
| M2 | Pilot editor shell: panel list, strip, inspector | Click a panel to see its beat, art and report |
| M3 | Versions and provenance: compare, Accept, Discard | Swap panel 26 back to its original and back again |
| M4 | Lettering editor | Edit, move and retype a bubble; toggle the text layer |
| M5 | Story/script and character screens | Edit a script line; open a character |
| M6 | Phone preview plus read-only share view | The strip reads on a phone frame; share page matches the artifact |
| M7 | Reader test on the share page: scroll depth and the episode 2 question | A test reader's drop-off and answer are stored |
| M8 | Greenlight summary screen | The results of a small test (you plus a few readers) show in the summary |

**Status (2026-12-09):** M0–M8 built and approved. M7 and M8 were approved before any real reader answered: storage on the published page and the summary were checked with test data only. Still open: a first real test (readers shared as Contributors), then sync the results with `app/scripts/import-results.mjs` and check them in the summary.

**Rebuilt 2026-12-15 (R0–R12, `app-rebuild.md`):** the M0–M8 app was replaced by a new one that follows the Classic hi-fi mockups, with a stage per step of the flow: Overview, Story, Characters, Places and props, Panels (storyboard, render, inspector with versions, quality report and area fixes), Lettering (with read-as-a-reader), Test (share page) and Decide (results, the call, a meeting summary and a handoff ZIP with a provenance report). AI steps replay real Margin Notes outputs; reader results show labelled example data until real answers are synced. Handoff export moved from "later" into the MVP; style comparison is still later (one look exists, shown as an honest empty state).

**Tech:** Next.js, React and TypeScript in `app/`. Static data (`episode.json` plus images in `public/`), and edits saved in the browser (localStorage). No accounts in the MVP. The share page and its reader results use the artifact's built-in data store (where the current preview already lives), so there's no server of our own.

## 6. Policy decisions
TBD as built. Standing positions:
- The creator or rights holder owns all outputs; the tool claims none.
- No training on creators' work without opt-in.
- AI-assisted panels carry a provenance record.
- Never generate in a named artist's style.
- The share page is labeled "AI prototype, not final art", and readers are told it's a test.
- Reader test data is pseudonymous and owner-only: filed under an opaque account id, no names, readers can opt out (decided 2026-12-09, see `docs/decisions.md`).

## 7. Prototype
TBD.

## 8. Test & results
TBD, needs research.

## 9. Decisions & next
TBD.
