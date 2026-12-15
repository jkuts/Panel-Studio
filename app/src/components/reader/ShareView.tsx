"use client";

import type { Episode } from "@/lib/episode";
import { useEpisodeEdits } from "@/lib/edits";
import { ReaderPage } from "./ReaderPage";

/**
 * Read-only share page. In the MVP it shows the episode with the review edits saved in this browser;
 * the public link is the published artifact (story/margin-notes/preview), which readers open on their phones.
 */
export function ShareView({ episode: base }: { episode: Episode }) {
  const { episode } = useEpisodeEdits(base);
  return (
    <div style={{ minHeight: "100vh", background: "#efe9de" }}>
      <ReaderPage episode={episode} />
    </div>
  );
}
