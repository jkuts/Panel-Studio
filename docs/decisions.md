# Decision log

Newest first. One entry per decision: what, why, who decided.

## 2026-12-16: The project is on GitHub with a portfolio README
- **Decision:** The repo is pushed to https://github.com/jkuts/Panel-Studio (`main` tracks `origin/main`). The root `README.md` is written for portfolio readers: the pitch, the problem, users, the seven stages, principles, the *Margin Notes* demo, how to run the app, the folder layout, the AI and tools used, and status. `app/README.md` replaces the Next.js template with the app's stack, folders, scripts and UI labels.
- **Screenshots:** seven real captures of the app at 1280×800 in `docs/screenshots/` (projects home, Story, Characters, Panels in the Render view, Lettering on panel 26 with Hana's bubble, Test, Decide). They come from a production build in a fresh headless browser, so they show the demo's starting state without the Next.js dev badge.
- **Why:** The repo is part of the portfolio; a visitor should understand the product and see it working without running it.
- **Trade-off:** The screenshots are static and will drift as the app changes; recapture them when a stage's layout changes. The README credits Claude Code for the build and the user for product and design decisions.
- **Decided by:** user (repo created by the user; README content and screenshot choice proposed by Claude)

## 2026-12-16: Hi-fi mockups updated to match the rebuilt app
- **Decision:** Every stage of the hi-fi Classic mockups (`Panel Studio X.pen`, Projects to Decide) was brought in line with the rebuilt app, one stage per turn with the user's approval, and logged as handover Revs 1.13–1.22. The old bookshop story is replaced by *Margin Notes* text and art, and the real UI differences are applied: copy, counts, toolbars, the thumbnail minimap, the Test page link and notes, Decide's numbers and reader comments, and the handoff pack rows.
- **Kept as the live design:** features the demo can't do stay in the mockups: Story's 02.05a, three-variant character sheets, Lettering's pacing notes with example notes, Storyboard and Layered panels ticked in the handoff pack, the Format picker, and a chosen option in "Your call". Demo-only chrome (Replay bar, "Use the Margin Notes text", demo notes) is left out.
- **New art:** the last placeholders (05.02 panel 4 variants A and C; 05.03 Looks B "Ink" and C "Flat" for panels 3, 15, 26) were rendered locally in ComfyUI with the manhwa checkpoint: variants from the panel 4 sketch, looks restyled from each panel's own line art. Mockup use only; renders and settings in `comfy/out/mockup-looks/` (not tracked).
- **Trade-off:** The local renders are rougher than the GPT Image panels (variant C's book is grey; the Flat panel 26 has Hana in a red sweater and Mira's hair dark brown). Good enough to show what a variant or style comparison looks like; fixing colours per character would need a masked repaint.
- **Found on the way:** "1 panels" on the drafted cat card (and three other labels) fixed in the app.
- **Decided by:** user (each stage approved; what to keep as live design was the user's brief)

## 2026-12-16: A place counts only the panels where it is visible
- **Decision:** A place's panels are the ones where a reader can see it in the frame (wide, medium and establishing shots), not every panel in the scenes set there. Close-ups, inserts and book pages don't count. In the Margin Notes data, Juniper Park goes from 24 panels to 10 (1, 2, 3, 5, 9, 14, 15, 16, 20, 23) and the café from 6 to 7 (1, 14, 23–27; panel 14 was missing). Props were already listed per panel.
- **Why:** With scene-based counting, "View matching panels" for the park showed 24 of 27 panels and looked unfiltered. The filter is for finding the panels a place reference affects, so it should list the panels that show the place.
- **Trade-off:** The lists are a judgement per panel; panel 9 (medium-close, bench behind Mira) is borderline and kept in.
- **Decided by:** user (panel lists proposed by Claude)

## 2026-12-15: Rebuild demo data follows the real episode
- **Decision:** The rebuilt app's demo data uses the real *Margin Notes* episode (Juniper Park, the free-book crate, the café; 27 rendered panels), not the bookshop wording in the hi-fi mockups. The mockups' layouts stay; only the words change. The secondhand bookshop remains the example of adding a new place with AI (its 4 rendered options exist). Claude drafts 30–40 sentences of prose source text from the approved script, labelled as demo source text and reviewed by the user before use. Test and Decide show example reader responses marked "Example data" until real answers are synced.
- **Why:** Text and art must match on every screen. The real episode has only a one-paragraph summary, and the sentence-to-panel matching needs sentences. No real reader has answered yet (0 responses).
- **Decided by:** user

## 2026-12-15: Rebuild the app from the hi-fi Classic designs
- **Decision:** Start a new app in `app/`, built from the 42 hi-fi Classic mockups in `Panel Studio X.pen`. The old app is saved first and moved to `app-v1/`. Only the data model, the Margin Notes import, lettering and the reader test carry over. Classic is the only theme. Every screen runs on ready-made Margin Notes demo data; live ComfyUI and LLM come later. shadcn/ui + Tailwind + Lucide match the Pencil kit. Plan and milestones: `docs/case-study/app-rebuild.md`.
- **Why:** The old app follows the pre-redesign tab layout and dark-first tokens and has no screens for most of the journey, so restyling it would replace most of it anyway. Demo data lets the whole flow be clicked through without the PC and the T7 drive.
- **Trade-off:** M0–M8 screens are rebuilt rather than reused. Classic replaces the "art screens stay dark" rule from 2026-12-09 and the dark-first default in the design-system skill.
- **Decided by:** user

## 2026-12-10: App UI moves to shadcn/ui
- **Decision:** Build the app's components on shadcn/ui (Radix primitives + Tailwind), restyled with the Panel Studio tokens, for the hi-fi prototype. Replaces the hand-built components and CSS modules in `app/src/components/ui/`.
- **Why:** A modern, calm look that we fully own (the components are copied into the project and edited), so the Panel Studio look and the AI-provenance patterns sit on top instead of competing with a library's style. Radix gives keyboard and screen-reader behaviour for menus, dialogs, popovers and tooltips. Matching Figma kits exist for the hi-fi screens.
- **Considered:** HeroUI (polished out of the box, but its rounded, playful style competes with ours and deep changes fight the package); Radix Themes, Mantine (more generic); keeping plain CSS with Radix primitives only (less migration, but fewer ready parts).
- **Trade-off:** Adds Tailwind and a migration of 14 components used by 19 files. The tokens, `--ai` reserved for AI, and the dark-first workspace stay as they are.
- **Decided by:** user

## 2026-12-10: "Create with AI" places use a local background workflow
- **Decision:** The Places and props step (wireframe 15a) renders empty backgrounds with `comfy/workflows/place_background` (local, free): description + view + time of day + optional layout sketch → 4 people-free options; the picked one becomes the place's reference. Manhwa Illustrious checkpoint, sketch through ControlNet Union scribble 0.6 (end 0.6), palette matched to the approved café reference. The 4 options are rendered one after another in one run (~33 s each, ~40 s with a sketch, RTX 2070).
- **Why:** Tested on the *Margin Notes* secondhand bookshop. Without a sketch it gave 4 consistent bookshops (counter, register, armchair, shelves, plants, lamps); with a synthetic layout sketch the room layout followed the drawing in all 4. A true batch of 4 overflowed 8 GB (~60 s each). An IPAdapter style reference from the café image tinted everything yellow and flattened it, so palette matching is done by colour transfer instead.
- **Trade-off:** Flatter and less detailed than the GPT Image locations the episode was drawn with; good enough to judge layout and mood, and complex locations can still come from the GPT route (2026-12-07). Small sketched objects can be misread (a counter box became a sofa). Evening and night presets tested the same day (wide view, ~25–28 s per image): evening gives sunset skies and long sun patches, night gives dark blue windows and lamp-lit rooms, all people-free. Lighting words in the description fight the preset, so the description should leave light to the time setting. Night rooms stay fairly bright because the palette match pulls toward the daytime café reference; the user kept them as is. Close-up and outside views are untested.
- **Decided by:** user (approved the results 2026-12-10); workflow by Claude. Candidates in `story/margin-notes/locations/bookshop/candidates/`.

## 2026-12-08: Panel quality control setup (from the user's QC guide)
- **What:** Claude inspects panels in session for the m06 pilot; corrections use GPT Image 2 with a mask (only the defect region changes); at most 3 attempts per panel, then manual review, asking before any batch; dialogue text is 24 units. Phase 1 findings: `docs/quality-control-phase1.md`.
- **Why:** Free, visible inspection for the pilot. GPT Image 2.6 has no mask input, and the mask protects the rest of the art. The attempt cap keeps credits bounded. 24 is the guide's phone-readable size.
- **Who:** User chose all four (recommended options).

## 2026-12-02: Dungeon Delivery Service uses the Manhwa Style Illustrious look
- **Decision:** The pilot renders with `ManhwaStyleSDXLIllustrious_v2` (style B in the bake-off), **without** the manhwa-style LoRA. Mara's approved design: bake-off B, seed 5101. Prefect Pony stays installed for other work.
- **Why:** B gave the most grounded, consistent design (a hip-length rain cape rather than a heroic cape) and suits the story's everyday tone. The LoRA changed almost nothing. The user looked at a Pony-color version (same design, brighter colors) and chose to stay with B.
- **Open:** the action-panel test (ep 1 panel 9) still has to confirm B holds up in motion.
- **Decided by:** user

## 2026-12-02: Episode 1 script locked (25 panels)
- **Decision:** Lock `story/dungeon-delivery/03-script-ep01.md` after six changes: power-introduction close-ups, Mara's dry joke, Oren's clean intro, the Stairback planted early, a kitchen establishing shot, a merged quiet beat.
- **Why:** Clearer storytelling (each power gets a moment, the tone gets its humor) and an easier render: the panels combining two characters, the creature and an effect drop from 3 to 1, and the reference panels (stairwell, kitchen, hook, brace, creature) are now explicit.
- **Decided by:** user (changes proposed by Claude)

## 2026-12-01: Pilot story is "Dungeon Delivery Service" (action fantasy)
- **Decision:** The demo pilot is *Dungeon Delivery Service* (idea and prose in `story/dungeon-delivery/`), kept as warm action fantasy with **no regression twist**. Supersedes *Margin Notes* and *The Table by the Window* (kept on file).
- **Why:** The user chose action fantasy on purpose as the hardest genre for AI, to stress-test and rebuild the pipeline. The story keeps action to a few key panels, has two very distinct characters, simple single-color powers, three reusable locations, and a tall stairwell that suits vertical scroll.
- **Known hard targets:** the Stairback (an original creature disguised as stairs), the multi-element action panel, consistent hook/brace effects.
- **Decided by:** user

## 2026-12-01: Panel Studio is a webtoon prototyping tool
- **Decision:** Reposition from "AI production tool for creators" to **"prototype a webtoon before you commit to making it."** Primary users: storytellers who need to show a story (writers, novelists, solo creators); secondary: PDs, editors, adaptation studios. Production help for artists becomes the longer-term vision.
- **Why:** The industry commits months of art (or a studio team) before knowing if a story works. A prototype is a test, so the AI-replaces-artists objection mostly goes away, the quality bar suits today's AI, and testing with readers adds the data-validation part of product work. The user is the target persona.
- **Kept:** everything built (character bible, sketch → render, draft/finish, repaint, strip). New in the flow: style options, shareable preview + reader signals, handoff export.
- **Risk:** demand is a hypothesis → added prototyping questions to the interview plan.
- **Decided by:** user

## 2026-12-01: The story's book exchange is a wooden crate, not a box on a post
- **Decision:** Replace the "little free library box on a post" with a **wooden crate of free books** beside the bench, plus a sign *TAKE ONE · LEAVE ONE* lettered on the text layer.
- **Why:** Prefect Pony couldn't draw the box at the right scale (five tries: a full-size house, a library room, building doors). The crate rendered correctly first try. Same story function: take one, leave one, notes passed through it.
- **Trade-off:** The story adapted to the tool's limits. Fine for a demo pilot; in production a creator would sketch the prop. That's an honest case-study point about where human sketches are needed.
- **Decided by:** user

## 2026-12-01: Pilot story is "Margin Notes"
- **Decision:** Demo pilot is *Margin Notes*, a slice-of-life with a gentle mystery: Mira writes back to a stranger's pencil notes in a free-library book; ep 1 ends with "Look up." and the reveal of Hana. 24 panels. Series bible and ep 1 breakdown in `story/pilot/`.
- **Why:** Reuses tested assets (Mira's bible, the park bench, reading poses). Low-action and expression-driven, which suits mannequin sketches and the 8 GB pipeline. The handwritten notes make the translatable text layer a visible story element.
- **Considered:** "Bench 47" (comedy), "Ink After Dark" (urban fantasy; riskier for consistency).
- **Decided by:** user

## 2026-11-30: Prefect Pony XL for all rendering
- **Decision:** Every workflow (panels, character sheets, expressions, text-to-panel) uses Prefect Pony XL with Pony settings. Illustrious is retired from the pipeline.
- **Why:** Side-by-side on a real pencil sketch, Pony matched the target look (crisp lines, polished lighting) and was more faithful to the drawing. One model keeps style consistent across bible and panels.
- **Trade-off accepted:** ~160 s per upscaled panel vs ~60 s. The app must queue renders and keep the creator working meanwhile.
- **Considered:** Illustrious for drafts + Pony for finals. Rejected: two looks in one project, and drafts wouldn't predict the final.
- **Decided by:** user

## 2026-11-30: Sketch → render is the headline feature
- **Decision:** Panel rendering is built around the artist's own sketch driving composition (ControlNet lineart/scribble), not text-to-image.
- **Why:** Positions AI as labor-saving, not art-replacing, which is the main concern of creators and webtoon platforms. Mirrors Naver's AI Painter approach (creator directs, AI fills).
- **Note:** The user doesn't draw, so test sketches come from line-art extraction of generated images and simple in-app sketches.
- **Decided by:** user

## 2026-11-30: Focus on the creator workflow first
- **Decision:** Build the creator-side tool before reader-side features (character chat, discovery).
- **Why:** Matches creator-tool hiring (CANVAS, AI Painter, auto-translation) and best demonstrates design judgment about AI.
- **Decided by:** user

## 2026-11-30: Generalised portfolio, not company-specific
- **Decision:** No real company IP or branding; original story and characters.
- **Decided by:** user

## 2026-12-07: Location concepts come from ChatGPT by hand, styled locally
- **Decision:** Complex locations (stairwell, kitchen) are drafted in ChatGPT under the user's existing subscription, saved into the ComfyUI input folder, and redrawn in the episode's style with `creature_sheet_from_concept`.
- **Why:** The local manhwa model can't invent unusual layouts (the stairwell's open shaft) and its scenes look generic; a two-pass clean-up helped little and was about 7× slower on 8 GB. Comfy's GPT Image node needs paid Comfy credits, and a ChatGPT subscription doesn't cover API use.
- **Trade-off:** One manual download step per concept, in exchange for no extra cost and art direction in ChatGPT's chat. A candidate "import a concept" step for the app.
- **Decided by:** user

## 2026-12-07: Panels render with GPT Image from the creator's sketch and references
- **Decision:** Episode panels go sketch → `Panel Studio - panel_render_gpt` (GPT Image 2.6, medium), fed the panel sketch plus the relevant bible references (character turnarounds, creature sheet, effect sheet, location reference). Local models stay for the repaint/fix pass and for character bibles.
- **Why:** Panel 9 bake-off (two characters + creature + effect). The local manhwa render kept faces on-model but swapped colours between subjects (crystal-blue creature, grey hook, beige cape, washing-machine stove); a tuning attempt got worse. GPT Image followed the sketch exactly and matched every reference in one run, in the same look as the chosen locations.
- **Trade-off:** Costs Comfy credits per panel and must be run by the user (their sign-in); less control over seeds. Small reference slips (a glowing door ring, uniform cups) are fixed with the local repaint pass.
- **Decided by:** user

## 2026-12-07: Pilot panels rendered from the script, without sketches
- **Decision:** For the rest of the pilot (every panel except 9), Claude ran `Panel Studio - panel_render_gpt` itself on the user's credits, from a written brief per script panel plus the bible references. There was no sketch step. Slips were then fixed with the local `panel_fix` repaint (p03, p04, p15, p18).
- **Why:** The user asked to see the whole concept quickly without doing each run by hand. With strong references, GPT Image held the characters, creature, locations and effects across 24 panels.
- **Trade-off:** This bends principle 2 (the creator's sketch drives the composition). Here the compositions are the model's reading of the script, which is fine for judging "does this read?" but not the intended product flow. p11 (double doors) and p08 (pale, oversized hand) were fixed afterwards; p12 and p13 still share a framing.
- **Decided by:** user (asked for it); flow by Claude
## 2026-12-07: Second story: Margin Notes merged with the café
- **Decision:** Make a second full prototype episode alongside *Dungeon Delivery Service*: *Margin Notes* (park, Mira and Hana) merged with the café from *The Table by the Window*, which becomes Hana's lookout across the street. The memory twist is dropped. 27 panels; script in `story/margin-notes/ep01-script.md` (Claude's draft, approved by the user).
- **Why:** A quiet slice-of-life next to the action pilot shows the tool handles both genres, and this story shows off the text layer (handwritten notes in two hands).
- **Trade-off:** Mira and Hana were designed on the old Pony model, so their references need redoing in the current flow before panels.
- **Decided by:** user
## 2026-12-08: Lettering standard
- **Decision:** Previews use the lettering standard in `docs/lettering.md`: Comic Neue Bold for dialogue, captions and thoughts, Bangers for sound effects, sizes scaled from an 800 px strip (dialogue 26, outline 3), smooth thin-outline ovals. Fonts are kept in `assets/fonts/` with their licences.
- **Why:** The user's reference and lettering guide; thick hand-drawn outlines read as too heavy.
- **Trade-off:** Free fonts instead of CC Wild Words (paid), which is the usual standard for English manhwa.
- **Decided by:** user

## 2026-12-09: Margin Notes is the only pilot
- **Decision:** Drop *Dungeon Delivery Service*. The café manhwa *Margin Notes* (episode 1, 27 panels, quality-checked) is the only demo story for the app, the case study and interviews.
- **Why:** One finished, polished episode shows the flow better than two uneven ones, and Margin Notes is the one that has been through quality control and lettering.
- **Trade-off:** The portfolio no longer shows an action genre. The Dungeon files stay in `story/dungeon-delivery/` as an archive, unused.
- **Decided by:** user

## 2026-12-09: Primary users are publisher stakeholders
- **Decision:** The primary users are stakeholders inside a webtoon publisher (PDs, editors, IP/adaptation teams, studio leads), not individual creators. Panel Studio is a proof-of-concept tool for greenlight and adaptation decisions: story → readable pilot → reader test → greenlight summary. Creators pitching to publishers become the secondary users.
- **Why:** The portfolio targets webtoon publishers, and the costly decision (committing a team to 100+ episodes from a synopsis) sits with them. It also frames AI as a test before human production, not a replacement for artists.
- **Effect:** The MVP plan (`docs/case-study/app-mvp.md`) adds a reader test and a greenlight summary screen; style comparison moves to first after the MVP.
- **Decided by:** user

## 2026-12-09: Reader test answers are owner-only and counted once
- **Decision:** The reader test on the published *Margin Notes* page stores one record per reader in the artifact's database, at `responses/<opaque account id>`: furthest panel, seconds on each panel, whether they reached the end, the "Would you read episode 2?" answer and an optional comment. Each reader can write only their own record; only the owner and editors can read results. No name or profile is stored, and the page tells readers this (including that the owner can see who opened the page and when). Readers can opt out, which deletes their record.
- **Why:** The artifact database can't let readers write answers while hiding everyone else's, so "fully anonymous" would have meant any signed-in reader could read all answers and comments. Owner-only results also count each reader once.
- **Constraints:** Readers must be signed in to Claude, and be shared the page with Contributor access (view-only viewers can't write). On the local preview and in the app, the question is shown but nothing is recorded.
- **Replaces:** the standing policy "Reader test data is anonymous" (now: pseudonymous, owner-only).
- **Decided by:** user

## 2026-12-09: Site map follows the workflow (direction A)
- **Decision:** The app is reorganised around the prototyping flow: Projects → Episode overview → six stages (Story, Characters, Panels, Lettering, Test, Decide), with a stage bar showing each stage's status. Reading and deciding screens are light; art-editing screens (Panels, Lettering) stay dark. Chosen over a Studio/Review split and over a restyle of the current tabs.
- **Why:** The current tabs follow build order, the home page is a developer index, the reader test has no screen in the app, and nothing shows progress. The stage flow matches the product brief and gives live rendering an obvious home in Panels.
- **Status:** Site map drawn on the OpenPencil canvas and approved. Lettering is its own stage. Test keeps the manual results sync until the app has its own database (decided by user, 2026-12-09). Lo-fi wireframes and the user journey are done; see the next entry.
- **Decided by:** user

## 2026-12-09: User journey and lo-fi wireframes approved
- **Decision:** The redesign follows a 19-step user journey (OpenPencil page "User journey"). The journey is drawn as 21 lo-fi frames (page "Wireframes (lo-fi)"): 01–08 are the main screens, and 09–21 are the journey states those screens don't show. Each frame name gives its journey step.
- **New in the journey:** script and source text are linked sentence by sentence (panel numbers in the margin, drag to attach, "Split here", a "not used yet" marker, "Leave out on purpose"). Also new: a "Read it on a phone" step in Lettering, "Test A vs B with readers" from Compare styles, and a handoff export whose provenance report is always included.
- **Also set up (reference only, not adopted for the app):** an Ant Design component kit (tokens, 16 components, 96 icons) in a separate OpenPencil document. The app keeps its own design system unless decided otherwise.
- **Added 2026-12-10 (user):** "View on your phone" in step 14 (frame 20b). A QR code opens the episode in the phone's web browser: "Same Wi-Fi" uses the local server, and "Anywhere" uses a private preview link that expires after 24 hours. Your own preview views never count as reader results.
- **Next:** visual design of the screens (hi-fi) using the Panel Studio design system, then the local live-render milestone.
- **Decided by:** user

## 2026-12-15: Characters demo shows sheet history, not new variants (proposed by Claude, awaiting the user's review)
The mockup 03.06 shows three fresh turnaround variants to pick from. The demo can't render, and both leads are already approved, so the rebuilt app shows each sheet's real history instead: version 1 (Prefect Pony) and version 2 (the manhwa redraw used in every panel). "Generate AI proposal" and "New expression" are shown but disabled with a note that they need the live version. Revisit if the hosted demo gets pre-made variants.

## 2026-12-15: Panels stage on the real pilot (decided by the user)
- **Sketches:** the 4 synthetic stand-in sketches (panels 1–4, earlier draft) are shown in the Storyboard, labelled "synthetic stand-in, not used for this render". The other 23 panels say they were rendered from the script. Every current render came from the script text.
- **Style looks:** Compare episode styles shows an honest empty state (one look exists). Rendering real Look A/C is a later art task.
- **Drawing:** the Storyboard has a simple pencil and eraser pad saved in the browser; Pose and Mannequin stay disabled until the live version.

## 2026-12-15: Handoff pack is a real ZIP of what exists (decided by the user)
- **In the pack:** character sheets (turnaround and expressions), the 27 panel images in the versions chosen in Panels, the script (Markdown), the lettering with any browser edits (JSON), a README, and the provenance report, which is always included.
- **Marked:** every image gets an "AI prototype · not final art" band along its bottom edge; every text file says so in its title or note.
- **Not in the pack yet:** the storyboard (no sketches with bubble zones exist) and layered PSD panels (panels are single images). The dialog shows both as unavailable, with the reason.

## 2026-12-15: Decide details (proposed by Claude, awaiting the user's review)
- **Stamp:** the mark is a dark band over the bottom ~2.5% of each image, which is re-encoded as JPEG. A filename or README-only mark was the lighter alternative.
- **Meeting summary:** no frame shows its contents. It is a Markdown page with the figures, the biggest drop, the comments, the decision, and the example-data notice when there is one.
- **Dialog vs mockup 08.02:** Lettering is ticked by default, the format select is replaced by a line of text (there is one format), and "Layered panels" is shown as unavailable next to a new "Panel images" row.
- **Decision:** "Your call" is saved in this browser and notes whether it was made on example numbers.

## 2026-12-15: Contrast fixes in the Classic tokens (from the rebuild plan's recommendation)
Grey text #65717E → #5A6572, blue text on light blue #0D75D9 → #0964BD, green #347D46 → #2D7040, red #C43D3D → #B33636. Each failed 4.5:1 on its usual surface (lowest 3.9:1); all now pass. The Pencil tokens still have the old values and should be updated to match.

## 2026-12-15: Project card options menu (asked for by the user; details proposed by Claude, awaiting review)
- **Card:** 280 × 262 per handover section 9; clicking anywhere on the card opens the project; the "•••" button opens Rename and Delete.
- **Rename:** saved in this browser. Shows on the Projects card, the top-bar tab and the overview heading. The Decide headline, exports and the reader page keep the original name for now.
- **Delete:** asks first, then hides the pilot from Projects and clears everything this browser saved for it. Because the pilot is demo data, a "Restore" link on Projects brings it back in its original state. The pilot's direct link still opens it.
- **Design file:** the mockup shows the "•••" button but not the open menu or the two dialogs.

## 2026-12-16: Hosted demo on Vercel (decided by the user)
- **Decision:** The app is deployed on Vercel (Hobby plan) as project `panel-studio`, linked to `jkuts/Panel-Studio` with `app/` as the root folder. Every push to `main` updates the live site: https://panel-studio-demo.vercel.app (added 2026-12-16 as the public address; the first auto-assigned one, panel-studio-eight.vercel.app, redirects to it with a 308 set in `app/next.config.ts`). Other branches get preview links, which need a Vercel sign-in (the team's standard protection).
- **Demo mode:** the hosted site is the same app on the same Margin Notes data. Projects says it is a demo, that live AI is off and that edits stay in the visitor's browser. `/components` (developer showcase) is a 404 in production. On the hosted site, "View on your phone" shows one QR code for the public link instead of the Same Wi-Fi / Anywhere tabs.
- **Times:** reader-test dates on Test and Decide are shown in UTC, because pages are prerendered on a UTC server and local times caused a hydration error.
- **Reader test:** still runs on the published Margin Notes artifact, synced with `import-results` (option A). Having the app's `/share` page record answers itself (option B, needs a database and a data policy) is the candidate next milestone.
- **Why Vercel:** free for a portfolio, made by the Next.js team (the app uses Next 16 options such as partial prerendering), and the repo was already on GitHub.

## 2026-12-17: No live version; a guided tour and a recorded walkthrough instead (decided by the user)
- **Decision:** The hosted app stays a demo on Margin Notes data. Visitors get an in-app guided tour of the current build. A recorded walkthrough of a real run on the user's PC (app + local ComfyUI) shows the AI parts working.
- **Why:** Live mode would need cloud GPUs for ~15 GB of models and custom nodes, a budget cap, access control and image-safety checks, which is a lot of cost and risk for a portfolio. A video proves the pipeline runs.
- **Dropped:** cloud ComfyUI, live mode for visitors, the downloadable starter kit.
- **Plan:** `docs/case-study/guided-tour-and-video.md`. Open: the tour wording, captions or a voiceover for the video, and where the video is hosted.
- **Updated later on 2026-12-17 (user):** no live mode on the PC either. The video films ComfyUI and the app side by side, showing what passes between them; the app is not wired to ComfyUI.
- **Tour built later on 2026-12-17 (user approved the design in Pencil):** Welcome on first visit, 10 coach-mark steps over the real Margin Notes screens (YOU / AI / YOU DECIDE in each), an end card, and a Tour button in the top bar to restart. State is saved in the browser (`ps-tour`), so a reload resumes the step. Differences from the design: step 10 highlights the "How the pilot was made" card and its export button instead of opening the Export dialog (a modal would trap focus away from the tour), and the end card shows "Video coming soon" with no play button until the video exists.

## 2026-12-17: Pretendard and a 6-step type scale (decided by the user)
- **Decision:** The UI font is Pretendard (self-hosted from npm, dynamic subset, so a page loads only the glyph ranges it uses), replacing Inter and JetBrains Mono. Text uses six steps: 24/600 page titles, 16/600 section titles, 14/500 card titles, 13 body, 12 meta, 11/600 caps labels (`type-label`). Mono labels are gone. Dialog titles follow the 16/600 section step (they were 18 regular, off the scale; fixed 17 Dec while syncing the mockups).
- **Why:** The UI looked uneven: 14 text sizes a pixel apart, thin regular-weight page titles next to semibold ones, and mono labels as a third voice. Pretendard is the standard UI font at Korean tech companies (Naver, Kakao) and covers English and Korean in one family, which suits translated dialogue and the target employers.
- **Compared:** A (Pretendard) vs B (IBM Plex Sans + Mono + Sans KR), mocked on the "Type options (A vs B)" page in Panel Studio X.pen (Pretendard shown with stand-ins there: Inter + Noto Sans KR, since Pencil lacks it).

## 2026-12-17: Compare episode styles shows two real alternative looks
- **Decision:** Look A "Ink" (black-and-white manga, screentone) and Look B "Flat" (flat colour, thick outlines) fill the two empty columns in Panels › Render › Compare, for panels 3, 15 and 26. They are the renders made on 2026-12-16 for the mockups (manhwa checkpoint, restyled from each panel's own line art), added as pre-generated demo images in `app/public/episodes/margin-notes/looks/` and marked "AI proposal".
- **Kept as is:** Look B panel 26 (seed 5311, the best of four) has Hana in a red sweater where her sheet says cream. The card says so. Catching that drift is what a style test is for; a masked repaint would fix it.
- **Decided by:** user ("Add them as they are")
- **Update (same day):** at the user's request, Hana's sweater on Look B panel 26 was repainted cream with panel_repaint on the manhwa checkpoint (mask = the red sweater pixels, denoise 0.85; everything outside the mask unchanged). The first try came out pale grey-blue; weighting `cream` / `beige` and adding grey and blue to the negatives fixed it. Mira's hair in that panel read dark brown instead of black; also fixed at the user's request (below). Settings: `comfy/out/look-fix/` (not tracked).
- **Hair (same day):** a masked repaint of Mira's hair (denoise 0.7, `(black hair:1.4)`) came out black but with a blurry halo and glossy blue spots: her head is ~90 px tall, too small for the model. Since the Flat look paints hair as flat colour, the hair pixels inside a hand-traced outline were instead shifted to near-black by luminance, keeping the original line work; no AI in that step. The card now says both fixes were made.

## 2026-12-17: Fix one area gets marking tools
- **Decision:** The repaint mask in Panels › Inspector › Fix one area is now editable. A toolbar above the panel has Brush, Box and Eraser, a brush size slider, Undo, Clear, and Reset to the flagged area. The mask still starts as the area the quality check flagged; Repaint is disabled while nothing is marked.
- **Why:** The creator decides what changes (principle 2). A fixed box from the quality check made the AI pick the area; now it's a starting point the creator adjusts.
- **Demo limit:** Repaint still replays the fix recorded for the pilot whatever is marked, and the page says so. The live version sends the mask to `panel_repaint` (transparent pixels = mask).
- **Decided by:** user ("users should be able to draw or mark areas"); tool set proposed by Claude.
- **Follow-up (same day):** Fix one area now opens on every panel, not only the seven with recorded fixes (the user clicked it on another panel and nothing happened). Those panels start with an empty mask; Repaint stays disabled there, and the page says the demo has no recorded fix for that panel.

## 2026-12-17: The walkthrough video films the pipeline that made the pilot (option C, decided by the user)
- **Decision:** The video shows GPT Image through ComfyUI for the panel render and the area fix, and the local manhwa model on the RTX 2070 for the style looks. Captions only, hosted as an unlisted YouTube video. Shot script: `docs/case-study/video-shot-script.md`.
- **Why:** The draft shot list filmed the local `*_manhwa` workflows for every shot, but all 27 panels and their fixes were made with GPT Image, and the app's "Made from" says so. Filming the local model there would contradict the app. The Compare looks really were made locally, so that shot shows the GPU honestly.
- **Trade-off:** The GPT shots cost Comfy credits and run in the cloud, so they show no local GPU timer. Recording needs three saved workflows (`panel_render_gpt` for Margin Notes, `panel_fix_gpt`, `look_restyle_manhwa`) and a small import change for re-renders.
- **Also:** The manhwa checkpoint was renamed to `ManhwaStyleSDXLIllustrious_v2` (on the T7, in the repo and in the desktop workflows) because the repo is public; older commits still carry the original name.

## 2026-12-17: Video cut 2 tells a story, with a cast chapter; Characters takes sheet proposals
- **Decision:** The walkthrough is rebuilt as a story: an opening question (does this story work as a webtoon?), six chapters that follow Mira from text to a decision, and the same beat in each (ask in the app → runs in ComfyUI → comes back as a proposal → the writer decides). A new chapter films `cast_sheet_mira`: her turnaround drawn locally on Pony, redrawn in the series style by GPT Image, then her eight expressions from that sheet. The import brings the result in as version 3 for Mira, and Characters shows it as an AI proposal above the current sheet, with "Use this sheet", "Keep current" and Undo (saved in the browser).
- **Why:** The user found cut 1 "all over the place" with no story, and asked to show character sheets and expressions, which are a core part of the flow. The old expressions were in the first art style and no current-style ones existed, so they are remade rather than faked.
- **Cost:** 4 GPT images (a dry run and the filmed run). The redraw prompt now says "slim trousers" and "chin-length bob", because the dry run kept the Pony sheet's leggings.
- **Decided by:** user (option A, the story structure); structure and UI proposed by Claude.

## 2026-12-18: Video gets a guided intro by a manga guide character
- **Decision:** Replace the cold open with a ~55 s guided intro (script in docs/case-study/video-intro-script.md), presented by a guide character with an AI voice. **Changed the same day:** the guide is Mira, the pilot's lead, not a manga version of the director (a local Pony version of the director's photo was tried and dropped). The unverified "100+ episodes" claim card was dropped.
- **Why:** The director found the opening unprofessional and wanted a hand-holding, story-led introduction. Publishers stay the main audience in the script.

## 2026-12-18: The explainer is edited in DaVinci Resolve with Envato Elements templates
- **Decision:** The final edit moves to DaVinci Resolve (installed: the free edition, 21.2). The look is a polished, professional set of 8 Envato Elements picks; any manga feel stays an ink style, not pop-art comic. Shortlist with links and notes: https://claude.ai/artifact/T8eQPCFZSg3x5bzK6ybJzs
  1. Intro: Cinematic Ink Slideshow (Proskurovskiy, 4K, 1:00)
  2. App walkthrough: SaaS Product Opener (Proomok, 4K, 0:33)
  3. Titles and intro text: Cinematic Titles Vol. 01 (Quarz)
  4. Alternative walkthrough: Explore SaaS Promo (Promak, 4K, 0:25)
  5. Lower thirds: Corporate and Minimal Lower Thirds (Qssmotion)
  6. UI callouts: Call Outs Vol. 01 (Quarz)
  7. Transitions: Essential Transitions (Quarz)
  8. Accent overlay: Animated Radial Speed Lines (Graphbia_Studio; ProRes with alpha, 4096x2304, 30 fps), usable in Resolve or with ffmpeg's overlay filter after scaling and matching the frame rate
- Picks 1–7 are Resolve templates: they render in Resolve, not in ffmpeg. Envato's pages don't say whether they need Resolve Studio; a watermark in the free edition would show it.
- Downloaded 2026-12-18 through the Envato connector, each licensed to the project "Panel Studio" (project licence; certificates available from Envato). Files are in `video/templates/`, kept out of git. The Resolve versions were picked (Envato also lists After Effects and Premiere versions under the same names). Fonts the templates expect are not included: Lato (pick 1), Inter and Poppins (2, 4), Montserrat (5), Metropolis and Monument Extended (6), and commercial display fonts in pick 3; text will be set in Pretendard to match the app. Only pick 2 states that the free Resolve works (19 and later).
- **Why:** The director wants the explainer to look professional; the ffmpeg-only edit didn't.
