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
}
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
  /** No style tests exist for this pilot; sketches are not imported yet (see sketchesNote). */
  styleLooks: unknown[]
  sketches: unknown[]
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
export type PilotSummary = { id: string; title: string }
export const pilotSummaries = (): PilotSummary[] => PILOTS.map((p) => ({ id: p.episode.id, title: p.episode.title }))
