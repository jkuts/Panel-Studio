import { Suspense } from "react"
import { notFound } from "next/navigation"
import { getPilot, type Pilot } from "@/lib/pilot"
import { CharactersStage } from "@/components/characters/characters-stage"
import type { CastData } from "@/components/characters/types"

// Characters stage: 03.01–03.07b
export default function CharactersPage({ params }: PageProps<"/episodes/[id]/characters">) {
  return (
    <Suspense>
      <Characters params={params} />
    </Suspense>
  )
}

async function Characters({ params }: { params: Promise<{ id: string }> }) {
  const pilot = getPilot((await params).id)
  if (!pilot) notFound()
  return <CharactersStage data={castData(pilot)} />
}

/** Lines a character says, thinks or writes, read from the script's text column. */
// shortcut: speakers are inferred from the text labels (SAY Name, NOTE-<initial>, THINK = the one person in the panel); store speakers in the script when lettering is rebuilt (R9)
function linesOf(name: string, panels: Pilot["episode"]["panels"], inPanels: number[]) {
  const out: { text: string; panel: number }[] = []
  for (const p of panels) {
    for (const part of p.script.text.split(" · ")) {
      const m = part.match(/^(SAY|THINK|NOTE-[A-Z])\s*([A-Za-z]*)\s*:\s*(.+)$/)
      if (!m) continue
      const [, kind, who, text] = m
      const mine =
        (kind === "SAY" && who === name) ||
        (kind === `NOTE-${name[0]}`) ||
        (kind === "THINK" && inPanels.includes(p.number) && !/,/.test(p.script.inIt))
      if (mine) out.push({ text, panel: p.number })
    }
  }
  return out
}

function castData({ episode, studio }: Pilot): CastData {
  const refs = new Map(episode.references.map((r) => [r.id, r.image]))
  const number = (id: string) => episode.panels.find((p) => p.id === id)!.number
  return {
    episodeId: episode.id,
    cast: episode.cast.map((c) => {
      const facts = studio.characters[c.id]
      const panels = episode.panels.filter((p) => new RegExp(`\\b${c.name}\\b`).test(p.script.inIt)).map((p) => p.number)
      const current = facts.sheet.find((v) => v.status === "current")!
      return {
        id: c.id,
        name: c.name,
        avatar: c.expressions.find((e) => e.name === "Neutral")?.image ?? refs.get(c.referenceIds[0])!,
        summary: facts.summary,
        addedBy: facts.addedBy,
        facts: { role: facts.role, age: facts.age, hair: facts.hair, outfit: facts.outfit, voice: c.voice ?? "" },
        palette: c.palette,
        turnaround: { src: current.image, width: 900, height: 600 },
        expressions: c.expressions,
        expressionsNote: c.expressionsNote,
        panels,
        lines: linesOf(c.name, episode.panels, panels),
        sheet: facts.sheet,
        proposal: c.proposal ?? null,
      }
    }),
    suggestions: studio.characterSuggestions.map((s) => ({ ...s, panels: s.panels.map(number) })),
  }
}
