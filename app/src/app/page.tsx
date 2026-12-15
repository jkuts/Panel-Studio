import Link from "next/link"
import { Button } from "@/components/ui/button"
import { pilotSummaries } from "@/lib/pilot"

// shortcut: placeholder Projects page, replaced by 01.01 in R4
export default function Home() {
  return (
    <main className="flex flex-1 flex-col gap-4 px-[76px] pt-6">
      <h1 className="text-lg">Projects</h1>
      <div className="flex gap-2">
        {pilotSummaries().map((e) => (
          <Button key={e.id} variant="outline" asChild>
            <Link href={`/episodes/${e.id}`}>{e.title}</Link>
          </Button>
        ))}
        <Button variant="ghost" asChild><Link href="/components">Components</Link></Button>
      </div>
    </main>
  )
}
