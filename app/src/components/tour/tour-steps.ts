// The guided tour (design: "Guided tour (flow)" page in Panel Studio X.pen, approved 2026-12-17).
// Each step opens a page, highlights its targets ([data-tour] anchors on the real screens)
// and places the popover beside the anchor target.

const EP = "/episodes/margin-notes-ep01"

export const NO_AI = "No AI in this step."

export type TourStep = {
  /** Short name for the jump-to-stage bookmarks. */
  name: string
  href: string
  /** data-tour values; every match of each one is joined into one highlight. "rail" is the current stage in the stage rail. */
  targets: string[]
  /** The target the popover sits beside, and on which side. */
  anchor: string
  side: "right" | "left" | "below"
  title: string
  you: string
  ai: string
  decide: string
}

export const TOUR_STEPS: TourStep[] = [
  {
    name: "Projects",
    href: "/",
    targets: ["project-card"],
    anchor: "project-card",
    side: "right",
    title: "A pilot is one test episode",
    you: "Open Margin Notes: a 27-panel café story, made to check whether it works as a webtoon.",
    ai: "Every AI result in this demo was made earlier, on a PC running ComfyUI.",
    decide: "Whether the story goes on to become a series.",
  },
  {
    name: "Overview",
    href: EP,
    targets: ["stages", "rail"],
    anchor: "stages",
    side: "right",
    title: "Six stages, from story to decision",
    you: "Work through the stages. Each one shows its status.",
    ai: "Proposes work inside a stage, always marked as AI.",
    decide: "When a stage is done. Next step always says what is left.",
  },
  {
    name: "Story",
    href: `${EP}/story`,
    targets: ["story-source", "story-panels", "rail"],
    anchor: "story-panels",
    side: "below",
    title: "The story becomes a panel script",
    you: "Paste a chapter or synopsis, then edit the script.",
    ai: "Proposes the panel breakdown and flags weak beats.",
    decide: "Every line. Each panel links to the sentences it came from.",
  },
  {
    name: "Characters",
    href: `${EP}/characters`,
    targets: ["character-sheet", "rail"],
    anchor: "character-sheet",
    side: "left",
    title: "Approve each character once",
    you: "Describe each character in the script.",
    ai: "Proposes a turnaround and an expression sheet.",
    decide: "Which sheet becomes the reference every panel uses.",
  },
  {
    name: "Places and props",
    href: `${EP}/places`,
    targets: ["place-reference", "rail"],
    anchor: "place-reference",
    side: "right",
    title: "Keep every place consistent",
    you: "List the places and props in the script.",
    ai: "Proposes reference images, or you upload your own.",
    decide: "Which reference the backgrounds follow.",
  },
  {
    name: "Panels",
    href: `${EP}/panels?view=render`,
    targets: ["render", "made-from", "rail"],
    anchor: "render",
    side: "left",
    title: "Render each panel, and see what made it",
    you: "Sketch the composition, or start from the script.",
    ai: "Renders the panel in ComfyUI, and repaints one area on request.",
    decide: "Which version goes in the episode. The rest stays untouched.",
  },
  {
    name: "Lettering",
    href: `${EP}/lettering`,
    targets: ["text-layer", "phone-preview", "rail"],
    anchor: "text-layer",
    side: "left",
    title: "Text stays on its own layer",
    you: "Place bubbles and captions. Edit or translate them any time.",
    ai: "Carries the lines over from the script.",
    decide: "Placement and pacing, judged at real phone size.",
  },
  {
    name: "Test",
    href: `${EP}/test`,
    targets: ["share-test", "reader-view", "rail"],
    anchor: "share-test",
    side: "below",
    title: "Test it with real readers",
    you: "Share the test page with 5–10 readers.",
    ai: NO_AI,
    decide: "When enough readers have answered.",
  },
  {
    name: "Decide",
    href: `${EP}/decide`,
    targets: ["drop-off", "your-call", "rail"],
    anchor: "drop-off",
    side: "below",
    title: "Decide with evidence",
    you: "Read where readers dropped off and what they said.",
    ai: NO_AI,
    decide: "Greenlight, rework or drop, saved with a note.",
  },
  {
    name: "Handoff",
    href: `${EP}/decide`,
    targets: ["handoff", "rail"],
    anchor: "handoff",
    side: "left",
    title: "Hand it to the artists",
    you: "Export the pack: sheets, panels, script and lettering.",
    ai: "Every AI image is stamped “AI prototype · not final art”.",
    decide: "What goes in. The provenance report is always included.",
  },
]
