# Episode 1 sketches

> **Synthetic stand-ins.** The user doesn't draw, so these "sketches" were made by rendering a reference image with Prefect Pony and extracting line art (`comfy/workflows/make_sketch_api.json`). In the real product the creator draws these, or poses mannequins. Label them as synthetic in the case study; don't present them as hand-drawn.

`refs/` holds the colour render each sketch was extracted from (for reference only; never fed back into panels).

## Scene 1: Routine

| Panel | File | Size | Seed | Notes |
|---|---|---|---|---|
| 1 | `ep01_p01_sketch.png` | 768×1344 (tall) | 9101 | Park corner from above: towers, big tree, lamp post, bench. Reads more plaza than park. The free-library prop isn't in this panel (see below). |
| 2 | `ep01_p02_sketch.png` | 1216×832 (wide) | 9211 | Mira walking with her lunch bag toward the bench and lamp post. Her bob is drawn in, matching her bible. |
| 3 | `ep01_p03_sketch.png` | 896×1152 | 9331 | Mira crouched beside the **wooden crate of books** next to the bench, already holding the book she picked. |
| 4 | `ep01_p04_sketch.png` | 1024×1024 | 9411 | Insert: her hands opening the book. The cover title is lettering, not art. |

All four are also uploaded to `T:\ComfyUI_Storage\input\` under the same names for `panel_draft`.

## What worked and what didn't (for the case study)
- **Scene-only line art** (panel 1): works on the first try.
- **Mannequin prompts** ("wooden art mannequin, faceless"): Pony made tiny figures in the wrong place. Unusable.
- **The bible character posed directly** (panels 2–3): reliable poses. The drawn hair matches the bible, so the sketch and bible agree.
- **"Little free library box on a post":** failed five ways (a full-size house, a library room, building doors). Pony doesn't know this prop at that scale. **A wooden crate of books** works first try → **adopted** (2026-12-01, see `docs/decisions.md`). The series bible and ep 1 script now use the crate.
- Takeaway: AI is fine for background line art; specific story props and poses are where a human sketch, or a mannequin posing tool, earns its place.
