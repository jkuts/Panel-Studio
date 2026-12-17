/**
 * Panel Studio episode data model.
 * One Episode = one pilot episode a publisher is weighing, with everything needed
 * to review it, test it with readers and hand it off: script, references,
 * panel art with every version and its provenance, quality reports and lettering.
 *
 * Generated for the demo by app/scripts/import-margin-notes.mjs → public/episodes/<id>/episode.json
 */

export type EpisodeStatus = "draft" | "in-test" | "decided";

export interface Episode {
  schemaVersion: 1;
  id: string;
  series: string;
  episodeNumber: number;
  title: string;
  logline: string;
  status: EpisodeStatus;
  /** Always shown with the episode: this is a test, not the final webtoon. */
  label: string;
  source: EpisodeSource;
  cast: Character[];
  locations: Location[];
  references: Reference[];
  scenes: Scene[];
  panels: Panel[];
  importedAt: string;
}

export interface EpisodeSource {
  kind: "original-pitch" | "web-novel-adaptation" | "contest-entry";
  summary: string;
  /** Where the story came from in the repo, for traceability. */
  file: string;
}

export interface Character {
  id: string;
  name: string;
  summary: string;
  look: string;
  /** Reference ids (turnaround etc.). */
  referenceIds: string[];
  role: string | null;
  personality: string | null;
  /** How they write (handwriting matters in this story) or speak. */
  voice: string | null;
  palette: { part: string; hex: string }[];
  expressions: { name: string; image: string }[];
  /** Caveat shown with the expression set. */
  expressionsNote: string;
  /** A new sheet and expressions from ComfyUI, not yet approved (null when there is none). */
  proposal: CharacterProposal | null;
  bibleFile: string;
}

export interface CharacterProposal {
  sheet: { id: string; label: string; image: string; made: string; date: string; status: "proposal"; note: string };
  expressions: { name: string; image: string }[];
  expressionsNote: string;
}

export interface Location {
  id: string;
  name: string;
  description: string;
  referenceIds: string[];
}

/** An approved image the renders were conditioned on. */
export interface Reference {
  id: string;
  kind: "character" | "location" | "object";
  name: string;
  image: string;
}

export interface Scene {
  id: string;
  number: number;
  title: string;
  panelIds: string[];
}

export interface Panel {
  id: string;
  number: number;
  sceneId: string;
  script: PanelScript;
  /** Natural size of the art in pixels. */
  size: { width: number; height: number };
  /** Id of the version shown in the episode. */
  currentVersionId: string;
  versions: PanelVersion[];
  qc: QcReport | null;
  lettering: LetterItem[];
  /** Extra space before this panel in the strip (time jumps, reveals). */
  gapBefore: boolean;
}

export interface PanelScript {
  shot: string;
  inIt: string;
  action: string;
  expression: string;
  /** The script's text column, as written (CAPTION / SAY / THINK / NOTE / SFX / SIGN). */
  text: string;
}

export type VersionOrigin = "ai" | "creator";
/** proposal: a new AI version the creator hasn't judged yet. */
export type VersionStatus = "accepted" | "rejected" | "superseded" | "proposal";

export interface PanelVersion {
  id: string;
  label: string;
  kind: "render" | "fix";
  origin: VersionOrigin;
  status: VersionStatus;
  image: string;
  createdAt: string | null;
  provenance: Provenance;
  /** Why it was accepted or rejected, from the review. */
  verdict: string | null;
}

export interface Provenance {
  engine: string;
  model: string | null;
  prompt: string | null;
  referenceIds: string[];
  seed: number | null;
  mask: string | null;
  /** Edits made without AI (e.g. deterministic recolour). */
  manual: boolean;
  note: string | null;
}

export interface QcReport {
  status: "PASS" | "FAIL" | "NEEDS_REVIEW" | "APPROVED";
  score: number;
  originalScore: number | null;
  scores: Record<string, number>;
  issues: QcIssue[];
  checkedOk: string[];
  approvedBy: string | null;
  inspected: string;
}

export interface QcIssue {
  id: string;
  category: string;
  severity: "low" | "medium" | "high" | "critical";
  object: string;
  description: string;
  fix: string;
  /** Box in fractions of the panel (0–1). */
  location: { x: number; y: number; width: number; height: number } | null;
}

export type LetterKind = "caption" | "say" | "think" | "whisper" | "shout" | "sfx" | "sign" | "ink" | "note-m card";

/**
 * A lettering item on the text layer. Positions follow the preview's format:
 * x / y / r / w and sx / sy (speaker) in % of the panel; q = page corners in
 * pixels of the 900-px-wide web image (for handwriting on a page).
 */
export interface LetterItem {
  id: string;
  k: LetterKind;
  t: string;
  hand?: "h" | "m" | "title" | "sign";
  x?: number;
  y?: number;
  r?: number;
  w?: number;
  s?: number;
  sx?: number;
  sy?: number;
  pad?: [number, number];
  shape?: "oval" | "round" | "compact";
  center?: boolean;
  q?: [number, number][];
}

export const currentVersion = (p: Panel) => p.versions.find((v) => v.id === p.currentVersionId) ?? p.versions[0];
