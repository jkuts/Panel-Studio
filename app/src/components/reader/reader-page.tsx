"use client"

import Image from "next/image"
import { useId, useState } from "react"
import type { LetterItem } from "@/lib/episode"
import { useStored } from "@/lib/stored"
import { TextLayer } from "@/components/lettering/text-layer"
import s from "./reader.module.css"

export type ReaderPanel = {
  id: string
  number: number
  alt: string
  size: { width: number; height: number }
  gapBefore: boolean
  currentVersionId: string
  images: Record<string, string>
  items: LetterItem[]
}
export type ReaderEpisode = { id: string; title: string; series: string; episodeNumber: number; label: string; panels: ReaderPanel[] }

const NO_LETTERS: Record<string, LetterItem[]> = {}
const NO_PANEL_EDITS: { current?: Record<string, string> } = {}
const noop = () => {}

/**
 * The episode as a reader sees it (ported from the first app, M0–M8): paper strip, AI-prototype label, text layer
 * over the art. This copy shows the edits saved in this browser and records nothing; readers answer
 * on the published test page.
 */
export function ReaderPage({ episode }: { episode: ReaderEpisode }) {
  const [letters] = useStored(`ps-letters:${episode.id}`, NO_LETTERS)
  const [panelEdits] = useStored(`ps-panels:${episode.id}`, NO_PANEL_EDITS)
  const [showText, setShowText] = useState(true)
  const checkId = useId()

  return (
    <div className={s.reader} style={{ minHeight: "100vh" }}>
      <header className={s.head}>
        <h1>{episode.title}</h1>
        <p>
          Prototype preview, made to test whether the story reads as a webtoon. Art is AI-rendered from the approved script, character sheets and location references; the
          published webtoon is drawn by artists.
        </p>
        <span className={s.badge}>{episode.label}</span>
        <div className={s.controls}>
          <label htmlFor={checkId}>
            <input id={checkId} type="checkbox" checked={showText} onChange={(e) => setShowText(e.target.checked)} /> Show text layer
          </label>
        </div>
        <p className={s.testNote}>
          Preview of the reader test page. On the shared test page, the page notes how far you scroll and, at the end, your answer to one question. It is filed under an
          anonymous account number so you count once; only the episode&apos;s owner sees results, and no name is attached.
        </p>
      </header>

      <main className={s.strip} aria-label="Episode">
        {episode.panels.map((p, i) => {
          const items = letters[p.id] ?? p.items
          return (
            <figure
              key={p.id}
              className={[s.panel, p.gapBefore && s.gap].filter(Boolean).join(" ")}
              style={{ containerType: "inline-size", ["--u" as string]: "calc(100cqw / 800)" }}
            >
              <Image
                src={p.images[panelEdits.current?.[p.id] ?? p.currentVersionId]}
                alt={`Panel ${p.number}: ${p.alt}`}
                width={p.size.width}
                height={p.size.height}
                sizes="480px"
                priority={i < 2}
              />
              <span className={s.num} aria-hidden="true">{p.number}</span>
              {showText && items.length > 0 && <TextLayer items={items} size={p.size} editable={false} selectedId={null} onSelect={noop} onMove={noop} />}
            </figure>
          )
        })}
        <div className={s.end}>
          {episode.series} · Episode {episode.episodeNumber} · end
        </div>
      </main>
      <ReaderQuestion />
      <footer className={s.foot}>
        Every note, sign and line of dialogue lives on its own text layer above the art, so the episode can be edited or translated without touching a panel. Untick the box
        to see the clean art.
      </footer>
    </div>
  )
}

type Answer = "yes" | "maybe" | "no"

/** The test's end question. A preview here: nothing is recorded. */
function ReaderQuestion() {
  const [picked, setPicked] = useState<Answer | null>(null)
  const [sent, setSent] = useState(false)
  return (
    <section className={s.ask} aria-labelledby="ask-h">
      <h2 id="ask-h">Would you read episode 2?</h2>
      <div className={s.choices} role="group" aria-labelledby="ask-h">
        {(["yes", "maybe", "no"] as const).map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={picked === v}
            onClick={() => {
              setPicked(v)
              setSent(false)
            }}
          >
            {v[0].toUpperCase() + v.slice(1)}
          </button>
        ))}
      </div>
      <label htmlFor="ask-c">Anything that confused you or pulled you in? (optional)</label>
      <textarea id="ask-c" maxLength={500} />
      <div className={s.row}>
        <button type="button" className={s.send} disabled={!picked} onClick={() => setSent(true)}>
          Send
        </button>
        <span className={s.status} role="status">
          {sent ? "Preview only: not counted. Readers answer on the shared test page." : ""}
        </span>
      </div>
    </section>
  )
}
