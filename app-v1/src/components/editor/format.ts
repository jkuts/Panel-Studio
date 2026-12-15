/** First sentence of a script beat, for lists. */
export function shortBeat(action: string) {
  const first = action.split(/(?<=[.!?])\s/)[0];
  return first.length > 60 ? `${first.slice(0, 57)}…` : first;
}

export const pad2 = (n: number) => String(n).padStart(2, "0");

/** Quality-report categories, in the reviewer's words, with their maximum points. */
export const QC_CATEGORIES: Record<string, { label: string; max: number }> = {
  anatomy_hands: { label: "Hands and anatomy", max: 20 },
  object_geometry: { label: "Objects", max: 20 },
  character_consistency: { label: "Characters on model", max: 20 },
  perspective_composition: { label: "Composition and story read", max: 15 },
  visual_artifacts: { label: "Visual glitches", max: 10 },
  lighting_colour: { label: "Light and colour", max: 10 },
  text_cleanliness: { label: "No text in the art", max: 5 },
};

export const LETTER_KIND: Record<string, string> = {
  caption: "Caption",
  say: "Speech",
  think: "Thought",
  whisper: "Whisper",
  shout: "Shout",
  sfx: "Sound effect",
  sign: "Sign",
  ink: "Handwriting",
  "note-m card": "Note card",
};

export const HAND: Record<string, string> = { h: "Hana's hand", m: "Mira's hand", title: "Book title", sign: "Sign" };

export function formatDate(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
