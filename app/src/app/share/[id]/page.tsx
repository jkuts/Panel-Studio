import type { Metadata } from "next"
import { Suspense } from "react"
import { notFound } from "next/navigation"
import { PILOT_IDS, getPilot, readerEpisode } from "@/lib/pilot"
import { ReaderPage } from "@/components/reader/reader-page"

// The reader page: the episode as readers see it (preview of the published test page).
export function generateStaticParams() {
  return PILOT_IDS.map((id) => ({ id }))
}

export async function generateMetadata({ params }: PageProps<"/share/[id]">): Promise<Metadata> {
  const pilot = getPilot((await params).id)
  return pilot ? { title: `${pilot.episode.title} · prototype preview`, description: pilot.episode.logline } : {}
}

export default function SharePage({ params }: PageProps<"/share/[id]">) {
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", background: "#efe9de" }} />}>
      <Share params={params} />
    </Suspense>
  )
}

async function Share({ params }: { params: Promise<{ id: string }> }) {
  const pilot = getPilot((await params).id)
  if (!pilot) notFound()
  return <ReaderPage episode={readerEpisode(pilot)} />
}
