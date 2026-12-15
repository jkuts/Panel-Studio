import type { PanelScript, PanelVersion, QcReport } from "@/lib/episode"
import type { Sketch } from "@/lib/pilot"

export type PanelItem = {
  id: string
  number: number
  sceneId: string
  script: PanelScript
  size: { width: number; height: number }
  gapBefore: boolean
  currentVersionId: string
  versions: PanelVersion[]
  qc: QcReport | null
  sketch: Sketch | null
  /** Cast names in the panel. */
  cast: string[]
  /** Places and props in the panel, with their reference image. */
  places: { id: string; name: string; kind: "place" | "prop"; image: string | null }[]
}

export type PanelsData = {
  episodeId: string
  title: string
  scenes: { id: string; title: string }[]
  panels: PanelItem[]
  /** Reference id → readable name, for provenance. */
  refNames: Record<string, string>
}

/** What the creator changed in this browser. The pilot files are never touched. */
export type PanelEdits = {
  /** Panel id → version id shown in the episode, when the creator switched it. */
  current?: Record<string, string>
}

export const versionOf = (p: PanelItem, edits: PanelEdits) => {
  const id = edits.current?.[p.id] ?? p.currentVersionId
  return p.versions.find((v) => v.id === id) ?? p.versions[0]
}

