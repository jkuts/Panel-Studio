import type { CharacterFacts, SheetVersion } from "@/lib/pilot"
import type { CharacterProposal } from "@/lib/episode"

export type Facts = Pick<CharacterFacts, "role" | "age" | "hair" | "outfit"> & { voice: string }

export type CastMember = {
  id: string
  name: string
  avatar: string
  summary: string
  addedBy: CharacterFacts["addedBy"]
  facts: Facts
  palette: { part: string; hex: string }[]
  turnaround: { src: string; width: number; height: number }
  expressions: { name: string; image: string }[]
  expressionsNote: string
  panels: number[]
  lines: { text: string; panel: number }[]
  sheet: SheetVersion[]
  proposal: CharacterProposal | null
}

export type Suggestion = { id: string; name: string; panels: number[]; why: string }

/** A character added in this browser: from a script suggestion or by hand. No art yet. */
export type Draft = { id: string; name: string; role: string; brief: string; from: "script" | "creator"; panels: number[] }

/** What the creator changed in this browser. The pilot files are never touched. */
export type CastEdits = {
  facts?: Record<string, Partial<Facts>>
  removed?: string[]
  suggestions?: Record<string, "added" | "declined">
  drafts?: Draft[]
  /** The creator's answer to a new sheet proposal, by character id. */
  sheets?: Record<string, "used" | "kept">
}

export type CastData = { episodeId: string; cast: CastMember[]; suggestions: Suggestion[] }
