import "server-only"
import type { Episode } from "./episode"
import { getResults, type ReaderResponse, type TestResults } from "./results"
import marginNotes from "../../public/episodes/margin-notes/episode.json"
import marginNotesStudio from "../../public/episodes/margin-notes/studio.json"
import marginNotesExamples from "../../public/episodes/margin-notes/example-responses.json"

/**
 * One pilot = the generated episode (episode.json, from the import script) plus the
 * hand-written data for the screens it does not cover (studio.json). Server only:
 * pass what a client component needs as props, so the JSON never ships to the browser.
 */

export type ProposalStatus = "proposal" | "approved"
export type ReviewNote = {
  id: string
  kind: "pacing" | "unclear" | "hook"
  panels: string[]
  title: string
  body: string
  status: "open" | "dismissed"
  dismissedBecause?: string
}
export type CharacterFacts = {
  status: ProposalStatus
  /** Who put the character in the cast: the creator, or an accepted AI suggestion. */
  addedBy: "ai-accepted" | "creator"
  role: string
  age: string | null
  hair: string
  outfit: string
  summary: string
  /** Turnaround versions, oldest first; exactly one is current. */
  sheet: SheetVersion[]
}
export type SheetVersion = { id: string; label: string; image: string; made: string; date: string; status: "current" | "superseded"; note: string }
export type PlaceOption = { id: string; image: string; view: string; time: string }
export type PlaceOrProp = {
  id: string
  kind: "place" | "prop"
  name: string
  description: string
  /** How the reference image was made (all current ones are approved ComfyUI renders). */
  imageBy: "creator" | "ai"
  /** A reference in episode.json, or null when the image is one of `options`. */
  referenceId: string | null
  attachedOptionId?: string
  /** Where it appears: whole scenes plus single panels. */
  scenes: string[]
  panels: string[]
  note?: string
  options: PlaceOption[]
}
export type Sketch = { panelId: string; image: string; width: number; height: number; origin: "synthetic" | "creator"; note: string }
export type Studio = {
  episodeId: string
  story: {
    status: ProposalStatus
    genre: string
    tagline: string
    sourceText: { label: string; reviewed: boolean; sentences: { text: string; panels: string[] }[] }
    reviewNotes: ReviewNote[]
  }
  characters: Record<string, CharacterFacts>
  characterSuggestions: { id: string; name: string; panels: string[]; why: string }[]
  places: PlaceOrProp[]
  /** No style tests exist for this pilot. */
  styleLooks: unknown[]
  sketches: Sketch[]
  sketchesNote: string
  /** `at` is a day (YYYY-MM-DD). */
  activity: { at: string; text: string }[]
}

export type Pilot = {
  episode: Episode
  studio: Studio
  /** Real results when readers have answered, otherwise labelled example responses. */
  results: TestResults & { example: false | string }
}

const examples = (marginNotesExamples as { label: string; responses: ReaderResponse[] })

const PILOTS: Pilot[] = [pilot(marginNotes as Episode, marginNotesStudio as Studio, examples)]

function pilot(episode: Episode, studio: Studio, ex: typeof examples): Pilot {
  const real = getResults(episode.id)
  if (!real) throw new Error(`No results file for ${episode.id}`)
  const results = real.responses.length
    ? { ...real, example: false as const }
    : { ...real, responses: ex.responses, example: ex.label }
  return { episode, studio, results }
}

export const PILOT_IDS = PILOTS.map((p) => p.episode.id)
export const getPilot = (id: string) => PILOTS.find((p) => p.episode.id === id) ?? null

/** How many panels a place or prop appears in (its scenes' panels plus single panels). */
export function appearances(p: Pilot, item: PlaceOrProp) {
  const ids = new Set(item.panels)
  for (const s of p.episode.scenes) if (item.scenes.includes(s.id)) s.panelIds.forEach((id) => ids.add(id))
  return ids.size
}

/** Stages with their work done; the stage rail shows them as visited. */
export function doneStages({ episode, studio, results }: Pilot): string[] {
  const done = {
    story: studio.story.status === "approved",
    characters: episode.cast.every((c) => studio.characters[c.id]?.status === "approved"),
    places: studio.places.every((x) => x.referenceId || x.attachedOptionId),
    panels: episode.panels.every((x) => x.versions.some((v) => v.id === x.currentVersionId && v.status === "accepted")),
    lettering: episode.panels.some((x) => x.lettering.length > 0),
    test: !results.example && results.responses.length > 0,
  }
  return Object.entries(done).filter(([, ok]) => ok).map(([slug]) => slug)
}

