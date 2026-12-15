# Margin Notes: series bible

> Working title. Original story, written as Panel Studio's demo pilot.

## Logline
A quiet student finds pencilled notes in the margins of a secondhand book from the crate of free books by her park bench, and starts writing back to a stranger she has never seen.

## Genre and tone
- **Slice-of-life with a gentle mystery.** Warm and unhurried, quietly funny. No villains; the stakes are emotional (courage, loneliness, being understood).
- Webtoon pacing: short scenes, lots of white space, reveals timed to the scroll.
- Reading feel: the reader should want to scroll back and reread the notes.

## Setting
- **Juniper Park:** a small city park ringed by apartment towers. A wooden bench under a big tree, an old iron lamp post, and a **wooden crate of free books** beside the bench, with a hand-painted sign: *TAKE ONE · LEAVE ONE* (lettered on the text layer, so it translates too).
- **Time:** late spring into summer. Afternoon light, dappled shade.
- **Recurring spots:** Mira's bench · the book crate · the bench across the lawn (Hana's spot, revealed in ep 1) · Mira's small room (later episodes).

## Cast

### Mira (protagonist)
- Quiet, observant, a bit guarded. Eats lunch alone on the same bench every day and reads. Not shy exactly; she just doesn't start conversations.
- Wants: to be understood without having to explain herself.
- Habit: never reads the last page first. "That's cheating."
- Look: black bob with blunt bangs, amber eyes, oversized dark green hoodie, black pants, brown shoes. → `story/characters/test-mira/bible.md`

### Hana (the note writer)
- Warm, playful, impatient. Reads the last page first ("so I know it's worth it"). Writes in the margins of every book she loves and leaves them in the crate like messages in bottles.
- Wants: someone to finally write back.
- Look: designed as Mira's visual opposite. Long wavy dark brown hair with swept bangs, soft brown eyes, a round face with a mole under the eye, gold hoops, cream ribbed turtleneck, long beige skirt, brown boots. → `story/characters/hana/bible.md`

## Visual language
- **The notes are the voice of the story.** Hana's handwriting: loose pencil scrawl, small doodles. Mira's: small, neat, careful.
- **All notes, dialogue and captions live on the text layer.** None are drawn into the art, so the whole episode can be translated without touching a panel. (Core Panel Studio feature; this story is built to show it off.)
- Palette: sunlit greens, warm wood, cream paper. Mira's dark green against Hana's cream.

## Season sketch (for context only; ep 1 is the pilot)
1. **Margin Notes:** the first notes; "Look up."
2. **Last Page First:** they meet; Hana talks too much, Mira says almost nothing; they agree to keep talking only through the book.
3. **Chapter 3:** Mira finally writes something personal in the margins, and Hana doesn't reply for a week.
4. **Rain Day:** the crate gets soaked; a ruined book and a real conversation.

## Pipeline notes (how this pilot gets made)
- Character consistency: Mira and Hana bibles + saved embeds (`character_embed`).
- Panels: **mannequin/pose sketches** for anything with a bible character (pose, props and background drawn; hair, face and outfit come from the bible). See `docs/research/comfy-tuning-log.md`. For the demo, synthetic sketches pose the bible character directly; AI mannequin prompts didn't work (`story/pilot/ep01/sketches/README.md`).
- Props: keep them to things the model knows (the book crate, benches, paperbacks). Unusual props need a hand-drawn or posed sketch.
- Flow per panel: `panel_draft` → pick → (`panel_repaint` for fixes) → `panel_finish`.
- Book close-ups and notes: draw the book; the handwriting is lettering, not art.
