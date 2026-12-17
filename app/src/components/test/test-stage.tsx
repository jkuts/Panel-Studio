"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { ArrowUpRight } from "lucide-react"
import { stageHref } from "@/lib/stages"
import { useStored } from "@/lib/stored"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { TextLayer } from "@/components/lettering/text-layer"
import type { LetterItem } from "@/lib/episode"
import type { ReaderPanel } from "@/components/reader/reader-page"

const NO_LETTERS: Record<string, LetterItem[]> = {}
const noop = () => {}
const card = "flex gap-4 rounded-xl border border-border bg-card p-4 shadow-card"
const when = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }) + " UTC"

// 07.01 Test · Run the reader test
export function TestStage({
  episodeId,
  testUrl,
  testStarted,
  syncedAt,
  readers,
  exampleLabel,
  preview,
}: {
  episodeId: string
  testUrl: string
  testStarted: string
  syncedAt: string
  readers: number
  exampleLabel: string | null
  preview: ReaderPanel[]
}) {
  const [copied, setCopied] = useState<"" | "done" | "failed">("")
  const [letters] = useStored(`ps-letters:${episodeId}`, NO_LETTERS)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(testUrl)
      setCopied("done")
    } catch {
      setCopied("failed")
    }
  }

  return (
    <main className="flex gap-16 px-[84px] py-6">
      <div className="flex max-w-[812px] flex-1 flex-col gap-4">
        <header className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-[-0.45px]">Reader test</h1>
          <p className="text-[13px] text-muted-foreground">
            Readers scroll the episode, then answer “Would you read episode 2?”. The page notes how far they got and how long each panel held them.
          </p>
        </header>

        <ol className="flex flex-col gap-4">
          <li data-tour="share-test" className={card}>
            <Step n={1} />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <h2 className="text-sm font-medium">Share the test page</h2>
              <p className="text-[13px] text-muted-foreground">Invite readers as Contributors before sharing. They need a Claude account to submit an answer.</p>
              <div className="flex gap-2">
                <Input readOnly value={testUrl} aria-label="Test page link" className="h-9 bg-muted text-[13px]" onFocus={(e) => e.currentTarget.select()} />
                <Button size="lg" onClick={copy}>Copy link</Button>
              </div>
              <p role="status" className="text-xs text-muted-foreground">
                {copied === "done" ? "Link copied." : copied === "failed" ? "Couldn't copy. Select the link and copy it yourself." : `Test started ${when(testStarted).split(",")[0]}.`}
              </p>
            </div>
          </li>
          <li className={card}>
            <Step n={2} />
            <div className="flex flex-col gap-1">
              <h2 className="text-sm font-medium">
                {readers} {readers === 1 ? "reader" : "readers"} at last sync
              </h2>
              <p className="text-[13px] text-muted-foreground">Aim for 5–10 readers. After readers finish, sync to bring their responses into this pilot.</p>
              {exampleLabel && <p className="text-xs text-muted-foreground">Until real readers answer, Decide shows labelled example data instead.</p>}
            </div>
          </li>
          <li className={card}>
            <Step n={3} />
            <div className="flex flex-1 flex-col gap-1">
              <h2 className="text-sm font-medium">Sync results into the app</h2>
              <p className="text-[13px] text-muted-foreground">Results stay on the test page until synced. Reader ids are dropped on import.</p>
              <p className="text-[13px]">Last synced {when(syncedAt)}</p>
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="lg" aria-disabled className="self-start text-muted-foreground">Sync results</Button>
              </TooltipTrigger>
              <TooltipContent className="max-w-[280px]">
                In this demo, results are synced on the creator&apos;s PC from the test page. This page shows the last sync.
              </TooltipContent>
            </Tooltip>
          </li>
        </ol>

        <div className="flex items-center justify-between rounded-xl border border-foreground bg-card px-4 py-3">
          <p className="text-[13px]">When enough readers are in, review the results and make your call.</p>
          <Button variant="outline" asChild>
            <Link href={stageHref(episodeId, "decide")}>Go to Decide</Link>
          </Button>
        </div>
      </div>

      <aside aria-labelledby="readers-see" className="flex w-[240px] shrink-0 flex-col items-center gap-3">
        <h2 id="readers-see" className="text-xs text-muted-foreground">What readers see</h2>
        <div data-tour="reader-view" className="flex w-full flex-col gap-2 rounded-[28px] border-2 border-foreground bg-card p-3">
          <p className="rounded-sm border border-dashed border-border px-2 py-1 text-[11px] text-muted-foreground">Reader test notice · opt-out</p>
          <ul className="flex flex-col gap-3 bg-[#fffdf8] p-2">
            {preview.map((p, i) => (
              <li
                key={p.id}
                className={cn("relative", i % 2 ? "ml-auto w-[80%]" : "w-[80%]")}
                style={{ aspectRatio: `${p.size.width} / ${p.size.height}`, containerType: "inline-size", ["--u" as string]: "calc(100cqw / 800)" }}
              >
                <Image src={p.images[p.currentVersionId]} alt={`Panel ${p.number}`} fill sizes="160px" className="object-cover" />
                <TextLayer items={letters[p.id] ?? p.items} size={p.size} editable={false} selectedId={null} onSelect={noop} onMove={noop} />
              </li>
            ))}
          </ul>
          <p className="text-center text-[13px]">Would you read episode 2?</p>
          <p className="flex justify-center gap-1.5" aria-hidden>
            {["Yes", "Maybe", "No"].map((a) => (
              <span key={a} className="rounded-full border border-border px-2.5 py-0.5 text-[11px]">{a}</span>
            ))}
          </p>
        </div>
        <Button variant="outline" asChild>
          <a href={`/share/${episodeId}`} target="_blank" rel="noreferrer">
            Preview reader page <ArrowUpRight />
          </a>
        </Button>
      </aside>
    </main>
  )
}

function Step({ n }: { n: number }) {
  return <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-foreground text-[13px]" aria-hidden>{n}</span>
}
