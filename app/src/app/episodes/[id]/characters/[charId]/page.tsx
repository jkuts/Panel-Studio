import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CharacterScreen } from "@/components/episode/CharacterScreens";
import { Skeleton } from "@/components/ui";
import { episodes, getEpisode } from "@/lib/episodes";

export function generateStaticParams() {
  return episodes.flatMap((e) => e.cast.map((c) => ({ id: e.id, charId: c.id })));
}

export default function CharacterPage(props: PageProps<"/episodes/[id]/characters/[charId]">) {
  return (
    <Suspense fallback={<main style={{ padding: "var(--s-6)" }}><Skeleton aspect="16 / 5" label="Loading character" /></main>}>
      <Loader params={props.params} />
    </Suspense>
  );
}

async function Loader({ params }: { params: Promise<{ id: string; charId: string }> }) {
  const { id, charId } = await params;
  const episode = getEpisode(id);
  const character = episode?.cast.find((c) => c.id === charId);
  if (!episode || !character) notFound();
  return <CharacterScreen episode={episode} character={character} />;
}
