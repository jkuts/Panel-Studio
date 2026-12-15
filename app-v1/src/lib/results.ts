import type { Episode } from "./episode";
import marginNotes from "../../public/episodes/margin-notes/results.json";

/**
 * Reader-test results, synced from the published page's database
 * (`node scripts/import-results.mjs <dump.json>`). Reader ids are dropped on import.
 */
export interface ReaderResponse {
  furthest: number;
  /** Seconds each panel was at least half on screen, keyed by panel number. */
  dwell: Record<string, number>;
  reachedEnd: boolean;
  answer: "yes" | "maybe" | "no" | null;
  comment: string;
  device: "phone" | "desktop";
  startedAt: string;
  updatedAt: string;
}

export interface TestResults {
  episodeId: string;
  source: string;
  testUrl: string;
  testStarted: string;
  syncedAt: string;
  responses: ReaderResponse[];
}

const all: TestResults[] = [marginNotes as TestResults];
export const getResults = (episodeId: string) => all.find((r) => r.episodeId === episodeId) ?? null;

const median = (xs: number[]) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

export type PanelStat = { number: number; reached: number; share: number; avgSeconds: number | null };

/** Everything the greenlight summary shows, computed from the raw responses. */
export function summarise(episode: Episode, results: TestResults) {
  const rs = results.responses;
  const n = rs.length;
  const panels: PanelStat[] = episode.panels.map((p) => {
    const reachedBy = rs.filter((r) => r.furthest >= p.number);
    const secs = reachedBy.map((r) => r.dwell[String(p.number)] ?? 0);
    return {
      number: p.number,
      reached: reachedBy.length,
      share: n ? reachedBy.length / n : 0,
      avgSeconds: secs.length ? secs.reduce((a, b) => a + b, 0) / secs.length : null,
    };
  });
  // The biggest single fall in readers between one panel and the next.
  let drop: { after: number; points: number } | null = null;
  for (let i = 1; i < panels.length; i++) {
    const pts = (panels[i - 1].share - panels[i].share) * 100;
    if (pts > 0 && (!drop || pts > drop.points)) drop = { after: panels[i - 1].number, points: pts };
  }
  const answered = rs.filter((r) => r.answer);
  const count = (a: ReaderResponse["answer"]) => answered.filter((r) => r.answer === a).length;
  return {
    readers: n,
    finished: rs.filter((r) => r.reachedEnd).length,
    answered: answered.length,
    answers: { yes: count("yes"), maybe: count("maybe"), no: count("no") },
    medianSeconds: median(rs.map((r) => Object.values(r.dwell).reduce((a, b) => a + b, 0))),
    phones: rs.filter((r) => r.device === "phone").length,
    panels,
    drop,
    comments: rs
      .filter((r) => r.comment.trim())
      .map((r) => ({ answer: r.answer, comment: r.comment.trim(), at: r.updatedAt }))
      .sort((a, b) => b.at.localeCompare(a.at)),
  };
}
export type Summary = ReturnType<typeof summarise>;
