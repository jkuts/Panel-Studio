import { Suspense } from "react"
import { networkInterfaces } from "node:os"
import { headers } from "next/headers"
import { notFound } from "next/navigation"
import { getPilot, type Pilot } from "@/lib/pilot"
import { LetteringStage, type LetterPanel } from "@/components/lettering/lettering-stage"

// Lettering stage: 06.01, 06.02, 06.02a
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
  return <LetteringStage episodeId={pilot.episode.id} panels={letterPanels(pilot)} phoneOrigin={await phoneOrigin()} />
}

/** The address a phone on the same Wi-Fi can open: this computer's network address in place of localhost. */
async function phoneOrigin() {
  const h = await headers()
  const host = h.get("host") ?? "localhost:3000"
  const proto = h.get("x-forwarded-proto") ?? "http"
  if (!/^(localhost|127\.0\.0\.1)(:|$)/.test(host)) return `${proto}://${host}`
  // shortcut: skips virtual and VPN adapters and prefers home-router (192.168.x) addresses; a machine on several real networks may need a picker.
  const lan = Object.entries(networkInterfaces())
    .filter(([name]) => !/vEthernet|WSL|VirtualBox|VMware|Loopback|VPN|Nord|Tailscale|ZeroTier|WireGuard|tun|utun|wg\d/i.test(name))
    .flatMap(([, list]) => list ?? [])
    .filter((a) => a.family === "IPv4" && !a.internal)
    .sort((x, y) => Number(y.address.startsWith("192.168.")) - Number(x.address.startsWith("192.168.")))[0]
  const port = host.split(":")[1]
  return lan ? `http://${lan.address}${port ? `:${port}` : ""}` : null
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
