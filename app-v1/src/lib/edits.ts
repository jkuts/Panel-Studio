"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import type { Episode, LetterItem, PanelScript } from "./episode";

/**
 * Review decisions made in the editor, saved in this browser (no accounts in the MVP).
 * Nothing is ever overwritten: accepting a version only moves the panel's pointer,
 * and discarding only hides a version from the list. Both can be undone.
 */
/** Changes to one lettering item: text, type or position. */
export type LetterPatch = Partial<Pick<LetterItem, "t" | "k" | "x" | "y" | "r" | "q">>;
export type PanelEdit = { current?: string; discarded?: string[]; letters?: Record<string, LetterPatch>; script?: Partial<PanelScript> };
export type Edits = Record<string, PanelEdit>;

const EMPTY: Edits = {};
const key = (episodeId: string) => `ps-edits:${episodeId}`;
const EVENT = "ps-edits-change";

// Snapshot cache so useSyncExternalStore gets a stable object per stored string.
const cache = new Map<string, { raw: string | null; value: Edits }>();

function read(episodeId: string): Edits {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(key(episodeId));
  } catch {}
  const hit = cache.get(episodeId);
  if (hit && hit.raw === raw) return hit.value;
  let value = EMPTY;
  try {
    value = raw ? (JSON.parse(raw) as Edits) : EMPTY;
  } catch {}
  cache.set(episodeId, { raw, value });
  return value;
}

function write(episodeId: string, edits: Edits) {
  try {
    if (Object.keys(edits).length === 0) localStorage.removeItem(key(episodeId));
    else localStorage.setItem(key(episodeId), JSON.stringify(edits));
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Drops entries that match the imported episode, so "changed" means really changed. */
function normalise(episode: Episode, edits: Edits): Edits {
  const out: Edits = {};
  for (const p of episode.panels) {
    const e = edits[p.id];
    if (!e) continue;
    const clean: PanelEdit = {};
    if (e.current && e.current !== p.currentVersionId && p.versions.some((v) => v.id === e.current)) clean.current = e.current;
    const current = clean.current ?? p.currentVersionId;
    const discarded = (e.discarded ?? []).filter((id) => id !== current && p.versions.some((v) => v.id === id));
    if (discarded.length) clean.discarded = discarded;
    const letters: Record<string, LetterPatch> = {};
    for (const item of p.lettering) {
      const patch = e.letters?.[item.id];
      if (!patch) continue;
      const kept = Object.fromEntries(
        Object.entries(patch).filter(([k, v]) => v !== undefined && JSON.stringify(v) !== JSON.stringify(item[k as keyof LetterItem])),
      ) as LetterPatch;
      if (Object.keys(kept).length) letters[item.id] = kept;
    }
    if (Object.keys(letters).length) clean.letters = letters;
    const script = Object.fromEntries(
      Object.entries(e.script ?? {}).filter(([k, v]) => typeof v === "string" && v !== p.script[k as keyof PanelScript]),
    ) as Partial<PanelScript>;
    if (Object.keys(script).length) clean.script = script;
    if (clean.current || clean.discarded || clean.letters || clean.script) out[p.id] = clean;
  }
  return out;
}

export function useEpisodeEdits(base: Episode) {
  const edits = useSyncExternalStore(
    subscribe,
    () => read(base.id),
    () => EMPTY,
  );

  const episode = useMemo<Episode>(
    () => ({
      ...base,
      panels: base.panels.map((p) => {
        const e = edits[p.id];
        if (!e) return p;
        return {
          ...p,
          currentVersionId: e.current ?? p.currentVersionId,
          script: e.script ? { ...p.script, ...e.script } : p.script,
          lettering: e.letters ? p.lettering.map((l) => (e.letters![l.id] ? { ...l, ...e.letters![l.id] } : l)) : p.lettering,
        };
      }),
    }),
    [base, edits],
  );

  const set = useCallback((next: Edits) => write(base.id, normalise(base, next)), [base]);

  const accept = useCallback(
    (panelId: string, versionId: string) => {
      const e = edits[panelId] ?? {};
      set({ ...edits, [panelId]: { ...e, current: versionId, discarded: (e.discarded ?? []).filter((d) => d !== versionId) } });
    },
    [edits, set],
  );

  const discard = useCallback(
    (panelId: string, versionId: string) => {
      const e = edits[panelId] ?? {};
      set({ ...edits, [panelId]: { ...e, discarded: [...new Set([...(e.discarded ?? []), versionId])] } });
    },
    [edits, set],
  );

  const restore = useCallback(
    (panelId: string, versionId: string) => {
      const e = edits[panelId] ?? {};
      set({ ...edits, [panelId]: { ...e, discarded: (e.discarded ?? []).filter((d) => d !== versionId) } });
    },
    [edits, set],
  );

  const editLetter = useCallback(
    (panelId: string, itemId: string, patch: LetterPatch) => {
      const e = edits[panelId] ?? {};
      const letters = e.letters ?? {};
      set({ ...edits, [panelId]: { ...e, letters: { ...letters, [itemId]: { ...letters[itemId], ...patch } } } });
    },
    [edits, set],
  );

  const resetLetter = useCallback(
    (panelId: string, itemId: string) => {
      const e = edits[panelId] ?? {};
      const letters = { ...e.letters };
      delete letters[itemId];
      set({ ...edits, [panelId]: { ...e, letters } });
    },
    [edits, set],
  );

  const editScript = useCallback(
    (panelId: string, patch: Partial<PanelScript>) => {
      const e = edits[panelId] ?? {};
      set({ ...edits, [panelId]: { ...e, script: { ...e.script, ...patch } } });
    },
    [edits, set],
  );

  const resetScript = useCallback(
    (panelId: string) => {
      const e = { ...edits[panelId] };
      delete e.script;
      set({ ...edits, [panelId]: e });
    },
    [edits, set],
  );

  const resetAll = useCallback(() => set({}), [set]);
  const changed = (e?: PanelEdit) => Boolean(e?.current || e?.letters || e?.script);

  return {
    episode,
    edits,
    /** Replace all edits, e.g. to undo the last change. */
    set,
    accept,
    discard,
    restore,
    resetAll,
    editLetter,
    resetLetter,
    editScript,
    resetScript,
    scriptChanged: (panelId: string) => Boolean(edits[panelId]?.script),
    /** The panel's art or text differs from the reviewed episode. */
    isChanged: (panelId: string) => changed(edits[panelId]),
    versionChanged: (panelId: string) => Boolean(edits[panelId]?.current),
    textChanged: (panelId: string) => Boolean(edits[panelId]?.letters),
    letterChanged: (panelId: string, itemId: string) => Boolean(edits[panelId]?.letters?.[itemId]),
    discardedOf: (panelId: string) => edits[panelId]?.discarded ?? [],
    changedCount: Object.values(edits).filter(changed).length,
    hasEdits: Object.keys(edits).length > 0,
  };
}
