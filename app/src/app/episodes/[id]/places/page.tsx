import { Suspense } from "react"
import { notFound } from "next/navigation"
import { appearances, getPilot } from "@/lib/pilot"
import { PlacesStage, type PlaceItem } from "@/components/places/places-stage"

// Places and props stage: 04.01, 04A.01–03, 04B.01–04
export default function PlacesPage({ params }: PageProps<"/episodes/[id]/places">) {
  return (
    <Suspense>
      <Places params={params} />
    </Suspense>
  )
}

async function Places({ params }: { params: Promise<{ id: string }> }) {
  const pilot = getPilot((await params).id)
  if (!pilot) notFound()
  const refs = new Map(pilot.episode.references.map((r) => [r.id, r.image]))
  const items: PlaceItem[] = pilot.studio.places.map((p) => ({
    id: p.id,
    kind: p.kind,
    name: p.name,
    description: p.description,
    imageBy: p.imageBy,
    reference: p.referenceId ? refs.get(p.referenceId)! : null,
    attachedOptionId: p.attachedOptionId ?? null,
    panels: appearances(pilot, p),
    note: p.note ?? "",
    options: p.options,
  }))
  return <PlacesStage episodeId={pilot.episode.id} items={items} />
}
