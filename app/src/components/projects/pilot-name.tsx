"use client"

import { usePilotName } from "@/lib/pilot-name"

/** The (possibly renamed) pilot name, for server-rendered pages. */
export function PilotName({ id, series }: { id: string; series: string }) {
  return <>{usePilotName(id, series)[0]}</>
}
