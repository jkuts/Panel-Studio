"use client"

import { useStored } from "./stored"

/**
 * The pilot's name as the creator renamed it, saved in this browser ("" = the original).
 * shortcut: covers the Projects card, the top-bar tab and the overview heading; the
 * Decide headline, exports and the reader page keep the original name. Move into the
 * pilot data once pilots are saved on a server.
 */
export function usePilotName(id: string, original: string) {
  const [stored, setStored] = useStored(`ps-name:${id}`, "")
  return [stored || original, setStored] as const
}

/** Pilots deleted in this browser (the demo data itself is never removed). */
export const useDeletedPilots = () => useStored<string[]>("ps-deleted", [])
