import type { PanelScript } from "@/lib/episode"
import type { ReviewNote } from "@/lib/pilot"

export type StoryPanel = { id: string; number: number; sceneId: string; script: PanelScript }
export type StoryScene = { id: string; number: number; title: string; panelIds: string[] }
export type Sentence = { text: string; panels: string[] }

/** Everything the Story stage needs, small enough to send to the browser. */
export type StoryData = {
  episodeId: string
  scenes: StoryScene[]
  panels: StoryPanel[]
  sentences: Sentence[]
  notes: ReviewNote[]
}

/** What the creator changed in this browser. The pilot files are never touched. */
export type StoryEdits = {
  script?: Record<string, Partial<PanelScript>>
  source?: string
  /** Note id → dismissed (true) or restored (false), over the data's own status. */
  dismissed?: Record<string, boolean>
  /** True while script edits wait for approval. */
  unapproved?: boolean
}

/** Source text as paragraphs, one per scene, with each sentence's place in it. */
export function sourceText(data: StoryData) {
  const sceneOf = new Map(data.panels.map((p) => [p.id, p.sceneId]))
  let text = ""
  let scene = ""
  const spans = data.sentences.map((s) => {
    const sc = sceneOf.get(s.panels[0]) ?? ""
    if (text) text += sc === scene ? " " : "\n\n"
    scene = sc
    const start = text.length
    text += s.text
    return { start, end: text.length, panels: s.panels }
  })
  return { text, spans }
}
