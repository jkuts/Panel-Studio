import { STAGES } from "@/lib/stages"

// Mockup frames each stage will be built from (docs/case-study/app-rebuild.md).
const FRAMES: Record<string, { frames: string; milestone: string }> = {
  "": { frames: "01.03", milestone: "R4" },
  story: { frames: "02.01–02.06, 02.02a, 02.05a", milestone: "R5" },
  characters: { frames: "03.01–03.07b", milestone: "R6" },
  places: { frames: "04.01, 04A.01–04A.03, 04B.01–04B.04", milestone: "R7" },
  panels: { frames: "05.01–05.05, 05.01a, 05.02a", milestone: "R8" },
  lettering: { frames: "06.01–06.02a", milestone: "R9" },
  test: { frames: "07.01", milestone: "R10" },
  decide: { frames: "08.01–08.02", milestone: "R11" },
}

// shortcut: R2 empty state for every stage; each is replaced by its real screen in R4–R11
export function StagePlaceholder({ slug }: { slug: string }) {
  const stage = STAGES.find((s) => s.slug === slug)!
  const { frames, milestone } = FRAMES[slug]
  const Icon = stage.icon
  return (
    <main className="flex flex-1 p-6 pl-[76px]">
      <section className="flex flex-1 flex-col items-center justify-center gap-2 rounded-xl border border-border bg-card shadow-card">
        <Icon className="size-6 text-muted-foreground" />
        <h1 className="text-xl tracking-[-0.45px]">{stage.label}</h1>
        <p className="text-xs text-muted-foreground">Not built yet · mockups {frames} · milestone {milestone}</p>
      </section>
    </main>
  )
}
