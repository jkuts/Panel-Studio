"use client";

import { useCallback, useSyncExternalStore } from "react";

/** The greenlight call for an episode, saved in this browser (no accounts in the MVP). */
export type Verdict = "greenlight" | "revise" | "pass";
export type Decision = { verdict: Verdict; note: string; decidedAt: string };

const key = (id: string) => `ps-decision:${id}`;
const EVENT = "ps-decision-change";
const cache = new Map<string, { raw: string | null; value: Decision | null }>();

function read(id: string): Decision | null {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(key(id));
  } catch {}
  const hit = cache.get(id);
  if (hit && hit.raw === raw) return hit.value;
  let value: Decision | null = null;
  try {
    value = raw ? (JSON.parse(raw) as Decision) : null;
  } catch {}
  cache.set(id, { raw, value });
  return value;
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function useDecision(episodeId: string) {
  const decision = useSyncExternalStore(
    subscribe,
    () => read(episodeId),
    () => null,
  );
  const set = useCallback(
    (d: Decision | null) => {
      try {
        if (d) localStorage.setItem(key(episodeId), JSON.stringify(d));
        else localStorage.removeItem(key(episodeId));
      } catch {}
      window.dispatchEvent(new Event(EVENT));
    },
    [episodeId],
  );
  return { decision, set };
}

export const VERDICTS: { value: Verdict; label: string; hint: string }[] = [
  { value: "greenlight", label: "Greenlight", hint: "Staff a team and start production." },
  { value: "revise", label: "Revise and retest", hint: "Fix what readers stumbled on, then test again." },
  { value: "pass", label: "Pass", hint: "Don't take this one forward." },
];
