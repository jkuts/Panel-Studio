import type { Episode } from "./episode";
import marginNotes from "../../public/episodes/margin-notes/episode.json";

/**
 * The demo ships with pre-generated episodes (replay first, live later).
 * Regenerate with `npm run import:margin-notes`.
 */
const all: Episode[] = [marginNotes as Episode];

export const episodes = all;
export const getEpisode = (id: string) => all.find((e) => e.id === id) ?? null;

export function episodeStats(e: Episode) {
  const versions = e.panels.flatMap((p) => p.versions);
  return {
    panels: e.panels.length,
    scenes: e.scenes.length,
    versions: versions.length,
    fixed: e.panels.filter((p) => p.versions.some((v) => v.kind === "fix" && v.status === "accepted")).length,
    qcReports: e.panels.filter((p) => p.qc).length,
    lettering: e.panels.reduce((n, p) => n + p.lettering.length, 0),
    aiMade: versions.filter((v) => v.status === "accepted" && v.origin === "ai").length,
  };
}
