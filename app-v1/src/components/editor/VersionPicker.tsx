"use client";

import Image from "next/image";
import { AiChip, Button, Chip, IconCheck, IconClose, IconImage, IconRefresh } from "@/components/ui";
import type { Panel, PanelVersion } from "@/lib/episode";
import s from "./versions.module.css";

type Props = {
  panel: Panel;
  /** The version the imported episode had in it (approved in review). */
  approvedId: string;
  discarded: string[];
  selectedId: string;
  onSelect: (id: string) => void;
  onAccept: (id: string) => void;
  onDiscard: (id: string) => void;
  onRestore: (id: string) => void;
  onCompare: (id: string) => void;
};

type Tone = "success" | "danger" | "neutral" | "warning";

export function versionStatus(v: PanelVersion, panel: Panel, approvedId: string): { label: string; short: string; tone: Tone } {
  if (v.id === panel.currentVersionId) return { label: "In episode", short: "In episode", tone: "success" };
  if (v.id === approvedId) return { label: "Approved in review", short: "Approved", tone: "warning" };
  if (v.status === "rejected") return { label: "Rejected in review", short: "Rejected", tone: "danger" };
  return { label: "Replaced", short: "Replaced", tone: "neutral" };
}

/** Every version of a panel. Accepting moves the episode to it; nothing is deleted. */
export function VersionPicker({ panel, approvedId, discarded, selectedId, onSelect, onAccept, onDiscard, onRestore, onCompare }: Props) {
  const visible = panel.versions.filter((v) => !discarded.includes(v.id));
  const hidden = panel.versions.filter((v) => discarded.includes(v.id));
  const sel = visible.find((v) => v.id === selectedId) ?? visible.find((v) => v.id === panel.currentVersionId)!;
  const st = versionStatus(sel, panel, approvedId);
  const inEpisode = sel.id === panel.currentVersionId;

  return (
    <div className={s.picker}>
      {visible.length > 1 && (
        <div className={s.thumbs} role="group" aria-label="Versions">
          {visible.map((v) => {
            const vs = versionStatus(v, panel, approvedId);
            return (
              <button
                key={v.id}
                type="button"
                className={s.thumb}
                aria-pressed={v.id === sel.id}
                aria-label={`${v.label}, ${vs.label}`}
                onClick={() => onSelect(v.id)}
              >
                <span className={[s.thumbImg, v.id === panel.currentVersionId && s.inEpisode].filter(Boolean).join(" ")}>
                  <Image src={v.image} alt="" fill sizes="88px" />
                </span>
                <span className={s.thumbLabel}>{v.label}</span>
                <Chip tone={vs.tone}>{vs.short}</Chip>
              </button>
            );
          })}
        </div>
      )}

      <div className={s.detail}>
        <div className={s.preview} style={{ aspectRatio: `${panel.size.width} / ${panel.size.height}` }}>
          <Image src={sel.image} alt={`${sel.label} of panel ${panel.number}`} fill sizes="300px" />
        </div>
        <div className={s.detailHead}>
          <strong>{sel.label}</strong>
          {sel.origin === "ai" ? <AiChip>{inEpisode ? "AI-assisted" : "AI"}</AiChip> : <Chip>Creator-made</Chip>}
          {sel.provenance.manual && <Chip>Edited without AI</Chip>}
          <Chip tone={st.tone} dot>
            {st.label}
          </Chip>
        </div>
        {sel.verdict && <p className={s.verdict}>{sel.verdict}</p>}

        {inEpisode ? (
          <p className={s.muted}>
            {visible.length > 1 ? "This version is in the episode. Pick another to compare or swap it in." : "The only version of this panel."}
          </p>
        ) : (
          <div className={s.actions}>
            <Button size="sm" variant="primary" icon={<IconCheck />} onClick={() => onAccept(sel.id)}>
              Use in episode
            </Button>
            <Button size="sm" icon={<IconImage />} onClick={() => onCompare(sel.id)}>
              Compare
            </Button>
            <Button size="sm" variant="danger" icon={<IconClose />} onClick={() => onDiscard(sel.id)}>
              Discard
            </Button>
          </div>
        )}
      </div>

      {hidden.length > 0 && (
        <details className={s.discarded}>
          <summary>Discarded ({hidden.length})</summary>
          <ul>
            {hidden.map((v) => (
              <li key={v.id}>
                <span>{v.label}</span>
                <Button size="sm" variant="ghost" icon={<IconRefresh />} onClick={() => onRestore(v.id)}>
                  Restore
                </Button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
