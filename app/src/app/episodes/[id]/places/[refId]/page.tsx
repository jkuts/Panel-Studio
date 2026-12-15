import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PlaceScreen } from "@/components/episode/CharacterScreens";
import { Skeleton } from "@/components/ui";
import { episodes, getEpisode } from "@/lib/episodes";

export function generateStaticParams() {
  return episodes.flatMap((e) => e.locations.map((l) => ({ id: e.id, refId: l.id })));
}

export default function PlacePage(props: PageProps<"/episodes/[id]/places/[refId]">) {
  return (
    <Suspense fallback={<main style={{ padding: "var(--s-6)" }}><Skeleton aspect="16 / 5" label="Loading place" /></main>}>
      <Loader params={props.params} />
    </Suspense>
  );
}

async function Loader({ params }: { params: Promise<{ id: string; refId: string }> }) {
  const { id, refId } = await params;
  const episode = getEpisode(id);
  const place = episode?.locations.find((l) => l.id === refId);
  if (!episode || !place) notFound();
  return <PlaceScreen episode={episode} place={place} />;
}
