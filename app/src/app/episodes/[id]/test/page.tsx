import { Suspense } from "react"
import { notFound } from "next/navigation"
import { getPilot, readerEpisode } from "@/lib/pilot"
import { TestStage } from "@/components/test/test-stage"

// Test stage: 07.01 Run the reader test
const PREVIEW_PANELS = [21, 26, 27]

export default function TestPage({ params }: PageProps<"/episodes/[id]/test">) {
  return (
    <Suspense>
      <Test params={params} />
    </Suspense>
  )
}

async function Test({ params }: { params: Promise<{ id: string }> }) {
  const pilot = getPilot((await params).id)
  if (!pilot) notFound()
  const { results } = pilot
  return (
    <TestStage
      episodeId={pilot.episode.id}
      testUrl={results.testUrl}
      testStarted={results.testStarted}
      syncedAt={results.syncedAt}
      readers={results.example ? 0 : results.responses.length}
      exampleLabel={results.example || null}
      preview={readerEpisode(pilot).panels.filter((p) => PREVIEW_PANELS.includes(p.number))}
    />
  )
}