/** What the shell needs: small enough to pass to client components. */
export type PilotSummary = { id: string; series: string; episodeNumber: number }
export const pilotSummaries = (): PilotSummary[] =>
  PILOTS.map((p) => ({ id: p.episode.id, series: p.episode.series, episodeNumber: p.episode.episodeNumber }))

/** The first stage whose work isn't done, with what the overview and project card say about it. */
const NEXT: Record<string, { status: string; title: string; body: string; action: string }> = {
  story: { status: "Writing the script", title: "Write the script", body: "Paste the story, then review the proposed panel breakdown.", action: "Go to Story" },
  characters: { status: "Building the cast", title: "Approve the cast", body: "Each character needs an approved sheet before panels are rendered.", action: "Go to Characters" },
  places: { status: "Adding places and props", title: "Add places and props", body: "Give every place in the script a reference image.", action: "Go to Places and props" },
  panels: { status: "Rendering panels", title: "Render the panels", body: "Sketch each panel, then render and approve it.", action: "Go to Panels" },
  lettering: { status: "Lettering", title: "Letter the episode", body: "Place the script's text on its own layer.", action: "Go to Lettering" },
  test: { status: "Waiting for readers", title: "Share the reader test", body: "The pilot is lettered. Send the test link to a few readers.", action: "Open reader test" },
  decide: { status: "Ready to decide", title: "Make the call", body: "Readers have answered. Review the results and decide.", action: "Go to Decide" },
}
export function nextStep(p: Pilot) {
  const done = doneStages(p)
  const slug = ["story", "characters", "places", "panels", "lettering", "test", "decide"].find((s) => !done.includes(s))!
  return { slug, ...NEXT[slug] }
}

/** One line per stage for the overview list. */
export function stageSummaries(p: Pilot): Record<string, string> {
  const { episode, studio, results } = p
  const approved = episode.panels.filter((x) => x.versions.some((v) => v.id === x.currentVersionId && v.status === "accepted")).length
  const real = results.example ? 0 : results.responses.length
  return {
    story: studio.story.status === "approved" ? "Approved" : "Draft",
    characters: `${episode.cast.filter((c) => studio.characters[c.id]?.status === "approved").length} in bible`,
    places: `${studio.places.length} added`,
    panels: `${approved}/${episode.panels.length} approved`,
    lettering: `${episode.panels.reduce((n, x) => n + x.lettering.length, 0)} items`,
    test: `${real} ${real === 1 ? "reader" : "readers"}`,
    decide: "No decision",
  }
}

/** The image shown for a panel: its current version. */
export const panelImage = (panel: Episode["panels"][number]) =>
  (panel.versions.find((v) => v.id === panel.currentVersionId) ?? panel.versions[0]).image

/** What the Projects page shows for each pilot. */
export function projectCard(p: Pilot) {
  const step = nextStep(p)
  const cover = p.episode.panels.find((x) => x.id === COVER_PANEL[p.episode.id]) ?? p.episode.panels[0]
  const real = p.results.example ? 0 : p.results.responses.length
  return {
    id: p.episode.id,
    series: p.episode.series,
    episodeNumber: p.episode.episodeNumber,
    status: `${STAGE_LABEL[step.slug]} · ${step.status}`,
    meta: `${p.episode.panels.length} panels · ${real} ${real === 1 ? "reader" : "readers"}`,
    filter: (step.slug === "test" ? "in-test" : "in-progress") as "in-test" | "in-progress" | "decided",
    cover: { src: panelImage(cover), width: cover.size.width, height: cover.size.height },
  }
}
export type ProjectCard = ReturnType<typeof projectCard>
// The panel that stands for the pilot on its card (café scene: both leads in one frame).
const COVER_PANEL: Record<string, string> = { "margin-notes-ep01": "p26" }
const STAGE_LABEL: Record<string, string> = { story: "Story", characters: "Characters", places: "Places and props", panels: "Panels", lettering: "Lettering", test: "Test", decide: "Decide" }

/** The episode as readers see it: art, size and text layer only (no script, no provenance). */
export function readerEpisode({ episode }: Pilot) {
  return {
    id: episode.id,
    title: episode.title,
    series: episode.series,
    episodeNumber: episode.episodeNumber,
    label: episode.label,
    panels: episode.panels.map((p) => ({
      id: p.id,
      number: p.number,
      alt: p.script.action,
      size: p.size,
      gapBefore: p.gapBefore,
      currentVersionId: p.currentVersionId,
      images: Object.fromEntries(p.versions.map((v) => [v.id, v.image])),
      items: p.lettering,
    })),
  }
}
