"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Chip, IconButton, IconChevron, InspectorSection, Tooltip } from "@/components/ui";
import { currentVersion, type Episode, type LetterKind, type Panel } from "@/lib/episode";
import { LetterEditor } from "./LetterEditor";
import { CompareDialog } from "./CompareDialog";
import { VersionPicker } from "./VersionPicker";
import { formatDate, pad2, QC_CATEGORIES } from "./format";
import s from "./editor.module.css";

type Props = {
  episode: Episode;
  panel: Panel;
  onPrev: () => void;
  onNext: () => void;
  showIssues: boolean;
  onShowIssues: (v: boolean) => void;
  /** Version the imported episode had in it (approved in review). */
  approvedId: string;
  discarded: string[];
  onAccept: (versionId: string) => void;
  onDiscard: (versionId: string) => void;
  onRestore: (versionId: string) => void;
  selectedLetterId: string | null;
  onSelectLetter: (itemId: string | null) => void;
  onLetterText: (itemId: string, text: string) => void;
  onRetypeLetter: (itemId: string, kind: LetterKind) => void;
  onResetLetter: (itemId: string) => void;
  isLetterEdited: (itemId: string) => boolean;
  /** The script line was edited after this art was made. */
  scriptEdited: boolean;
};

/** Details for one panel. Keyed by panel id, so its selection resets per panel. */
export function Inspector({ episode, panel, onPrev, onNext, showIssues, onShowIssues, approvedId, discarded, onAccept, onDiscard, onRestore, scriptEdited, ...letters }: Props) {
  const cur = currentVersion(panel);
  const [selectedId, setSelectedId] = useState(cur.id);
  const [compareId, setCompareId] = useState<string | null>(null);
  // The version shown in the inspector: the picked one, unless it was discarded.
  const shown = panel.versions.find((v) => v.id === selectedId && !discarded.includes(v.id)) ?? cur;
  const compareTo = compareId ? panel.versions.find((v) => v.id === compareId) : undefined;
  const scene = episode.scenes.find((sc) => sc.id === panel.sceneId);
  const refs = new Map(episode.references.map((r) => [r.id, r]));
  const idx = episode.panels.indexOf(panel);

  return (
    <aside className={s.inspector} aria-label={`Panel ${panel.number} details`}>
      <div className={s.inspectorTitle}>
        <div className={s.navRow}>
          <span className={s.panelNo}>
            PANEL {pad2(panel.number)} · SCENE {scene?.number}
          </span>
          <span className={s.spacer} />
          <Tooltip text="Previous panel" shortcut="K" align="end" side="bottom">
            <IconButton label="Previous panel" size="sm" onClick={onPrev} disabled={idx === 0}>
              <IconChevron style={{ transform: "rotate(90deg)" }} />
            </IconButton>
          </Tooltip>
          <Tooltip text="Next panel" shortcut="J" align="end" side="bottom">
            <IconButton label="Next panel" size="sm" onClick={onNext} disabled={idx === episode.panels.length - 1}>
              <IconChevron style={{ transform: "rotate(-90deg)" }} />
            </IconButton>
          </Tooltip>
        </div>
        <h2 className={s.panelHeading}>{panel.script.shot}</h2>
      </div>

      <InspectorSection title="Script beat">
        {scriptEdited && (
          <p>
            <Chip tone="warning" dot>
              Edited after the art was made
            </Chip>
          </p>
        )}
        <p>{panel.script.action}</p>
        <dl className={s.kv}>
          <dt>In the panel</dt>
          <dd>{panel.script.inIt}</dd>
          {panel.script.expression && panel.script.expression !== "—" && (
            <>
              <dt>Expression</dt>
              <dd>{panel.script.expression}</dd>
            </>
          )}
          {panel.script.text && (
            <>
              <dt>Text</dt>
              <dd className={s.mono}>{panel.script.text}</dd>
            </>
          )}
        </dl>
        <Link href={`/episodes/${episode.id}/script#row-${panel.id}`} className={s.muted}>
          Edit in the script
        </Link>
      </InspectorSection>

      <InspectorSection title={`Art · ${panel.versions.length} version${panel.versions.length === 1 ? "" : "s"}`}>
        <VersionPicker
          panel={panel}
          approvedId={approvedId}
          discarded={discarded}
          selectedId={shown.id}
          onSelect={setSelectedId}
          onAccept={onAccept}
          onDiscard={(id) => {
            onDiscard(id);
            setSelectedId(cur.id);
          }}
          onRestore={onRestore}
          onCompare={setCompareId}
        />
      </InspectorSection>
      {compareTo && (
        <CompareDialog open onClose={() => setCompareId(null)} panel={panel} current={cur} other={compareTo} onAccept={() => onAccept(compareTo.id)} />
      )}

      <InspectorSection title={`Text layer (${panel.lettering.length})`} defaultOpen={panel.lettering.length > 0}>
        <LetterEditor
          panel={panel}
          selectedId={letters.selectedLetterId}
          onSelect={letters.onSelectLetter}
          onText={letters.onLetterText}
          onRetype={letters.onRetypeLetter}
          onReset={letters.onResetLetter}
          isEdited={letters.isLetterEdited}
        />
      </InspectorSection>

      {panel.qc && (
        <InspectorSection title="Quality report">
          <div className={s.scoreHead}>
            <span className={s.scoreBig}>{panel.qc.score}</span>
            <span className={s.muted}>/ 100{panel.qc.originalScore != null && <> · was {panel.qc.originalScore} before the fix</>}</span>
          </div>
          <Chip tone={panel.qc.status === "APPROVED" || panel.qc.status === "PASS" ? "success" : "warning"} dot>
            {panel.qc.status === "APPROVED" ? "Approved by the director" : panel.qc.status}
          </Chip>
          {panel.qc.issues.map((iss) => (
            <div key={iss.id} className={s.issue}>
              <div className={s.issueHead}>
                <Chip tone={iss.severity === "high" || iss.severity === "critical" ? "danger" : "warning"} dot>
                  {iss.severity}
                </Chip>
                <strong>{iss.object || iss.category}</strong>
              </div>
              <p>{iss.description}</p>
              {iss.fix && <p className={s.muted}>Fix: {iss.fix}</p>}
            </div>
          ))}
          {panel.qc.issues.some((i) => i.location) && (
            <label className={s.check}>
              <input type="checkbox" checked={showIssues} onChange={(e) => onShowIssues(e.target.checked)} />
              Show issue areas on the panel
            </label>
          )}
          <ul className={s.scoreRows} aria-label="Scores by category">
            {Object.entries(panel.qc.scores).map(([k, v]) => {
              const cat = QC_CATEGORIES[k] ?? { label: k, max: 20 };
              return (
                <li key={k} className={s.scoreRow}>
                  <span>{cat.label}</span>
                  <span className={s.muted}>
                    {v} / {cat.max}
                  </span>
                  <span className={s.scoreBar} aria-hidden="true">
                    <span className={s.scoreFill} style={{ width: `${(v / cat.max) * 100}%`, display: "block" }} />
                  </span>
                </li>
              );
            })}
          </ul>
          {panel.qc.checkedOk.length > 0 && (
            <details className={s.details}>
              <summary>Checked and fine ({panel.qc.checkedOk.length})</summary>
              <ul className={s.muted} style={{ margin: 0, paddingLeft: "var(--s-4)" }}>
                {panel.qc.checkedOk.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </details>
          )}
        </InspectorSection>
      )}

      <InspectorSection title={shown.id === cur.id ? "Provenance" : `Provenance · ${shown.label}`} defaultOpen={false}>
        <dl className={s.kv}>
          <dt>Made with</dt>
          <dd>{shown.provenance.engine}</dd>
          {shown.provenance.model && (
            <>
              <dt>Model</dt>
              <dd className={s.mono}>{shown.provenance.model}</dd>
            </>
          )}
          {shown.provenance.seed != null && (
            <>
              <dt>Seed</dt>
              <dd className={s.mono}>{shown.provenance.seed}</dd>
            </>
          )}
          <dt>Date</dt>
          <dd>{formatDate(shown.createdAt)}</dd>
          {shown.provenance.mask && (
            <>
              <dt>Edited area</dt>
              <dd className={s.muted}>{shown.provenance.mask}</dd>
            </>
          )}
        </dl>
        {shown.provenance.referenceIds.length > 0 && (
          <>
            <span className={s.muted}>References used</span>
            <div className={s.refs}>
              {shown.provenance.referenceIds.map((rid) => {
                const r = refs.get(rid);
                return (
                  r && (
                    <figure key={rid} className={s.ref}>
                      <Image src={r.image} alt="" width={72} height={54} className={s.refImg} />
                      <figcaption>{r.name}</figcaption>
                    </figure>
                  )
                );
              })}
            </div>
          </>
        )}
        {shown.provenance.prompt && (
          <details className={s.details}>
            <summary>{shown.kind === "fix" ? "Edit instructions" : "Render brief"}</summary>
            <div className={s.prompt}>{shown.provenance.prompt}</div>
          </details>
        )}
        {shown.provenance.note && <p className={s.muted}>{shown.provenance.note}</p>}
      </InspectorSection>

    </aside>
  );
}
