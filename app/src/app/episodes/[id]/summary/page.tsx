import { Suspense } from "react";
import { notFound } from "next/navigation";
import { SummaryScreen } from "@/components/episode/SummaryScreen";
import { Skeleton } from "@/components/ui";
import { episodes, getEpisode } from "@/lib/episodes";
import { getResults } from "@/lib/results";

export function generateStaticParams() {
  return episodes.map((e) => ({ id: e.id }));
}

export default function SummaryPage(props: PageProps<"/episodes/[id]/summary">) {
  return (
    <Suspense fallback={<main style={{ padding: "var(--s-6)" }}><Skeleton aspect="16 / 5" label="Loading summary" /></main>}>
      <Loader params={props.params} />
    </Suspense>
  );
}

async function Loader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const episode = getEpisode(id);
  const results = getResults(id);
  if (!episode || !results) notFound();
  return <SummaryScreen episode={episode} results={results} />;
}
