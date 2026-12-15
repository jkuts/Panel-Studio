import Link from "next/link";
import type { ReactNode } from "react";
import { AiChip, ThemeToggle } from "@/components/ui";
import type { Episode } from "@/lib/episode";
import s from "./episode.module.css";

export type EpisodeTab = "script" | "characters" | "pilot" | "summary";

const TABS: { id: EpisodeTab; label: string; href: (id: string) => string }[] = [
  { id: "script", label: "Script", href: (id) => `/episodes/${id}/script` },
  { id: "characters", label: "Characters", href: (id) => `/episodes/${id}/characters` },
  { id: "pilot", label: "Pilot", href: (id) => `/episodes/${id}` },
  { id: "summary", label: "Summary", href: (id) => `/episodes/${id}/summary` },
];

type Props = {
  episode: Episode;
  active: EpisodeTab;
  /** Extra controls for this screen (edit state, toggles), shown before the AI label. */
  children?: ReactNode;
};

/** Top bar shared by an episode's screens: where you are, the episode's screens, and the AI-prototype label. */
export function EpisodeHeader({ episode, active, children }: Props) {
  return (
    <header className={s.header}>
      <nav className={s.crumbs} aria-label="Breadcrumb">
        <Link href="/" className={s.crumbLink}>
          Panel Studio
        </Link>
        <span aria-hidden="true">/</span>
        <span className={s.crumbCurrent}>{episode.title}</span>
      </nav>
      <nav className={s.tabs} aria-label="Episode screens">
        {TABS.map((t) => (
          <Link key={t.id} href={t.href(episode.id)} className={s.tab} aria-current={t.id === active ? "page" : undefined}>
            {t.label}
          </Link>
        ))}
      </nav>
      <span className={s.spacer} />
      {children}
      <Link href={`/share/${episode.id}`} className={s.shareLink} target="_blank">
        Share view ↗
      </Link>
      <AiChip>{episode.label}</AiChip>
      <ThemeToggle />
    </header>
  );
}
