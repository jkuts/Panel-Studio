# The Stairback: creature bible

> *Dungeon Delivery Service* · in progress (concept approved) · style: Manhwa Style Illustrious

## What it is
A pony-sized, low-slung stone beast that has slept for years over the old drain at the foot of the dungeon stairs. Rising water woke it; it climbs one landing higher each time the water reaches another tread. Not evil, just displaced: in the series' end it settles back into its old place.

## Design (concept by the user via ChatGPT, 2026-12-02)
- **Concept:** `refs/concept_chatgpt.webp` (three views: standing side · front · crouched/disguised side)
- **Body:** low, heavy, four short thick legs with blunt clawed feet; cracked gray-tan stone.
- **Back:** **three flat stone stair treads**, rising from the head toward the tail; crouched flush against a staircase it reads as three real steps.
- **Head:** wedge-shaped, flat, with small slit eyes.
- **Distinctive marks:** a **spiral, fossil-like swirl on each hip**; **moss and small grass tufts** on the treads and shoulders (the user chose to keep the moss, 2026-12-02).

## Two states (the story needs both)
| State | Look | Panels |
|---|---|---|
| **Disguised** | Crouched flat, legs tucked, head low: three worn steps with moss | 2 (planted), 4 (seam), 5 |
| **Revealed** | Standing on its legs, treads lifted, head turned | 6, 7, 9, 11, 18, 22 |

## Approved design (2026-12-02)
- **Sheet:** `refs/creature_sheet.png` (standing side · front · crouched side), seed **7101**
- **Workflow:** `comfy/workflows/creature_sheet_from_concept_api.json` (the ChatGPT concept as a guide drawing → line art → ControlNet lineart 0.7 / end 0.8 → manhwa model)
- **Model:** `ManhwaStyleSDXLillusrious_NSFW+_v2`

### Locked description
```
no humans, stone beast, quadruped, low-slung, back shaped like three flat stone stair steps, wedge-shaped head, small slit eyes, short thick legs, clawed feet, gray stone body, cracked stone, spiral fossil pattern on hip, moss patches, small grass tufts
```
Prefix: `masterpiece, best quality, webtoon,`

### Notes from the sheet
- Pale gray stone with plate-like cracks; three even treads with moss covering their tops and small grass tufts; spiral on the hip.
- The model added small **ear-like spikes** on the head (not in the concept); accepted as part of the design.
- Moss reads as green carpet on the treads; keep that look consistent.

## Notes
- Moss is a consistency risk: keep it to the same places (tread edges, shoulders) in every panel.
- No face reference: the whole-body creature image will serve as its reference.

## State references (2026-12-02)
- `refs/ref_revealed.png` (standing) and `refs/ref_disguised.png` (crouched), 1024×1024, made with `Panel Studio - creature_refs`: each view cut from the sheet, enlarged, re-rendered lightly (revealed 0.22, disguised 0.25), colour-matched, centred on a square. Also in `T:\ComfyUI_Storage\input\` as `stairback_revealed.png` / `stairback_disguised.png`.
- Square on purpose: the reference reader looks at a square centre, so a wide creature would lose its head or tail.
- At 0.35 the revealed view drifted (lumpy steps, swirls everywhere); keep creature re-renders light.

## Creature files (2026-12-04)
- `stairback_revealed_pos/neg.ipadpt` and `stairback_disguised_pos/neg.ipadpt`, made with `Panel Studio - character_embed` from the two state references. Live copies in `T:\ComfyUI_Storage\input\`, backups here in `refs/`.
- In panels: the **revealed** pair for panels 6, 7, 9, 11, 18, 22; the **disguised** pair for panels 2, 4, 5.
- The user's own run produced one pair named `stair_back_revealed_*` (the disguised pair was missing, likely overwritten by the second run). It's kept in `refs/unverified/`; the four live files were remade from the known images.

## Status
The Stairback's bible is complete for prototyping (concept, manhwa sheet, two state references, creature files).
