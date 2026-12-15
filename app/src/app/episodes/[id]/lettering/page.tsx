import { Suspense } from "react"
import { notFound } from "next/navigation"
import { getPilot, type Pilot } from "@/lib/pilot"
import { LetteringStage, type LetterPanel } from "@/components/lettering/lettering-stage"

// Lettering stage: 06.01, 06.02 (06.02a comes with the share page in Test)
export default function LetteringPage({ params }: PageProps<"/episodes/[id]/lettering">) {
  return (
    <Suspense>
      <Lettering params={params} />
    </Suspense>
  )
}

async function Lettering({ params }: { params: Promise<{ id: string }> }) {
  const pilot = getPilot((await params).id)
  if (!pilot) notFound()
  return <LetteringStage episodeId={pilot.episode.id} panels={letterPanels(pilot)} />
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()

/** Who says or writes each item, read from the script's text column (SAY Hana: …, NOTE-H: …). */
function speakerOf(item: { t: string }, scriptText: string) {
  const part = scriptText.split(/ · (?=[A-Z-]+[ A-Za-z]*:)/).find((p) => norm(p).includes(norm(item.t)))
  const m = part?.match(/^(SAY|THINK|WHISPER|SHOUT)\s+([A-Za-z]+)\s*:|^NOTE-([A-Z])/)
  if (!m) return null
  return m[2] ?? (m[3] === "H" ? "Hana" : m[3] === "M" ? "Mira" : null)
}

function letterPanels({ episode }: Pilot): LetterPanel[] {
  return episode.panels.map((p) => ({
    id: p.id,
    number: p.number,
    size: p.size,
    gapBefore: p.gapBefore,
    currentVersionId: p.currentVersionId,
    images: Object.fromEntries(p.versions.map((v) => [v.id, v.image])),
    items: p.lettering,
    speakers: Object.fromEntries(p.lettering.map((l) => [l.id, speakerOf(l, p.script.text)])),
  }))
}
