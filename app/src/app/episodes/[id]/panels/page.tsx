import { Suspense } from "react"
import { notFound } from "next/navigation"
import { getPilot, type Pilot } from "@/lib/pilot"
import { PanelsStage } from "@/components/panels/panels-stage"
import type { PanelsData } from "@/components/panels/types"

// Panels stage: 05.01–05.05, 05.01a, 05.02a
export default function PanelsPage({ params }: PageProps<"/episodes/[id]/panels">) {
  return (
    <Suspense>
      <Panels params={params} />
    </Suspense>
  )
}

async function Panels({ params }: { params: Promise<{ id: string }> }) {
  const pilot = getPilot((await params).id)
  if (!pilot) notFound()
  return <PanelsStage data={panelsData(pilot)} />
}

function panelsData({ episode, studio }: Pilot): PanelsData {
  const refs = new Map(episode.references.map((r) => [r.id, r.image]))
  const sceneOf = new Map(episode.scenes.flatMap((s) => s.panelIds.map((id) => [id, s.id] as const)))
  const placeImage = (p: Pilot["studio"]["places"][number]) => (p.referenceId ? refs.get(p.referenceId)! : (p.options.find((o) => o.id === p.attachedOptionId)?.image ?? null))
  return {
    episodeId: episode.id,
    title: episode.title,
    scenes: episode.scenes.map((s) => ({ id: s.id, title: s.title })),
    refNames: Object.fromEntries(episode.references.map((r) => [r.id, r.name])),
    panels: episode.panels.map((p) => ({
      id: p.id,
      number: p.number,
      sceneId: p.sceneId,
      script: p.script,
      size: p.size,
      gapBefore: p.gapBefore,
      currentVersionId: p.currentVersionId,
      versions: p.versions,
      qc: p.qc,
      sketch: studio.sketches.find((s) => s.panelId === p.id) ?? null,
      cast: episode.cast.filter((c) => new RegExp(`\\b${c.name}\\b`).test(p.script.inIt)).map((c) => c.name),
      places: studio.places
        .filter((x) => x.panels.includes(p.id) || x.scenes.includes(sceneOf.get(p.id) ?? ""))
        .map((x) => ({ id: x.id, name: x.name, kind: x.kind, image: placeImage(x) })),
    })),
  }
}
