import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ShareView } from "@/components/reader/ShareView";
import { episodes, getEpisode } from "@/lib/episodes";

export function generateStaticParams() {
  return episodes.map((e) => ({ id: e.id }));
}

export async function generateMetadata(props: PageProps<"/share/[id]">): Promise<Metadata> {
  const { id } = await props.params;
  const e = getEpisode(id);
  return e ? { title: `${e.title} · prototype preview`, description: e.logline } : {};
}

export default function SharePage(props: PageProps<"/share/[id]">) {
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", background: "#efe9de" }} />}>
      <Loader params={props.params} />
    </Suspense>
  );
}

async function Loader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const episode = getEpisode(id);
  if (!episode) notFound();
  return <ShareView episode={episode} />;
}
