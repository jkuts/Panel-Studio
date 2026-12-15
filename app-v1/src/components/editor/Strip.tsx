"use client";

import Image from "next/image";
import { AiChip } from "@/components/ui";
import { currentVersion, type Episode } from "@/lib/episode";
import { pad2 } from "./format";
import { TextLayer } from "./TextLayer";
import s from "./editor.module.css";

type Props = {
  episode: Episode;
  selectedId: string;
  onSelect: (id: string) => void;
  /** Draw the selected panel's QC issue areas on the art. */
  showIssues: boolean;
  showText: boolean;
  selectedLetterId: string | null;
  onSelectLetter: (panelId: string, itemId: string) => void;
  onMoveLetter: (panelId: string, itemId: string, dx: number, dy: number) => void;
};

/** The episode as readers scroll it: panels stacked at strip width. */
export function Strip({ episode, selectedId, onSelect, showIssues, showText, selectedLetterId, onSelectLetter, onMoveLetter }: Props) {
  return (
    <div className={s.stripArea} id="strip-area">
      <div className={s.strip} role="list" aria-label="Episode strip">
        <div className={s.stripLabel}>
          <AiChip>{episode.label}</AiChip>
        </div>
        {episode.panels.map((p, i) => {
          const cur = currentVersion(p);
          const selected = p.id === selectedId;
          return (
            <div
              role="listitem"
              key={p.id}
              id={`strip-${p.id}`}
              className={[s.stripPanel, p.gapBefore && s.gap].filter(Boolean).join(" ")}
              data-current={selected}
            >
              <button type="button" className={s.stripHit} aria-current={selected} aria-label={`Panel ${p.number}`} onClick={() => onSelect(p.id)}>
                <Image
                  src={cur.image}
                  alt={`Panel ${p.number}: ${p.script.action}`}
                  width={p.size.width}
                  height={p.size.height}
                  sizes="(max-width: 1500px) 55vw, 800px"
                  // Small episode: load every panel up front so jumping to one never shows blanks.
                  priority={i < 2}
                  loading={i < 2 ? undefined : "eager"}
                />
                <span className={s.stripNumber}>{pad2(p.number)}</span>
              </button>
              {selected &&
                  showIssues &&
                  p.qc?.issues.map(
                    (iss) =>
                      iss.location && (
                        <span
                          key={iss.id}
                          className={s.issueBox}
                          style={{
                            left: `${iss.location.x * 100}%`,
                            top: `${iss.location.y * 100}%`,
                            width: `${iss.location.width * 100}%`,
                            height: `${iss.location.height * 100}%`,
                          }}
                        >
                          <span className={s.issueTag}>{iss.object || iss.category}</span>
                        </span>
                      ),
                  )}
              {showText && p.lettering.length > 0 && (
                <TextLayer
                  panel={p}
                  editable={selected}
                  selectedId={selected ? selectedLetterId : null}
                  onSelect={(itemId) => onSelectLetter(p.id, itemId)}
                  onMove={(itemId, dx, dy) => onMoveLetter(p.id, itemId, dx, dy)}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
