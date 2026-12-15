import { PILOT_IDS, getPilot, projectCard } from "@/lib/pilot"
import { ProjectBrowser } from "@/components/projects/project-browser"

// 01.01 Projects · Browse pilots
export default function Home() {
  const cards = PILOT_IDS.map((id) => projectCard(getPilot(id)!))
  return <ProjectBrowser cards={cards} />
}
