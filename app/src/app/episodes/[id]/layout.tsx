import { Suspense } from "react"
import { notFound } from "next/navigation"
import { EPISODES, findEpisode } from "@/lib/demo"
import { StageRail } from "@/components/shell/stage-rail"

export function generateStaticParams() {
  return EPISODES.map((e) => ({ id: e.id }))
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
  const episode = findEpisode((await params).id)
  if (!episode) notFound()
  return <StageRail episodeId={episode.id} doneStages={episode.doneStages} />
}
