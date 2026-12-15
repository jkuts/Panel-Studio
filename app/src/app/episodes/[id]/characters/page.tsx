import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CharactersScreen } from "@/components/episode/CharacterScreens";
import { Skeleton } from "@/components/ui";
import { episodes, getEpisode } from "@/lib/episodes";

export function generateStaticParams() {
  return episodes.map((e) => ({ id: e.id }));
}

export default function CharactersPage(props: PageProps<"/episodes/[id]/characters">) {
  return (
    <Suspense fallback={<main style={{ padding: "var(--s-6)" }}><Skeleton aspect="16 / 5" label="Loading characters" /></main>}>
      <Loader params={props.params} />
    </Suspense>
  );
}

async function Loader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const episode = getEpisode(id);
  if (!episode) notFound();
  return <CharactersScreen episode={episode} />;
}
