import {
  FilePenLine, Images, LayoutDashboard, MessageSquareText, PanelsLeftBottom, Signpost, Users, Vote,
  type LucideIcon,
} from "lucide-react"

export type Stage = { slug: string; label: string; icon: LucideIcon }

// The prototyping flow, in rail order. Overview is the episode's own page (slug "").
export const STAGES: Stage[] = [
  { slug: "", label: "Overview", icon: LayoutDashboard },
  { slug: "story", label: "Story", icon: FilePenLine },
  { slug: "characters", label: "Characters", icon: Users },
  { slug: "places", label: "Places and props", icon: Images },
  { slug: "panels", label: "Panels", icon: PanelsLeftBottom },
  { slug: "lettering", label: "Lettering", icon: MessageSquareText },
  { slug: "test", label: "Test", icon: Vote },
  { slug: "decide", label: "Decide", icon: Signpost },
]

export const stageHref = (episodeId: string, slug: string) =>
  `/episodes/${episodeId}${slug ? `/${slug}` : ""}`
