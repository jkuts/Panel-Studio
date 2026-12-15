import { Suspense } from "react"
import { notFound } from "next/navigation"
import { getPilot } from "@/lib/pilot"
import { StoryStage } from "@/components/story/story-stage"
import type { StoryData } from "@/components/story/types"

// Story stage: 02.01–02.06, 02.02a, 02.05a
export default function StoryPage({ params }: PageProps<"/episodes/[id]/story">) {
  return (
    <Suspense>
      <Story params={params} />
    </Suspense>
  )
}

async function Story({ params }: { params: Promise<{ id: string }> }) {
  const pilot = getPilot((await params).id)
  if (!pilot) notFound()
  const { episode, studio } = pilot
  const data: StoryData = {
    episodeId: episode.id,
    scenes: episode.scenes.map(({ id, number, title, panelIds }) => ({ id, number, title, panelIds })),
    panels: episode.panels.map(({ id, number, sceneId, script }) => ({ id, number, sceneId, script })),
    sentences: studio.story.sourceText.sentences,
    notes: studio.story.reviewNotes,
  }
  return <StoryStage data={data} />
}
