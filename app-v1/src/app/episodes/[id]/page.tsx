import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PilotEditor } from "@/components/editor/PilotEditor";
import { Skeleton } from "@/components/ui";
import { episodes, getEpisode } from "@/lib/episodes";

export function generateStaticParams() {
  return episodes.map((e) => ({ id: e.id }));
}

export default function EpisodePage(props: PageProps<"/episodes/[id]">) {
  // The URL is read inside Suspense so the page frame can show instantly on navigation.
  return (
    <Suspense
      fallback={
        <main style={{ padding: "var(--s-6)" }}>
          <Skeleton aspect="16 / 5" label="Loading episode" />
        </main>
      }
    >
      <EpisodeLoader params={props.params} />
    </Suspense>
  );
}

async function EpisodeLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const episode = getEpisode(id);
  if (!episode) notFound();
  return <PilotEditor episode={episode} />;
}
