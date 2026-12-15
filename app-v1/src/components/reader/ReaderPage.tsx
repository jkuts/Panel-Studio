"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { TextLayer } from "@/components/editor/TextLayer";
import { currentVersion, type Episode } from "@/lib/episode";
import { ReaderQuestion } from "./ReaderQuestion";
import s from "./reader.module.css";

type Props = {
  episode: Episode;
  /** Highlight a panel (phone preview in the editor). */
  selectedId?: string;
  onSelect?: (panelId: string) => void;
  /** Controlled text layer (the editor's toggle); uncontrolled on the share page. */
  showText?: boolean;
};

/**
 * The episode as a reader sees it: paper strip, header with the AI-prototype label,
 * text layer on top of the art. Same layout as the published preview page.
 */
export function ReaderPage({ episode, selectedId, onSelect, showText: controlled }: Props) {
  const [own, setOwn] = useState(true);
  const showText = controlled ?? own;
  const checkId = useId();
  const noop = () => {};

  return (
    <div className={s.reader}>
      <header className={s.head}>
        <h1>{episode.title}</h1>
        <p>
          Prototype preview, made to test whether the story reads as a webtoon. Art is AI-rendered from the approved script, character sheets and location references; the published
          webtoon is drawn by artists.
        </p>
        <span className={s.badge}>{episode.label}</span>
        {controlled === undefined && (
          <div className={s.controls}>
            <label htmlFor={checkId}>
              <input id={checkId} type="checkbox" checked={own} onChange={(e) => setOwn(e.target.checked)} /> Show text layer
            </label>
          </div>
        )}
        <p className={s.testNote}>
          Reader test: this page notes how far you scroll and, at the end, your answer to one question. It is filed under an anonymous account number so you count once; only
          the episode&apos;s owner sees results, and no name is attached. The owner can still see who opened the page and when.
        </p>
      </header>

      <main className={s.strip} aria-label="Episode">
        {episode.panels.map((p, i) => {
          const cur = currentVersion(p);
          const selected = p.id === selectedId;
          const art = (
            <Image
              src={cur.image}
              alt={`Panel ${p.number}: ${p.script.action}`}
              width={p.size.width}
              height={p.size.height}
              sizes="480px"
              priority={i < 2}
              loading={i < 2 ? undefined : "eager"}
            />
          );
          return (
            <figure key={p.id} id={`reader-${p.id}`} className={[s.panel, p.gapBefore && s.gap, selected && s.selected].filter(Boolean).join(" ")}>
              {onSelect ? (
                <button type="button" className={s.hit} onClick={() => onSelect(p.id)} aria-label={`Panel ${p.number}`} aria-current={selected}>
                  {art}
                </button>
              ) : (
                art
              )}
              <span className={s.num} aria-hidden="true">
                {p.number}
              </span>
              {showText && p.lettering.length > 0 && <TextLayer panel={p} editable={false} selectedId={null} onSelect={noop} onMove={noop} />}
            </figure>
          );
        })}
        <div className={s.end}>{episode.series} · Episode {episode.episodeNumber} · end</div>
      </main>
      <ReaderQuestion />

      <footer className={s.foot}>
        Every note, sign and line of dialogue lives on its own text layer above the art: Hana&apos;s loose pencil and Mira&apos;s small neat hand are lettering, not drawing, so the
        episode can be edited or translated without touching a panel. Untick the box to see the clean art.
      </footer>
    </div>
  );
}
