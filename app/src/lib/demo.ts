// shortcut: hand-written episode list for the shell (R2); replaced by the ported data model in R3
export type EpisodeSummary = { id: string; title: string; doneStages: string[] }

export const EPISODES: EpisodeSummary[] = [
  { id: "margin-notes-ep01", title: "Margin Notes · Episode 1", doneStages: ["story"] },
]

export const findEpisode = (id: string) => EPISODES.find((e) => e.id === id)
