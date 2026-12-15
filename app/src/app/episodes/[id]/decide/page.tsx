import { Suspense } from "react"
import { notFound } from "next/navigation"
import type { PanelVersion } from "@/lib/episode"
import { getPilot } from "@/lib/pilot"
import { summarise } from "@/lib/results"
import { DecideStage } from "@/components/decide/decide-stage"
import type { HandoffData } from "@/components/decide/handoff"

// Decide stage: 08.01 Review results and choose next steps, 08.02 Export the handoff
export default function DecidePage({ params }: PageProps<"/episodes/[id]/decide">) {
  return (
    <Suspense>
      <Decide params={params} />
    </Suspense>
  )
}

async function Decide({ params }: { params: Promise<{ id: string }> }) {
  const pilot = getPilot((await params).id)
  if (!pilot) notFound()
  const { episode, studio, results } = pilot
  const refName = (id: string) => episode.references.find((r) => r.id === id)?.name ?? id

  // One line on how a version was made, from its provenance fields only.
  const made = ({ origin, provenance: p }: PanelVersion) =>
    [
      p.manual ? "Edited without AI" : origin === "ai" ? `AI: ${p.engine}` : "Made by the creator",
      p.model,
      p.seed != null && `seed ${p.seed}`,
      p.mask && "repainted one area",
      p.referenceIds.length > 0 && `from ${p.referenceIds.map(refName).join(", ")}`,
      p.note,
    ]
      .filter(Boolean)
      .join(", ")

  const handoff: HandoffData = {
    title: episode.title,
    exampleLabel: results.example || null,
    sheets: episode.cast.map((c) => {
      const sheet = studio.characters[c.id]?.sheet.find((s) => s.status === "current")
      return { name: c.name, image: sheet?.image ?? episode.references.find((r) => r.id === c.referenceIds[0])!.image, made: sheet ? `${sheet.label}, ${sheet.made}` : "Reference image", expressions: c.expressions, expressionsNote: c.expressionsNote }
    }),
    panels: episode.panels.map((p) => ({
      id: p.id,
      number: p.number,
      scene: episode.scenes.find((s) => s.id === p.sceneId)?.title ?? "",
      ...p.script,
      currentVersionId: p.currentVersionId,
      versions: p.versions.map((v) => ({ id: v.id, label: v.label, kind: v.kind, image: v.image, made: made(v) })),
      items: p.lettering,
    })),
  }

  return (
    <DecideStage
      episodeId={episode.id}
      title={episode.series}
      testStarted={results.testStarted}
      syncedAt={results.syncedAt}
      exampleLabel={results.example || null}
      summary={summarise(episode, results)}
      made={{
        panels: episode.panels.length,
        fixed: episode.panels.filter((p) => p.versions.find((v) => v.id === p.currentVersionId)?.kind === "fix").length,
        letters: episode.panels.reduce((n, p) => n + p.lettering.length, 0),
        scenes: episode.scenes.length,
      }}
      handoff={handoff}
    />
  )
}
