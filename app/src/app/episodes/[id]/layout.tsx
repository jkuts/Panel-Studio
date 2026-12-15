import { Suspense } from "react"
import { notFound } from "next/navigation"
import { PILOT_IDS, doneStages, getPilot } from "@/lib/pilot"
import { StageRail } from "@/components/shell/stage-rail"

export function generateStaticParams() {
  return PILOT_IDS.map((id) => ({ id }))
}

export default function EpisodeLayout({ children, params }: LayoutProps<"/episodes/[id]">) {
  return (
    <>
      <Suspense>
        <EpisodeRail params={params} />
      </Suspense>
      {children}
    </>
  )
}

async function EpisodeRail({ params }: { params: Promise<{ id: string }> }) {
  const pilot = getPilot((await params).id)
  if (!pilot) notFound()
  return <StageRail episodeId={pilot.episode.id} doneStages={doneStages(pilot)} />
}
